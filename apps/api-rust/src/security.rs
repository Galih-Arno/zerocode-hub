use axum::{
    body::Body,
    http::{header, HeaderMap, HeaderName, HeaderValue, Method, Request, StatusCode},
    middleware::Next,
    response::Response,
};
use base64::{engine::general_purpose::STANDARD, Engine as _};
use chrono::Utc;
use hmac::{Hmac, Mac};
use serde::{Deserialize, Serialize};
use sha2::{Digest, Sha256};
use std::{
    collections::HashMap,
    sync::{Mutex, OnceLock},
    time::{Duration, Instant},
};
use tower_http::cors::{AllowOrigin, CorsLayer};
use crate::error::AppError;

type HmacSha256 = Hmac<Sha256>;

static RATE_BUCKETS: OnceLock<Mutex<HashMap<String, Vec<Instant>>>> = OnceLock::new();
static NONCE_CACHE: OnceLock<Mutex<HashMap<String, i64>>> = OnceLock::new();

/// Perbandingan byte waktu-konstan untuk mencegah Timing Side-Channel Attack.
pub fn constant_time_eq(a: &[u8], b: &[u8]) -> bool {
    if a.len() != b.len() {
        return false;
    }
    let mut diff: u8 = 0;
    for (&x, &y) in a.iter().zip(b.iter()) {
        diff |= x ^ y;
    }
    diff == 0
}

#[allow(dead_code)]
pub fn sha256_hex(data: &[u8]) -> String {
    let mut hasher = Sha256::new();
    hasher.update(data);
    hex::encode(hasher.finalize())
}

pub fn hmac_sha256_hex(secret: &str, message: &[u8]) -> String {
    let Ok(mut mac) = HmacSha256::new_from_slice(secret.as_bytes()) else { return String::new(); };
    mac.update(message);
    hex::encode(mac.finalize().into_bytes())
}

pub fn build_cors(origins: &[String]) -> CorsLayer {
    let parsed: Vec<HeaderValue> = origins
        .iter()
        .filter_map(|o| HeaderValue::from_str(o).ok())
        .collect();
    CorsLayer::new()
        .allow_origin(AllowOrigin::list(parsed))
        .allow_methods([Method::GET, Method::POST, Method::PATCH, Method::DELETE, Method::OPTIONS])
        .allow_headers([
            header::CONTENT_TYPE,
            header::AUTHORIZATION,
            HeaderName::from_static("x-license-key"),
            HeaderName::from_static("x-zc-timestamp"),
            HeaderName::from_static("x-zc-nonce"),
            HeaderName::from_static("x-zc-signature"),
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
        headers
            .get("x-forwarded-for")
            .and_then(|v| v.to_str().ok())
            .and_then(|s| s.split(',').next())
            .map(str::trim)
            .filter(|s| !s.is_empty())
            .unwrap_or("proxy-client")
    } else {
        headers
            .get("x-real-ip")
            .and_then(|v| v.to_str().ok())
            .map(str::trim)
            .filter(|s| !s.is_empty())
            .unwrap_or("direct-client")
    };
    let key = format!("{scope}:{ip}");
    let store = RATE_BUCKETS.get_or_init(|| Mutex::new(HashMap::new()));
    let mut map = store.lock().map_err(|_| AppError::Internal("Rate limiter lock error".into()))?;
    let now = Instant::now();
    let window = Duration::from_secs(window_secs);
    if map.len() > 512 {
        map.retain(|_, v| v.last().map(|t| now.duration_since(*t) < Duration::from_secs(3600)).unwrap_or(false));
    }
    let hits = map.entry(key).or_default();
    hits.retain(|t| now.duration_since(*t) < window);
    if hits.len() >= max_hits {
        return Err(AppError::TooManyRequests("Terlalu banyak percobaan. Silakan tunggu sebentar.".into()));
    }
    hits.push(now);
    Ok(())
}

/// Validasi anti-replay (Timestamp +-120 detik + Nonce sekali pakai + HMAC-SHA256)
/// apabila klien menyertakan header X-ZC-Signature.
pub fn verify_optional_request_signature(
    headers: &HeaderMap,
    method: &str,
    path: &str,
    subject_key: &str,
    secret: &str,
) -> Result<bool, StatusCode> {
    let Some(sig_hdr) = headers.get("x-zc-signature").and_then(|v| v.to_str().ok()) else {
        return Ok(false);
    };
    let ts_str = headers.get("x-zc-timestamp").and_then(|v| v.to_str().ok()).unwrap_or("");
    let nonce = headers.get("x-zc-nonce").and_then(|v| v.to_str().ok()).unwrap_or("");
    let Ok(ts) = ts_str.trim().parse::<i64>() else {
        return Err(StatusCode::UNAUTHORIZED);
    };
    if nonce.trim().len() < 8 {
        return Err(StatusCode::UNAUTHORIZED);
    }

    let now = Utc::now().timestamp();
    if (now - ts).abs() > 120 {
        return Err(StatusCode::UNAUTHORIZED);
    }

    let canonical = format!("{}|{}|{}|{}|{}", method.to_uppercase(), path, ts, nonce.trim(), subject_key);
    let expected = hmac_sha256_hex(secret, canonical.as_bytes());
    if !constant_time_eq(expected.as_bytes(), sig_hdr.trim().as_bytes()) {
        return Err(StatusCode::UNAUTHORIZED);
    }

    let store = NONCE_CACHE.get_or_init(|| Mutex::new(HashMap::new()));
    let mut nonces = store.lock().map_err(|_| StatusCode::INTERNAL_SERVER_ERROR)?;
    nonces.retain(|_, exp| *exp > now);
    let nonce_key = format!("{}:{}", subject_key, nonce.trim());
    if nonces.contains_key(&nonce_key) {
        return Err(StatusCode::CONFLICT);
    }
    nonces.insert(nonce_key, now + 180);
    Ok(true)
}

#[derive(Serialize, Deserialize)]
pub struct LicenseCertificateClaims {
    pub iss: String,
    pub license_key: String,
    pub product_slug: String,
    pub organization_name: String,
    pub license_model: String,
    pub status: String,
    pub valid_until: Option<String>,
    pub offline_grace_days: i64,
    pub issued_at: i64,
}

/// Menerbitkan sertifikat lisensi bertanda tangan HMAC-SHA256 untuk validasi offline di klien (RAPORIN/POS/SIMS).
pub fn sign_license_certificate(claims: &LicenseCertificateClaims, secret: &str) -> String {
    let payload = serde_json::to_string(claims).unwrap_or_default();
    let sig = hmac_sha256_hex(secret, payload.as_bytes());
    format!("{}.{}", STANDARD.encode(payload), sig)
}
