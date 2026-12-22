use axum::{extract::{Path, State}, http::{HeaderMap, StatusCode}, Json};
use serde::Deserialize;
use serde_json::{json, Value};
use sqlx::Row;
use uuid::Uuid;
use crate::{auth::require_admin, error::AppError, security::log_admin_action, state::AppState};

#[derive(Deserialize)]
pub struct CreateAddonReq {
    pub code: String, pub name: String, pub description: Option<String>,
    pub category_tags: Option<Value>, pub price_monthly_idr: f64,
    pub price_yearly_idr: f64, pub sort_order: Option<i32>,
}

#[derive(Deserialize)]
pub struct UpdateAddonReq {
    pub name: Option<String>, pub description: Option<String>, pub category_tags: Option<Value>,
    pub price_monthly_idr: Option<f64>, pub price_yearly_idr: Option<f64>,
    pub is_active: Option<bool>, pub sort_order: Option<i32>,
}

#[derive(Deserialize)]
pub struct UpdateCategoriesReq { pub sub_categories: Value }

pub async fn create_addon(State(st): State<AppState>, headers: HeaderMap, Path(product_id): Path<Uuid>, Json(body): Json<CreateAddonReq>) -> Result<(StatusCode, Json<Value>), AppError> {
    require_admin(&headers, &st.admin_secret).map_err(|_| AppError::Unauthorized("Sesi admin tidak valid".into()))?;
    let code = body.code.trim().to_lowercase().replace(' ', "_");
    let name = body.name.trim();
    if code.is_empty() || name.is_empty() { return Err(AppError::BadRequest("Kode dan nama add-on wajib diisi".into())); }
    if body.price_monthly_idr < 0.0 || body.price_yearly_idr < 0.0 { return Err(AppError::BadRequest("Harga add-on tidak boleh negatif".into())); }
    let id: Uuid = sqlx::query_scalar(
        "INSERT INTO product_addons (product_id, code, name, description, category_tags, price_monthly_idr, price_yearly_idr, sort_order)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id"
    ).bind(product_id).bind(&code).bind(name).bind(body.description.unwrap_or_default().trim())
     .bind(body.category_tags.unwrap_or_else(|| json!([]))).bind(body.price_monthly_idr)
     .bind(body.price_yearly_idr).bind(body.sort_order.unwrap_or(50)).fetch_one(&st.db).await?;
    log_admin_action(&st.db, &headers, &st.admin_email, "CREATE_ADDON", &format!("product={product_id} code={code} id={id}")).await;
    Ok((StatusCode::CREATED, Json(json!({ "success": true, "data": { "id": id, "code": code } }))))
}

pub async fn update_addon(State(st): State<AppState>, headers: HeaderMap, Path(id): Path<Uuid>, Json(body): Json<UpdateAddonReq>) -> Result<Json<Value>, AppError> {
    require_admin(&headers, &st.admin_secret).map_err(|_| AppError::Unauthorized("Sesi admin tidak valid".into()))?;
    let existing = sqlx::query(
        "SELECT name, description, category_tags, price_monthly_idr::float8 AS pm, price_yearly_idr::float8 AS py, is_active, sort_order
         FROM product_addons WHERE id = $1"
    ).bind(id).fetch_optional(&st.db).await?.ok_or_else(|| AppError::NotFound("Add-on tidak ditemukan".into()))?;
    let name = body.name.unwrap_or_else(|| existing.get("name"));
    let desc = body.description.unwrap_or_else(|| existing.get("description"));
    let tags = body.category_tags.unwrap_or_else(|| existing.get("category_tags"));
    let pm = body.price_monthly_idr.unwrap_or_else(|| existing.get("pm")).max(0.0);
    let py = body.price_yearly_idr.unwrap_or_else(|| existing.get("py")).max(0.0);
    let is_active = body.is_active.unwrap_or_else(|| existing.get("is_active"));
    let sort_order = body.sort_order.unwrap_or_else(|| existing.get("sort_order"));
    sqlx::query(
        "UPDATE product_addons SET name = $1, description = $2, category_tags = $3, price_monthly_idr = $4,
         price_yearly_idr = $5, is_active = $6, sort_order = $7, updated_at = NOW() WHERE id = $8"
    ).bind(name.trim()).bind(desc.trim()).bind(tags).bind(pm).bind(py).bind(is_active).bind(sort_order).bind(id).execute(&st.db).await?;
    log_admin_action(&st.db, &headers, &st.admin_email, "UPDATE_ADDON", &format!("id={id} active={is_active} pm={pm} py={py}")).await;
    Ok(Json(json!({ "success": true })))
}

pub async fn delete_addon(State(st): State<AppState>, headers: HeaderMap, Path(id): Path<Uuid>) -> Result<Json<Value>, AppError> {
    require_admin(&headers, &st.admin_secret).map_err(|_| AppError::Unauthorized("Sesi admin tidak valid".into()))?;
    sqlx::query("DELETE FROM product_addons WHERE id = $1").bind(id).execute(&st.db).await?;
    log_admin_action(&st.db, &headers, &st.admin_email, "DELETE_ADDON", &format!("id={id}")).await;
    Ok(Json(json!({ "success": true })))
}

pub async fn update_product_categories(State(st): State<AppState>, headers: HeaderMap, Path(product_id): Path<Uuid>, Json(body): Json<UpdateCategoriesReq>) -> Result<Json<Value>, AppError> {
    require_admin(&headers, &st.admin_secret).map_err(|_| AppError::Unauthorized("Sesi admin tidak valid".into()))?;
    sqlx::query("UPDATE products SET sub_categories = $1 WHERE id = $2").bind(body.sub_categories).bind(product_id).execute(&st.db).await?;
    log_admin_action(&st.db, &headers, &st.admin_email, "UPDATE_PRODUCT_CATEGORIES", &format!("product_id={product_id}")).await;
    Ok(Json(json!({ "success": true })))
}
