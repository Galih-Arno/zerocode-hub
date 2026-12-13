use axum::{extract::{Path, State}, http::HeaderMap, Json};
use serde::Deserialize;
use serde_json::{json, Value};
use sqlx::Row;
use uuid::Uuid;
use crate::{
    customer_auth::{hash_password, require_customer, verify_password},
    error::AppError,
    state::AppState,
};

#[derive(Deserialize)]
pub struct ChangePasswordReq {
    pub current_password: String,
    pub new_password: String,
}

pub async fn change_customer_password(
    State(st): State<AppState>,
    headers: HeaderMap,
    Json(body): Json<ChangePasswordReq>,
) -> Result<Json<Value>, AppError> {
    let claims = require_customer(&headers, &st.admin_secret)
        .map_err(|_| AppError::Unauthorized("Sesi pelanggan berakhir, silakan masuk kembali".into()))?;
    if body.new_password.trim().len() < 8 {
        return Err(AppError::BadRequest("Kata sandi baru minimal 8 karakter".into()));
    }
    let row = sqlx::query("SELECT password_hash FROM customer_users WHERE id = $1")
        .bind(claims.user_id).fetch_optional(&st.db).await?
        .ok_or_else(|| AppError::Unauthorized("Akun pelanggan tidak ditemukan".into()))?;
    let stored: String = row.get("password_hash");
    if !verify_password(&body.current_password, &stored) {
        return Err(AppError::BadRequest("Kata sandi saat ini tidak sesuai".into()));
    }
    let new_hash = hash_password(body.new_password.trim());
    sqlx::query("UPDATE customer_users SET password_hash = $1 WHERE id = $2")
        .bind(new_hash).bind(claims.user_id).execute(&st.db).await?;
    Ok(Json(json!({ "success": true })))
}

pub async fn cancel_pending_order(
    State(st): State<AppState>,
    headers: HeaderMap,
    Path(id): Path<Uuid>,
) -> Result<Json<Value>, AppError> {
    let claims = require_customer(&headers, &st.admin_secret)
        .map_err(|_| AppError::Unauthorized("Sesi pelanggan berakhir, silakan masuk kembali".into()))?;
    let res = sqlx::query(
        "DELETE FROM orders WHERE id = $1 AND status = 'PENDING_PAYMENT' AND (organization_id = $2 OR LOWER(pic_email) = LOWER($3))"
    ).bind(id).bind(claims.org_id).bind(&claims.email).execute(&st.db).await?;
    if res.rows_affected() == 0 {
        return Err(AppError::BadRequest("Hanya pesanan berstatus menunggu bukti transfer yang dapat dibatalkan".into()));
    }
    Ok(Json(json!({ "success": true })))
}
