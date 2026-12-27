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

#[derive(Deserialize)]
pub struct UpdateProvisioningReq {
    pub provisioning_status: String,
    pub instance_url: Option<String>,
}

pub async fn update_license_provisioning(
    State(st): State<AppState>,
    headers: HeaderMap,
    Path(id): Path<Uuid>,
    Json(body): Json<UpdateProvisioningReq>,
) -> Result<Json<Value>, AppError> {
    require_admin(&headers, &st.admin_secret).map_err(|_| AppError::Unauthorized("Sesi tidak valid".into()))?;
    let status = match body.provisioning_status.trim().to_uppercase().as_str() {
        "PROVISIONING" => "PROVISIONING",
        "READY" => "READY",
        _ => "PENDING",
    };
    let clean_url: Option<String> = body.instance_url.map(|u| u.trim().to_string()).filter(|u| !u.is_empty());
    sqlx::query("UPDATE licenses_subscriptions SET provisioning_status = $1, instance_url = $2 WHERE id = $3")
        .bind(status).bind(&clean_url).bind(id).execute(&st.db).await?;
    log_admin_action(
        &st.db, &headers, &st.admin_email, "UPDATE_LICENSE_PROVISIONING",
        &format!("id={id} prov={status} url={}", clean_url.as_deref().unwrap_or("-")),
    ).await;
    Ok(Json(json!({ "success": true, "data": { "provisioning_status": status, "instance_url": clean_url } })))
}
