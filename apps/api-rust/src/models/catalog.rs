use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use serde_json::Value;
use sqlx::FromRow;
use uuid::Uuid;

#[derive(Serialize, FromRow)]
pub struct ProductRow {
    pub id: Uuid,
    pub slug: String,
    pub name: String,
    pub category: String,
    pub tagline: String,
    pub description: String,
    pub demo_url: Option<String>,
    pub pricing_models: Value,
}

#[derive(Deserialize)]
pub struct CreateProductReq {
    pub slug: String,
    pub name: String,
    pub category: String,
    pub tagline: String,
    pub description: String,
    pub demo_url: Option<String>,
}

#[derive(Deserialize)]
pub struct UpdateProductReq {
    pub name: String,
    pub category: String,
    pub tagline: String,
    pub description: String,
    pub demo_url: Option<String>,
    pub is_active: bool,
}

#[derive(Serialize, FromRow)]
pub struct ProductPlanRow {
    pub id: Uuid,
    pub product_id: Uuid,
    pub product_slug: String,
    pub product_name: String,
    pub plan_code: String,
    pub name: String,
    pub billing_cycle: String,
    pub price_idr: f64,
    pub max_quota: i32,
    pub features: Value,
    pub is_popular: bool,
}

#[derive(Deserialize)]
pub struct UpsertPlanReq {
    pub product_slug: String,
    pub plan_code: String,
    pub name: String,
    pub billing_cycle: String,
    pub price_idr: f64,
    pub is_popular: bool,
}

#[derive(Serialize, FromRow)]
pub struct LicenseListRow {
    pub id: Uuid,
    pub org: String,
    pub product: String,
    pub product_slug: String,
    pub model: String,
    pub status: String,
    pub key: String,
    pub valid_until: Option<DateTime<Utc>>,
}

#[derive(Deserialize)]
pub struct CreateLicenseReq {
    pub org_name: String,
    pub org_type: Option<String>,
    pub pic_name: Option<String>,
    pub pic_phone: Option<String>,
    pub pic_email: String,
    pub product_slug: String,
    pub license_model: String,
}

#[derive(Deserialize)]
pub struct UpdateStatusReq {
    pub status: String,
}

#[derive(Deserialize)]
pub struct RenewLicenseReq {
    pub months: Option<i32>,
}

#[allow(dead_code)]
#[derive(Deserialize)]
pub struct LoginReq {
    pub email: String,
    pub password: String,
}
