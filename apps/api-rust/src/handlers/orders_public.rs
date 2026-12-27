use axum::{extract::{Path, Query, State}, http::{HeaderMap, StatusCode}, Json};
use chrono::Utc;
use serde::Deserialize;
use serde_json::{json, Value};
use sqlx::Row;
use uuid::Uuid;
use crate::{
    customer_auth::require_customer,
    error::AppError,
    models::{CheckoutReq, ConfirmPaymentReq, OrderRow, PortalRenewReq, ProductPlanRow},
    security::check_rate_limit,
    state::AppState,
};

#[derive(Deserialize)]
pub struct PortalQuery { pub email: String, pub code: String }

pub async fn list_plans(State(st): State<AppState>) -> Result<Json<Value>, AppError> {
    let rows = sqlx::query_as::<_, ProductPlanRow>(
        "SELECT pp.id, pp.product_id, p.slug AS product_slug, p.name AS product_name,
                pp.plan_code, pp.name, pp.billing_cycle, pp.price_idr::float8 AS price_idr,
                pp.max_quota, pp.features, pp.is_popular
         FROM product_plans pp JOIN products p ON p.id = pp.product_id
         WHERE pp.is_active = TRUE AND p.is_active = TRUE AND UPPER(pp.billing_cycle) IN ('MONTHLY', 'YEARLY') ORDER BY pp.price_idr ASC"
    ).fetch_all(&st.db).await?;
    Ok(Json(json!({ "success": true, "data": rows })))
}

pub async fn create_checkout(State(st): State<AppState>, headers: HeaderMap, Json(body): Json<CheckoutReq>) -> Result<(StatusCode, Json<Value>), AppError> {
    check_rate_limit(&headers, "public_checkout", 12, 60)?;
    let claims = require_customer(&headers, &st.admin_secret)
        .map_err(|_| AppError::Unauthorized("Silakan daftar atau masuk ke akun pelanggan terlebih dahulu sebelum checkout".into()))?;

    let pending_cnt: i64 = sqlx::query_scalar(
        "SELECT COUNT(*) FROM orders WHERE organization_id = $1 AND status = 'PENDING_PAYMENT'"
    ).bind(claims.org_id).fetch_one(&st.db).await?;
    if pending_cnt >= 2 {
        return Err(AppError::BadRequest("Anda masih memiliki 2 pesanan menunggu pembayaran. Selesaikan atau batalkan salah satu di Portal Pelanggan terlebih dahulu.".into()));
    }

    let plan = sqlx::query("SELECT pp.id, pp.product_id, UPPER(pp.billing_cycle) AS cycle, pp.price_idr::float8 AS price FROM product_plans pp JOIN products p ON p.id = pp.product_id WHERE pp.plan_code = $1 AND pp.is_active = TRUE AND UPPER(pp.billing_cycle) IN ('MONTHLY', 'YEARLY')")
        .bind(body.plan_code.trim()).fetch_optional(&st.db).await?
        .ok_or_else(|| AppError::NotFound("Paket produk tidak ditemukan".into()))?;

    let (plan_id, product_id, cycle, base_price): (Uuid, Uuid, String, f64) =
        (plan.get("id"), plan.get("product_id"), plan.get("cycle"), plan.get("price"));
    let req_modules: Vec<String> = body.selected_modules.unwrap_or_default()
        .into_iter().map(|m| m.trim().to_lowercase()).filter(|m| !m.is_empty()).collect();
    let sel_category = body.selected_category.as_deref().map(str::trim).filter(|s| !s.is_empty()).map(str::to_string);
    let (subtotal, final_modules): (f64, Vec<String>) = if !req_modules.is_empty() {
        let rows = sqlx::query(
            "SELECT code, price_monthly_idr::float8 AS pm, price_yearly_idr::float8 AS py
             FROM product_addons WHERE product_id = $1 AND is_active = TRUE AND LOWER(code) = ANY($2)"
        ).bind(product_id).bind(&req_modules).fetch_all(&st.db).await?;
        if rows.is_empty() {
            return Err(AppError::BadRequest("Add-on yang dipilih tidak valid atau tidak aktif".into()));
        }
        let sum: f64 = rows.iter().map(|r| if cycle == "MONTHLY" { r.get::<f64, _>("pm") } else { r.get::<f64, _>("py") }).sum();
        let valid_codes: Vec<String> = rows.iter().map(|r| r.get::<String, _>("code")).collect();
        (sum, valid_codes)
    } else {
        (base_price, Vec::new())
    };
    let promo = body.promo_code.unwrap_or_default().trim().to_uppercase();
    let discount = match promo.as_str() { "ZEROCODE10" => (subtotal * 0.10).round(), "SEKOLAH2026" => 250_000.0_f64.min(subtotal), _ => 0.0 };
    let total = (subtotal - discount).max(0.0);

    let org = sqlx::query("SELECT name, pic_name, pic_phone, pic_email FROM organizations WHERE id = $1")
        .bind(claims.org_id).fetch_one(&st.db).await?;
    let cust_name = if body.customer_name.trim().is_empty() { org.get::<String, _>("name") } else { body.customer_name.trim().to_string() };
    let pic_name = if body.pic_name.trim().is_empty() { org.get::<String, _>("pic_name") } else { body.pic_name.trim().to_string() };
    let pic_phone = if body.pic_phone.trim().is_empty() { org.get::<String, _>("pic_phone") } else { body.pic_phone.trim().to_string() };

    let order_number = format!("ORD-{}-{}", Utc::now().format("%Y%m"), &Uuid::new_v4().simple().to_string()[..5].to_uppercase());
    sqlx::query("INSERT INTO orders (order_number, organization_id, customer_user_id, product_id, plan_id, customer_name, pic_name, pic_phone, pic_email, promo_code, subtotal_amount, discount_amount, total_amount, payment_method, selected_category, selected_modules) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16)")
        .bind(&order_number).bind(claims.org_id).bind(claims.user_id).bind(product_id).bind(plan_id)
        .bind(&cust_name).bind(&pic_name).bind(&pic_phone).bind(&claims.email)
        .bind(if promo.is_empty() { None } else { Some(promo) }).bind(subtotal).bind(discount).bind(total)
        .bind(body.payment_method.unwrap_or_else(|| "TRANSFER_BANK".into())).bind(&sel_category).bind(json!(final_modules)).execute(&st.db).await?;

    Ok((StatusCode::CREATED, Json(json!({ "success": true, "data": { "order_number": order_number, "subtotal": subtotal, "discount": discount, "total_amount": total, "selected_category": sel_category, "selected_modules": final_modules } }))))
}

pub async fn confirm_payment(State(st): State<AppState>, headers: HeaderMap, Path(order_number): Path<String>, Json(body): Json<ConfirmPaymentReq>) -> Result<Json<Value>, AppError> {
    check_rate_limit(&headers, "confirm_payment", 10, 60)?;
    let claims = require_customer(&headers, &st.admin_secret)
        .map_err(|_| AppError::Unauthorized("Sesi pelanggan tidak valid, silakan masuk kembali".into()))?;
    if body.sender_bank.trim().is_empty() || body.sender_name.trim().is_empty() || body.payment_proof_note.trim().is_empty() {
        return Err(AppError::BadRequest("Bank pengirim, nama pengirim, dan catatan referensi transfer wajib diisi".into()));
    }
    let img = body.proof_image_data.trim();
    if !(img.starts_with("data:image/") || img.starts_with("data:application/pdf")) || img.len() > 6_500_000 {
        return Err(AppError::BadRequest("Unggah file foto/PDF bukti transfer yang valid (maksimal 5 MB)".into()));
    }
    let res = sqlx::query(
        "UPDATE orders SET status = 'VERIFYING', payment_proof_note = $1, sender_bank = $2, sender_name = $3, proof_image_data = $4, rejection_reason = NULL
         WHERE order_number = $5 AND organization_id = $6 AND status IN ('PENDING_PAYMENT', 'REJECTED')"
    ).bind(body.payment_proof_note.trim()).bind(body.sender_bank.trim()).bind(body.sender_name.trim()).bind(img)
     .bind(order_number.trim().to_uppercase()).bind(claims.org_id).execute(&st.db).await?;
    if res.rows_affected() == 0 {
        return Err(AppError::BadRequest("Order tidak ditemukan pada akun Anda atau pembayaran sudah dikonfirmasi".into()));
    }
    Ok(Json(json!({ "success": true })))
}

pub async fn request_portal_renewal(State(st): State<AppState>, headers: HeaderMap, Json(body): Json<PortalRenewReq>) -> Result<(StatusCode, Json<Value>), AppError> {
    check_rate_limit(&headers, "portal_renew", 10, 60)?;
    let claims = require_customer(&headers, &st.admin_secret)
        .map_err(|_| AppError::Unauthorized("Silakan masuk ke akun pelanggan untuk memperpanjang lisensi".into()))?;
    let lic = sqlx::query("SELECT l.id AS lic_id, l.organization_id, l.product_id, l.license_model, o.name AS org_name, o.pic_name, o.pic_phone, o.pic_email FROM licenses_subscriptions l JOIN organizations o ON o.id = l.organization_id WHERE UPPER(l.license_key) = UPPER($1) AND l.organization_id = $2")
        .bind(body.license_key.trim()).bind(claims.org_id).fetch_optional(&st.db).await?
        .ok_or_else(|| AppError::NotFound("Lisensi tidak ditemukan pada akun institusi Anda".into()))?;
    let (lic_id, org_id, prod_id): (Uuid, Uuid, Uuid) = (lic.get("lic_id"), lic.get("organization_id"), lic.get("product_id"));
    let plan = sqlx::query("SELECT id, price_idr::float8 AS price FROM product_plans WHERE plan_code = $1 AND product_id = $2 AND is_active = TRUE AND billing_cycle IN ('MONTHLY', 'YEARLY')")
        .bind(body.plan_code.trim()).bind(prod_id).fetch_optional(&st.db).await?
        .ok_or_else(|| AppError::NotFound("Paket perpanjangan langganan tidak valid".into()))?;
    let (plan_id, total): (Uuid, f64) = (plan.get("id"), plan.get("price"));
    let order_number = format!("RNW-{}-{}", Utc::now().format("%Y%m"), &Uuid::new_v4().simple().to_string()[..5].to_uppercase());
    sqlx::query("INSERT INTO orders (order_number, organization_id, customer_user_id, product_id, plan_id, renewal_license_id, customer_name, pic_name, pic_phone, pic_email, subtotal_amount, discount_amount, total_amount, payment_method) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,0,$11,$12)")
        .bind(&order_number).bind(org_id).bind(claims.user_id).bind(prod_id).bind(plan_id).bind(lic_id)
        .bind(lic.get::<String, _>("org_name")).bind(lic.get::<String, _>("pic_name")).bind(lic.get::<String, _>("pic_phone")).bind(lic.get::<String, _>("pic_email"))
        .bind(total).bind(body.payment_method.unwrap_or_else(|| "TRANSFER_BANK".into())).execute(&st.db).await?;
    Ok((StatusCode::CREATED, Json(json!({ "success": true, "data": { "order_number": order_number, "total_amount": total } }))))
}

pub async fn portal_lookup(State(st): State<AppState>, headers: HeaderMap, Query(q): Query<PortalQuery>) -> Result<Json<Value>, AppError> {
    check_rate_limit(&headers, "portal_lookup", 30, 60)?;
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
         LEFT JOIN licenses_subscriptions rlic ON rlic.id = o.renewal_license_id
         WHERE LOWER(o.pic_email) = LOWER($1) AND (UPPER(o.order_number) = UPPER($2) OR UPPER(COALESCE(lic.license_key, '')) = UPPER($2) OR UPPER(COALESCE(rlic.license_key, '')) = UPPER($2))
         ORDER BY o.created_at DESC"
    ).bind(q.email.trim()).bind(q.code.trim()).fetch_all(&st.db).await?;
    Ok(Json(json!({ "success": true, "data": rows })))
}
