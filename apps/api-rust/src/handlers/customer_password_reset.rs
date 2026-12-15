use axum::{extract::State, http::HeaderMap, Json};
use serde::Deserialize;
use serde_json::{json, Value};
use sqlx::Row;
use uuid::Uuid;
use crate::{
    customer_auth::hash_password,
    error::AppError,
    security::{check_rate_limit, hmac_sha256_hex},
    state::AppState,
};

#[derive(Deserialize)]
pub struct ForgotPasswordReq {
    pub email: String,
}

#[derive(Deserialize)]
pub struct ResetPasswordReq {
    pub email: String,
    pub reset_token: String,
    pub new_password: String,
}

pub async fn request_password_reset(
    State(st): State<AppState>,
    headers: HeaderMap,
    Json(body): Json<ForgotPasswordReq>,
) -> Result<Json<Value>, AppError> {
    check_rate_limit(&headers, "cust_forgot_pw", 5, 60)?;
    let email = body.email.trim().to_lowercase();
    if !email.contains('@') {
        return Err(AppError::BadRequest("Masukkan alamat email yang valid".into()));
    }

    let user_id: Option<Uuid> = sqlx::query_scalar(
        "SELECT id FROM customer_users WHERE LOWER(email) = $1 AND is_active = TRUE LIMIT 1"
    )
    .bind(&email)
    .fetch_optional(&st.db)
    .await?;

    let mut issued_token: Option<String> = None;
    if let Some(uid) = user_id {
        let raw_token = format!("RST-{}", Uuid::new_v4().simple().to_string().chars().take(12).collect::<String>().to_uppercase());
        let token_hash = hmac_sha256_hex(&st.admin_secret, raw_token.as_bytes());

        let mut tx = st.db.begin().await?;
        sqlx::query("DELETE FROM customer_password_resets WHERE user_id = $1 AND used_at IS NULL")
            .bind(uid)
            .execute(&mut *tx)
            .await?;
        sqlx::query(
            "INSERT INTO customer_password_resets (user_id, token_hash, expires_at)
             VALUES ($1, $2, NOW() + INTERVAL '15 minutes')"
        )
        .bind(uid)
        .bind(token_hash)
        .execute(&mut *tx)
        .await?;
        tx.commit().await?;
        issued_token = Some(raw_token);
    }

    Ok(Json(json!({
        "success": true,
        "message": "Jika email terdaftar, kode pemulihan telah dibuat dan berlaku selama 15 menit.",
        "reset_token": issued_token
    })))
}

pub async fn confirm_password_reset(
    State(st): State<AppState>,
    headers: HeaderMap,
    Json(body): Json<ResetPasswordReq>,
) -> Result<Json<Value>, AppError> {
    check_rate_limit(&headers, "cust_reset_pw", 8, 60)?;
    let email = body.email.trim().to_lowercase();
    let raw_token = body.reset_token.trim().to_uppercase();
    if !email.contains('@') || raw_token.is_empty() || body.new_password.len() < 6 {
        return Err(AppError::BadRequest("Email, kode pemulihan, dan kata sandi baru (minimal 6 karakter) wajib diisi".into()));
    }

    let token_hash = hmac_sha256_hex(&st.admin_secret, raw_token.as_bytes());
    let row = sqlx::query(
        "SELECT r.id AS reset_id, u.id AS user_id
         FROM customer_password_resets r
         JOIN customer_users u ON u.id = r.user_id
         WHERE LOWER(u.email) = $1 AND r.token_hash = $2 AND r.used_at IS NULL AND r.expires_at > NOW()
         LIMIT 1"
    )
    .bind(&email)
    .bind(&token_hash)
    .fetch_optional(&st.db)
    .await?
    .ok_or_else(|| AppError::BadRequest("Kode pemulihan tidak valid atau sudah kedaluwarsa (> 15 menit)".into()))?;

    let (reset_id, user_id): (Uuid, Uuid) = (row.get("reset_id"), row.get("user_id"));
    let new_hash = hash_password(&body.new_password);

    let mut tx = st.db.begin().await?;
    sqlx::query("UPDATE customer_users SET password_hash = $1 WHERE id = $2")
        .bind(new_hash)
        .bind(user_id)
        .execute(&mut *tx)
        .await?;
    sqlx::query("UPDATE customer_password_resets SET used_at = NOW() WHERE id = $1")
        .bind(reset_id)
        .execute(&mut *tx)
        .await?;
    tx.commit().await?;

    Ok(Json(json!({
        "success": true,
        "message": "Kata sandi berhasil diperbarui. Silakan masuk menggunakan kata sandi baru Anda."
    })))
}
