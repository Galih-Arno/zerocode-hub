use argon2::{password_hash::{PasswordHash, PasswordVerifier}, Argon2};
use axum::{extract::State, http::HeaderMap, Json};
use serde::Deserialize;
use serde_json::{json, Value};
use std::{collections::HashMap, sync::{Mutex, OnceLock}, time::{Duration, Instant}};
use crate::{auth::sign_token, error::AppError, security::check_rate_limit, state::AppState};

#[derive(Deserialize)]
pub struct AdminLoginReq {
    pub email: String,
    pub password: String,
}

static ADMIN_FAIL_STATE: OnceLock<Mutex<HashMap<String, (u32, Option<Instant>)>>> = OnceLock::new();

fn extract_ip(headers: &HeaderMap) -> String {
    headers
        .get("x-forwarded-for")
        .or_else(|| headers.get("x-real-ip"))
        .and_then(|v| v.to_str().ok())
        .and_then(|s| s.split(',').next())
        .map(str::trim)
        .filter(|s| !s.is_empty())
        .unwrap_or("127.0.0.1")
        .to_string()
}

pub fn verify_admin_password(input: &str, db_hash: Option<&str>, env_password: &str) -> bool {
    if let Some(h) = db_hash.map(str::trim).filter(|s| !s.is_empty()) {
        if let Ok(parsed) = PasswordHash::new(h) {
            return Argon2::default().verify_password(input.as_bytes(), &parsed).is_ok();
        }
        return false;
    }
    input == env_password
}

pub async fn login(
    State(st): State<AppState>,
    headers: HeaderMap,
    Json(body): Json<AdminLoginReq>,
) -> Result<Json<Value>, AppError> {
    let client_ip = extract_ip(&headers);
    if let Ok(allowed) = std::env::var("ADMIN_ALLOWED_IPS") {
        let list: Vec<&str> = allowed.split(',').map(str::trim).filter(|s| !s.is_empty()).collect();
        if !list.is_empty() && !list.iter().any(|ip| *ip == client_ip) {
            return Err(AppError::Unauthorized("Akses Studio ditolak dari jaringan ini.".into()));
        }
    }

    check_rate_limit(&headers, "admin_login", 5, 600)?;

    let store = ADMIN_FAIL_STATE.get_or_init(|| Mutex::new(HashMap::new()));
    if let Ok(mut map) = store.lock() {
        if let Some((fails, Some(until))) = map.get(&client_ip).cloned() {
            if Instant::now() < until {
                return Err(AppError::TooManyRequests("Gerbang admin terkunci sementara karena percobaan gagal berulang. Coba lagi dalam 15 menit.".into()));
            }
            if fails >= 5 {
                map.remove(&client_ip);
            }
        }
    }

    let db_hash: Option<String> = sqlx::query_scalar(
        "SELECT admin_password_hash FROM studio_settings WHERE id = 1"
    )
    .fetch_optional(&st.db)
    .await?
    .flatten();

    let cred_ok = body.email.trim().eq_ignore_ascii_case(&st.admin_email)
        && verify_admin_password(&body.password, db_hash.as_deref(), &st.admin_password);

    if cred_ok {
        if let Ok(mut map) = store.lock() {
            map.remove(&client_ip);
        }
        if let Err(e) = sqlx::query(
            "INSERT INTO admin_audit_logs (actor_email, action, client_ip, status, details) VALUES ($1, 'ADMIN_LOGIN', $2, 'SUCCESS', 'Login Studio Control Plane berhasil')"
        )
        .bind(&st.admin_email)
        .bind(&client_ip)
        .execute(&st.db)
        .await {
            eprintln!("[AUDIT_LOG_ERROR] Gagal mencatat login admin sukses: {e}");
        }

        let token = sign_token(&st.admin_email, &st.admin_secret);
        Ok(Json(json!({ "success": true, "token": token })))
    } else {
        tokio::time::sleep(Duration::from_millis(1200)).await;
        if let Ok(mut map) = store.lock() {
            let entry = map.entry(client_ip.clone()).or_insert((0, None));
            entry.0 += 1;
            if entry.0 >= 5 {
                entry.1 = Some(Instant::now() + Duration::from_secs(900));
            }
        }
        if let Err(e) = sqlx::query(
            "INSERT INTO admin_audit_logs (actor_email, action, client_ip, status, details) VALUES ($1, 'ADMIN_LOGIN', $2, 'FAILED', 'Percobaan login admin ditolak')"
        )
        .bind(body.email.trim())
        .bind(&client_ip)
        .execute(&st.db)
        .await {
            eprintln!("[AUDIT_LOG_ERROR] Gagal mencatat login admin gagal: {e}");
        }

        Err(AppError::Unauthorized("Kredensial administrator tidak valid.".into()))
    }
}
