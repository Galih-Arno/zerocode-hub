use std::env;

#[derive(Clone, Debug)]
#[allow(dead_code)]
pub struct AppConfig {
    pub app_env: String,
    pub database_url: String,
    pub is_neon: bool,
    pub port: u16,
    pub admin_email: String,
    pub admin_password: String,
    pub admin_secret: String,
    pub allowed_origins: Vec<String>,
}

impl AppConfig {
    pub fn from_env() -> Result<Self, String> {
        dotenvy::dotenv().ok();
        let app_env = env::var("APP_ENV")
            .unwrap_or_else(|_| "development".into())
            .trim()
            .to_lowercase();
        let database_url = env::var("DATABASE_URL")
            .unwrap_or_else(|_| "postgres://postgres:postgres@127.0.0.1:5436/zerocode_hub".into());
        let is_neon = database_url.contains("neon.tech");
        let port = env::var("PORT")
            .ok()
            .and_then(|p| p.parse().ok())
            .unwrap_or(8787);
        let admin_email = env::var("ADMIN_EMAIL").unwrap_or_else(|_| "admin@zerocode.id".into());
        let admin_password = env::var("ADMIN_PASSWORD").unwrap_or_else(|_| "zerocode2026".into());
        let admin_secret = env::var("ADMIN_SECRET").unwrap_or_else(|_| "zc-local-dev-secret-2026".into());

        if app_env == "production" {
            if admin_password == "zerocode2026" || admin_password.trim().len() < 12 {
                return Err("APP_ENV=production menolak ADMIN_PASSWORD default atau < 12 karakter".into());
            }
            if admin_secret == "zc-local-dev-secret-2026" || admin_secret.trim().len() < 24 {
                return Err("APP_ENV=production menolak ADMIN_SECRET default atau < 24 karakter".into());
            }
        }

        let allowed_origins = env::var("ALLOWED_ORIGINS")
            .unwrap_or_else(|_| "http://localhost:5173,http://127.0.0.1:5173".into())
            .split(',')
            .map(|s| s.trim().to_string())
            .filter(|s| !s.is_empty())
            .collect();

        Ok(Self {
            app_env,
            database_url,
            is_neon,
            port,
            admin_email,
            admin_password,
            admin_secret,
            allowed_origins,
        })
    }
}
