mod auth;
mod config;
mod customer_auth;
mod error;
mod handlers;
mod models;
mod security;
mod security_crypto;
mod state;

use axum::{extract::DefaultBodyLimit, routing::{get, patch, post}, Router};
use sqlx::postgres::PgPoolOptions;
use std::net::SocketAddr;
use config::AppConfig;
use handlers::{auth as h_auth, customer_auth as c_auth, customer_portal as c_portal, invoices, license_seats, licenses, orders, organizations, plans_admin, products, public, quotations, releases_admin, settings_admin};
use axum::middleware;
use security::{build_cors, security_headers_middleware};
use state::AppState;

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    let cfg = AppConfig::from_env().map_err(|e| format!("Konfigurasi .env tidak valid: {e}"))?;

    let pool = PgPoolOptions::new()
        .max_connections(10)
        .connect(&cfg.database_url)
        .await?;

    sqlx::migrate!("./migrations").run(&pool).await?;

    let state = AppState {
        db: pool,
        is_neon: cfg.is_neon,
        admin_email: cfg.admin_email,
        admin_password: cfg.admin_password,
        admin_secret: cfg.admin_secret,
    };

    let app = Router::new()
        .route("/api/health", get(public::health))
        .route("/api/v1/public/settings", get(public::get_public_settings))
        .route("/api/v1/public/verify", get(handlers::public_doc_verify::verify_public_document))
        .route("/api/v1/admin/settings", patch(settings_admin::update_studio_settings))
        .route("/api/v1/products", get(public::list_products).post(products::create_product))
        .route("/api/v1/products/{id}", patch(products::update_product))
        .route("/api/v1/products/{slug}/addons", get(handlers::addons::list_product_addons))
        .route("/api/v1/addons", get(handlers::addons::list_all_addons))
        .route("/api/v1/admin/products/{product_id}/addons", post(handlers::addons::create_addon))
        .route("/api/v1/admin/products/{product_id}/categories", patch(handlers::addons::update_product_categories))
        .route("/api/v1/admin/addons/{id}", patch(handlers::addons::update_addon).delete(handlers::addons::delete_addon))
        .route("/api/v1/license/verify", post(public::verify_license))
        .route("/api/v1/quotations", get(quotations::list_quotations).post(quotations::submit_quotation))
        .route("/api/v1/quotations/{id}/status", patch(quotations::update_quotation_status))
        .route("/api/v1/auth/login", post(h_auth::login))
        .route("/api/v1/customer/register", post(c_auth::register_customer))
        .route("/api/v1/customer/login", post(c_auth::login_customer))
        .route("/api/v1/customer/forgot-password", post(handlers::customer_password_reset::request_password_reset))
        .route("/api/v1/customer/reset-password", post(handlers::customer_password_reset::confirm_password_reset))
        .route("/api/v1/customer/dashboard", get(c_portal::customer_dashboard))
        .route("/api/v1/customer/profile", patch(c_portal::update_customer_profile))
        .route("/api/v1/customer/password", patch(c_portal::change_customer_password))
        .route("/api/v1/portal/orders/by-number/{order_number}", get(handlers::order_detail::get_portal_order_by_number))
        .route("/api/v1/portal/orders/{id}", axum::routing::delete(c_portal::cancel_pending_order))
        .route("/api/v1/licenses", get(licenses::list_licenses).post(licenses::create_license))
        .route("/api/v1/licenses/{id}/status", patch(licenses::update_license_status))
        .route("/api/v1/licenses/{id}/modules", patch(licenses::update_license_modules))
        .route("/api/v1/licenses/{id}/infra", patch(handlers::licenses_infra::update_license_infra))
        .route("/api/v1/licenses/{id}/renew", post(licenses::renew_license))
        .route("/api/v1/licenses/{id}/reset-seats", post(license_seats::admin_reset_license_seats))
        .route("/api/v1/portal/licenses/{id}/reset-seats", post(license_seats::customer_reset_license_seats))
        .route("/api/v1/organizations", get(organizations::list_organizations))
        .route("/api/v1/organizations/{id}", axum::routing::delete(organizations::delete_empty_organization))
        .route("/api/v1/plans", get(orders::list_plans))
        .route("/api/v1/checkout", post(orders::create_checkout))
        .route("/api/v1/orders/{order_number}/confirm-payment", post(orders::confirm_payment))
        .route("/api/v1/portal/lookup", get(orders::portal_lookup))
        .route("/api/v1/portal/renew", post(orders::request_portal_renewal))
        .route("/api/v1/admin/orders", get(orders::list_admin_orders))
        .route("/api/v1/admin/orders/{id}/approve", post(orders::approve_order))
        .route("/api/v1/admin/orders/{id}/reject", post(orders::reject_order))
        .route("/api/v1/admin/plans", post(plans_admin::upsert_plan))
        .route("/api/v1/admin/releases", get(releases_admin::list_releases).post(releases_admin::upsert_release))
        .route("/api/v1/admin/plans/{id}", axum::routing::delete(plans_admin::delete_plan))
        .route("/api/v1/invoices", get(invoices::list_invoices).post(invoices::create_invoice))
        .route("/api/v1/invoices/{id}/pay", patch(invoices::mark_paid))
        .route("/api/v1/invoices/{id}/provision-license", post(invoices::provision_license_from_invoice))
        .layer(DefaultBodyLimit::max(8 * 1024 * 1024))
        .layer(middleware::from_fn(security_headers_middleware))
        .layer(build_cors(&cfg.allowed_origins))
        .with_state(state);

    let ip = if cfg.app_env == "production" { [0, 0, 0, 0] } else { [127, 0, 0, 1] };
    let addr = SocketAddr::from((ip, cfg.port));
    println!("ZEROCODE Hub API aktif di http://{addr}");
    let listener = tokio::net::TcpListener::bind(addr).await?;
    axum::serve(listener, app).await?;
    Ok(())
}
