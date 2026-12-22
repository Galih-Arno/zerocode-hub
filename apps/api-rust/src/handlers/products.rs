use axum::{extract::{Path, State}, http::{HeaderMap, StatusCode}, Json};
use serde_json::{json, Value};
use sqlx::Row;
use uuid::Uuid;
use crate::{auth::require_admin, error::AppError, models::{CreateProductReq, UpdateProductReq}, security::log_admin_action, state::AppState};

pub async fn create_product(
    State(st): State<AppState>,
    headers: HeaderMap,
    Json(body): Json<CreateProductReq>,
) -> Result<(StatusCode, Json<Value>), AppError> {
    require_admin(&headers, &st.admin_secret).map_err(|_| AppError::Unauthorized("Sesi tidak valid".into()))?;
    let row = sqlx::query(
        "INSERT INTO products (slug, name, category, tagline, description, demo_url)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING id, slug, name"
    )
    .bind(&body.slug)
    .bind(&body.name)
    .bind(&body.category)
    .bind(&body.tagline)
    .bind(&body.description)
    .bind(&body.demo_url)
    .fetch_one(&st.db)
    .await?;

    log_admin_action(&st.db, &headers, &st.admin_email, "CREATE_PRODUCT", &format!("slug={}", body.slug)).await;
    Ok((StatusCode::CREATED, Json(json!({
        "success": true,
        "data": {
            "id": row.get::<Uuid, _>("id"),
            "slug": row.get::<String, _>("slug"),
            "name": row.get::<String, _>("name")
        }
    }))))
}

pub async fn update_product(
    State(st): State<AppState>,
    headers: HeaderMap,
    Path(id): Path<Uuid>,
    Json(body): Json<UpdateProductReq>,
) -> Result<Json<Value>, AppError> {
    require_admin(&headers, &st.admin_secret).map_err(|_| AppError::Unauthorized("Sesi tidak valid".into()))?;
    sqlx::query(
        "UPDATE products SET name = $1, category = $2, tagline = $3, description = $4, demo_url = $5, is_active = $6 WHERE id = $7"
    )
    .bind(&body.name)
    .bind(&body.category)
    .bind(&body.tagline)
    .bind(&body.description)
    .bind(&body.demo_url)
    .bind(body.is_active)
    .bind(id)
    .execute(&st.db)
    .await?;

    log_admin_action(&st.db, &headers, &st.admin_email, "UPDATE_PRODUCT", &format!("id={id} active={}", body.is_active)).await;
    Ok(Json(json!({ "success": true })))
}
