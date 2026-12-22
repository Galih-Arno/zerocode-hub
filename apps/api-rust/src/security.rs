use axum::{
    body::Body,
    http::{header, HeaderMap, HeaderName, HeaderValue, Method, Request, StatusCode},
    middleware::Next,
    response::Response,
};
use chrono::Utc;
use std::{collections::HashMap, sync::{Mutex, OnceLock}, time::{Duration, Instant}};
use tower_http::cors::{AllowOrigin, CorsLayer};
use crate::error::AppError;

pub use crate::security_crypto::{
    constant_time_eq, hmac_sha256_hex, sign_license_certificate, LicenseCertificateClaims,
};

static RATE_BUCKETS: OnceLock<Mutex<HashMap<String, Vec<Instant>>>> = OnceLock::new();
static NONCE_CACHE: OnceLock<Mutex<HashMap<String, i64>>> = OnceLock::new();

pub fn build_cors(origins: &[String]) -> CorsLayer {
    let parsed: Vec<HeaderValue> = origins.iter().filter_map(|o| HeaderValue::from_str(o).ok()).collect();
    CorsLayer::new()
        .allow_origin(AllowOrigin::list(parsed))
        .allow_methods([Method::GET, Method::POST, Method::PATCH, Method::DELETE, Method::OPTIONS])
        .allow_headers([
            header::CONTENT_TYPE, header::AUTHORIZATION,
            HeaderName::from_static("x-license-key"), HeaderName::from_static("x-zc-timestamp"),
            HeaderName::from_static("x-zc-nonce"), HeaderName::from_static("x-zc-signature"),
        ])
}

pub async fn security_headers_middleware(req: Request<Body>, next: Next) -> Response {
    let mut res = next.run(req).await;
    let headers = res.headers_mut();
    headers.insert(HeaderName::from_static("x-content-type-options"), HeaderValue::from_static("nosniff"));
    headers.insert(HeaderName::from_static("x-frame-options"), HeaderValue::from_static("DENY"));
    headers.insert(HeaderName::from_static("referrer-policy"), HeaderValue::from_static("strict-origin-when-cross-origin"));
    res
}

pub fn check_rate_limit(headers: &HeaderMap, scope: &str, max_hits: usize, window_secs: u64) -> Result<(), AppError> {
    let trust_proxy = std::env::var("TRUST_PROXY").map(|v| v == "true" || v == "1").unwrap_or(false);
    let ip = if trust_proxy {
        headers.get("x-forwarded-for").and_then(|v| v.to_str().ok()).and_then(|s| s.split(',').next()).map(str::trim).filter(|s| !s.is_empty()).unwrap_or("proxy-client")
    } else {
        headers.get("x-real-ip").and_then(|v| v.to_str().ok()).map(str::trim).filter(|s| !s.is_empty()).unwrap_or("direct-client")
    };
    let store = RATE_BUCKETS.get_or_init(|| Mutex::new(HashMap::new()));
    let mut map = store.lock().map_err(|_| AppError::Internal("Rate limiter lock error".into()))?;
    let now = Instant::now();
    if map.len() > 512 {
        map.retain(|_, v| v.last().map(|t| now.duration_since(*t) < Duration::from_secs(3600)).unwrap_or(false));
    }
    let hits = map.entry(format!("{scope}:{ip}")).or_default();
    hits.retain(|t| now.duration_since(*t) < Duration::from_secs(window_secs));
    if hits.len() >= max_hits {
        return Err(AppError::TooManyRequests("Terlalu banyak percobaan. Silakan tunggu sebentar.".into()));
    }
    hits.push(now);
    Ok(())
}

pub fn verify_optional_request_signature(headers: &HeaderMap, method: &str, path: &str, subject_key: &str, secret: &str) -> Result<bool, StatusCode> {
    let Some(sig_hdr) = headers.get("x-zc-signature").and_then(|v| v.to_str().ok()) else { return Ok(false); };
    let ts_str = headers.get("x-zc-timestamp").and_then(|v| v.to_str().ok()).unwrap_or("");
    let nonce = headers.get("x-zc-nonce").and_then(|v| v.to_str().ok()).unwrap_or("");
    let Ok(ts) = ts_str.trim().parse::<i64>() else { return Err(StatusCode::UNAUTHORIZED); };
    if nonce.trim().len() < 8 { return Err(StatusCode::UNAUTHORIZED); }
    let now = Utc::now().timestamp();
    if (now - ts).abs() > 120 { return Err(StatusCode::UNAUTHORIZED); }

    let canonical = format!("{}|{}|{}|{}|{}", method.to_uppercase(), path, ts, nonce.trim(), subject_key);
    let expected = hmac_sha256_hex(secret, canonical.as_bytes());
    if !constant_time_eq(expected.as_bytes(), sig_hdr.trim().as_bytes()) { return Err(StatusCode::UNAUTHORIZED); }

    let store = NONCE_CACHE.get_or_init(|| Mutex::new(HashMap::new()));
    let mut nonces = store.lock().map_err(|_| StatusCode::INTERNAL_SERVER_ERROR)?;
    nonces.retain(|_, exp| *exp > now);
    let nonce_key = format!("{}:{}", subject_key, nonce.trim());
    if nonces.contains_key(&nonce_key) { return Err(StatusCode::CONFLICT); }
    nonces.insert(nonce_key, now + 180);
    Ok(true)
}

pub async fn log_admin_action(
    db: &sqlx::PgPool,
    headers: &HeaderMap,
    actor_email: &str,
    action: &str,
    details: &str,
) {
    let ip = headers.get("x-forwarded-for")
        .or_else(|| headers.get("x-real-ip"))
        .and_then(|v| v.to_str().ok())
        .and_then(|s| s.split(',').next())
        .map(str::trim)
        .filter(|s| !s.is_empty())
        .unwrap_or("direct");
    if let Err(e) = sqlx::query(
        "INSERT INTO admin_audit_logs (actor_email, action, client_ip, status, details) VALUES ($1, $2, $3, 'SUCCESS', $4)"
    )
    .bind(actor_email).bind(action).bind(ip).bind(details)
    .execute(db).await {
        eprintln!("[AUDIT_LOG_DB] Gagal mencatat {action}: {e}");
    }
}
