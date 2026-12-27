use axum::{extract::State, http::HeaderMap, Json};
use serde::Deserialize;
use serde_json::{json, Value};
use sqlx::Row;
use uuid::Uuid;
use crate::{customer_auth::require_customer, error::AppError, models::OrderRow, state::AppState};
use super::license_seats::fetch_org_device_seats;

pub use super::customer_portal_actions::{cancel_pending_order, change_customer_password};

#[derive(Deserialize)]
pub struct UpdateProfileReq {
    pub org_name: String,
    pub org_type: String,
    pub full_name: String,
    pub phone: String,
    pub city: String,
}

pub async fn customer_dashboard(State(st): State<AppState>, headers: HeaderMap) -> Result<Json<Value>, AppError> {
    let claims = require_customer(&headers, &st.admin_secret)
        .map_err(|_| AppError::Unauthorized("Sesi pelanggan berakhir, silakan masuk kembali".into()))?;

    let prof = sqlx::query(
        "SELECT u.id, u.organization_id, u.full_name, u.email, u.phone, o.name AS org_name, o.org_type, COALESCE(o.city, '') AS city
         FROM customer_users u JOIN organizations o ON o.id = u.organization_id WHERE u.id = $1"
    ).bind(claims.user_id).fetch_optional(&st.db).await?
     .ok_or_else(|| AppError::Unauthorized("Akun pelanggan tidak ditemukan".into()))?;

    let orders = sqlx::query_as::<_, OrderRow>(
        "SELECT o.id, o.order_number, o.customer_name, o.pic_name, o.pic_phone, o.pic_email,
                p.slug AS product_slug, p.name AS product_name,
                COALESCE(pp.name, 'Lisensi Resmi') AS plan_name, COALESCE(pp.billing_cycle, 'YEARLY') AS billing_cycle,
                o.subtotal_amount::float8 AS subtotal_amount, o.discount_amount::float8 AS discount_amount,
                o.total_amount::float8 AS total_amount, o.payment_method, o.payment_proof_note,
                o.proof_image_data, o.sender_bank, o.sender_name, o.rejection_reason, o.renewal_license_id,
                o.status, inv.invoice_number,
                COALESCE(lic.license_key, rlic.license_key) AS license_key,
                COALESCE(lic.status, rlic.status) AS license_status,
                COALESCE(lic.valid_until, rlic.valid_until) AS valid_until,
            COALESCE(lic.provisioning_status, rlic.provisioning_status) AS provisioning_status,
            COALESCE(lic.instance_url, rlic.instance_url) AS instance_url, COALESCE(lic.active_modules, rlic.active_modules, '[]'::jsonb) AS active_modules, o.selected_category, COALESCE(o.selected_modules, '[]'::jsonb) AS selected_modules, o.created_at
         FROM orders o
         JOIN products p ON p.id = o.product_id
         LEFT JOIN product_plans pp ON pp.id = o.plan_id
         LEFT JOIN invoices_payments inv ON inv.id = o.invoice_id
         LEFT JOIN licenses_subscriptions lic ON lic.id = o.license_id
         LEFT JOIN licenses_subscriptions rlic ON rlic.id = o.renewal_license_id
         WHERE o.organization_id = $1 OR LOWER(o.pic_email) = LOWER($2)
         ORDER BY o.created_at DESC"
    ).bind(claims.org_id).bind(&claims.email).fetch_all(&st.db).await?;
    let license_quotas: Vec<Value> = sqlx::query(
        "SELECT id, license_key, COALESCE(max_seats, 1) AS max_seats FROM licenses_subscriptions WHERE organization_id = $1"
    ).bind(claims.org_id).fetch_all(&st.db).await?.into_iter().map(|r| json!({
        "license_id": r.get::<Uuid, _>("id"),
        "license_key": r.get::<String, _>("license_key"),
        "max_seats": r.get::<i32, _>("max_seats"),
    })).collect();

    let device_seats = fetch_org_device_seats(&st.db, claims.org_id).await?;

    let profile = json!({
        "id": prof.get::<Uuid, _>("id"), "org_id": prof.get::<Uuid, _>("organization_id"),
        "org_name": prof.get::<String, _>("org_name"), "org_type": prof.get::<String, _>("org_type"),
        "full_name": prof.get::<String, _>("full_name"), "email": prof.get::<String, _>("email"),
        "phone": prof.get::<String, _>("phone"), "city": prof.get::<String, _>("city"),
    });

    Ok(Json(json!({ "success": true, "data": {
        "profile": profile, "orders": orders,
        "license_quotas": license_quotas, "device_seats": device_seats
    } })))
}

pub async fn update_customer_profile(
    State(st): State<AppState>,
    headers: HeaderMap,
    Json(body): Json<UpdateProfileReq>,
) -> Result<Json<Value>, AppError> {
    let claims = require_customer(&headers, &st.admin_secret)
        .map_err(|_| AppError::Unauthorized("Sesi pelanggan berakhir, silakan masuk kembali".into()))?;
    let (org_name, full_name, phone, city) = (body.org_name.trim(), body.full_name.trim(), body.phone.trim(), body.city.trim());
    if org_name.is_empty() || full_name.is_empty() || phone.is_empty() {
        return Err(AppError::BadRequest("Nama instansi, nama penanggung jawab, dan nomor WhatsApp wajib diisi".into()));
    }
    let org_type = match body.org_type.trim().to_uppercase().as_str() {
        "SCHOOL" | "CORPORATE" | "COMMERCIAL" => body.org_type.trim().to_uppercase(),
        _ => "COMMERCIAL".into(),
    };
    let mut tx = st.db.begin().await?;
    sqlx::query("UPDATE organizations SET name = $1, org_type = $2, pic_name = $3, pic_phone = $4, city = $5 WHERE id = $6")
        .bind(org_name).bind(&org_type).bind(full_name).bind(phone).bind(city).bind(claims.org_id).execute(&mut *tx).await?;
    sqlx::query("UPDATE customer_users SET full_name = $1, phone = $2 WHERE id = $3")
        .bind(full_name).bind(phone).bind(claims.user_id).execute(&mut *tx).await?;
    tx.commit().await?;

    Ok(Json(json!({ "success": true, "data": {
        "id": claims.user_id, "org_id": claims.org_id, "org_name": org_name,
        "org_type": org_type, "full_name": full_name, "email": claims.email, "phone": phone, "city": city
    } })))
}
