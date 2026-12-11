-- Migrasi 0001: Skema Inti ZEROCODE Hub
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS organizations (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    code varchar(30) NOT NULL UNIQUE,
    name varchar(150) NOT NULL,
    org_type varchar(50) NOT NULL,
    pic_name varchar(120) NOT NULL,
    pic_phone varchar(30) NOT NULL,
    pic_email varchar(120) NOT NULL UNIQUE,
    city varchar(100),
    created_at timestamptz DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS products (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    slug varchar(50) NOT NULL UNIQUE,
    name varchar(120) NOT NULL,
    category varchar(50) NOT NULL,
    tagline text NOT NULL,
    description text NOT NULL,
    demo_url text,
    pricing_models jsonb DEFAULT '[]'::jsonb NOT NULL,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamptz DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS licenses_subscriptions (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE RESTRICT,
    product_id uuid NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
    license_key varchar(64) NOT NULL UNIQUE,
    license_model varchar(30) NOT NULL,
    status varchar(30) NOT NULL,
    max_quota jsonb DEFAULT '{}'::jsonb NOT NULL,
    valid_from timestamptz DEFAULT now() NOT NULL,
    valid_until timestamptz,
    maintenance_until timestamptz,
    last_verified_at timestamptz,
    created_at timestamptz DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS invoices_payments (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    invoice_number varchar(50) NOT NULL UNIQUE,
    organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE RESTRICT,
    license_id uuid REFERENCES licenses_subscriptions(id),
    transaction_type varchar(30) NOT NULL,
    items jsonb NOT NULL,
    total_amount numeric(14,2) NOT NULL,
    status varchar(30) NOT NULL,
    payment_method varchar(50),
    payment_proof_url text,
    due_date date NOT NULL,
    paid_at timestamptz,
    created_at timestamptz DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS quotations (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    quote_number varchar(32) NOT NULL UNIQUE,
    org_name varchar(200) NOT NULL,
    pic_name varchar(150) NOT NULL,
    pic_contact varchar(150) NOT NULL,
    product_slug varchar(80) NOT NULL,
    product_name varchar(150) NOT NULL,
    plan_type varchar(100) NOT NULL,
    notes text,
    status varchar(32) DEFAULT 'NEW'::varchar NOT NULL,
    created_at timestamptz DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS product_releases (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    product_id uuid NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    version varchar(30) NOT NULL,
    release_notes text NOT NULL,
    download_url text,
    is_critical boolean DEFAULT false NOT NULL,
    released_at timestamptz DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS support_tickets (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    ticket_code varchar(30) NOT NULL UNIQUE,
    organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE RESTRICT,
    product_id uuid NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
    category varchar(30) NOT NULL,
    priority varchar(20) DEFAULT 'NORMAL'::varchar NOT NULL,
    subject varchar(200) NOT NULL,
    description text NOT NULL,
    attachment_url text,
    status varchar(30) DEFAULT 'OPEN'::varchar NOT NULL,
    resolution_notes text,
    created_at timestamptz DEFAULT now() NOT NULL,
    updated_at timestamptz DEFAULT now() NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_invoices_org_status ON invoices_payments (organization_id, status);
CREATE INDEX IF NOT EXISTS idx_licenses_org ON licenses_subscriptions (organization_id);
CREATE INDEX IF NOT EXISTS idx_licenses_status ON licenses_subscriptions (status);
CREATE INDEX IF NOT EXISTS idx_tickets_org_status ON support_tickets (organization_id, status);
