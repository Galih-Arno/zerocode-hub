-- Migrasi 0019: Indeks Foreign Key (cegah seq-scan) & CHECK harga non-negatif
CREATE INDEX IF NOT EXISTS idx_invoices_payments_license_id ON invoices_payments (license_id);
CREATE INDEX IF NOT EXISTS idx_licenses_subscriptions_product_id ON licenses_subscriptions (product_id);
CREATE INDEX IF NOT EXISTS idx_orders_invoice_id ON orders (invoice_id);
CREATE INDEX IF NOT EXISTS idx_orders_license_id ON orders (license_id);
CREATE INDEX IF NOT EXISTS idx_orders_organization_id ON orders (organization_id);
CREATE INDEX IF NOT EXISTS idx_orders_plan_id ON orders (plan_id);
CREATE INDEX IF NOT EXISTS idx_orders_product_id ON orders (product_id);
CREATE INDEX IF NOT EXISTS idx_orders_renewal_license_id ON orders (renewal_license_id);
CREATE INDEX IF NOT EXISTS idx_product_plans_product_id ON product_plans (product_id);
CREATE INDEX IF NOT EXISTS idx_support_tickets_product_id ON support_tickets (product_id);

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conname = 'chk_product_plans_price_idr_non_neg'
    ) THEN
        ALTER TABLE product_plans
            ADD CONSTRAINT chk_product_plans_price_idr_non_neg CHECK (price_idr >= 0);
    END IF;
END $$;
