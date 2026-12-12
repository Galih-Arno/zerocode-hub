use axum::{extract::{Path, Query, State}, http::{HeaderMap, StatusCode}, Json};
use chrono::{NaiveDate, Utc};
use serde::Deserialize;
use serde_json::{json, Value};
use sqlx::Row;
use uuid::Uuid;
use crate::{
    auth::require_admin,
    error::AppError,
    models::{CheckoutReq, ConfirmPaymentReq, OrderRow, PortalRenewReq, ProductPlanRow, RejectOrderReq},
    security::check_rate_limit,
    state::AppState,
};

pub async fn list_plans(State(st): State<AppState>) -> Result<Json<Value>, AppError> {
    let rows = sqlx::query_as::<_, ProductPlanRow>(
        "SELECT pp.id, pp.product_id, p.slug AS product_slug, p.name AS product_name,
                pp.plan_code, pp.name, pp.billing_cycle, pp.price_idr::float8 AS price_idr,
                pp.max_quota, pp.features, pp.is_popular
         FROM product_plans pp
         JOIN products p ON p.id = pp.product_id
         WHERE pp.is_active = TRUE AND p.is_active = TRUE
         ORDER BY pp.price_idr ASC"
    ).fetch_all(&st.db).await?;
    Ok(Json(json!({ "success": true, "data": rows })))
}

pub async fn create_checkout(
    State(st): State<AppState>,
    headers: HeaderMap,
    Json(body): Json<CheckoutReq>,
) -> Result<(StatusCode, Json<Value>), AppError> {
    check_rate_limit(&headers, "public_checkout", 10, 60)?;

    if body.customer_name.trim().is_empty() || body.pic_email.trim().is_empty() {
        return Err(AppError::BadRequest("Nama usaha/sekolah dan email PIC wajib diisi".into()));
    }
    let plan = sqlx::query(
        "SELECT pp.id, pp.product_id, pp.price_idr::float8 AS price
         FROM product_plans pp JOIN products p ON p.id = pp.product_id
         WHERE pp.plan_code = $1 AND pp.is_active = TRUE"
    ).bind(body.plan_code.trim()).fetch_optional(&st.db).await?
     .ok_or_else(|| AppError::NotFound("Paket produk tidak ditemukan".into()))?;

    let plan_id: Uuid = plan.get("id");
    let product_id: Uuid = plan.get("product_id");
    let subtotal: f64 = plan.get("price");
    let promo = body.promo_code.unwrap_or_default().trim().to_uppercase();
    let discount = match promo.as_str() {
        "ZEROCODE10" => (subtotal * 0.10).round(),
        "SEKOLAH2026" => 250_000.0_f64.min(subtotal),
        _ => 0.0,
    };
    let total = (subtotal - discount).max(0.0);

    let org_code = format!("ORG-{}", Utc::now().timestamp_millis() % 1_000_000);
    let org_id: Uuid = sqlx::query_scalar(
        "INSERT INTO organizations (code, name, org_type, pic_name, pic_phone, pic_email, city)
         VALUES ($1, $2, 'COMMERCIAL', $3, $4, $5, $6)
         ON CONFLICT (pic_email) DO UPDATE SET name = EXCLUDED.name, pic_name = EXCLUDED.pic_name, pic_phone = EXCLUDED.pic_phone
         RETURNING id"
    ).bind(org_code).bind(body.customer_name.trim()).bind(body.pic_name.trim())
     .bind(body.pic_phone.trim()).bind(body.pic_email.trim().to_lowercase())
     .bind(body.city.unwrap_or_else(|| "Indonesia".into())).fetch_one(&st.db).await?;

    let order_number = format!("ORD-{}-{}", Utc::now().format("%Y%m"), &Uuid::new_v4().simple().to_string()[..5].to_uppercase());
    sqlx::query(
        "INSERT INTO orders (order_number, organization_id, product_id, plan_id, customer_name, pic_name, pic_phone, pic_email, promo_code, subtotal_amount, discount_amount, total_amount, payment_method)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)"
    ).bind(&order_number).bind(org_id).bind(product_id).bind(plan_id)
     .bind(body.customer_name.trim()).bind(body.pic_name.trim()).bind(body.pic_phone.trim())
     .bind(body.pic_email.trim().to_lowercase()).bind(if promo.is_empty() { None } else { Some(promo) })
     .bind(subtotal).bind(discount).bind(total)
     .bind(body.payment_method.unwrap_or_else(|| "TRANSFER_BANK".into())).execute(&st.db).await?;

    Ok((StatusCode::CREATED, Json(json!({ "success": true, "data": { "order_number": order_number, "subtotal": subtotal, "discount": discount, "total_amount": total } }))))
}

pub async fn confirm_payment(
    State(st): State<AppState>,
    headers: HeaderMap,
    Path(order_number): Path<String>,
    Json(body): Json<ConfirmPaymentReq>,
) -> Result<Json<Value>, AppError> {
    check_rate_limit(&headers, "confirm_payment", 10, 60)?;

    if body.pic_email.trim().is_empty() || body.payment_proof_note.trim().is_empty() {
        return Err(AppError::BadRequest("Email PIC dan catatan bukti transfer wajib diisi".into()));
    }

    let res = sqlx::query(
        "UPDATE orders
         SET status = 'VERIFYING', payment_proof_note = $1, rejection_reason = NULL
         WHERE order_number = $2
           AND LOWER(pic_email) = LOWER($3)
           AND status IN ('PENDING_PAYMENT', 'REJECTED')"
    )
    .bind(body.payment_proof_note.trim())
    .bind(order_number.trim().to_uppercase())
    .bind(body.pic_email.trim())
    .execute(&st.db)
    .await?;

    if res.rows_affected() == 0 {
        return Err(AppError::BadRequest("Nomor order/email PIC tidak cocok atau pembayaran sudah dikonfirmasi".into()));
    }
    Ok(Json(json!({ "success": true })))
}

pub async fn request_portal_renewal(
    State(st): State<AppState>,
    headers: HeaderMap,
    Json(body): Json<PortalRenewReq>,
) -> Result<(StatusCode, Json<Value>), AppError> {
    check_rate_limit(&headers, "portal_renew", 10, 60)?;

    let lic = sqlx::query(
        "SELECT l.id AS lic_id, l.organization_id, l.product_id, l.license_model,
                o.name AS org_name, o.pic_name, o.pic_phone, o.pic_email
         FROM licenses_subscriptions l
         JOIN organizations o ON o.id = l.organization_id
         WHERE UPPER(l.license_key) = UPPER($1) AND LOWER(o.pic_email) = LOWER($2)"
    )
    .bind(body.license_key.trim())
    .bind(body.pic_email.trim())
    .fetch_optional(&st.db)
    .await?
    .ok_or_else(|| AppError::NotFound("Lisensi dan email PIC tidak cocok".into()))?;

    let model: String = lic.get("license_model");
    if model == "PERPETUAL" {
        return Err(AppError::BadRequest("Lisensi Jual Putus (Perpetual) sudah aktif permanen tanpa perpanjangan".into()));
    }

    let lic_id: Uuid = lic.get("lic_id");
    let org_id: Uuid = lic.get("organization_id");
    let prod_id: Uuid = lic.get("product_id");

    let plan = sqlx::query(
        "SELECT id, price_idr::float8 AS price FROM product_plans
         WHERE plan_code = $1 AND product_id = $2 AND is_active = TRUE AND billing_cycle IN ('MONTHLY', 'YEARLY')"
    )
    .bind(body.plan_code.trim())
    .bind(prod_id)
    .fetch_optional(&st.db)
    .await?
    .ok_or_else(|| AppError::NotFound("Paket perpanjangan langganan tidak valid".into()))?;

    let plan_id: Uuid = plan.get("id");
    let total: f64 = plan.get("price");
    let order_number = format!("RNW-{}-{}", Utc::now().format("%Y%m"), &Uuid::new_v4().simple().to_string()[..5].to_uppercase());

    sqlx::query(
        "INSERT INTO orders (order_number, organization_id, product_id, plan_id, renewal_license_id, customer_name, pic_name, pic_phone, pic_email, subtotal_amount, discount_amount, total_amount, payment_method)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 0, $10, $11)"
    )
    .bind(&order_number)
    .bind(org_id)
    .bind(prod_id)
    .bind(plan_id)
    .bind(lic_id)
    .bind(lic.get::<String, _>("org_name"))
    .bind(lic.get::<String, _>("pic_name"))
    .bind(lic.get::<String, _>("pic_phone"))
    .bind(lic.get::<String, _>("pic_email"))
    .bind(total)
    .bind(body.payment_method.unwrap_or_else(|| "TRANSFER_BANK".into()))
    .execute(&st.db)
    .await?;

    Ok((StatusCode::CREATED, Json(json!({ "success": true, "data": { "order_number": order_number, "total_amount": total } }))))
}

#[derive(Deserialize)]
pub struct PortalQuery { pub email: String, pub code: String }

pub async fn portal_lookup(
    State(st): State<AppState>,
    headers: HeaderMap,
    Query(q): Query<PortalQuery>,
) -> Result<Json<Value>, AppError> {
    check_rate_limit(&headers, "portal_lookup", 30, 60)?;

    let rows = sqlx::query_as::<_, OrderRow>(
        "SELECT o.id, o.order_number, o.customer_name, o.pic_name, o.pic_phone, o.pic_email,
                p.slug AS product_slug, p.name AS product_name, COALESCE(pp.name, 'Lisensi Resmi') AS plan_name,
                COALESCE(pp.billing_cycle, 'YEARLY') AS billing_cycle,
                o.subtotal_amount::float8 AS subtotal_amount, o.discount_amount::float8 AS discount_amount,
                o.total_amount::float8 AS total_amount, o.payment_method, o.payment_proof_note,
                o.rejection_reason, o.renewal_license_id, o.status,
                inv.invoice_number, COALESCE(lic.license_key, rlic.license_key) AS license_key,
                COALESCE(lic.status, rlic.status) AS license_status,
                COALESCE(lic.valid_until, rlic.valid_until) AS valid_until,
                o.created_at
         FROM orders o
         JOIN products p ON p.id = o.product_id
         LEFT JOIN product_plans pp ON pp.id = o.plan_id
         LEFT JOIN invoices_payments inv ON inv.id = o.invoice_id
         LEFT JOIN licenses_subscriptions lic ON lic.id = o.license_id
         LEFT JOIN licenses_subscriptions rlic ON rlic.id = o.renewal_license_id
         WHERE LOWER(o.pic_email) = LOWER($1)
           AND (UPPER(o.order_number) = UPPER($2)
                OR UPPER(COALESCE(lic.license_key, '')) = UPPER($2)
                OR UPPER(COALESCE(rlic.license_key, '')) = UPPER($2))
         ORDER BY o.created_at DESC"
    ).bind(q.email.trim()).bind(q.code.trim()).fetch_all(&st.db).await?;
    Ok(Json(json!({ "success": true, "data": rows })))
}

pub async fn list_admin_orders(State(st): State<AppState>, headers: HeaderMap) -> Result<Json<Value>, AppError> {
    require_admin(&headers, &st.admin_secret).map_err(|_| AppError::Unauthorized("Sesi tidak valid".into()))?;
    let rows = sqlx::query_as::<_, OrderRow>(
        "SELECT o.id, o.order_number, o.customer_name, o.pic_name, o.pic_phone, o.pic_email,
                p.slug AS product_slug, p.name AS product_name, COALESCE(pp.name, 'Lisensi Resmi') AS plan_name,
                COALESCE(pp.billing_cycle, 'YEARLY') AS billing_cycle,
                o.subtotal_amount::float8 AS subtotal_amount, o.discount_amount::float8 AS discount_amount,
                o.total_amount::float8 AS total_amount, o.payment_method, o.payment_proof_note,
                o.rejection_reason, o.renewal_license_id, o.status,
                inv.invoice_number, COALESCE(lic.license_key, rlic.license_key) AS license_key,
                COALESCE(lic.status, rlic.status) AS license_status,
                COALESCE(lic.valid_until, rlic.valid_until) AS valid_until,
                o.created_at
         FROM orders o
         JOIN products p ON p.id = o.product_id
         LEFT JOIN product_plans pp ON pp.id = o.plan_id
         LEFT JOIN invoices_payments inv ON inv.id = o.invoice_id
         LEFT JOIN licenses_subscriptions lic ON lic.id = o.license_id
         LEFT JOIN licenses_subscriptions rlic ON rlic.id = o.renewal_license_id
         ORDER BY o.created_at DESC"
    ).fetch_all(&st.db).await?;
    Ok(Json(json!({ "success": true, "data": rows })))
}

pub async fn reject_order(
    State(st): State<AppState>,
    headers: HeaderMap,
    Path(id): Path<Uuid>,
    Json(body): Json<RejectOrderReq>,
) -> Result<Json<Value>, AppError> {
    require_admin(&headers, &st.admin_secret).map_err(|_| AppError::Unauthorized("Sesi tidak valid".into()))?;
    let reason = body.reason.trim();
    if reason.is_empty() {
        return Err(AppError::BadRequest("Alasan penolakan/pembatalan wajib diisi".into()));
    }
    let res = sqlx::query(
        "UPDATE orders SET status = 'REJECTED', rejection_reason = $1 WHERE id = $2 AND status IN ('PENDING_PAYMENT', 'VERIFYING')"
    )
    .bind(reason)
    .bind(id)
    .execute(&st.db)
    .await?;
    if res.rows_affected() == 0 {
        return Err(AppError::BadRequest("Order tidak ditemukan atau sudah selesai diproses".into()));
    }
    Ok(Json(json!({ "success": true })))
}

pub async fn approve_order(State(st): State<AppState>, headers: HeaderMap, Path(id): Path<Uuid>) -> Result<Json<Value>, AppError> {
    require_admin(&headers, &st.admin_secret).map_err(|_| AppError::Unauthorized("Sesi tidak valid".into()))?;
    let mut tx = st.db.begin().await?;
    let ord = sqlx::query(
        "SELECT o.organization_id, o.product_id, o.renewal_license_id, o.total_amount::float8 AS total, o.payment_method, o.status,
                p.slug AS product_slug, p.name AS product_name, COALESCE(pp.billing_cycle, 'YEARLY') AS cycle
         FROM orders o JOIN products p ON p.id = o.product_id LEFT JOIN product_plans pp ON pp.id = o.plan_id
         WHERE o.id = $1 FOR UPDATE OF o"
    ).bind(id).fetch_optional(&mut *tx).await?.ok_or_else(|| AppError::NotFound("Order tidak ditemukan".into()))?;

    let status: String = ord.get("status");
    if status == "COMPLETED" { return Err(AppError::BadRequest("Order ini sudah disetujui sebelumnya".into())); }

    let org_id: Uuid = ord.get("organization_id");
    let prod_id: Uuid = ord.get("product_id");
    let renewal_lic_id: Option<Uuid> = ord.get("renewal_license_id");
    let slug: String = ord.get("product_slug");
    let prod_name: String = ord.get("product_name");
    let cycle: String = ord.get("cycle");
    let total: f64 = ord.get("total");
    let method: String = ord.get("payment_method");

    let model = match cycle.as_str() {
        "ONE_TIME" | "PERPETUAL" => "PERPETUAL",
        "MONTHLY" => "MONTHLY",
        _ => "YEARLY",
    };

    let (lic_id, license_key): (Uuid, String) = if let Some(existing_id) = renewal_lic_id {
        let existing_key: String = sqlx::query_scalar(
            "UPDATE licenses_subscriptions
             SET status = 'ACTIVE',
                 license_model = $1,
                 valid_until = CASE
                     WHEN $1 = 'MONTHLY' THEN GREATEST(COALESCE(valid_until, NOW()), NOW()) + INTERVAL '1 month'
                     WHEN $1 = 'YEARLY' THEN GREATEST(COALESCE(valid_until, NOW()), NOW()) + INTERVAL '1 year'
                     ELSE NULL
                 END
             WHERE id = $2
             RETURNING license_key"
        )
        .bind(model)
        .bind(existing_id)
        .fetch_one(&mut *tx)
        .await?;
        (existing_id, existing_key)
    } else {
        let prefix = slug.chars().take(4).collect::<String>().to_uppercase();
        let new_key = format!("ZC-{prefix}-2026-{}", &Uuid::new_v4().simple().to_string()[..8].to_uppercase());
        let new_id: Uuid = sqlx::query_scalar(
            "INSERT INTO licenses_subscriptions (organization_id, product_id, license_key, license_model, status, valid_until)
             VALUES ($1, $2, $3, $4, 'ACTIVE', CASE WHEN $4 = 'MONTHLY' THEN NOW() + INTERVAL '1 month' WHEN $4 = 'YEARLY' THEN NOW() + INTERVAL '1 year' ELSE NULL END) RETURNING id"
        ).bind(org_id).bind(prod_id).bind(&new_key).bind(model).fetch_one(&mut *tx).await?;
        (new_id, new_key)
    };

    let inv_num = format!("INV-{}-{}", Utc::now().format("%Y%m"), &Uuid::new_v4().simple().to_string()[..5].to_uppercase());
    let due: NaiveDate = Utc::now().date_naive();
    let desc = if renewal_lic_id.is_some() {
        format!("Perpanjangan Lisensi Resmi {} ({})", prod_name, license_key)
    } else {
        format!("Lisensi Resmi {}", prod_name)
    };
    let inv_id: Uuid = sqlx::query_scalar(
        "INSERT INTO invoices_payments (invoice_number, organization_id, license_id, transaction_type, items, total_amount, status, payment_method, due_date, paid_at)
         VALUES ($1, $2, $3, $4, $5, $6, 'PAID', $7, $8, NOW()) RETURNING id"
    ).bind(&inv_num).bind(org_id).bind(lic_id).bind(model)
     .bind(json!([{ "description": desc, "amount": total }]))
     .bind(total).bind(&method).bind(due).fetch_one(&mut *tx).await?;

    sqlx::query("UPDATE orders SET status = 'COMPLETED', rejection_reason = NULL, invoice_id = $1, license_id = $2, paid_at = NOW() WHERE id = $3")
        .bind(inv_id).bind(lic_id).bind(id).execute(&mut *tx).await?;
    tx.commit().await?;
    Ok(Json(json!({ "success": true, "data": { "invoice_number": inv_num, "license_key": license_key } })))
}
