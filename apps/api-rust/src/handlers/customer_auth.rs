use axum::{extract::State, http::{HeaderMap, StatusCode}, Json};
use chrono::Utc;
use serde::Deserialize;
use serde_json::{json, Value};
use sqlx::Row;
use uuid::Uuid;
use crate::{
    customer_auth::{hash_password, sign_customer_token, verify_password},
    error::AppError,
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

pub async fn register_customer(
    State(st): State<AppState>,
    headers: HeaderMap,
    Json(body): Json<CustomerRegisterReq>,
) -> Result<(StatusCode, Json<Value>), AppError> {
    check_rate_limit(&headers, "cust_register", 8, 60)?;
    let (org_name, full_name, email, phone) = (
        body.org_name.trim(),
        body.full_name.trim(),
        body.email.trim().to_lowercase(),
        body.phone.trim(),
    );
    if org_name.is_empty() || full_name.is_empty() || !email.contains('@') || body.password.len() < 6 {
        return Err(AppError::BadRequest("Nama instansi, nama penanggung jawab, email valid, dan kata sandi minimal 6 karakter wajib diisi".into()));
    }

    let exists: bool = sqlx::query_scalar("SELECT EXISTS(SELECT 1 FROM customer_users WHERE LOWER(email) = $1)")
        .bind(&email).fetch_one(&st.db).await?;
    if exists {
        return Err(AppError::BadRequest("Alamat email ini sudah terdaftar. Silakan masuk menggunakan akun Anda.".into()));
    }

    let mut tx = st.db.begin().await?;
    let org_code = format!("ORG-{}", Utc::now().timestamp_millis() % 1_000_000);
    let org_type = body.org_type.unwrap_or_else(|| "COMMERCIAL".into());
    let city = body.city.unwrap_or_default().trim().to_string();
    let org_id: Uuid = sqlx::query_scalar(
        "INSERT INTO organizations (code, name, org_type, pic_name, pic_phone, pic_email, city)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         ON CONFLICT (pic_email) DO UPDATE SET name = COALESCE(NULLIF(organizations.name, ''), EXCLUDED.name), pic_name = EXCLUDED.pic_name, pic_phone = EXCLUDED.pic_phone
         RETURNING id"
    ).bind(org_code).bind(org_name).bind(&org_type).bind(full_name).bind(phone).bind(&email).bind(&city)
     .fetch_one(&mut *tx).await?;

    let pw_hash = hash_password(&body.password);
    let user_id: Uuid = sqlx::query_scalar(
        "INSERT INTO customer_users (organization_id, full_name, email, phone, password_hash) VALUES ($1, $2, $3, $4, $5) RETURNING id"
    ).bind(org_id).bind(full_name).bind(&email).bind(phone).bind(pw_hash).fetch_one(&mut *tx).await?;
    tx.commit().await?;

    let token = sign_customer_token(user_id, org_id, &email, &st.admin_secret);
    Ok((StatusCode::CREATED, Json(json!({
        "success": true,
        "data": {
            "token": token,
            "user": { "id": user_id, "org_id": org_id, "org_name": org_name, "org_type": org_type, "full_name": full_name, "email": email, "phone": phone, "city": city }
        }
    }))))
}

pub async fn login_customer(
    State(st): State<AppState>,
    headers: HeaderMap,
    Json(body): Json<CustomerLoginReq>,
) -> Result<Json<Value>, AppError> {
    check_rate_limit(&headers, "cust_login", 10, 60)?;
    let email = body.email.trim().to_lowercase();
    let row = sqlx::query(
        "SELECT u.id, u.organization_id, u.full_name, u.email, u.phone, u.password_hash, u.is_active, o.name AS org_name, o.org_type, COALESCE(o.city, '') AS city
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
            "user": {
                "id": user_id, "org_id": org_id, "org_name": row.get::<String, _>("org_name"),
                "org_type": row.get::<String, _>("org_type"), "full_name": row.get::<String, _>("full_name"),
                "email": email, "phone": row.get::<String, _>("phone"), "city": row.get::<String, _>("city")
            }
        }
    })))
}
