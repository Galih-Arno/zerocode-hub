use axum::{extract::{Path, State}, http::HeaderMap, Json};
use chrono::{NaiveDate, Utc};
use serde_json::{json, Value};
use sqlx::Row;
use uuid::Uuid;
use crate::{auth::require_admin, error::AppError, models::{OrderRow, RejectOrderReq}, security::log_admin_action, state::AppState};

pub async fn list_admin_orders(State(st): State<AppState>, headers: HeaderMap) -> Result<Json<Value>, AppError> {
    require_admin(&headers, &st.admin_secret).map_err(|_| AppError::Unauthorized("Sesi tidak valid".into()))?;
    let rows = sqlx::query_as::<_, OrderRow>(
        "SELECT o.id, o.order_number, o.customer_name, o.pic_name, o.pic_phone, o.pic_email, p.slug AS product_slug, p.name AS product_name,
                COALESCE(pp.name, 'Lisensi Resmi') AS plan_name, COALESCE(pp.billing_cycle, 'YEARLY') AS billing_cycle,
                o.subtotal_amount::float8 AS subtotal_amount, o.discount_amount::float8 AS discount_amount, o.total_amount::float8 AS total_amount,
                o.payment_method, o.payment_proof_note, o.proof_image_data, o.sender_bank, o.sender_name, o.rejection_reason, o.renewal_license_id, o.status, inv.invoice_number,
                COALESCE(lic.license_key, rlic.license_key) AS license_key, COALESCE(lic.status, rlic.status) AS license_status,
                COALESCE(lic.valid_until, rlic.valid_until) AS valid_until,
            COALESCE(lic.provisioning_status, rlic.provisioning_status) AS provisioning_status,
            COALESCE(lic.instance_url, rlic.instance_url) AS instance_url, COALESCE(lic.active_modules, rlic.active_modules, '[]'::jsonb) AS active_modules, o.selected_category, COALESCE(o.selected_modules, '[]'::jsonb) AS selected_modules, o.created_at
         FROM orders o JOIN products p ON p.id = o.product_id LEFT JOIN product_plans pp ON pp.id = o.plan_id
         LEFT JOIN invoices_payments inv ON inv.id = o.invoice_id LEFT JOIN licenses_subscriptions lic ON lic.id = o.license_id
         LEFT JOIN licenses_subscriptions rlic ON rlic.id = o.renewal_license_id ORDER BY o.created_at DESC LIMIT 200"
    ).fetch_all(&st.db).await?;
    Ok(Json(json!({ "success": true, "data": rows })))
}

pub async fn reject_order(State(st): State<AppState>, headers: HeaderMap, Path(id): Path<Uuid>, Json(body): Json<RejectOrderReq>) -> Result<Json<Value>, AppError> {
    require_admin(&headers, &st.admin_secret).map_err(|_| AppError::Unauthorized("Sesi tidak valid".into()))?;
    let reason = body.reason.trim();
    if reason.is_empty() { return Err(AppError::BadRequest("Alasan penolakan/pembatalan wajib diisi".into())); }
    let res = sqlx::query("UPDATE orders SET status = 'REJECTED', rejection_reason = $1 WHERE id = $2 AND status IN ('PENDING_PAYMENT', 'VERIFYING')")
        .bind(reason).bind(id).execute(&st.db).await?;
    if res.rows_affected() == 0 { return Err(AppError::BadRequest("Order tidak ditemukan atau sudah selesai diproses".into())); }
    log_admin_action(&st.db, &headers, &st.admin_email, "REJECT_ORDER", &format!("order={id} reason={reason}")).await;
    Ok(Json(json!({ "success": true })))
}

pub async fn approve_order(State(st): State<AppState>, headers: HeaderMap, Path(id): Path<Uuid>) -> Result<Json<Value>, AppError> {
    require_admin(&headers, &st.admin_secret).map_err(|_| AppError::Unauthorized("Sesi tidak valid".into()))?;
    let mut tx = st.db.begin().await?;
    let ord = sqlx::query(
        "SELECT o.organization_id, o.product_id, o.renewal_license_id, o.total_amount::float8 AS total, o.payment_method, o.status, COALESCE(o.selected_modules, '[]'::jsonb) AS selected_modules,
                p.slug AS product_slug, p.name AS product_name, COALESCE(pp.billing_cycle, 'YEARLY') AS cycle
         FROM orders o JOIN products p ON p.id = o.product_id LEFT JOIN product_plans pp ON pp.id = o.plan_id WHERE o.id = $1 FOR UPDATE OF o"
    ).bind(id).fetch_optional(&mut *tx).await?.ok_or_else(|| AppError::NotFound("Order tidak ditemukan".into()))?;

    if ord.get::<String, _>("status") == "COMPLETED" { return Err(AppError::BadRequest("Order ini sudah disetujui sebelumnya".into())); }
    let (org_id, prod_id): (Uuid, Uuid) = (ord.get("organization_id"), ord.get("product_id"));
    let renewal_lic_id: Option<Uuid> = ord.get("renewal_license_id");
    let (slug, prod_name, cycle, total, method): (String, String, String, f64, String) =
        (ord.get("product_slug"), ord.get("product_name"), ord.get("cycle"), ord.get("total"), ord.get("payment_method"));
    let model = match cycle.as_str() { "MONTHLY" => "MONTHLY", _ => "YEARLY" };

    let (lic_id, license_key): (Uuid, String) = if let Some(existing_id) = renewal_lic_id {
        let existing_key: String = sqlx::query_scalar(
            "UPDATE licenses_subscriptions SET status = 'ACTIVE', license_model = $1, active_modules = CASE WHEN jsonb_array_length($3) > 0 THEN $3 ELSE active_modules END,
             valid_until = CASE WHEN $1 = 'MONTHLY' THEN GREATEST(COALESCE(valid_until, NOW()), NOW()) + INTERVAL '1 month'
                                WHEN $1 = 'YEARLY' THEN GREATEST(COALESCE(valid_until, NOW()), NOW()) + INTERVAL '1 year' ELSE NULL END
             WHERE id = $2 RETURNING license_key"
        ).bind(model).bind(existing_id).bind(ord.get::<Value, _>("selected_modules")).fetch_one(&mut *tx).await?;
        (existing_id, existing_key)
    } else {
        let prefix = slug.chars().take(4).collect::<String>().to_uppercase();
        let new_key = format!("ZC-{prefix}-2026-{}", &Uuid::new_v4().simple().to_string()[..8].to_uppercase());
        let new_id: Uuid = sqlx::query_scalar(
            "INSERT INTO licenses_subscriptions (organization_id, product_id, license_key, license_model, status, active_modules, valid_until)
             VALUES ($1, $2, $3, $4, 'ACTIVE', $5, CASE WHEN $4 = 'MONTHLY' THEN NOW() + INTERVAL '1 month' WHEN $4 = 'YEARLY' THEN NOW() + INTERVAL '1 year' ELSE NULL END) RETURNING id"
        ).bind(org_id).bind(prod_id).bind(&new_key).bind(model).bind(ord.get::<Value, _>("selected_modules")).fetch_one(&mut *tx).await?;
        (new_id, new_key)
    };

    let inv_num = format!("INV-{}-{}", Utc::now().format("%Y%m"), &Uuid::new_v4().simple().to_string()[..5].to_uppercase());
    let due: NaiveDate = Utc::now().date_naive();
    let desc = if renewal_lic_id.is_some() { format!("Perpanjangan Lisensi Resmi {} ({})", prod_name, license_key) } else { format!("Lisensi Resmi {}", prod_name) };
    let inv_id: Uuid = sqlx::query_scalar(
        "INSERT INTO invoices_payments (invoice_number, organization_id, license_id, transaction_type, items, total_amount, status, payment_method, due_date, paid_at)
         VALUES ($1, $2, $3, $4, $5, $6, 'PAID', $7, $8, NOW()) RETURNING id"
    ).bind(&inv_num).bind(org_id).bind(lic_id).bind(model).bind(json!([{ "description": desc, "amount": total }])).bind(total).bind(&method).bind(due).fetch_one(&mut *tx).await?;

    sqlx::query("UPDATE orders SET status = 'COMPLETED', rejection_reason = NULL, invoice_id = $1, license_id = $2, paid_at = NOW() WHERE id = $3")
        .bind(inv_id).bind(lic_id).bind(id).execute(&mut *tx).await?;
    tx.commit().await?;
    log_admin_action(&st.db, &headers, &st.admin_email, "APPROVE_ORDER", &format!("order={id} inv={inv_num} key={license_key}")).await;
    Ok(Json(json!({ "success": true, "data": { "invoice_number": inv_num, "license_key": license_key } })))
}
