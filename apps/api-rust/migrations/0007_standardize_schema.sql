-- Migrasi 0006: Standardisasi Enum Lisensi & Skema Product Releases
UPDATE licenses_subscriptions
SET license_model = 'PERPETUAL'
WHERE license_model IN ('PERPETUAL_ONPREMISE', 'ONE_TIME');

UPDATE licenses_subscriptions
SET license_model = 'YEARLY'
WHERE license_model IN ('SUBSCRIPTION', 'SAAS_SUBSCRIPTION', 'SUBSCRIPTION_ANNUAL');

UPDATE invoices_payments
SET transaction_type = 'PERPETUAL'
WHERE transaction_type IN ('PERPETUAL_ONPREMISE', 'ONE_TIME');

UPDATE invoices_payments
SET transaction_type = 'YEARLY'
WHERE transaction_type IN ('SUBSCRIPTION', 'SAAS_SUBSCRIPTION', 'SUBSCRIPTION_ANNUAL');

ALTER TABLE product_releases
    ADD COLUMN IF NOT EXISTS file_size_mb numeric(8,2),
    ADD COLUMN IF NOT EXISTS sha256_checksum varchar(128);
