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

#[derive(Serialize, FromRow)]
pub struct InvoiceRow {
    pub id: Uuid,
    pub invoice_number: String,
    pub org: String,
    pub transaction_type: String,
    pub items: Value,
    pub total_amount: f64,
    pub status: String,
    pub payment_method: Option<String>,
    pub due_date: chrono::NaiveDate,
    pub paid_at: Option<DateTime<Utc>>,
}

#[derive(Deserialize)]
pub struct CreateInvoiceReq {
    pub org_name: String,
    pub pic_email: String,
    pub product_slug: Option<String>,
    pub transaction_type: String,
    pub description: String,
    pub total_amount: f64,
    pub due_days: Option<i64>,
}

#[derive(Deserialize)]
pub struct PayInvoiceReq {
    pub payment_method: String,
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
pub struct QuotationRow {
    pub id: Uuid,
    pub quote_number: String,
    pub org_name: String,
    pub pic_name: String,
    pub pic_contact: String,
    pub product_slug: String,
    pub product_name: String,
    pub plan_type: String,
    pub notes: Option<String>,
    pub status: String,
    pub created_at: DateTime<Utc>,
}

#[derive(Deserialize)]
pub struct CreateQuotationReq {
    pub org_name: String,
    pub pic_name: String,
    pub pic_contact: String,
    pub product_slug: String,
    pub product_name: String,
    pub plan_type: String,
    pub notes: Option<String>,
}

#[derive(Deserialize)]
pub struct UpdateQuotationStatusReq {
    pub status: String,
}

#[derive(Serialize, FromRow)]
pub struct OrganizationRow {
    pub id: Uuid,
    pub code: String,
    pub name: String,
    pub org_type: String,
    pub pic_name: String,
    pub pic_phone: String,
    pub pic_email: String,
    pub active_licenses: i64,
    pub paid_revenue: f64,
}

#[derive(Deserialize)]
pub struct RenewLicenseReq {
    pub months: Option<i32>,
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
pub struct CheckoutReq {
    pub plan_code: String,
    pub customer_name: String,
    pub pic_name: String,
    pub pic_phone: String,
    pub pic_email: String,
    pub city: Option<String>,
    pub promo_code: Option<String>,
    pub payment_method: Option<String>,
}

#[derive(Deserialize)]
pub struct ConfirmPaymentReq {
    pub pic_email: String,
    pub payment_proof_note: String,
}

#[derive(Serialize, FromRow)]
pub struct OrderRow {
    pub id: Uuid,
    pub order_number: String,
    pub customer_name: String,
    pub pic_name: String,
    pub pic_phone: String,
    pub pic_email: String,
    pub product_slug: String,
    pub product_name: String,
    pub plan_name: String,
    pub billing_cycle: String,
    pub subtotal_amount: f64,
    pub discount_amount: f64,
    pub total_amount: f64,
    pub payment_method: String,
    pub payment_proof_note: Option<String>,
    pub rejection_reason: Option<String>,
    pub renewal_license_id: Option<Uuid>,
    pub status: String,
    pub invoice_number: Option<String>,
    pub license_key: Option<String>,
    pub license_status: Option<String>,
    pub valid_until: Option<DateTime<Utc>>,
    pub created_at: DateTime<Utc>,
}

#[derive(Deserialize)]
pub struct RejectOrderReq {
    pub reason: String,
}

#[derive(Deserialize)]
pub struct PortalRenewReq {
    pub pic_email: String,
    pub license_key: String,
    pub plan_code: String,
    pub payment_method: Option<String>,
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
