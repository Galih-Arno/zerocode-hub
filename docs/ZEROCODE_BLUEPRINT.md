# ZEROCODE HUB — SYSTEM ARCHITECTURE & PRODUCT BLUEPRINT
**Brand:** ZEROCODE | **Arsitektur:** 100% Serverless (Cloudflare Pages/Workers + Neon Postgres)

## 1. Portofolio Produk Awal
1. `paparu-pos` (**Paparu POS** — Cafe & Resto): Jual Putus (*One-Time*) + *Add-on* Maintenance/Cloud.
2. `tirta-pos` (**Tirta POS** — Karaoke & Lounge): Jual Putus (*One-Time*) + *Add-on* Maintenance/Cloud.
3. `raporin` (**Raporin** — E-Rapor Multi-Sekolah): Langganan Tahunan/Semesteran.
4. `sakti-sims` (**Sakti SIMS** — Sistem Informasi Sekolah): Langganan Tahunan / Kontrak Institusi.

## 2. Tata Kelola Rekayasa (Engineering Governance)
1. **Read-Before-Write:** Periksa kode aktual sebelum mengusulkan atau menulis perubahan.
2. **Analisis Efek Domino:** Petakan `DB Schema -> API -> Client Cache -> UI -> Print` sebelum mengedit.
3. **Modularitas Ketat:** Maksimal ~350 baris per file komponen UI.
4. **Zero Hardcoding:** Brand, harga, rekening, dan profil produk wajib dari database/konfigurasi.
5. **Isolasi Repositori:** Tiap produk di direktori terpisah, terhubung via REST API standar.

## 3. Skema Database Inti (`0001_init_zerocode_hub.sql`)
- `products`: Katalog produk (`slug`, `name`, `category`, `tagline`, `description`, `demo_url`, `pricing_models`, `is_active`).
- `organizations`: Profil klien (`code`, `name`, `org_type`, `pic_name`, `pic_phone`, `pic_email`, `city`).
- `licenses_subscriptions`: Kendali lisensi (`organization_id`, `product_id`, `license_key`, `license_model`, `status`, `max_quota`, `valid_from`, `valid_until`, `maintenance_until`).
- `invoices_payments`: Penagihan (`invoice_number`, `organization_id`, `license_id`, `transaction_type`, `items`, `total_amount`, `status`, `payment_method`, `due_date`, `paid_at`).
- `support_tickets`: Layanan purnajual (`ticket_code`, `organization_id`, `product_id`, `category`, `priority`, `subject`, `description`, `status`, `resolution_notes`).
- `product_releases`: Catatan rilis & installer (`product_id`, `version`, `release_notes`, `download_url`, `is_critical`).

## 4. Protokol Verifikasi Lisensi Universal
- **Endpoint:** `POST /api/v1/license/verify` (`X-License-Key: <LICENSE_KEY>`).
- **Offline Grace Period:** Klien menyimpan *signed license cache* lokal hingga 14 hari saat offline.
