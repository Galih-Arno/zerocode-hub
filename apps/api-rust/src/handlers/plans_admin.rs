use axum::{extract::{Path, State}, http::HeaderMap, Json};
use serde_json::{json, Value};
use uuid::Uuid;
use crate::{auth::require_admin, error::AppError, models::UpsertPlanReq, security::log_admin_action, state::AppState};

pub async fn upsert_plan(State(st): State<AppState>, headers: HeaderMap, Json(body): Json<UpsertPlanReq>) -> Result<Json<Value>, AppError> {
    require_admin(&headers, &st.admin_secret).map_err(|_| AppError::Unauthorized("Sesi tidak valid".into()))?;
    let prod_id: Uuid = sqlx::query_scalar("SELECT id FROM products WHERE slug = $1")
        .bind(body.product_slug.trim()).fetch_optional(&st.db).await?
        .ok_or_else(|| AppError::NotFound("Produk tidak ditemukan".into()))?;

    sqlx::query(
        "INSERT INTO product_plans (product_id, plan_code, name, billing_cycle, price_idr, is_popular, is_active)
         VALUES ($1, $2, $3, $4, $5, $6, TRUE)
         ON CONFLICT (plan_code) DO UPDATE SET name = EXCLUDED.name, billing_cycle = EXCLUDED.billing_cycle, price_idr = EXCLUDED.price_idr, is_popular = EXCLUDED.is_popular, is_active = TRUE"
    ).bind(prod_id).bind(body.plan_code.trim().to_uppercase()).bind(body.name.trim())
     .bind(body.billing_cycle.trim().to_uppercase()).bind(body.price_idr).bind(body.is_popular)
     .execute(&st.db).await?;
    log_admin_action(&st.db, &headers, &st.admin_email, "UPSERT_PLAN", &format!("slug={} code={}", body.product_slug, body.plan_code)).await;
    Ok(Json(json!({ "success": true })))
}

pub async fn delete_plan(State(st): State<AppState>, headers: HeaderMap, Path(id): Path<Uuid>) -> Result<Json<Value>, AppError> {
    require_admin(&headers, &st.admin_secret).map_err(|_| AppError::Unauthorized("Sesi tidak valid".into()))?;
    sqlx::query("DELETE FROM product_plans WHERE id = $1").bind(id).execute(&st.db).await?;
    log_admin_action(&st.db, &headers, &st.admin_email, "DELETE_PLAN", &format!("id={id}")).await;
    Ok(Json(json!({ "success": true })))
}
