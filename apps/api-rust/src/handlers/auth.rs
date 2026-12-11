use axum::{extract::State, http::HeaderMap, Json};
use serde_json::{json, Value};
use crate::{auth::sign_token, error::AppError, models::LoginReq, security::check_rate_limit, state::AppState};

pub async fn login(
    State(st): State<AppState>,
    headers: HeaderMap,
    Json(body): Json<LoginReq>,
) -> Result<Json<Value>, AppError> {
    check_rate_limit(&headers, "admin_login", 10, 60)?;
    if body.email.trim().eq_ignore_ascii_case(&st.admin_email) && body.password == st.admin_password {
        let token = sign_token(&st.admin_email, &st.admin_secret);
        Ok(Json(json!({ "success": true, "token": token })))
    } else {
        Err(AppError::Unauthorized("Email atau kata sandi admin salah".into()))
    }
}
