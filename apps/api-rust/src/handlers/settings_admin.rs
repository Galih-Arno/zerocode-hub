use argon2::{password_hash::{rand_core::OsRng, PasswordHasher, SaltString}, Argon2};
use axum::{extract::State, http::HeaderMap, Json};
use serde::Deserialize;
use serde_json::{json, Value};
use crate::{auth::require_admin, error::AppError, handlers::auth::verify_admin_password, security::log_admin_action, state::AppState};

#[derive(Deserialize)]
pub struct UpdateStudioSettingsReq {
    pub admin_whatsapp: String,
    pub admin_telegram: String,
}

#[derive(Deserialize)]
pub struct ChangeAdminPasswordReq {
    pub current_password: String,
    pub new_password: String,
}

fn sanitize_wa(raw: &str) -> String {
    let digits: String = raw.chars().filter(|c| c.is_ascii_digit()).collect();
    if let Some(rest) = digits.strip_prefix('0') {
        format!("62{rest}")
    } else {
        digits
    }
}

pub async fn update_studio_settings(
    State(st): State<AppState>,
    headers: HeaderMap,
    Json(body): Json<UpdateStudioSettingsReq>,
) -> Result<Json<Value>, AppError> {
    require_admin(&headers, &st.admin_secret)
        .map_err(|_| AppError::Unauthorized("Sesi admin tidak valid".into()))?;

    let wa = sanitize_wa(body.admin_whatsapp.trim());
    let tg = body.admin_telegram.trim().trim_start_matches('@').to_string();
    if wa.len() < 8 {
        return Err(AppError::BadRequest("Nomor WhatsApp admin minimal 8 digit angka".into()));
    }
    if tg.len() < 3 {
        return Err(AppError::BadRequest("Username Telegram admin minimal 3 karakter".into()));
    }

    sqlx::query(
        "INSERT INTO studio_settings (id, admin_whatsapp, admin_telegram, updated_at)
         VALUES (1, $1, $2, NOW())
         ON CONFLICT (id) DO UPDATE SET admin_whatsapp = $1, admin_telegram = $2, updated_at = NOW()"
    )
    .bind(&wa)
    .bind(&tg)
    .execute(&st.db)
    .await?;

    log_admin_action(&st.db, &headers, &st.admin_email, "UPDATE_STUDIO_SETTINGS", &format!("wa={wa} tg={tg}")).await;
    Ok(Json(json!({ "success": true, "data": { "admin_whatsapp": wa, "admin_telegram": tg } })))
}

pub async fn change_admin_password(
    State(st): State<AppState>,
    headers: HeaderMap,
    Json(body): Json<ChangeAdminPasswordReq>,
) -> Result<Json<Value>, AppError> {
    require_admin(&headers, &st.admin_secret)
        .map_err(|_| AppError::Unauthorized("Sesi admin tidak valid".into()))?;

    let new_pwd = body.new_password.trim();
    if new_pwd.len() < 12 {
        return Err(AppError::BadRequest("Kata sandi baru minimal 12 karakter".into()));
    }

    let db_hash: Option<String> = sqlx::query_scalar(
        "SELECT admin_password_hash FROM studio_settings WHERE id = 1"
    )
    .fetch_optional(&st.db)
    .await?
    .flatten();

    if !verify_admin_password(&body.current_password, db_hash.as_deref(), &st.admin_password) {
        return Err(AppError::Unauthorized("Kata sandi saat ini tidak sesuai".into()));
    }

    let salt = SaltString::generate(&mut OsRng);
    let hash = Argon2::default()
        .hash_password(new_pwd.as_bytes(), &salt)
        .map_err(|_| AppError::Internal("Gagal mengenkripsi kata sandi baru".into()))?
        .to_string();

    sqlx::query(
        "UPDATE studio_settings SET admin_password_hash = $1, updated_at = NOW() WHERE id = 1"
    )
    .bind(&hash)
    .execute(&st.db)
    .await?;

    log_admin_action(&st.db, &headers, &st.admin_email, "CHANGE_ADMIN_PASSWORD", "Kata sandi admin diperbarui via Studio").await;
    Ok(Json(json!({ "success": true })))
}
