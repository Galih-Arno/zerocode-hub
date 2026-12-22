use axum::{extract::{Path, State}, http::{HeaderMap, StatusCode}, Json};
use chrono::Utc;
use serde_json::{json, Value};
use sqlx::Row;
use uuid::Uuid;
use crate::{
    auth::require_admin,
    models::{CreateQuotationReq, QuotationRow, UpdateQuotationStatusReq},
    state::AppState,
};

pub async fn submit_quotation(
    State(st): State<AppState>,
    headers: HeaderMap,
    Json(body): Json<CreateQuotationReq>,
) -> Result<(StatusCode, Json<Value>), StatusCode> {
    if crate::security::check_rate_limit(&headers, "public_quote", 5, 60).is_err() { return Err(StatusCode::TOO_MANY_REQUESTS); }
    if body.org_name.trim().is_empty() || body.pic_name.trim().is_empty() || body.pic_contact.trim().is_empty() {
        return Err(StatusCode::BAD_REQUEST);
    }

    let suffix = Uuid::new_v4().simple().to_string()[..4].to_uppercase();
    let quote_number = format!("QT-{}-{}", Utc::now().format("%Y%m"), suffix);

    let row = sqlx::query(
        "INSERT INTO quotations (quote_number, org_name, pic_name, pic_contact, product_slug, product_name, plan_type, notes, status)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'NEW')
         RETURNING id, quote_number"
    )
    .bind(&quote_number)
    .bind(body.org_name.trim())
    .bind(body.pic_name.trim())
    .bind(body.pic_contact.trim())
    .bind(body.product_slug.trim())
    .bind(body.product_name.trim())
    .bind(body.plan_type.trim())
    .bind(body.notes.as_deref().unwrap_or(""))
    .fetch_one(&st.db)
    .await
    .map_err(|_| StatusCode::INTERNAL_SERVER_ERROR)?;

    Ok((StatusCode::CREATED, Json(json!({
        "success": true,
        "data": {
            "id": row.get::<Uuid, _>("id"),
            "quote_number": row.get::<String, _>("quote_number")
        }
    }))))
}

pub async fn list_quotations(
    State(st): State<AppState>,
    headers: HeaderMap,
) -> Result<Json<Value>, StatusCode> {
    require_admin(&headers, &st.admin_secret)?;
    let rows = sqlx::query_as::<_, QuotationRow>(
        "SELECT id, quote_number, org_name, pic_name, pic_contact, product_slug, product_name, plan_type, notes, status, created_at
         FROM quotations ORDER BY created_at DESC LIMIT 200"
    )
    .fetch_all(&st.db)
    .await
    .map_err(|_| StatusCode::INTERNAL_SERVER_ERROR)?;

    Ok(Json(json!({ "success": true, "data": rows })))
}

pub async fn update_quotation_status(
    State(st): State<AppState>,
    headers: HeaderMap,
    Path(id): Path<Uuid>,
    Json(body): Json<UpdateQuotationStatusReq>,
) -> Result<Json<Value>, StatusCode> {
    require_admin(&headers, &st.admin_secret)?;
    if !matches!(body.status.as_str(), "NEW" | "QUOTED" | "INVOICED" | "WON" | "CANCELLED") {
        return Err(StatusCode::BAD_REQUEST);
    }
    sqlx::query("UPDATE quotations SET status = $1 WHERE id = $2")
        .bind(&body.status)
        .bind(id)
        .execute(&st.db)
        .await
        .map_err(|_| StatusCode::INTERNAL_SERVER_ERROR)?;
    crate::security::log_admin_action(&st.db, &headers, &st.admin_email, "UPDATE_QUOTATION_STATUS", &format!("id={id} status={}", body.status)).await;

    Ok(Json(json!({ "success": true })))
}
