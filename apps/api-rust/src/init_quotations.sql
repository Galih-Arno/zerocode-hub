
CREATE TABLE IF NOT EXISTS quotations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    quote_number VARCHAR(32) UNIQUE NOT NULL,
    org_name VARCHAR(200) NOT NULL,
    pic_name VARCHAR(150) NOT NULL,
    pic_contact VARCHAR(150) NOT NULL,
    product_slug VARCHAR(80) NOT NULL,
    product_name VARCHAR(150) NOT NULL,
    plan_type VARCHAR(100) NOT NULL,
    notes TEXT,
    status VARCHAR(32) NOT NULL DEFAULT 'NEW',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
