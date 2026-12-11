use axum::http::{HeaderMap, StatusCode};
use base64::{engine::general_purpose::STANDARD, Engine as _};
use chrono::Utc;
use serde::{Deserialize, Serialize};
use crate::security::{constant_time_eq, hmac_sha256_hex};

#[derive(Serialize, Deserialize)]
struct Claims {
    email: String,
    exp: i64,
}

pub fn sign_token(email: &str, secret: &str) -> String {
    let claims = Claims {
        email: email.to_string(),
        exp: Utc::now().timestamp_millis() + 24 * 60 * 60 * 1000,
    };
    let payload = serde_json::to_string(&claims).unwrap_or_default();
    let sig = hmac_sha256_hex(secret, payload.as_bytes());
    format!("{}.{}", STANDARD.encode(payload), sig)
}

pub fn require_admin(headers: &HeaderMap, secret: &str) -> Result<(), StatusCode> {
    let auth = headers
        .get("authorization")
        .and_then(|v| v.to_str().ok())
        .unwrap_or("");
    let Some(token) = auth.strip_prefix("Bearer ") else {
        return Err(StatusCode::UNAUTHORIZED);
    };
    let Some((b64, sig)) = token.trim().split_once('.') else {
        return Err(StatusCode::UNAUTHORIZED);
    };
    let Ok(bytes) = STANDARD.decode(b64) else {
        return Err(StatusCode::UNAUTHORIZED);
    };
    let Ok(payload) = String::from_utf8(bytes) else {
        return Err(StatusCode::UNAUTHORIZED);
    };
    let Ok(claims) = serde_json::from_str::<Claims>(&payload) else {
        return Err(StatusCode::UNAUTHORIZED);
    };
    if Utc::now().timestamp_millis() > claims.exp {
        return Err(StatusCode::UNAUTHORIZED);
    }
    let expected_sig = hmac_sha256_hex(secret, payload.as_bytes());
    if !constant_time_eq(expected_sig.as_bytes(), sig.as_bytes()) {
        return Err(StatusCode::UNAUTHORIZED);
    }
    Ok(())
}
