use axum::http::{HeaderMap, StatusCode};
use base64::{engine::general_purpose::STANDARD, Engine as _};
use chrono::Utc;
use hmac::{Hmac, Mac};
use serde::{Deserialize, Serialize};
use sha2::Sha256;

type HmacSha256 = Hmac<Sha256>;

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
    let mut mac = HmacSha256::new_from_slice(secret.as_bytes()).expect("HMAC key");
    mac.update(payload.as_bytes());
    let sig = hex::encode(mac.finalize().into_bytes());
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
    let mut mac = HmacSha256::new_from_slice(secret.as_bytes()).expect("HMAC key");
    mac.update(payload.as_bytes());
    if hex::encode(mac.finalize().into_bytes()) != sig {
        return Err(StatusCode::UNAUTHORIZED);
    }
    Ok(())
}
