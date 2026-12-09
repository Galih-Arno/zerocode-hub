use axum::{extract::State, http::{HeaderMap, StatusCode}, Json};
use chrono::{DateTime, Utc};
use serde_json::{json, Value};
use sqlx::Row;
use crate::{models::ProductRow, state::AppState};

pub async fn health(State(st): State<AppState>) -> Json<Value> {
    Json(json!({
        "ok": true,
        "service": "zerocode-hub-api-rust",
        "mode": if st.is_neon { "neon-cloud" } else { "local-pg" }
    }))
}

pub async fn list_products(State(st): State<AppState>) -> Result<Json<Value>, StatusCode> {
    let rows = sqlx::query_as::<_, ProductRow>(
        "SELECT id, slug, name, category, tagline, description, demo_url, pricing_models
         FROM products WHERE is_active = TRUE ORDER BY created_at ASC"
    )
    .fetch_all(&st.db)
    .await
    .map_err(|_| StatusCode::INTERNAL_SERVER_ERROR)?;

    Ok(Json(json!({ "success": true, "data": rows })))
}

pub async fn verify_license(
    State(st): State<AppState>,
    headers: HeaderMap,
) -> (StatusCode, Json<Value>) {
    let key = headers
        .get("x-license-key")
        .and_then(|v| v.to_str().ok())
        .map(str::trim)
        .unwrap_or("");
    if key.is_empty() {
        return (StatusCode::BAD_REQUEST, Json(json!({ "valid": false, "message": "Header X-License-Key wajib diisi" })));
    }

    let row = sqlx::query(
        "SELECT l.license_model, l.status, l.valid_until, l.maintenance_until, l.max_quota,
                p.slug AS product_slug, o.name AS organization_name
         FROM licenses_subscriptions l
         JOIN products p ON p.id = l.product_id
         JOIN organizations o ON o.id = l.organization_id
         WHERE l.license_key = $1 LIMIT 1"
    )
    .bind(key)
    .fetch_optional(&st.db)
    .await;

    let Ok(Some(lic)) = row else {
        return (StatusCode::NOT_FOUND, Json(json!({ "valid": false, "message": "Kunci lisensi tidak terdaftar" })));
    };

    let _ = sqlx::query("UPDATE licenses_subscriptions SET last_verified_at = NOW() WHERE license_key = $1")
        .bind(key)
        .execute(&st.db)
        .await;

    let status: String = lic.get("status");
    let valid = matches!(status.as_str(), "TRIAL" | "ACTIVE" | "GRACE_PERIOD" | "READ_ONLY");
    (StatusCode::OK, Json(json!({
        "valid": valid,
        "product_slug": lic.get::<String, _>("product_slug"),
        "organization_name": lic.get::<String, _>("organization_name"),
        "license_model": lic.get::<String, _>("license_model"),
        "status": status,
        "valid_until": lic.get::<Option<DateTime<Utc>>, _>("valid_until"),
        "maintenance_until": lic.get::<Option<DateTime<Utc>>, _>("maintenance_until"),
        "offline_grace_days": 14,
        "max_quota": lic.get::<Value, _>("max_quota")
    })))
}
