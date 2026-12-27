use axum::{extract::{Path, State}, http::{HeaderMap, StatusCode}, Json};
use chrono::{DateTime, Utc};
use serde::Serialize;
use serde_json::{json, Value};
use sqlx::{FromRow, Row};
use uuid::Uuid;
use crate::{auth::require_admin, error::AppError, models::{CreateLicenseReq, RenewLicenseReq, UpdateStatusReq}, security::log_admin_action, state::AppState};

#[derive(Serialize, FromRow)]
struct LicenseSeatListRow {
    id: Uuid, org: String, product: String, product_slug: String, model: String,
    status: String, key: String, valid_until: Option<DateTime<Utc>>, max_seats: i32,
    used_seats: i64, active_modules: Value, infra_tier: String,
    provisioning_status: String, instance_url: Option<String>,
}

pub async fn list_licenses(State(st): State<AppState>, headers: HeaderMap) -> Result<Json<Value>, AppError> {
    require_admin(&headers, &st.admin_secret).map_err(|_| AppError::Unauthorized("Sesi tidak valid".into()))?;
    let rows = sqlx::query_as::<_, LicenseSeatListRow>(
        "SELECT l.id, o.name AS org, p.name AS product, p.slug AS product_slug, l.license_model AS model,
                l.status, l.license_key AS key, l.valid_until, COALESCE(l.max_seats, 1) AS max_seats,
                (SELECT COUNT(*) FROM license_activations la WHERE la.license_id = l.id) AS used_seats,
                COALESCE(l.active_modules, '[]'::jsonb) AS active_modules, COALESCE(l.infra_tier, 'SHARED_VPS') AS infra_tier, COALESCE(l.provisioning_status, 'PENDING') AS provisioning_status, l.instance_url
         FROM licenses_subscriptions l JOIN organizations o ON o.id = l.organization_id JOIN products p ON p.id = l.product_id
         ORDER BY l.created_at DESC LIMIT 200"
    ).fetch_all(&st.db).await?;
    Ok(Json(json!({ "success": true, "data": rows })))
}

pub async fn create_license(State(st): State<AppState>, headers: HeaderMap, Json(body): Json<CreateLicenseReq>) -> Result<(StatusCode, Json<Value>), AppError> {
    require_admin(&headers, &st.admin_secret).map_err(|_| AppError::Unauthorized("Sesi tidak valid".into()))?;
    let prod_id: Uuid = sqlx::query_scalar("SELECT id FROM products WHERE slug = $1")
        .bind(&body.product_slug).fetch_optional(&st.db).await?.ok_or_else(|| AppError::NotFound("Produk tidak ditemukan".into()))?;
    let org_code = format!("ORG-{}", Utc::now().timestamp_millis() % 1_000_000);
    let (org_type, pic_name, pic_phone) = (body.org_type.unwrap_or_else(|| "GENERAL".into()), body.pic_name.unwrap_or_else(|| "Admin".into()), body.pic_phone.unwrap_or_else(|| "-".into()));
    let mut tx = st.db.begin().await?;
    let org_id: Uuid = sqlx::query_scalar(
        "INSERT INTO organizations (code, name, org_type, pic_name, pic_phone, pic_email) VALUES ($1, $2, $3, $4, $5, $6)
         ON CONFLICT (pic_email) DO UPDATE SET name = COALESCE(NULLIF(organizations.name, ''), EXCLUDED.name) RETURNING id"
    ).bind(org_code).bind(&body.org_name).bind(org_type).bind(pic_name).bind(pic_phone).bind(&body.pic_email).fetch_one(&mut *tx).await?;
    let prefix = body.product_slug.chars().take(4).collect::<String>().to_uppercase();
    let license_key = format!("ZC-{prefix}-2026-{}", &Uuid::new_v4().simple().to_string()[..8].to_uppercase());
    let model = match body.license_model.trim().to_uppercase().as_str() { "MONTHLY" => "MONTHLY", _ => "YEARLY" };
    let row = sqlx::query(
        "INSERT INTO licenses_subscriptions (organization_id, product_id, license_key, license_model, status, valid_until)
         VALUES ($1, $2, $3, $4, 'ACTIVE', CASE WHEN $4 = 'MONTHLY' THEN NOW() + INTERVAL '1 month' WHEN $4 = 'YEARLY' THEN NOW() + INTERVAL '1 year' ELSE NULL END)
         RETURNING id, license_key"
    ).bind(org_id).bind(prod_id).bind(&license_key).bind(model).fetch_one(&mut *tx).await?;
    tx.commit().await?;
    log_admin_action(&st.db, &headers, &st.admin_email, "CREATE_LICENSE", &format!("Terbit lisensi {license_key} ({})", body.org_name)).await;
    Ok((StatusCode::CREATED, Json(json!({ "success": true, "data": { "id": row.get::<Uuid, _>("id"), "license_key": row.get::<String, _>("license_key") } }))))
}

pub async fn update_license_status(State(st): State<AppState>, headers: HeaderMap, Path(id): Path<Uuid>, Json(body): Json<UpdateStatusReq>) -> Result<Json<Value>, AppError> {
    require_admin(&headers, &st.admin_secret).map_err(|_| AppError::Unauthorized("Sesi tidak valid".into()))?;
    sqlx::query("UPDATE licenses_subscriptions SET status = $1 WHERE id = $2").bind(&body.status).bind(id).execute(&st.db).await?;
    log_admin_action(&st.db, &headers, &st.admin_email, "UPDATE_LICENSE_STATUS", &format!("id={id} status={}", body.status)).await;
    Ok(Json(json!({ "success": true })))
}

pub async fn renew_license(State(st): State<AppState>, headers: HeaderMap, Path(id): Path<Uuid>, Json(body): Json<RenewLicenseReq>) -> Result<Json<Value>, AppError> {
    require_admin(&headers, &st.admin_secret).map_err(|_| AppError::Unauthorized("Sesi tidak valid".into()))?;
    let months = body.months.unwrap_or(12).clamp(1, 60);
    sqlx::query("UPDATE licenses_subscriptions SET status = 'ACTIVE', valid_until = GREATEST(COALESCE(valid_until, NOW()), NOW()) + make_interval(months => $1) WHERE id = $2")
        .bind(months).bind(id).execute(&st.db).await?;
    log_admin_action(&st.db, &headers, &st.admin_email, "RENEW_LICENSE", &format!("id={id} +{months}bln")).await;
    Ok(Json(json!({ "success": true })))
}

#[derive(serde::Deserialize)]
pub struct UpdateModulesReq { pub active_modules: Vec<String> }

pub async fn update_license_modules(State(st): State<AppState>, headers: HeaderMap, Path(id): Path<Uuid>, Json(body): Json<UpdateModulesReq>) -> Result<Json<Value>, AppError> {
    require_admin(&headers, &st.admin_secret).map_err(|_| AppError::Unauthorized("Sesi tidak valid".into()))?;
    let cleaned: Vec<String> = body.active_modules.into_iter().map(|m| m.trim().to_lowercase()).filter(|m| !m.is_empty()).collect();
    sqlx::query("UPDATE licenses_subscriptions SET active_modules = $1 WHERE id = $2")
        .bind(serde_json::to_value(&cleaned).unwrap_or_else(|_| json!([]))).bind(id).execute(&st.db).await?;
    log_admin_action(&st.db, &headers, &st.admin_email, "UPDATE_LICENSE_MODULES", &format!("id={id} modul={}", cleaned.join(","))).await;
    Ok(Json(json!({ "success": true, "data": { "active_modules": cleaned } })))
}
