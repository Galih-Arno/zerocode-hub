use axum::{extract::{Path, State}, http::HeaderMap, Json};
use serde_json::{json, Value};

use crate::{
    customer_auth::require_customer,
    error::AppError,
    models::OrderRow,
    state::AppState,
};

pub async fn get_portal_order_by_number(
    State(st): State<AppState>,
    headers: HeaderMap,
    Path(order_number): Path<String>,
) -> Result<Json<Value>, AppError> {
    let claims = require_customer(&headers, &st.admin_secret)
        .map_err(|_| AppError::Unauthorized("Sesi pelanggan berakhir, silakan masuk kembali".into()))?;

    let row = sqlx::query_as::<_, OrderRow>(
        "SELECT o.id, o.order_number, o.customer_name, o.pic_name, o.pic_phone, o.pic_email,
                p.slug AS product_slug, p.name AS product_name,
                COALESCE(pp.name, 'Lisensi Resmi') AS plan_name,
                COALESCE(pp.billing_cycle, 'YEARLY') AS billing_cycle,
                o.subtotal_amount::float8 AS subtotal_amount,
                o.discount_amount::float8 AS discount_amount,
                o.total_amount::float8 AS total_amount,
                o.payment_method, o.payment_proof_note, o.proof_image_data,
                o.sender_bank, o.sender_name, o.rejection_reason,
                o.renewal_license_id, o.status, inv.invoice_number,
                COALESCE(lic.license_key, rlic.license_key) AS license_key,
                COALESCE(lic.status, rlic.status) AS license_status,
                COALESCE(lic.valid_until, rlic.valid_until) AS valid_until,
                COALESCE(lic.active_modules, rlic.active_modules, '[]'::jsonb) AS active_modules,
                o.selected_category,
                COALESCE(o.selected_modules, '[]'::jsonb) AS selected_modules,
                o.created_at
         FROM orders o
         JOIN products p ON p.id = o.product_id
         LEFT JOIN product_plans pp ON pp.id = o.plan_id
         LEFT JOIN invoices_payments inv ON inv.id = o.invoice_id
         LEFT JOIN licenses_subscriptions lic ON lic.id = o.license_id
         LEFT JOIN licenses_subscriptions rlic ON rlic.id = o.renewal_license_id
         WHERE UPPER(o.order_number) = UPPER($1)
           AND (o.organization_id = $2 OR LOWER(o.pic_email) = LOWER($3))
         LIMIT 1",
    )
    .bind(order_number.trim())
    .bind(claims.org_id)
    .bind(&claims.email)
    .fetch_optional(&st.db)
    .await?
    .ok_or_else(|| AppError::NotFound("Pesanan tidak ditemukan pada akun Anda".into()))?;

    Ok(Json(json!({ "success": true, "data": row })))
}
