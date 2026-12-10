use crate::models::{CreateProductReq, UpdateProductReq};
use axum::{extract::{Path, State}, http::{HeaderMap, StatusCode}, Json};
use chrono::Utc;
use serde_json::{json, Value};
use sqlx::Row;
use uuid::Uuid;
use crate::{auth::{require_admin, sign_token}, models::{CreateLicenseReq, LicenseListRow, LoginReq, UpdateStatusReq}, state::AppState};

pub async fn login(State(st): State<AppState>, Json(body): Json<LoginReq>) -> (StatusCode, Json<Value>) {
    if body.email.trim().to_lowercase() != st.admin_email.to_lowercase() || body.password != st.admin_password {
        return (StatusCode::UNAUTHORIZED, Json(json!({ "success": false, "message": "Email atau kata sandi admin salah" })));
    }
    let token = sign_token(&st.admin_email, &st.admin_secret);
    (StatusCode::OK, Json(json!({ "success": true, "token": token, "email": st.admin_email })))
}

pub async fn list_licenses(State(st): State<AppState>, headers: HeaderMap) -> Result<Json<Value>, StatusCode> {
    require_admin(&headers, &st.admin_secret)?;
    let rows = sqlx::query_as::<_, LicenseListRow>(
        "SELECT l.id, o.name AS org, p.name AS product, p.slug AS product_slug,
                l.license_model AS model, l.status, l.license_key AS key, l.valid_until
         FROM licenses_subscriptions l
         JOIN organizations o ON o.id = l.organization_id
         JOIN products p ON p.id = l.product_id
         ORDER BY l.created_at DESC"
    )
    .fetch_all(&st.db)
    .await
    .map_err(|_| StatusCode::INTERNAL_SERVER_ERROR)?;

    Ok(Json(json!({ "success": true, "data": rows })))
}

pub async fn create_license(
    State(st): State<AppState>,
    headers: HeaderMap,
    Json(body): Json<CreateLicenseReq>,
) -> Result<(StatusCode, Json<Value>), StatusCode> {
    require_admin(&headers, &st.admin_secret)?;

    let prod_id: Uuid = sqlx::query_scalar("SELECT id FROM products WHERE slug = $1 LIMIT 1")
        .bind(&body.product_slug)
        .fetch_optional(&st.db)
        .await
        .map_err(|_| StatusCode::INTERNAL_SERVER_ERROR)?
        .ok_or(StatusCode::NOT_FOUND)?;

    let org_code = format!("ORG-{}", Utc::now().timestamp_millis() % 1_000_000);
    let org_id: Uuid = sqlx::query_scalar(
        "INSERT INTO organizations (code, name, org_type, pic_name, pic_phone, pic_email)
         VALUES ($1, $2, $3, $4, $5, $6)
         ON CONFLICT (pic_email) DO UPDATE SET name = EXCLUDED.name
         RETURNING id"
    )
    .bind(org_code)
    .bind(&body.org_name)
    .bind(body.org_type.as_deref().unwrap_or("GENERAL"))
    .bind(body.pic_name.as_deref().unwrap_or("Admin"))
    .bind(body.pic_phone.as_deref().unwrap_or("-"))
    .bind(&body.pic_email)
    .fetch_one(&st.db)
    .await
    .map_err(|_| StatusCode::INTERNAL_SERVER_ERROR)?;

    let prefix = body.product_slug.split('-').next().unwrap_or("ZC").to_uppercase();
    let suffix = Uuid::new_v4().simple().to_string()[..5].to_uppercase();
    let license_key = format!("ZC-{}-2026-{}", prefix, suffix);

    let row = sqlx::query(
        "INSERT INTO licenses_subscriptions (organization_id, product_id, license_key, license_model, status)
         VALUES ($1, $2, $3, $4, 'ACTIVE')
         RETURNING id, license_key AS key, status"
    )
    .bind(org_id)
    .bind(prod_id)
    .bind(&license_key)
    .bind(&body.license_model)
    .fetch_one(&st.db)
    .await
    .map_err(|_| StatusCode::INTERNAL_SERVER_ERROR)?;

    Ok((StatusCode::CREATED, Json(json!({
        "success": true,
        "data": {
            "id": row.get::<Uuid, _>("id"),
            "key": row.get::<String, _>("key"),
            "status": row.get::<String, _>("status")
        }
    }))))
}

pub async fn update_status(
    State(st): State<AppState>,
    headers: HeaderMap,
    Path(id): Path<Uuid>,
    Json(body): Json<UpdateStatusReq>,
) -> Result<Json<Value>, StatusCode> {
    require_admin(&headers, &st.admin_secret)?;
    if !matches!(body.status.as_str(), "ACTIVE" | "SUSPENDED" | "REVOKED") {
        return Err(StatusCode::BAD_REQUEST);
    }
    sqlx::query("UPDATE licenses_subscriptions SET status = $1 WHERE id = $2")
        .bind(&body.status)
        .bind(id)
        .execute(&st.db)
        .await
        .map_err(|_| StatusCode::INTERNAL_SERVER_ERROR)?;

    Ok(Json(json!({ "success": true })))
}

pub async fn create_product(
    State(st): State<AppState>,
    headers: HeaderMap,
    Json(body): Json<CreateProductReq>,
) -> Result<(StatusCode, Json<Value>), StatusCode> {
    require_admin(&headers, &st.admin_secret)?;
    let row = sqlx::query(
        "INSERT INTO products (slug, name, category, tagline, description, demo_url, is_active)
         VALUES ($1, $2, $3, $4, $5, $6, TRUE) RETURNING id"
    )
    .bind(&body.slug)
    .bind(&body.name)
    .bind(&body.category)
    .bind(&body.tagline)
    .bind(&body.description)
    .bind(&body.demo_url)
    .fetch_one(&st.db)
    .await
    .map_err(|_| StatusCode::INTERNAL_SERVER_ERROR)?;

    Ok((StatusCode::CREATED, Json(json!({ "success": true, "id": row.get::<Uuid, _>("id") }))))
}

pub async fn update_product(
    State(st): State<AppState>,
    headers: HeaderMap,
    Path(id): Path<Uuid>,
    Json(body): Json<UpdateProductReq>,
) -> Result<Json<Value>, StatusCode> {
    require_admin(&headers, &st.admin_secret)?;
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
    .await
    .map_err(|_| StatusCode::INTERNAL_SERVER_ERROR)?;

    Ok(Json(json!({ "success": true })))
}
