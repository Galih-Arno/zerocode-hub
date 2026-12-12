use axum::{extract::State, http::{HeaderMap, StatusCode}, Json};
use chrono::Utc;
use serde::{Deserialize, Serialize};
use serde_json::{json, Value};
use sqlx::{FromRow, Row};
use uuid::Uuid;
use crate::{
    customer_auth::{hash_password, require_customer, sign_customer_token, verify_password},
    error::AppError,
    models::OrderRow,
    security::check_rate_limit,
    state::AppState,
};

#[derive(Deserialize)]
pub struct CustomerRegisterReq {
    pub org_name: String,
    pub org_type: Option<String>,
    pub full_name: String,
    pub email: String,
    pub phone: String,
    pub password: String,
    pub city: Option<String>,
}

#[derive(Deserialize)]
pub struct CustomerLoginReq {
    pub email: String,
    pub password: String,
}

#[derive(Serialize, FromRow)]
pub struct ReleaseRow {
    pub id: Uuid,
    pub product_slug: String,
    pub product_name: String,
    pub version: String,
    pub platform: String,
    pub download_url: String,
    pub sha256_checksum: String,
    pub release_notes: String,
}

pub async fn register_customer(State(st): State<AppState>, headers: HeaderMap, Json(body): Json<CustomerRegisterReq>) -> Result<(StatusCode, Json<Value>), AppError> {
    check_rate_limit(&headers, "cust_register", 8, 60)?;
    let (org_name, full_name, email, phone) = (body.org_name.trim(), body.full_name.trim(), body.email.trim().to_lowercase(), body.phone.trim());
    if org_name.is_empty() || full_name.is_empty() || !email.contains('@') || body.password.len() < 6 {
        return Err(AppError::BadRequest("Nama institusi, nama PIC, email valid, dan password minimal 6 karakter wajib diisi".into()));
    }

    let exists: bool = sqlx::query_scalar("SELECT EXISTS(SELECT 1 FROM customer_users WHERE LOWER(email) = $1)")
        .bind(&email).fetch_one(&st.db).await?;
    if exists {
        return Err(AppError::BadRequest("Email ini sudah terdaftar. Silakan masuk menggunakan akun Anda.".into()));
    }

    let mut tx = st.db.begin().await?;
    let org_code = format!("ORG-{}", Utc::now().timestamp_millis() % 1_000_000);
    let org_type = body.org_type.unwrap_or_else(|| "COMMERCIAL".into());
    let org_id: Uuid = sqlx::query_scalar(
        "INSERT INTO organizations (code, name, org_type, pic_name, pic_phone, pic_email, city)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         ON CONFLICT (pic_email) DO UPDATE SET name = COALESCE(NULLIF(organizations.name, ''), EXCLUDED.name), pic_name = EXCLUDED.pic_name, pic_phone = EXCLUDED.pic_phone
         RETURNING id"
    ).bind(org_code).bind(org_name).bind(&org_type).bind(full_name).bind(phone).bind(&email)
     .bind(body.city.unwrap_or_else(|| "Indonesia".into())).fetch_one(&mut *tx).await?;

    let pw_hash = hash_password(&body.password);
    let user_id: Uuid = sqlx::query_scalar(
        "INSERT INTO customer_users (organization_id, full_name, email, phone, password_hash) VALUES ($1, $2, $3, $4, $5) RETURNING id"
    ).bind(org_id).bind(full_name).bind(&email).bind(phone).bind(pw_hash).fetch_one(&mut *tx).await?;
    tx.commit().await?;

    let token = sign_customer_token(user_id, org_id, &email, &st.admin_secret);
    Ok((StatusCode::CREATED, Json(json!({
        "success": true,
        "data": { "token": token, "user": { "id": user_id, "org_id": org_id, "org_name": org_name, "full_name": full_name, "email": email, "phone": phone } }
    }))))
}

pub async fn login_customer(State(st): State<AppState>, headers: HeaderMap, Json(body): Json<CustomerLoginReq>) -> Result<Json<Value>, AppError> {
    check_rate_limit(&headers, "cust_login", 10, 60)?;
    let email = body.email.trim().to_lowercase();
    let row = sqlx::query(
        "SELECT u.id, u.organization_id, u.full_name, u.email, u.phone, u.password_hash, u.is_active, o.name AS org_name
         FROM customer_users u JOIN organizations o ON o.id = u.organization_id WHERE LOWER(u.email) = $1"
    ).bind(&email).fetch_optional(&st.db).await?.ok_or_else(|| AppError::Unauthorized("Email atau kata sandi tidak cocok".into()))?;

    if !row.get::<bool, _>("is_active") || !verify_password(&body.password, &row.get::<String, _>("password_hash")) {
        return Err(AppError::Unauthorized("Email atau kata sandi tidak cocok".into()));
    }
    let (user_id, org_id): (Uuid, Uuid) = (row.get("id"), row.get("organization_id"));
    let token = sign_customer_token(user_id, org_id, &email, &st.admin_secret);
    Ok(Json(json!({
        "success": true,
        "data": {
            "token": token,
            "user": { "id": user_id, "org_id": org_id, "org_name": row.get::<String, _>("org_name"), "full_name": row.get::<String, _>("full_name"), "email": email, "phone": row.get::<String, _>("phone") }
        }
    })))
}

pub async fn customer_dashboard(State(st): State<AppState>, headers: HeaderMap) -> Result<Json<Value>, AppError> {
    let claims = require_customer(&headers, &st.admin_secret).map_err(|_| AppError::Unauthorized("Sesi pelanggan berakhir, silakan masuk kembali".into()))?;
    let orders = sqlx::query_as::<_, OrderRow>(
        "SELECT o.id, o.order_number, o.customer_name, o.pic_name, o.pic_phone, o.pic_email, p.slug AS product_slug, p.name AS product_name,
                COALESCE(pp.name, 'Lisensi Resmi') AS plan_name, COALESCE(pp.billing_cycle, 'YEARLY') AS billing_cycle,
                o.subtotal_amount::float8 AS subtotal_amount, o.discount_amount::float8 AS discount_amount, o.total_amount::float8 AS total_amount,
                o.payment_method, o.payment_proof_note, o.proof_image_data, o.sender_bank, o.sender_name, o.rejection_reason, o.renewal_license_id, o.status, inv.invoice_number,
                COALESCE(lic.license_key, rlic.license_key) AS license_key, COALESCE(lic.status, rlic.status) AS license_status,
                COALESCE(lic.valid_until, rlic.valid_until) AS valid_until, o.created_at
         FROM orders o JOIN products p ON p.id = o.product_id LEFT JOIN product_plans pp ON pp.id = o.plan_id
         LEFT JOIN invoices_payments inv ON inv.id = o.invoice_id LEFT JOIN licenses_subscriptions lic ON lic.id = o.license_id
         LEFT JOIN licenses_subscriptions rlic ON rlic.id = o.renewal_license_id
         WHERE o.organization_id = $1 OR LOWER(o.pic_email) = LOWER($2) ORDER BY o.created_at DESC"
    ).bind(claims.org_id).bind(&claims.email).fetch_all(&st.db).await?;

    let releases = sqlx::query_as::<_, ReleaseRow>(
        "SELECT DISTINCT pr.id, p.slug AS product_slug, p.name AS product_name, pr.version, pr.platform, pr.download_url, pr.sha256_checksum, pr.release_notes
         FROM product_releases pr JOIN products p ON p.id = pr.product_id
         JOIN licenses_subscriptions l ON l.product_id = p.id
         WHERE l.organization_id = $1 AND l.status IN ('ACTIVE', 'TRIAL', 'GRACE_PERIOD') AND pr.is_latest = TRUE"
    ).bind(claims.org_id).fetch_all(&st.db).await?;

    Ok(Json(json!({ "success": true, "data": { "orders": orders, "releases": releases } })))
}
