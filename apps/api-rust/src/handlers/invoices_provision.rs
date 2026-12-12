use axum::{extract::{Path, State}, http::HeaderMap, Json};
use serde_json::{json, Value};
use sqlx::Row;
use uuid::Uuid;
use crate::{auth::require_admin, error::AppError, handlers::invoices_crud::normalize_license_model, state::AppState};

pub async fn provision_license_from_invoice(State(st): State<AppState>, headers: HeaderMap, Path(id): Path<Uuid>) -> Result<Json<Value>, AppError> {
    require_admin(&headers, &st.admin_secret).map_err(|_| AppError::Unauthorized("Sesi tidak valid".into()))?;
    let inv = sqlx::query("SELECT organization_id, transaction_type, items, status FROM invoices_payments WHERE id = $1")
        .bind(id).fetch_optional(&st.db).await?.ok_or_else(|| AppError::NotFound("Invoice tidak ditemukan".into()))?;

    let status: String = inv.get("status");
    if status != "PAID" {
        return Err(AppError::BadRequest("Invoice harus berstatus PAID sebelum menerbitkan lisensi".into()));
    }

    let org_id: Uuid = inv.get("organization_id");
    let raw_tx_type: String = inv.get("transaction_type");
    let model = normalize_license_model(&raw_tx_type);
    let items: Value = inv.get("items");
    let slug = items.get(0).and_then(|v| v.get("product_slug")).and_then(|v| v.as_str()).unwrap_or("raporin");

    let prod_id: Uuid = sqlx::query_scalar("SELECT id FROM products WHERE slug = $1")
        .bind(slug).fetch_optional(&st.db).await?
        .unwrap_or(sqlx::query_scalar("SELECT id FROM products LIMIT 1").fetch_one(&st.db).await?);

    let prefix = slug.chars().take(4).collect::<String>().to_uppercase();
    let rand_part = Uuid::new_v4().simple().to_string().chars().take(8).collect::<String>().to_uppercase();
    let license_key = format!("ZC-{prefix}-2026-{rand_part}");

    let row = sqlx::query(
        "INSERT INTO licenses_subscriptions (organization_id, product_id, license_key, license_model, status, valid_until)
         VALUES ($1, $2, $3, $4, 'ACTIVE', CASE WHEN $4 = 'MONTHLY' THEN NOW() + INTERVAL '1 month' WHEN $4 = 'YEARLY' THEN NOW() + INTERVAL '1 year' ELSE NULL END)
         RETURNING id, license_key"
    ).bind(org_id).bind(prod_id).bind(&license_key).bind(model).fetch_one(&st.db).await?;

    let lic_id: Uuid = row.get("id");
    sqlx::query("UPDATE invoices_payments SET license_id = $1 WHERE id = $2")
        .bind(lic_id).bind(id).execute(&st.db).await?;

    Ok(Json(json!({
        "success": true,
        "data": { "id": lic_id, "license_key": row.get::<String, _>("license_key") }
    })))
}
