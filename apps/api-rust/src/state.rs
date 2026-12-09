use sqlx::PgPool;

#[derive(Clone)]
pub struct AppState {
    pub db: PgPool,
    pub is_neon: bool,
    pub admin_email: String,
    pub admin_password: String,
    pub admin_secret: String,
}
