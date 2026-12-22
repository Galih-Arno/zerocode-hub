use argon2::{
    password_hash::{rand_core::OsRng, PasswordHash, PasswordHasher, PasswordVerifier, SaltString},
    Argon2,
};
use axum::http::{HeaderMap, StatusCode};
use base64::{engine::general_purpose::STANDARD, Engine as _};
use chrono::Utc;
use serde::{Deserialize, Serialize};
use uuid::Uuid;
use crate::security::{constant_time_eq, hmac_sha256_hex};

#[derive(Serialize, Deserialize, Clone)]
pub struct CustomerClaims {
    pub role: String,
    pub user_id: Uuid,
    pub org_id: Uuid,
    pub email: String,
    pub exp: i64,
}

pub fn hash_password(password: &str) -> String {
    let salt = SaltString::generate(&mut OsRng);
    if let Ok(hashed) = Argon2::default().hash_password(password.as_bytes(), &salt) {
        return hashed.to_string();
    }
    let fallback_salt = Uuid::new_v4().simple().to_string();
    let mut digest = hmac_sha256_hex(&fallback_salt, password.as_bytes());
    for _ in 0..2000 {
        digest = hmac_sha256_hex(&fallback_salt, digest.as_bytes());
    }
    format!("zc1${fallback_salt}${digest}")
}

pub fn verify_password(password: &str, stored: &str) -> bool {
    if stored.starts_with("$argon2") {
        let Ok(parsed_hash) = PasswordHash::new(stored) else {
            return false;
        };
        return Argon2::default()
            .verify_password(password.as_bytes(), &parsed_hash)
            .is_ok();
    }
    let parts: Vec<&str> = stored.split('$').collect();
    if parts.len() != 3 || parts[0] != "zc1" {
        return false;
    }
    let (salt, expected) = (parts[1], parts[2]);
    let mut digest = hmac_sha256_hex(salt, password.as_bytes());
    for _ in 0..2000 {
        digest = hmac_sha256_hex(salt, digest.as_bytes());
    }
    constant_time_eq(digest.as_bytes(), expected.as_bytes())
}

pub fn sign_customer_token(user_id: Uuid, org_id: Uuid, email: &str, secret: &str) -> String {
    let claims = CustomerClaims {
        role: "CUSTOMER".into(),
        user_id,
        org_id,
        email: email.to_string(),
        exp: Utc::now().timestamp_millis() + 7 * 24 * 60 * 60 * 1000,
    };
    let payload = serde_json::to_string(&claims).unwrap_or_default();
    let sig = hmac_sha256_hex(secret, payload.as_bytes());
    format!("{}.{}", STANDARD.encode(payload), sig)
}

pub fn require_customer(headers: &HeaderMap, secret: &str) -> Result<CustomerClaims, StatusCode> {
    let auth = headers.get("authorization").and_then(|v| v.to_str().ok()).unwrap_or("");
    let token = auth.strip_prefix("Bearer ").ok_or(StatusCode::UNAUTHORIZED)?;
    let (b64, sig) = token.trim().split_once('.').ok_or(StatusCode::UNAUTHORIZED)?;
    let bytes = STANDARD.decode(b64).map_err(|_| StatusCode::UNAUTHORIZED)?;
    let payload = String::from_utf8(bytes).map_err(|_| StatusCode::UNAUTHORIZED)?;
    let claims = serde_json::from_str::<CustomerClaims>(&payload).map_err(|_| StatusCode::UNAUTHORIZED)?;
    if claims.role != "CUSTOMER" || Utc::now().timestamp_millis() > claims.exp {
        return Err(StatusCode::UNAUTHORIZED);
    }
    let expected_sig = hmac_sha256_hex(secret, payload.as_bytes());
    if !constant_time_eq(expected_sig.as_bytes(), sig.as_bytes()) {
        return Err(StatusCode::UNAUTHORIZED);
    }
    Ok(claims)
}
