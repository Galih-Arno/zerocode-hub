use axum::{extract::State, http::HeaderMap, Json};
use serde_json::{json, Value};
use crate::{auth::require_admin, error::AppError, models::OrganizationRow, state::AppState};

pub async fn list_organizations(State(st): State<AppState>, headers: HeaderMap) -> Result<Json<Value>, AppError> {
    require_admin(&headers, &st.admin_secret).map_err(|_| AppError::Unauthorized("Sesi tidak valid".into()))?;
    let rows = sqlx::query_as::<_, OrganizationRow>(
        "SELECT o.id, o.code, o.name, o.org_type, o.pic_name, o.pic_phone, o.pic_email,
                COUNT(DISTINCT l.id) FILTER (WHERE l.status = 'ACTIVE') AS active_licenses,
                COALESCE(SUM(i.total_amount::float8) FILTER (WHERE i.status = 'PAID'), 0.0) AS paid_revenue
         FROM organizations o
         LEFT JOIN licenses_subscriptions l ON l.organization_id = o.id
         LEFT JOIN invoices_payments i ON i.organization_id = o.id
         GROUP BY o.id
         ORDER BY paid_revenue DESC, o.created_at DESC"
    )
    .fetch_all(&st.db)
    .await?;

    Ok(Json(json!({ "success": true, "data": rows })))
}
