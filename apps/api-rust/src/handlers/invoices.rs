use axum::{extract::{Path, State}, http::{HeaderMap, StatusCode}, Json};
use chrono::{Duration, Utc};
use serde_json::{json, Value};
use sqlx::Row;
use uuid::Uuid;
use crate::{auth::require_admin, models::{CreateInvoiceReq, InvoiceRow, PayInvoiceReq}, state::AppState};

pub async fn list_invoices(State(st): State<AppState>, headers: HeaderMap) -> Result<Json<Value>, StatusCode> {
    require_admin(&headers, &st.admin_secret)?;
    let rows = sqlx::query_as::<_, InvoiceRow>(
        "SELECT i.id, i.invoice_number, o.name AS org, i.transaction_type,
                i.items, i.total_amount::float8 AS total_amount, i.status,
                i.payment_method, i.due_date, i.paid_at
         FROM invoices_payments i
         JOIN organizations o ON o.id = i.organization_id
         ORDER BY i.created_at DESC"
    )
    .fetch_all(&st.db)
    .await
    .map_err(|_| StatusCode::INTERNAL_SERVER_ERROR)?;

    Ok(Json(json!({ "success": true, "data": rows })))
}

pub async fn create_invoice(
    State(st): State<AppState>,
    headers: HeaderMap,
    Json(body): Json<CreateInvoiceReq>,
) -> Result<(StatusCode, Json<Value>), StatusCode> {
    require_admin(&headers, &st.admin_secret)?;

    let org_code = format!("ORG-{}", Utc::now().timestamp_millis() % 1_000_000);
    let org_id: Uuid = sqlx::query_scalar(
        "INSERT INTO organizations (code, name, org_type, pic_name, pic_phone, pic_email)
         VALUES ($1, $2, 'GENERAL', 'Admin', '-', $3)
         ON CONFLICT (pic_email) DO UPDATE SET name = EXCLUDED.name
         RETURNING id"
    )
    .bind(org_code)
    .bind(&body.org_name)
    .bind(&body.pic_email)
    .fetch_one(&st.db)
    .await
    .map_err(|_| StatusCode::INTERNAL_SERVER_ERROR)?;

    let count: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM invoices_payments")
        .fetch_one(&st.db)
        .await
        .unwrap_or(0);
    let inv_num = format!("INV/ZC/2026/{:04}", count + 1);
    let due_date = (Utc::now() + Duration::days(body.due_days.unwrap_or(14))).date_naive();
    let items = json!([{ "description": body.description, "amount": body.total_amount }]);

    let row = sqlx::query(
        "INSERT INTO invoices_payments (invoice_number, organization_id, transaction_type, items, total_amount, status, due_date)
         VALUES ($1, $2, $3, $4, $5::numeric, 'UNPAID', $6)
         RETURNING id, invoice_number"
    )
    .bind(&inv_num)
    .bind(org_id)
    .bind(&body.transaction_type)
    .bind(items)
    .bind(body.total_amount)
    .bind(due_date)
    .fetch_one(&st.db)
    .await
    .map_err(|_| StatusCode::INTERNAL_SERVER_ERROR)?;

    Ok((StatusCode::CREATED, Json(json!({
        "success": true,
        "data": {
            "id": row.get::<Uuid, _>("id"),
            "invoice_number": row.get::<String, _>("invoice_number")
        }
    }))))
}

pub async fn mark_paid(
    State(st): State<AppState>,
    headers: HeaderMap,
    Path(id): Path<Uuid>,
    Json(body): Json<PayInvoiceReq>,
) -> Result<Json<Value>, StatusCode> {
    require_admin(&headers, &st.admin_secret)?;
    sqlx::query("UPDATE invoices_payments SET status = 'PAID', payment_method = $1, paid_at = NOW() WHERE id = $2")
        .bind(&body.payment_method)
        .bind(id)
        .execute(&st.db)
        .await
        .map_err(|_| StatusCode::INTERNAL_SERVER_ERROR)?;

    Ok(Json(json!({ "success": true })))
}
