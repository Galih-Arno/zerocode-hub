use axum::{extract::State, http::{HeaderMap, StatusCode}, Json};
use serde_json::{json, Value};
use sqlx::Row;
use crate::{handlers::public_verify::run_verify_license, models::ProductRow, security::check_rate_limit, state::AppState};

pub async fn health() -> Json<Value> {
    Json(json!({ "ok": true, "service": "zerocode-hub-api" }))
}

pub async fn list_products(State(st): State<AppState>) -> Result<Json<Value>, StatusCode> {
    let rows = sqlx::query_as::<_, ProductRow>(
        "SELECT id, slug, name, category, tagline, description, demo_url, pricing_models
         FROM products WHERE is_active = TRUE ORDER BY created_at ASC"
    ).fetch_all(&st.db).await.map_err(|_| StatusCode::INTERNAL_SERVER_ERROR)?;
    Ok(Json(json!({ "success": true, "data": rows })))
}

pub async fn get_public_settings(State(st): State<AppState>) -> Json<Value> {
    let row = sqlx::query("SELECT admin_whatsapp, admin_telegram FROM studio_settings WHERE id = 1")
        .fetch_optional(&st.db)
        .await
        .ok()
        .flatten();
    let wa = row.as_ref().map(|r| r.get::<String, _>("admin_whatsapp")).unwrap_or_else(|| "6281200000000".into());
    let tg = row.as_ref().map(|r| r.get::<String, _>("admin_telegram")).unwrap_or_else(|| "zerocode_studio".into());
    Json(json!({ "success": true, "data": { "admin_whatsapp": wa, "admin_telegram": tg } }))
}

pub async fn verify_license(State(st): State<AppState>, headers: HeaderMap) -> (StatusCode, Json<Value>) {
    if check_rate_limit(&headers, "license_verify", 30, 60).is_err() {
        return (
            StatusCode::TOO_MANY_REQUESTS,
            Json(json!({ "valid": false, "error": "Terlalu banyak permintaan verifikasi. Coba lagi sebentar." })),
        );
    }
    run_verify_license(&st, &headers).await
}
