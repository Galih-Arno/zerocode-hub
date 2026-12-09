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
pub struct LoginReq {
    pub email: String,
    pub password: String,
}
