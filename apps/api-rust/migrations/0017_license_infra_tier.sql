-- B2.2: Penandaan jalur infrastruktur internal (khusus Studio Admin, tidak tampil di publik)
ALTER TABLE licenses_subscriptions
  ADD COLUMN IF NOT EXISTS infra_tier TEXT NOT NULL DEFAULT 'SHARED_VPS';
