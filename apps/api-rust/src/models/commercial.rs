use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use serde_json::Value;
use sqlx::FromRow;
use uuid::Uuid;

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
    pub status: Option<String>,
    pub payment_method: Option<String>,
}

#[derive(Deserialize)]
pub struct PayInvoiceReq {
    pub payment_method: String,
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
pub struct CheckoutReq {
    pub plan_code: String,
    pub customer_name: String,
    pub pic_name: String,
    pub pic_phone: String,
    pub promo_code: Option<String>,
    pub payment_method: Option<String>,
    pub selected_category: Option<String>,
    pub selected_modules: Option<Vec<String>>,
}

#[derive(Deserialize)]
pub struct ConfirmPaymentReq {
    pub payment_proof_note: String,
    pub sender_bank: String,
    pub sender_name: String,
    pub proof_image_data: String,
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
    pub proof_image_data: Option<String>,
    pub sender_bank: Option<String>,
    pub sender_name: Option<String>,
    pub rejection_reason: Option<String>,
    pub renewal_license_id: Option<Uuid>,
    pub status: String,
    pub invoice_number: Option<String>,
    pub license_key: Option<String>,
    pub license_status: Option<String>,
    pub valid_until: Option<DateTime<Utc>>,
    pub active_modules: Value,
    pub selected_category: Option<String>,
    pub selected_modules: Value,
    pub created_at: DateTime<Utc>,
}

#[derive(Deserialize)]
pub struct RejectOrderReq {
    pub reason: String,
}

#[derive(Deserialize)]
pub struct PortalRenewReq {
    pub license_key: String,
    pub plan_code: String,
    pub payment_method: Option<String>,
}
