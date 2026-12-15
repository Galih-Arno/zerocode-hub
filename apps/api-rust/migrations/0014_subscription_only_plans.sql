-- Migrasi 0014: Kebijakan Komersial Subscription-Only (Menghapus Opsi Jual Putus / ONE_TIME)
UPDATE product_plans
SET is_active = FALSE
WHERE UPPER(billing_cycle) IN ('ONE_TIME', 'PERPETUAL');

UPDATE products
SET pricing_models = '["MONTHLY","YEARLY"]'::jsonb;
