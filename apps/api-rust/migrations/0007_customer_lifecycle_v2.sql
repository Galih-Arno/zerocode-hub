-- Migrasi 0007: Customer Lifecycle V2 (Reject Order & Self-Service Renewal)
ALTER TABLE orders
    ADD COLUMN IF NOT EXISTS rejection_reason TEXT,
    ADD COLUMN IF NOT EXISTS renewal_license_id UUID REFERENCES licenses_subscriptions(id);
