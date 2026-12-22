use axum::{extract::{Path, State}, http::HeaderMap, Json};
use serde::Deserialize;
use serde_json::{json, Value};
use uuid::Uuid;
use crate::{auth::require_admin, error::AppError, security::log_admin_action, state::AppState};

#[derive(Deserialize)]
pub struct UpdateInfraReq {
    pub infra_tier: String,
}

pub async fn update_license_infra(
    State(st): State<AppState>,
    headers: HeaderMap,
    Path(id): Path<Uuid>,
    Json(body): Json<UpdateInfraReq>,
) -> Result<Json<Value>, AppError> {
    require_admin(&headers, &st.admin_secret).map_err(|_| AppError::Unauthorized("Sesi tidak valid".into()))?;
    let tier = match body.infra_tier.trim().to_uppercase().as_str() {
        "DEDICATED_1VPS" => "DEDICATED_1VPS",
        _ => "SHARED_VPS",
    };
    sqlx::query("UPDATE licenses_subscriptions SET infra_tier = $1 WHERE id = $2")
        .bind(tier)
        .bind(id)
        .execute(&st.db)
        .await?;
    log_admin_action(&st.db, &headers, &st.admin_email, "UPDATE_LICENSE_INFRA", &format!("id={id} tier={tier}")).await;
    Ok(Json(json!({ "success": true, "data": { "infra_tier": tier } })))
}
