# CODEZERO HUB — SYSTEM ARCHITECTURE & PRODUCT BLUEPRINT
**Brand:** CODEZERO
**Jenis Sistem:** Serverless Product Storefront, Hybrid Licensing Control Plane, Invoicing & Support Hub
**Versi Dokumen:** 1.0 (Baseline)
**Target Infrastruktur:** 100% Serverless (Cloudflare Pages/Workers + Neon Serverless Postgres)

## 1. Visi & Portofolio Produk Awal
CODEZERO adalah wadah induk komersial & operasional yang menaungi seluruh produk perangkat lunak siap jual maupun tahap pengembangan:
1. `paparu-pos` (**Paparu POS** — Cafe & Resto): Jual Putus (*One-Time*) + *Add-on* Maintenance/Cloud (Aktif).
2. `tirta-pos` (**Tirta POS** — Karaoke & Lounge): Jual Putus (*One-Time*) + *Add-on* Maintenance/Cloud (Aktif).
3. `raporin` (**Raporin** — E-Rapor Multi-Sekolah): Langganan Tahunan/Semesteran (Tahap Kloning & Penyempurnaan).
4. `sakti-sims` (**Sakti SIMS** — Sistem Informasi Sekolah): Langganan Tahunan / Kontrak Institusi (Tahap Pengembangan).

## 2. Piagam Tata Kelola Rekayasa (Engineering Governance)
1. **Read-Before-Write:** Wajib memeriksa kode aktual sebelum mengusulkan atau menulis perubahan.
2. **Analisis Efek Domino (Blast Radius):** Petakan dampak `DB Schema -> API Contract -> Client Cache -> UI -> Print` sebelum mengedit.
3. **Modularitas Ketat:** Maksimal ~350 baris per file komponen UI.
4. **Zero Hardcoding:** Brand, paket harga, nomor rekening, dan profil produk wajib dibaca dari database/konfigurasi.
5. **Isolasi Repositori:** Tiap produk dikelola di direktori terpisah dan terhubung ke CODEZERO Hub lewat REST API.

## 3. Arsitektur 100% Serverless (Scale-to-Zero)
- **Frontend (`apps/web`):** React + Vite + TypeScript + Tailwind CSS (Cloudflare Pages, `< 200 KB`).
- **Backend (`apps/api`):** Hono + TypeScript di atas Cloudflare Workers (`< 5 ms` cold start).
- **Database:** Neon Serverless Postgres (terpisah total dari database transaksi operasional produk klien).
- **Cetak Dokumen:** Client-side `@media print` CSS presisi kertas A4 (Penawaran, Invoice & Kwitansi).

## 4. Skema Database Inti (`0001_init_codezero_hub.sql`)
- `products`: Katalog produk (`slug`, `name`, `category`, `tagline`, `description`, `demo_url`, `pricing_models`, `is_active`).
- `organizations`: Profil klien/instansi (`code`, `name`, `org_type`, `pic_name`, `pic_phone`, `pic_email`, `city`).
- `licenses_subscriptions`: Kendali lisensi (`organization_id`, `product_id`, `license_key`, `license_model`, `status`, `max_quota`, `valid_from`, `valid_until`, `maintenance_until`).
- `invoices_payments`: Penagihan (`invoice_number`, `organization_id`, `license_id`, `transaction_type`, `items`, `total_amount`, `status`, `payment_method`, `due_date`, `paid_at`).
- `support_tickets`: Layanan purnajual (`ticket_code`, `organization_id`, `product_id`, `category`, `priority`, `subject`, `description`, `status`, `resolution_notes`).
- `product_releases`: Catatan rilis & unduhan installer (`product_id`, `version`, `release_notes`, `download_url`, `is_critical`).

## 5. Protokol Verifikasi Lisensi Universal
- **Endpoint:** `POST /api/v1/license/verify` (Header: `X-License-Key: <LICENSE_KEY>`).
- **Offline Grace Period:** Aplikasi klien menyimpan *signed license cache* lokal hingga 14 hari saat offline sebelum menyegarkan status ke server.
