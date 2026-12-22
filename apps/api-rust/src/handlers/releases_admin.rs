use axum::{extract::State, http::{HeaderMap, StatusCode}, Json};
use serde::{Deserialize, Serialize};
use serde_json::{json, Value};
use sqlx::FromRow;
use uuid::Uuid;
use crate::{auth::require_admin, error::AppError, security::log_admin_action, state::AppState};

#[derive(Serialize, FromRow)]
pub struct AdminReleaseRow {
    pub id: Uuid,
    pub product_slug: String,
    pub product_name: String,
    pub version: String,
    pub platform: String,
    pub download_url: String,
    pub sha256_checksum: String,
    pub release_notes: String,
    pub is_latest: bool,
}

#[derive(Deserialize)]
pub struct UpsertReleaseReq {
    pub product_slug: String,
    pub version: String,
    pub platform: String,
    pub download_url: String,
    pub sha256_checksum: Option<String>,
    pub release_notes: Option<String>,
}

pub async fn list_releases(State(st): State<AppState>, headers: HeaderMap) -> Result<Json<Value>, AppError> {
    require_admin(&headers, &st.admin_secret).map_err(|_| AppError::Unauthorized("Sesi admin tidak valid".into()))?;
    let rows = sqlx::query_as::<_, AdminReleaseRow>(
        "SELECT pr.id, p.slug AS product_slug, p.name AS product_name, pr.version, pr.platform,
                pr.download_url, pr.sha256_checksum, pr.release_notes, pr.is_latest
         FROM product_releases pr JOIN products p ON p.id = pr.product_id
         ORDER BY p.name ASC, pr.created_at DESC"
    ).fetch_all(&st.db).await?;
    Ok(Json(json!({ "success": true, "data": rows })))
}

pub async fn upsert_release(State(st): State<AppState>, headers: HeaderMap, Json(body): Json<UpsertReleaseReq>) -> Result<(StatusCode, Json<Value>), AppError> {
    require_admin(&headers, &st.admin_secret).map_err(|_| AppError::Unauthorized("Sesi admin tidak valid".into()))?;
    let dl_url = body.download_url.trim();
    if body.version.trim().is_empty() || dl_url.is_empty() {
        return Err(AppError::BadRequest("Versi rilis dan URL unduhan wajib diisi".into()));
    }
    if !dl_url.starts_with("https://") {
        return Err(AppError::BadRequest("URL unduhan rilis wajib menggunakan https://".into()));
    }
    let prod_id: Uuid = sqlx::query_scalar("SELECT id FROM products WHERE slug = $1")
        .bind(body.product_slug.trim())
        .fetch_optional(&st.db).await?
        .ok_or_else(|| AppError::NotFound("Produk tidak ditemukan".into()))?;

    let mut tx = st.db.begin().await?;
    sqlx::query("UPDATE product_releases SET is_latest = FALSE WHERE product_id = $1")
        .bind(prod_id).execute(&mut *tx).await?;
    sqlx::query(
        "INSERT INTO product_releases (product_id, version, platform, download_url, sha256_checksum, release_notes, is_latest)
         VALUES ($1, $2, $3, $4, $5, $6, TRUE)
         ON CONFLICT (product_id, version) DO UPDATE SET
           platform = EXCLUDED.platform, download_url = EXCLUDED.download_url,
           sha256_checksum = EXCLUDED.sha256_checksum, release_notes = EXCLUDED.release_notes, is_latest = TRUE"
    )
    .bind(prod_id)
    .bind(body.version.trim())
    .bind(if body.platform.trim().is_empty() { "Windows / Linux / Web" } else { body.platform.trim() })
    .bind(body.download_url.trim())
    .bind(body.sha256_checksum.unwrap_or_else(|| "VERIFIED-STUDIO-BUILD".into()).trim())
    .bind(body.release_notes.unwrap_or_default().trim())
    .execute(&mut *tx).await?;
    tx.commit().await?;
    log_admin_action(&st.db, &headers, &st.admin_email, "UPSERT_RELEASE", &format!("slug={} ver={}", body.product_slug, body.version)).await;

    Ok((StatusCode::CREATED, Json(json!({ "success": true }))))
}
