use axum::{extract::State, http::HeaderMap, Json};
use serde::Deserialize;
use serde_json::{json, Value};
use crate::{auth::require_admin, error::AppError, security::log_admin_action, state::AppState};

#[derive(Deserialize)]
pub struct UpdateStudioSettingsReq {
    pub admin_whatsapp: String,
    pub admin_telegram: String,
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
