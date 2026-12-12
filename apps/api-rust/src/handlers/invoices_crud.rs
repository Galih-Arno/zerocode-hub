use axum::{extract::{Path, State}, http::{HeaderMap, StatusCode}, Json};
use chrono::{Duration, Utc};
use serde_json::{json, Value};
use sqlx::Row;
use uuid::Uuid;
use crate::{auth::require_admin, error::AppError, models::{CreateInvoiceReq, InvoiceRow, PayInvoiceReq}, state::AppState};

pub(crate) fn normalize_license_model(raw: &str) -> &'static str {
    match raw.trim().to_uppercase().as_str() {
        "ONE_TIME" | "PERPETUAL" | "PERPETUAL_ONPREMISE" => "PERPETUAL",
        "MONTHLY" => "MONTHLY",
        _ => "YEARLY",
    }
}

pub async fn list_invoices(State(st): State<AppState>, headers: HeaderMap) -> Result<Json<Value>, AppError> {
    require_admin(&headers, &st.admin_secret).map_err(|_| AppError::Unauthorized("Sesi tidak valid".into()))?;
    let rows = sqlx::query_as::<_, InvoiceRow>(
        "SELECT i.id, i.invoice_number, o.name AS org, i.transaction_type,
                i.items, i.total_amount::float8 AS total_amount, i.status,
                i.payment_method, i.due_date, i.paid_at
         FROM invoices_payments i JOIN organizations o ON o.id = i.organization_id
         ORDER BY i.created_at DESC"
    ).fetch_all(&st.db).await?;
    Ok(Json(json!({ "success": true, "data": rows })))
}

pub async fn create_invoice(State(st): State<AppState>, headers: HeaderMap, Json(body): Json<CreateInvoiceReq>) -> Result<(StatusCode, Json<Value>), AppError> {
    require_admin(&headers, &st.admin_secret).map_err(|_| AppError::Unauthorized("Sesi tidak valid".into()))?;
    let org_code = format!("ORG-{}", Utc::now().timestamp_millis() % 1_000_000);
    let org_id: Uuid = sqlx::query_scalar(
        "INSERT INTO organizations (code, name, org_type, pic_name, pic_phone, pic_email)
         VALUES ($1, $2, 'GENERAL', 'Admin', '-', $3)
         ON CONFLICT (pic_email) DO UPDATE SET name = COALESCE(NULLIF(organizations.name, ''), EXCLUDED.name)
         RETURNING id"
    ).bind(org_code).bind(&body.org_name).bind(&body.pic_email).fetch_one(&st.db).await?;

    let inv_num = format!("INV-{}-{}", Utc::now().format("%Y%m"), &Uuid::new_v4().simple().to_string()[..5].to_uppercase());
    let tx_type = normalize_license_model(&body.transaction_type);
    let due_date = (Utc::now() + Duration::days(body.due_days.unwrap_or(14))).date_naive();
    let slug = body.product_slug.unwrap_or_else(|| "raporin".into());
    let items = json!([{ "description": body.description, "amount": body.total_amount, "product_slug": slug }]);
    let inv_status = match body.status.as_deref().map(|s| s.trim().to_uppercase()).as_deref() {
        Some("PAID") => "PAID",
        _ => "UNPAID",
    };
    let pay_method = if inv_status == "PAID" {
        Some(body.payment_method.unwrap_or_else(|| "TRANSFER_BANK".into()))
    } else {
        None
    };

    let row = sqlx::query(
        "INSERT INTO invoices_payments (invoice_number, organization_id, transaction_type, items, total_amount, status, payment_method, due_date, paid_at)
         VALUES ($1, $2, $3, $4, $5::numeric, $6, $7, $8, CASE WHEN $6 = 'PAID' THEN NOW() ELSE NULL END)
         RETURNING id, invoice_number"
    ).bind(&inv_num).bind(org_id).bind(tx_type).bind(items).bind(body.total_amount)
     .bind(inv_status).bind(pay_method).bind(due_date).fetch_one(&st.db).await?;

    Ok((StatusCode::CREATED, Json(json!({
        "success": true,
        "data": { "id": row.get::<Uuid, _>("id"), "invoice_number": row.get::<String, _>("invoice_number") }
    }))))
}

pub async fn mark_paid(State(st): State<AppState>, headers: HeaderMap, Path(id): Path<Uuid>, Json(body): Json<PayInvoiceReq>) -> Result<Json<Value>, AppError> {
    require_admin(&headers, &st.admin_secret).map_err(|_| AppError::Unauthorized("Sesi tidak valid".into()))?;
    sqlx::query("UPDATE invoices_payments SET status = 'PAID', payment_method = $1, paid_at = NOW() WHERE id = $2")
        .bind(&body.payment_method).bind(id).execute(&st.db).await?;
    Ok(Json(json!({ "success": true })))
}
