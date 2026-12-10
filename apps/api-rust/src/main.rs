mod auth;
mod handlers;
mod models;
mod state;

use axum::{routing::{get, patch, post}, Router};
use sqlx::postgres::PgPoolOptions;
use std::env;
use tower_http::cors::CorsLayer;
use state::AppState;

#[tokio::main]
async fn main() {
    let _ = dotenvy::from_filename("../../.env");
    let db_url = env::var("DATABASE_URL").expect("DATABASE_URL wajib diisi");

    let pool = PgPoolOptions::new()
        .max_connections(5)
        .connect(&db_url)
        .await
        .expect("Gagal terhubung ke PostgreSQL");

    sqlx::raw_sql(include_str!("init_quotations.sql"))
        .execute(&pool)
        .await
        .expect("Gagal inisialisasi tabel quotations");

    let app_state = AppState {
        db: pool,
        is_neon: db_url.contains("neon.tech"),
        admin_email: env::var("ADMIN_EMAIL").unwrap_or_else(|_| "admin@zerocode.id".into()),
        admin_password: env::var("ADMIN_PASSWORD").unwrap_or_else(|_| "zerocode2026".into()),
        admin_secret: env::var("ADMIN_SECRET").unwrap_or_else(|_| "zc-studio-secret-key-2026".into()),
    };

    let app = Router::new()
        .route("/api/health", get(handlers::public::health))
        .route("/api/v1/products", get(handlers::public::list_products).post(handlers::admin::create_product))
        .route("/api/v1/products/{id}", patch(handlers::admin::update_product))
        .route("/api/v1/license/verify", post(handlers::public::verify_license))
        .route("/api/v1/auth/login", post(handlers::admin::login))
        .route("/api/v1/licenses", get(handlers::admin::list_licenses).post(handlers::admin::create_license))
        .route("/api/v1/licenses/{id}/status", patch(handlers::admin::update_status))
        .route("/api/v1/invoices", get(handlers::invoices::list_invoices).post(handlers::invoices::create_invoice))
        .route("/api/v1/invoices/{id}/pay", patch(handlers::invoices::mark_paid))
        .route("/api/v1/quotations", get(handlers::quotations::list_quotations).post(handlers::quotations::submit_quotation))
        .route("/api/v1/quotations/{id}/status", patch(handlers::quotations::update_quotation_status))
        .layer(CorsLayer::permissive())
        .with_state(app_state);

    let listener = tokio::net::TcpListener::bind("127.0.0.1:8787").await.unwrap();
    println!("ZEROCODE Rust API aktif di http://127.0.0.1:8787");
    axum::serve(listener, app).await.unwrap();
}
