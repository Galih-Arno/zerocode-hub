# Arsitektur Sistem — ZEROCODE Hub (zerocode-hub)

## 1. Struktur Modular Monolith
- **Backend (`apps/api-rust`)**: Rust Axum 0.8 + SQLx 0.8 + PostgreSQL 16 (`:5435`), migrasi `sqlx::migrate!`, HMAC-SHA256 auth, CORS allowlist, dan in-memory rate limiter.
- **Frontend (`apps/web`)**: React 19 + TypeScript + Vite (`:5173`) + Tailwind CSS, modular per fitur (`catalog`, `admin`, `studio`, `print`).

## 2. Alur Komersial End-to-End
1. **Lead (`POST /api/v1/quotations`)**: Calon klien mengirim permintaan penawaran dari etalase publik.
2. **Pipeline (`GET/PATCH /api/v1/quotations`)**: Admin meninjau tiket dan mengonversi menjadi draf Invoice A4.
3. **Invoice Ledger (`POST /api/v1/invoices`, `PATCH /api/v1/invoices/{id}/pay`)**: Tagihan tersimpan ke database hingga status `PAID`.
4. **1-Click License Provisioning (`POST /api/v1/invoices/{id}/provision-license`)**: Satu klik menerbitkan kunci lisensi `ZC-<PROD>-2026-<HEX>`.
5. **Verifikasi Klien (`POST /api/v1/license/verify`)**: Produk klien (Paparu POS, Tirta POS, Raporin, Sakti SIMS) memverifikasi keaktifan lisensi.

## 3. Standar Tata Kelola
- Tanpa secret hardcoded; seluruh konfigurasi melalui `.env` (`ALLOWED_ORIGINS`, `ADMIN_SECRET`, `DATABASE_URL`).
- Handler Rust bebas `.unwrap()` di jalur request dan seluruh file terjaga modular.
