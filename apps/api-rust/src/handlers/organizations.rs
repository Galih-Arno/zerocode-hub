use axum::{extract::{Path, State}, http::HeaderMap, Json};
use serde_json::{json, Value};
use sqlx::Row;
use uuid::Uuid;
use crate::{auth::require_admin, error::AppError, models::OrganizationRow, security::log_admin_action, state::AppState};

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
         ORDER BY paid_revenue DESC, o.created_at DESC LIMIT 200"
    )
    .fetch_all(&st.db)
    .await?;

    Ok(Json(json!({ "success": true, "data": rows })))
}

pub async fn delete_empty_organization(
    State(st): State<AppState>,
    headers: HeaderMap,
    Path(id): Path<Uuid>,
) -> Result<Json<Value>, AppError> {
    require_admin(&headers, &st.admin_secret).map_err(|_| AppError::Unauthorized("Sesi tidak valid".into()))?;

    let stats = sqlx::query(
        "SELECT
            (SELECT COUNT(*) FROM licenses_subscriptions WHERE organization_id = $1) AS lic_cnt,
            (SELECT COUNT(*) FROM invoices_payments WHERE organization_id = $1 AND status = 'PAID') AS paid_cnt"
    )
    .bind(id)
    .fetch_one(&st.db)
    .await?;

    let lic_cnt: i64 = stats.get("lic_cnt");
    let paid_cnt: i64 = stats.get("paid_cnt");
    if lic_cnt > 0 || paid_cnt > 0 {
        return Err(AppError::BadRequest(
            "Institusi yang memiliki riwayat lisensi atau tagihan lunas tidak dapat dihapus".into(),
        ));
    }

    let mut tx = st.db.begin().await?;
    sqlx::query("DELETE FROM orders WHERE organization_id = $1").bind(id).execute(&mut *tx).await?;
    sqlx::query("DELETE FROM invoices_payments WHERE organization_id = $1").bind(id).execute(&mut *tx).await?;
    sqlx::query("DELETE FROM customer_users WHERE organization_id = $1").bind(id).execute(&mut *tx).await?;
    let res = sqlx::query("DELETE FROM organizations WHERE id = $1").bind(id).execute(&mut *tx).await?;
    if res.rows_affected() == 0 {
        return Err(AppError::NotFound("Institusi klien tidak ditemukan".into()));
    }
    tx.commit().await?;
    log_admin_action(&st.db, &headers, &st.admin_email, "DELETE_ORGANIZATION", &format!("org_id={id}")).await;

    Ok(Json(json!({ "success": true })))
}
