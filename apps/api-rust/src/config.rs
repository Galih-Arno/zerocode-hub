use std::env;

#[derive(Clone, Debug)]
pub struct AppConfig {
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
        let database_url = env::var("DATABASE_URL")
            .unwrap_or_else(|_| "postgres://postgres:postgres@127.0.0.1:5435/zerocode_hub".into());
        let is_neon = database_url.contains("neon.tech");
        let port = env::var("PORT")
            .ok()
            .and_then(|p| p.parse().ok())
            .unwrap_or(8787);
        let admin_email = env::var("ADMIN_EMAIL").unwrap_or_else(|_| "admin@zerocode.id".into());
        let admin_password = env::var("ADMIN_PASSWORD").unwrap_or_else(|_| "zerocode2026".into());
        let admin_secret = env::var("ADMIN_SECRET").unwrap_or_else(|_| "zc-local-dev-secret-2026".into());
        let allowed_origins = env::var("ALLOWED_ORIGINS")
            .unwrap_or_else(|_| "http://localhost:5173,http://127.0.0.1:5173".into())
            .split(',')
            .map(|s| s.trim().to_string())
            .filter(|s| !s.is_empty())
            .collect();

        Ok(Self {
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
