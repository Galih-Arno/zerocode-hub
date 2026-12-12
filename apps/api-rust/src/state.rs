use sqlx::PgPool;

#[derive(Clone)]
pub struct AppState {
    pub db: PgPool,
    #[allow(dead_code)]
    pub is_neon: bool,
    pub admin_email: String,
    pub admin_password: String,
    pub admin_secret: String,
}
