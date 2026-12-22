use axum::{extract::{Path, Query, State}, Json};
use serde::Deserialize;
use serde_json::{json, Value};
use sqlx::Row;
use uuid::Uuid;
use crate::{error::AppError, state::AppState};

#[derive(Deserialize)]
pub struct AddonListQuery {
    pub product_slug: Option<String>,
    pub include_inactive: Option<bool>,
}

fn map_addon_row(r: &sqlx::postgres::PgRow) -> Value {
    json!({
        "id": r.get::<Uuid, _>("id"),
        "product_id": r.get::<Uuid, _>("product_id"),
        "product_slug": r.get::<String, _>("product_slug"),
        "code": r.get::<String, _>("code"),
        "name": r.get::<String, _>("name"),
        "description": r.get::<String, _>("description"),
        "category_tags": r.get::<Value, _>("category_tags"),
        "price_monthly_idr": r.get::<f64, _>("price_monthly_idr"),
        "price_yearly_idr": r.get::<f64, _>("price_yearly_idr"),
        "is_active": r.get::<bool, _>("is_active"),
        "sort_order": r.get::<i32, _>("sort_order"),
    })
}

/// Publik (tanpa login): daftar add-on & sub-kategori untuk satu produk
pub async fn list_product_addons(
    State(st): State<AppState>,
    Path(slug): Path<String>,
) -> Result<Json<Value>, AppError> {
    let prod = sqlx::query(
        "SELECT id, slug, name, category, sub_categories FROM products WHERE LOWER(slug) = LOWER($1)"
    )
    .bind(slug.trim())
    .fetch_optional(&st.db)
    .await?
    .ok_or_else(|| AppError::NotFound("Produk tidak ditemukan".into()))?;

    let prod_id: Uuid = prod.get("id");
    let rows = sqlx::query(
        "SELECT a.id, a.product_id, p.slug AS product_slug, a.code, a.name, a.description,
                a.category_tags, a.price_monthly_idr::float8 AS price_monthly_idr,
                a.price_yearly_idr::float8 AS price_yearly_idr, a.is_active, a.sort_order
         FROM product_addons a
         JOIN products p ON p.id = a.product_id
         WHERE a.product_id = $1 AND a.is_active = TRUE
         ORDER BY a.sort_order ASC, a.name ASC"
    )
    .bind(prod_id)
    .fetch_all(&st.db)
    .await?;

    let addons: Vec<Value> = rows.iter().map(map_addon_row).collect();
    Ok(Json(json!({
        "success": true,
        "data": {
            "product_id": prod_id,
            "product_slug": prod.get::<String, _>("slug"),
            "product_name": prod.get::<String, _>("name"),
            "sub_categories": prod.get::<Value, _>("sub_categories"),
            "addons": addons
        }
    })))
}

/// Publik / Admin: daftar seluruh add-on (opsional filter product_slug)
pub async fn list_all_addons(
    State(st): State<AppState>,
    Query(q): Query<AddonListQuery>,
) -> Result<Json<Value>, AppError> {
    let include_inactive = q.include_inactive.unwrap_or(false);
    let rows = if let Some(slug) = q.product_slug.as_deref().map(str::trim).filter(|s| !s.is_empty()) {
        sqlx::query(
            "SELECT a.id, a.product_id, p.slug AS product_slug, a.code, a.name, a.description,
                    a.category_tags, a.price_monthly_idr::float8 AS price_monthly_idr,
                    a.price_yearly_idr::float8 AS price_yearly_idr, a.is_active, a.sort_order
             FROM product_addons a
             JOIN products p ON p.id = a.product_id
             WHERE LOWER(p.slug) = LOWER($1) AND ($2 OR a.is_active = TRUE)
             ORDER BY a.sort_order ASC, a.name ASC"
        )
        .bind(slug)
        .bind(include_inactive)
        .fetch_all(&st.db)
        .await?
    } else {
        sqlx::query(
            "SELECT a.id, a.product_id, p.slug AS product_slug, a.code, a.name, a.description,
                    a.category_tags, a.price_monthly_idr::float8 AS price_monthly_idr,
                    a.price_yearly_idr::float8 AS price_yearly_idr, a.is_active, a.sort_order
             FROM product_addons a
             JOIN products p ON p.id = a.product_id
             WHERE ($1 OR a.is_active = TRUE)
             ORDER BY p.slug ASC, a.sort_order ASC, a.name ASC"
        )
        .bind(include_inactive)
        .fetch_all(&st.db)
        .await?
    };

    let data: Vec<Value> = rows.iter().map(map_addon_row).collect();
    Ok(Json(json!({ "success": true, "data": data })))
}
