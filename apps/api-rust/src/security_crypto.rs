use base64::{engine::general_purpose::STANDARD, Engine as _};
use hmac::{Hmac, Mac};
use serde::{Deserialize, Serialize};
use sha2::{Digest, Sha256};

type HmacSha256 = Hmac<Sha256>;

pub fn constant_time_eq(a: &[u8], b: &[u8]) -> bool {
    if a.len() != b.len() { return false; }
    let mut diff: u8 = 0;
    for (&x, &y) in a.iter().zip(b.iter()) { diff |= x ^ y; }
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
    pub active_modules: Vec<String>,
    pub issued_at: i64,
}

pub fn sign_license_certificate(claims: &LicenseCertificateClaims, secret: &str) -> String {
    let payload = serde_json::to_string(claims).unwrap_or_default();
    let sig = hmac_sha256_hex(secret, payload.as_bytes());
    format!("{}.{}", STANDARD.encode(payload), sig)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_constant_time_eq() {
        assert!(constant_time_eq(b"zerocode", b"zerocode"));
        assert!(!constant_time_eq(b"zerocode", b"zerocodx"));
        assert!(!constant_time_eq(b"short", b"longer"));
    }
}
