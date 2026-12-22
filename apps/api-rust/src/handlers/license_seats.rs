use axum::{extract::{Path, State}, http::HeaderMap, Json};
use chrono::{DateTime, Utc};
use serde::Serialize;
use serde_json::{json, Value};
use sqlx::FromRow;
use uuid::Uuid;
use crate::{auth::require_admin, customer_auth::require_customer, error::AppError, security::log_admin_action, state::AppState};

#[derive(Serialize, FromRow)]
pub struct DeviceSeatRow {
    pub id: Uuid,
    pub license_id: Uuid,
    pub machine_id: String,
    pub device_name: String,
    pub activated_at: DateTime<Utc>,
    pub last_seen_at: DateTime<Utc>,
}

pub async fn fetch_org_device_seats(db: &sqlx::PgPool, org_id: Uuid) -> Result<Vec<DeviceSeatRow>, sqlx::Error> {
    sqlx::query_as::<_, DeviceSeatRow>(
        "SELECT la.id, la.license_id, la.machine_id, la.device_name, la.activated_at, la.last_seen_at
         FROM license_activations la
         JOIN licenses_subscriptions l ON l.id = la.license_id
         WHERE l.organization_id = $1
         ORDER BY la.last_seen_at DESC"
    )
    .bind(org_id)
    .fetch_all(db)
    .await
}

pub async fn customer_reset_license_seats(
    State(st): State<AppState>,
    headers: HeaderMap,
    Path(license_id): Path<Uuid>,
) -> Result<Json<Value>, AppError> {
    let claims = require_customer(&headers, &st.admin_secret)
        .map_err(|_| AppError::Unauthorized("Sesi pelanggan berakhir, silakan masuk kembali".into()))?;

    let owned: bool = sqlx::query_scalar(
        "SELECT EXISTS(SELECT 1 FROM licenses_subscriptions WHERE id = $1 AND organization_id = $2)"
    )
    .bind(license_id)
    .bind(claims.org_id)
    .fetch_one(&st.db)
    .await?;

    if !owned {
        return Err(AppError::NotFound("Lisensi tidak ditemukan pada akun instansi Anda".into()));
    }

    let deleted = sqlx::query("DELETE FROM license_activations WHERE license_id = $1")
        .bind(license_id)
        .execute(&st.db)
        .await?
        .rows_affected();

    Ok(Json(json!({
        "success": true,
        "deleted_seats": deleted,
        "message": "Slot aktivasi perangkat berhasil direset. Silakan aktivasi ulang pada perangkat baru."
    })))
}

pub async fn admin_reset_license_seats(
    State(st): State<AppState>,
    headers: HeaderMap,
    Path(license_id): Path<Uuid>,
) -> Result<Json<Value>, AppError> {
    require_admin(&headers, &st.admin_secret)
        .map_err(|_| AppError::Unauthorized("Sesi admin tidak valid".into()))?;

    let deleted = sqlx::query("DELETE FROM license_activations WHERE license_id = $1")
        .bind(license_id)
        .execute(&st.db)
        .await?
        .rows_affected();

    log_admin_action(&st.db, &headers, &st.admin_email, "ADMIN_RESET_SEATS", &format!("license_id={license_id} deleted={deleted}")).await;
    Ok(Json(json!({
        "success": true,
        "deleted_seats": deleted
    })))
}
