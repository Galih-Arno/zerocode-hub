use axum::{http::{HeaderMap, StatusCode}, Json};
use chrono::{DateTime, Utc};
use serde_json::{json, Value};
use sqlx::Row;
use crate::{
    security::{check_rate_limit, sign_license_certificate, verify_optional_request_signature, LicenseCertificateClaims},
    state::AppState,
};

pub async fn run_verify_license(st: &AppState, headers: &HeaderMap) -> (StatusCode, Json<Value>) {
    if check_rate_limit(headers, "license_verify", 60, 60).is_err() {
        return (StatusCode::TOO_MANY_REQUESTS, Json(json!({ "valid": false, "message": "Batas permintaan verifikasi terlampaui" })));
    }
    let key = headers.get("x-license-key").and_then(|v| v.to_str().ok()).map(str::trim).unwrap_or("");
    if key.is_empty() {
        return (StatusCode::BAD_REQUEST, Json(json!({ "valid": false, "message": "Header X-License-Key wajib diisi" })));
    }
    let signed_request = match verify_optional_request_signature(headers, "POST", "/api/v1/license/verify", key, &st.admin_secret) {
        Ok(verified) => verified,
        Err(StatusCode::CONFLICT) => return (StatusCode::CONFLICT, Json(json!({ "valid": false, "message": "Nonce sudah digunakan (Replay attack ditolak)" }))),
        Err(_) => return (StatusCode::UNAUTHORIZED, Json(json!({ "valid": false, "message": "Tanda tangan kriptografi permintaan tidak valid atau kedaluwarsa" }))),
    };

    let row = sqlx::query(
        "SELECT l.license_model, l.status, l.valid_until, l.maintenance_until, l.max_quota, p.slug AS product_slug, o.name AS organization_name
         FROM licenses_subscriptions l JOIN products p ON p.id = l.product_id JOIN organizations o ON o.id = l.organization_id
         WHERE l.license_key = $1 LIMIT 1"
    ).bind(key).fetch_optional(&st.db).await;

    let Ok(Some(lic)) = row else {
        return (StatusCode::NOT_FOUND, Json(json!({ "valid": false, "message": "Kunci lisensi tidak terdaftar" })));
    };

    let mut status: String = lic.get("status");
    let (product_slug, organization_name, license_model): (String, String, String) = (lic.get("product_slug"), lic.get("organization_name"), lic.get("license_model"));
    let valid_until: Option<DateTime<Utc>> = lic.get("valid_until");
    let is_expired = license_model != "PERPETUAL" && valid_until.map(|exp| exp < Utc::now()).unwrap_or(false);

    if is_expired && matches!(status.as_str(), "ACTIVE" | "TRIAL" | "GRACE_PERIOD") {
        status = "EXPIRED".into();
        if let Err(e) = sqlx::query("UPDATE licenses_subscriptions SET status = 'EXPIRED', last_verified_at = NOW() WHERE license_key = $1").bind(key).execute(&st.db).await {
            eprintln!("Gagal update status EXPIRED untuk {key}: {e}");
        }
    } else if let Err(e) = sqlx::query("UPDATE licenses_subscriptions SET last_verified_at = NOW() WHERE license_key = $1").bind(key).execute(&st.db).await {
        eprintln!("Gagal update last_verified_at untuk {key}: {e}");
    }

    let valid = !is_expired && matches!(status.as_str(), "TRIAL" | "ACTIVE" | "GRACE_PERIOD" | "READ_ONLY");
    let message = (!valid).then(|| if status == "EXPIRED" { "Masa aktif lisensi telah berakhir. Silakan lakukan perpanjangan di Portal Pelanggan." } else { "Lisensi tidak aktif atau sedang ditangguhkan." });
    let certificate = sign_license_certificate(&LicenseCertificateClaims {
        iss: "zerocode-hub".into(), license_key: key.to_string(), product_slug: product_slug.clone(),
        organization_name: organization_name.clone(), license_model: license_model.clone(), status: status.clone(),
        valid_until: valid_until.map(|d| d.to_rfc3339()), offline_grace_days: 14, issued_at: Utc::now().timestamp(),
    }, &st.admin_secret);

    (StatusCode::OK, Json(json!({
        "valid": valid, "message": message, "signed_request": signed_request, "certificate": certificate,
        "product_slug": product_slug, "organization_name": organization_name, "license_model": license_model,
        "status": status, "valid_until": valid_until, "maintenance_until": lic.get::<Option<DateTime<Utc>>, _>("maintenance_until"),
        "offline_grace_days": 14, "max_quota": lic.get::<Value, _>("max_quota")
    })))
}
