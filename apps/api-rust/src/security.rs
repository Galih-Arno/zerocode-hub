use axum::http::{header, HeaderMap, HeaderValue, Method};
use std::{collections::HashMap, sync::{Mutex, OnceLock}, time::{Duration, Instant}};
use tower_http::cors::{AllowOrigin, CorsLayer};
use crate::error::AppError;

static RATE_BUCKETS: OnceLock<Mutex<HashMap<String, Vec<Instant>>>> = OnceLock::new();

pub fn build_cors(origins: &[String]) -> CorsLayer {
    let parsed: Vec<HeaderValue> = origins
        .iter()
        .filter_map(|o| HeaderValue::from_str(o).ok())
        .collect();
    CorsLayer::new()
        .allow_origin(AllowOrigin::list(parsed))
        .allow_methods([Method::GET, Method::POST, Method::PATCH, Method::DELETE, Method::OPTIONS])
        .allow_headers([header::CONTENT_TYPE, header::AUTHORIZATION])
}

pub fn check_rate_limit(headers: &HeaderMap, scope: &str, max_hits: usize, window_secs: u64) -> Result<(), AppError> {
    let ip = headers
        .get("x-forwarded-for")
        .and_then(|v| v.to_str().ok())
        .and_then(|s| s.split(',').next())
        .map(str::trim)
        .unwrap_or("local-client");
    let key = format!("{scope}:{ip}");
    let store = RATE_BUCKETS.get_or_init(|| Mutex::new(HashMap::new()));
    let mut map = store.lock().map_err(|_| AppError::Internal("Rate limiter lock error".into()))?;
    let now = Instant::now();
    let window = Duration::from_secs(window_secs);
    let hits = map.entry(key).or_default();
    hits.retain(|t| now.duration_since(*t) < window);
    if hits.len() >= max_hits {
        return Err(AppError::TooManyRequests("Terlalu banyak percobaan. Silakan tunggu sebentar.".into()));
    }
    hits.push(now);
    Ok(())
}
