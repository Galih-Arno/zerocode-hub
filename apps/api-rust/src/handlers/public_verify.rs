use axum::{http::{HeaderMap, StatusCode}, Json};
use chrono::{DateTime, Utc};
use serde_json::{json, Value};
use sqlx::Row;
use uuid::Uuid;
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
        "SELECT l.id, l.license_model, l.status, l.valid_until, l.maintenance_until, l.max_quota, l.max_seats, COALESCE(l.active_modules, '[]'::jsonb) AS active_modules,
                p.slug AS product_slug, o.name AS organization_name
         FROM licenses_subscriptions l JOIN products p ON p.id = l.product_id JOIN organizations o ON o.id = l.organization_id
         WHERE l.license_key = $1 LIMIT 1"
    ).bind(key).fetch_optional(&st.db).await;

    let Ok(Some(lic)) = row else {
        return (StatusCode::NOT_FOUND, Json(json!({ "valid": false, "message": "Kunci lisensi tidak terdaftar" })));
    };

    let lic_id: Uuid = lic.get("id");
    let max_seats: i32 = lic.get::<Option<i32>, _>("max_seats").unwrap_or(1).max(1);
    let mut status: String = lic.get("status");
    let (product_slug, organization_name, license_model): (String, String, String) = (lic.get("product_slug"), lic.get("organization_name"), lic.get("license_model"));
    let valid_until: Option<DateTime<Utc>> = lic.get("valid_until");
    let active_modules: Vec<String> = serde_json::from_value(lic.get::<Value, _>("active_modules")).unwrap_or_default();
    let is_expired = valid_until.map(|exp| exp < Utc::now()).unwrap_or(false);

    let valid_status = !is_expired && matches!(status.as_str(), "TRIAL" | "ACTIVE" | "GRACE_PERIOD" | "READ_ONLY");
    let machine_id = headers.get("x-machine-id").and_then(|v| v.to_str().ok()).map(str::trim).unwrap_or("");
    let device_name = headers.get("x-device-name").and_then(|v| v.to_str().ok()).map(str::trim).filter(|s| !s.is_empty()).unwrap_or("Perangkat Klien");

    let Ok(mut tx) = st.db.begin().await else {
        return (StatusCode::INTERNAL_SERVER_ERROR, Json(json!({ "valid": false, "message": "Gagal membuka transaksi verifikasi" })));
    };
    if is_expired && matches!(status.as_str(), "ACTIVE" | "TRIAL" | "GRACE_PERIOD") {
        status = "EXPIRED".into();
        if let Err(e) = sqlx::query("UPDATE licenses_subscriptions SET status = 'EXPIRED', last_verified_at = NOW() WHERE id = $1").bind(lic_id).execute(&mut *tx).await { eprintln!("[LICENSE_VERIFY_DB] Gagal menandai EXPIRED {lic_id}: {e}"); }
    } else if let Err(e) = sqlx::query("UPDATE licenses_subscriptions SET last_verified_at = NOW() WHERE id = $1").bind(lic_id).execute(&mut *tx).await { eprintln!("[LICENSE_VERIFY_DB] Gagal memperbarui last_verified_at {lic_id}: {e}"); }

    if valid_status && !machine_id.is_empty() {
        let existing_seat: Option<Uuid> = sqlx::query_scalar("SELECT id FROM license_activations WHERE license_id = $1 AND machine_id = $2")
            .bind(lic_id).bind(machine_id).fetch_optional(&mut *tx).await.unwrap_or(None);
        if let Some(seat_id) = existing_seat {
            if let Err(e) = sqlx::query("UPDATE license_activations SET last_seen_at = NOW(), device_name = $1 WHERE id = $2").bind(device_name).bind(seat_id).execute(&mut *tx).await { eprintln!("[LICENSE_VERIFY_DB] Gagal memperbarui last_seen_at {seat_id}: {e}"); }
        } else {
            let used: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM license_activations WHERE license_id = $1").bind(lic_id).fetch_one(&mut *tx).await.unwrap_or(0);
            if used >= i64::from(max_seats) {
                return (StatusCode::CONFLICT, Json(json!({
                    "valid": false,
                    "message": format!("Kuota perangkat penuh ({used}/{max_seats} perangkat aktif). Reset perangkat lama melalui Portal Pelanggan ZEROCODE."),
                    "used_seats": used, "max_seats": max_seats
                })));
            }
            if let Err(e) = sqlx::query("INSERT INTO license_activations (license_id, machine_id, device_name) VALUES ($1, $2, $3)").bind(lic_id).bind(machine_id).bind(device_name).execute(&mut *tx).await { eprintln!("[LICENSE_VERIFY_DB] Gagal mencatat aktivasi perangkat {lic_id}: {e}"); }
        }
    }
    if let Err(e) = tx.commit().await { eprintln!("[LICENSE_VERIFY_DB] Gagal commit verifikasi {lic_id}: {e}"); }

    let used_seats: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM license_activations WHERE license_id = $1").bind(lic_id).fetch_one(&st.db).await.unwrap_or(0);
    let message = (!valid_status).then(|| if status == "EXPIRED" { "Masa aktif lisensi telah berakhir. Silakan lakukan perpanjangan di Portal Pelanggan." } else { "Lisensi tidak aktif atau sedang ditangguhkan." });
    let certificate = sign_license_certificate(&LicenseCertificateClaims {
        iss: "zerocode-hub".into(), license_key: key.to_string(), product_slug: product_slug.clone(),
        organization_name: organization_name.clone(), license_model: license_model.clone(), status: status.clone(),
        valid_until: valid_until.map(|d| d.to_rfc3339()), offline_grace_days: 14, active_modules: active_modules.clone(), issued_at: Utc::now().timestamp(),
    }, &st.admin_secret);

    (StatusCode::OK, Json(json!({
        "valid": valid_status, "message": message, "signed_request": signed_request, "certificate": certificate,
        "product_slug": product_slug, "organization_name": organization_name, "license_model": license_model,
        "status": status, "valid_until": valid_until, "maintenance_until": lic.get::<Option<DateTime<Utc>>, _>("maintenance_until"),
        "offline_grace_days": 14, "max_quota": lic.get::<Value, _>("max_quota"),
        "used_seats": used_seats, "max_seats": max_seats, "active_modules": active_modules
    })))
}
