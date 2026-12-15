use axum::{extract::{Query, State}, http::{HeaderMap, StatusCode}, Json};
use chrono::{DateTime, Utc};
use serde::Deserialize;
use serde_json::{json, Value};
use sqlx::Row;
use crate::{security::check_rate_limit, state::AppState};

#[derive(Deserialize)]
pub struct PublicVerifyQuery {
    pub code: Option<String>,
}

fn mask_org_name(name: &str) -> String {
    name.split_whitespace()
        .map(|w| {
            let mut chars = w.chars();
            match chars.next() {
                None => String::new(),
                Some(first) if w.chars().count() <= 2 => format!("{first}*"),
                Some(first) => format!("{first}{}", "*".repeat((w.chars().count() - 1).min(6))),
            }
        })
        .collect::<Vec<_>>()
        .join(" ")
}

pub async fn verify_public_document(
    State(st): State<AppState>,
    headers: HeaderMap,
    Query(q): Query<PublicVerifyQuery>,
) -> (StatusCode, Json<Value>) {
    if check_rate_limit(&headers, "public_doc_verify", 30, 60).is_err() {
        return (StatusCode::TOO_MANY_REQUESTS, Json(json!({ "success": false, "message": "Terlalu banyak permintaan verifikasi. Coba lagi sebentar." })));
    }
    let code = q.code.as_deref().map(str::trim).unwrap_or("").to_uppercase();
    if code.len() < 6 {
        return (StatusCode::BAD_REQUEST, Json(json!({ "success": false, "message": "Masukkan nomor Invoice (INV-...) atau Serial License Key (ZC-...) yang valid." })));
    }

    if code.starts_with("ZC-") {
        let row = sqlx::query(
            "SELECT l.license_key, l.license_model, l.status, l.valid_until, l.created_at, p.name AS product_name, o.name AS org_name
             FROM licenses_subscriptions l JOIN products p ON p.id = l.product_id JOIN organizations o ON o.id = l.organization_id
             WHERE UPPER(l.license_key) = $1 LIMIT 1"
        ).bind(&code).fetch_optional(&st.db).await;

        if let Ok(Some(r)) = row {
            return (StatusCode::OK, Json(json!({
                "success": true,
                "data": {
                    "doc_type": "LICENSE",
                    "code": r.get::<String, _>("license_key"),
                    "status": r.get::<String, _>("status"),
                    "product_name": r.get::<String, _>("product_name"),
                    "license_model": r.get::<String, _>("license_model"),
                    "organization_masked": mask_org_name(&r.get::<String, _>("org_name")),
                    "valid_until": r.get::<Option<DateTime<Utc>>, _>("valid_until"),
                    "issued_at": r.get::<DateTime<Utc>, _>("created_at"),
                }
            })));
        }
    } else if code.starts_with("INV-") {
        let row = sqlx::query(
            "SELECT inv.invoice_number, inv.status, inv.total_amount::float8 AS total_amount, inv.paid_at, inv.created_at,
                    o.name AS org_name, COALESCE(p.name, 'Lisensi Perangkat Lunak ZEROCODE') AS product_name
             FROM invoices_payments inv
             JOIN organizations o ON o.id = inv.organization_id
             LEFT JOIN licenses_subscriptions l ON l.id = inv.license_id
             LEFT JOIN products p ON p.id = l.product_id
             WHERE UPPER(inv.invoice_number) = $1 LIMIT 1"
        ).bind(&code).fetch_optional(&st.db).await;

        if let Ok(Some(r)) = row {
            return (StatusCode::OK, Json(json!({
                "success": true,
                "data": {
                    "doc_type": "INVOICE",
                    "code": r.get::<String, _>("invoice_number"),
                    "status": r.get::<String, _>("status"),
                    "product_name": r.get::<String, _>("product_name"),
                    "total_amount": r.get::<f64, _>("total_amount"),
                    "organization_masked": mask_org_name(&r.get::<String, _>("org_name")),
                    "paid_at": r.get::<Option<DateTime<Utc>>, _>("paid_at"),
                    "issued_at": r.get::<DateTime<Utc>, _>("created_at"),
                }
            })));
        }
    }

    (StatusCode::NOT_FOUND, Json(json!({ "success": false, "message": "Dokumen atau Serial Key tidak ditemukan pada registri resmi ZEROCODE Hub." })))
}
