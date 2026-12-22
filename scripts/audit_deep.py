#!/usr/bin/env python3
"""ZEROCODE Hub — Deep Forensic Audit v11 (100% Read-Only).

Melengkapi scripts/audit_system.py dengan pemindaian mendalam lintas:
  - DB Migrations (FK index, money/time types, CHECK, ON DELETE, numbering)
  - Rust API (47-route auth/rate-limit/audit/TX matrix, upload & URL hygiene)
  - Studio Admin (SEMUA file TS/TSX/CSS/HTML + matriks CRUD per domain)
  - Web & Portal (SEMUA file TS/TSX/CSS/HTML + SEO/A11y/async/form traps)
  - Cross-App Parity & Build dist/ Forensics
  - Infra, CI/CD, Config (tsconfig/vite/Dockerfile/workflows/.env keys/git)
"""
from __future__ import annotations

import argparse
import difflib
import json
import re
import subprocess
import sys
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
API_DIR = ROOT / "apps/api-rust"
RS_SRC = API_DIR / "src"
MIG_DIR = API_DIR / "migrations"
WEB_APP = ROOT / "apps/web"
STU_APP = ROOT / "apps/studio"
WEB_SRC = WEB_APP / "src"
STU_SRC = STU_APP / "src"

FINDINGS: list[dict] = []


def add(sev: str, domain: str, code: str, msg: str, loc: str = "") -> None:
    FINDINGS.append({"sev": sev, "domain": domain, "code": code, "loc": loc, "msg": msg})


def read(p: Path) -> str:
    try:
        return p.read_text(encoding="utf-8", errors="ignore")
    except OSError:
        return ""


def rel(p: Path) -> str:
    try:
        return str(p.relative_to(ROOT))
    except ValueError:
        return str(p)


def walk_files(base: Path, exts: tuple[str, ...]) -> list[Path]:
    if not base.exists():
        return []
    return sorted(
        p for p in base.rglob("*")
        if p.is_file() and p.suffix in exts and "node_modules" not in p.parts and "dist" not in p.parts
    )


def strip_comments_line(line: str) -> str:
    # Heuristik ringan agar // di dalam string URL tidak terpotong
    if line.strip().startswith("//"):
        return ""
    return re.sub(r"(?<!:)//.*$", "", line)


def extract_balanced(text: str, start: int, open_ch: str, close_ch: str) -> tuple[str, int]:
    """Ekstrak isi antara open_ch..close_ch dengan toleransi string, komentar, & Rust lifetime."""
    n = len(text)
    if start >= n or text[start] != open_ch:
        return "", start
    depth = 0
    i = start
    in_str = False
    in_line_cmt = False
    in_blk_cmt = False
    while i < n:
        ch = text[i]
        nxt = text[i + 1] if i + 1 < n else ""
        if in_line_cmt:
            if ch == "\n":
                in_line_cmt = False
            i += 1
            continue
        if in_blk_cmt:
            if ch == "*" and nxt == "/":
                in_blk_cmt = False
                i += 2
                continue
            i += 1
            continue
        if in_str:
            if ch == "\\":
                i += 2
                continue
            if ch == '"':
                in_str = False
            i += 1
            continue
        if ch == "/" and nxt == "/":
            in_line_cmt = True
            i += 2
            continue
        if ch == "/" and nxt == "*":
            in_blk_cmt = True
            i += 2
            continue
        if ch == '"':
            in_str = True
            i += 1
            continue
        if ch == "'":
            # Tangani char literal Rust '{' atau '\n' tanpa merusak lifetime 'a
            if i + 2 < n and text[i + 2] == "'":
                i += 3
                continue
            if i + 3 < n and text[i + 1] == "\\" and text[i + 3] == "'":
                i += 4
                continue
        if ch == open_ch:
            depth += 1
        elif ch == close_ch:
            depth -= 1
            if depth == 0:
                return text[start + 1 : i], i + 1
        i += 1
    return text[start + 1 :], n


def extract_jsx_tags(text: str, tag: str) -> list[tuple[int, str]]:
    """Ambil pembuka tag JSX (tahan terhadap '=>' di dalam prop {...})."""
    out: list[tuple[int, str]] = []
    pat = re.compile(rf"<{tag}(?=[\s>/])")
    n = len(text)
    for m in pat.finditer(text):
        i = m.start()
        ln = text.count("\n", 0, i) + 1
        brace = 0
        quote = ""
        j = m.end()
        while j < n:
            ch = text[j]
            if quote:
                if ch == "\\":
                    j += 2
                    continue
                if ch == quote:
                    quote = ""
                j += 1
                continue
            if ch in ('"', "'", "`"):
                quote = ch
            elif ch == "{":
                brace += 1
            elif ch == "}" and brace > 0:
                brace -= 1
            elif ch == ">" and brace == 0:
                out.append((ln, text[i : j + 1]))
                break
            j += 1
    return out


# ==============================================================================
# 1. DEEP AUDIT DATABASE & MIGRASI SQL
# ==============================================================================
def audit_db(verbose: bool) -> dict:
    print("\n[1] DB & MIGRASI SQL • INDEKS FK, TIPE UANG/WAKTU, CHECK & ON DELETE")
    migs = sorted(MIG_DIR.glob("*.sql")) if MIG_DIR.exists() else []
    nums = [int(m.name[:4]) for m in migs if m.name[:4].isdigit()]
    gaps = sorted(set(range(min(nums), max(nums) + 1)) - set(nums)) if nums else []

    all_sql = "\n".join(read(m) for m in migs)
    # Kumpulkan semua kolom yang diindeks oleh CREATE INDEX atau UNIQUE
    indexed_cols: dict[str, set[str]] = defaultdict(set)
    for im in re.finditer(
        r"CREATE\s+(?:UNIQUE\s+)?INDEX\s+(?:IF\s+NOT\s+EXISTS\s+)?\S+\s+ON\s+([a-zA-Z0-9_]+)\s*\(([^)]+)\)",
        all_sql, re.IGNORECASE,
    ):
        tbl = im.group(1).lower()
        for col in im.group(2).split(","):
            cname = col.strip().split()[0].strip('"').lower()
            indexed_cols[tbl].add(cname)

    tables: dict[str, list[str]] = {}
    fk_missing_idx: list[str] = []
    fk_no_on_delete: list[str] = []
    float_money: list[str] = []
    naive_ts: list[str] = []
    no_check_price: list[str] = []

    money_kw = re.compile(r"\b(price|amount|total|subtotal|discount|revenue|fee|cost)(_idr)?\b", re.I)

    for m in migs:
        sql = read(m)
        for tm in re.finditer(
            r"CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?([a-zA-Z0-9_]+)\s*\(",
            sql, re.IGNORECASE,
        ):
            tbl = tm.group(1).lower()
            body, _ = extract_balanced(sql, tm.end() - 1, "(", ")")
            lines = [re.sub(r"--.*$", "", l).strip().rstrip(",") for l in body.splitlines()]
            lines = [l for l in lines if l]
            tables[tbl] = lines
            for line in lines:
                low = line.lower()
                # Primary / Unique otomatis terindeks
                if low.startswith(("constraint", "primary key", "unique", "check", "foreign key")):
                    um = re.search(r"unique\s*\(([^)]+)\)", low)
                    if um:
                        for c in um.group(1).split(","):
                            indexed_cols[tbl].add(c.strip().split()[0].strip('"'))
                    fkm = re.search(r"foreign\s+key\s*\(([^)]+)\)\s*references", low)
                    if fkm:
                        col = fkm.group(1).strip().split()[0].strip('"')
                        if col not in indexed_cols[tbl]:
                            fk_missing_idx.append(f"{tbl}.{col}")
                        if "on delete" not in low:
                            fk_no_on_delete.append(f"{tbl}.{col}")
                    continue
                parts = line.split()
                if len(parts) < 2:
                    continue
                col = parts[0].strip('"').lower()
                if "primary key" in low or " unique" in low:
                    indexed_cols[tbl].add(col)
                if "references" in low:
                    if col not in indexed_cols[tbl]:
                        fk_missing_idx.append(f"{tbl}.{col}")
                    if "on delete" not in low:
                        fk_no_on_delete.append(f"{tbl}.{col}")
                if money_kw.search(col) and re.search(r"\b(real|double\s+precision|float4|float8|float)\b", low):
                    float_money.append(f"{m.name}:{tbl}.{col}")
                if re.search(r"\btimestamp\b", low) and "with time zone" not in low and "timestamptz" not in low:
                    naive_ts.append(f"{m.name}:{tbl}.{col}")
                if money_kw.search(col) and "check" not in low and "numeric" in low and col in ("price_idr", "total_amount", "subtotal_amount"):
                    no_check_price.append(f"{tbl}.{col}")

    # ALTER TABLE ... ADD COLUMN ... REFERENCES
    for m in migs:
        sql = read(m)
        for am in re.finditer(
            r"ALTER\s+TABLE\s+(?:IF\s+EXISTS\s+)?([a-zA-Z0-9_]+)\s+ADD\s+COLUMN\s+(?:IF\s+NOT\s+EXISTS\s+)?([a-zA-Z0-9_]+)\s+([^;]+);",
            sql, re.IGNORECASE,
        ):
            tbl, col, rest = am.group(1).lower(), am.group(2).lower(), am.group(3).lower()
            if "references" in rest:
                if col not in indexed_cols[tbl]:
                    fk_missing_idx.append(f"{tbl}.{col} (alter)")
                if "on delete" not in rest:
                    fk_no_on_delete.append(f"{tbl}.{col} (alter)")
            if re.search(r"\btimestamp\b", rest) and "with time zone" not in rest and "timestamptz" not in rest:
                naive_ts.append(f"{m.name}:{tbl}.{col} (alter)")

    # Saring CHECK table-level agar tidak false positive
    for tbl, lines in tables.items():
        joined = "\n".join(lines).lower()
        no_check_price = [x for x in no_check_price if not (x.startswith(f"{tbl}.") and f"check ({x.split('.')[1]}" in joined)]

    fk_missing_idx = sorted(set(fk_missing_idx))
    fk_no_on_delete = sorted(set(fk_no_on_delete))
    print(f"  - Migrasi: {len(migs)} file | Tabel CREATE: {len(tables)} | Gap historis: {gaps}")
    for lvl, code, label, hits in [
        ("WARN", "DB_FK_NO_INDEX", "Kolom FK tanpa indeks (potensi seq-scan)", fk_missing_idx),
        ("INFO", "DB_FK_NO_ON_DELETE", "Kolom FK tanpa ON DELETE eksplisit", fk_no_on_delete),
        ("HIGH", "DB_FLOAT_MONEY", "Kolom uang bertipe FLOAT/REAL/DOUBLE", float_money),
        ("WARN", "DB_NAIVE_TIMESTAMP", "Kolom TIMESTAMP tanpa TIME ZONE", naive_ts),
        ("INFO", "DB_NO_CHECK_PRICE", "Kolom harga/total tanpa CHECK >= 0", sorted(set(no_check_price))),
    ]:
        tag = "OK" if not hits else lvl
        preview = ", ".join(hits[:6]) + (f" (+{len(hits)-6})" if len(hits) > 6 else "")
        print(f"  - [{tag}] [{code}] {label}: {len(hits)}" + (f" -> {preview}" if hits else ""))
        for h in hits:
            if lvl != "INFO":
                add(lvl, "DB", code, label, h)
        if verbose and len(hits) > 6:
            for h in hits[6:]:
                print(f"        {h}")

    return {"migrations": len(migs), "tables": len(tables), "fk_missing_idx": len(fk_missing_idx)}


# ==============================================================================
# 2. DEEP AUDIT BACKEND RUST (MATRIKS 47 RUTE + HYGIENE)
# ==============================================================================
def audit_api(verbose: bool) -> dict:
    print("\n[2] BACKEND RUST • MATRIKS AUTH / RATE-LIMIT / AUDIT / TX & VALIDASI")
    rs_files = walk_files(RS_SRC, (".rs",))
    main_rs = read(RS_SRC / "main.rs")

    # Peta alias modul -> file & fungsi
    fn_index: dict[str, tuple[Path, str]] = {}
    for f in rs_files:
        txt = read(f)
        for fm in re.finditer(r"(?:pub(?:\([^)]*\))?\s+)?async\s+fn\s+([a-zA-Z0-9_]+)\s*\(", txt):
            name = fm.group(1)
            brace_pos = txt.find("{", fm.end())
            if brace_pos != -1:
                body, _ = extract_balanced(txt, brace_pos, "{", "}")
                fn_index[f"{f.stem}::{name}"] = (f, body)
                fn_index.setdefault(f"*::{name}", (f, body))

    # Ekstrak semua rute Axum dari main.rs
    routes: list[tuple[str, str, str]] = []
    for rm in re.finditer(r"\.route\s*\(", main_rs):
        inner, _ = extract_balanced(main_rs, rm.end() - 1, "(", ")")
        pm = re.match(r'\s*"([^"]+)"\s*,\s*(.*)', inner, re.S)
        if not pm:
            continue
        rpath, handler_expr = pm.group(1), pm.group(2)
        for hm in re.finditer(
            r"(?:axum::routing::)?(get|post|put|patch|delete)\s*\(\s*([a-zA-Z0-9_:]+)\s*\)",
            handler_expr,
        ):
            routes.append((hm.group(1).upper(), rpath, hm.group(2)))

    admin_prefixes = ("/api/v1/admin/", "/api/v1/organizations", "/api/v1/quotations", "/api/v1/licenses", "/api/v1/invoices")
    public_allow = {
        ("POST", "/api/v1/auth/login"),
        ("POST", "/api/v1/quotations"),
        ("POST", "/api/v1/license/verify"),
        ("POST", "/api/v1/checkout"),
        ("POST", "/api/v1/customer/login"),
        ("POST", "/api/v1/customer/register"),
        ("POST", "/api/v1/customer/forgot-password"),
        ("POST", "/api/v1/customer/reset-password"),
    }

    missing_auth: list[str] = []
    missing_audit: list[str] = []
    missing_tx: list[str] = []
    missing_ratelimit: list[str] = []
    unbounded_list: list[str] = []
    route_matrix: list[dict] = []

    for method, rpath, hsym in routes:
        fn_name = hsym.split("::")[-1]
        entry = fn_index.get(f"{hsym.split('::')[-2]}::{fn_name}" if "::" in hsym else f"*::{fn_name}") or fn_index.get(f"*::{fn_name}")
        f_path, body = entry if entry else (None, "")
        has_admin = "require_admin" in body
        has_cust = "require_customer" in body
        has_hmac = bool(re.search(r"X-ZC-Signature|verify_.*hmac|hmac|signature", body, re.I))
        has_rl = bool(re.search(r"rate_limit|check_rate|RATE_BUCKETS|limiter", body, re.I))
        has_audit = "admin_audit_logs" in body or "log_admin_action" in body or "write_audit" in body
        has_tx = ".begin()" in body
        writes = len(re.findall(r"\b(INSERT\s+INTO|UPDATE\s+[a-z_]+\s+SET|DELETE\s+FROM)\b", body, re.I))
        is_mut = method in ("POST", "PUT", "PATCH", "DELETE")

        auth_label = "ADMIN" if has_admin else "CUST" if has_cust else "HMAC" if has_hmac else "PUBLIC"
        route_matrix.append({
            "method": method, "path": rpath, "handler": hsym,
            "file": rel(f_path) if f_path else "?",
            "auth": auth_label, "rl": has_rl, "audit": has_audit, "tx": has_tx, "writes": writes,
        })

        if (rpath.startswith(admin_prefixes) or (rpath.startswith("/api/v1/products") and is_mut) or (rpath.startswith("/api/v1/releases") and is_mut)):
            if not has_admin and (method, rpath) not in public_allow:
                # /api/v1/invoices/{id}/pay bisa jadi admin, /api/v1/quotations GET admin
                if f_path:
                    missing_auth.append(f"{method} {rpath} -> {hsym} (cek manual)")
        if (rpath.startswith("/api/v1/portal/") or rpath.startswith("/api/v1/customer/")) and (method, rpath) not in public_allow:
            if rpath != "/api/v1/portal/lookup" and not has_cust:
                missing_auth.append(f"{method} {rpath} -> {hsym} (tanpa require_customer)")
        if has_admin and is_mut and not has_audit and f_path:
            missing_audit.append(f"{method} {rpath} ({f_path.name})")
        if is_mut and writes >= 2 and not has_tx and f_path:
            missing_tx.append(f"{method} {rpath} ({writes} write tanpa tx di {f_path.name})")
        if (method, rpath) in public_allow and not has_rl and f_path:
            missing_ratelimit.append(f"{method} {rpath} ({f_path.name})")
        if method == "GET" and "fetch_all" in body and "LIMIT" not in body.upper() and f_path:
            if any(k in rpath for k in ("licenses", "orders", "invoices", "organizations", "quotations", "audit", "tickets")):
                unbounded_list.append(f"{method} {rpath} ({f_path.name})")

    print(f"  - Total rute terpetakan: {len(routes)}")
    for lvl, code, label, hits in [
        ("HIGH", "API_AUTH_CHECK", "Rute sensitif belum terdeteksi guard auth", missing_auth),
        ("WARN", "API_AUDIT_GAP", "Mutasi ADMIN tanpa INSERT admin_audit_logs", missing_audit),
        ("WARN", "API_MULTI_WRITE_NO_TX", "Handler >=2 operasi tulis tanpa db.begin()", missing_tx),
        ("WARN", "API_PUBLIC_NO_RL", "Endpoint publik sensitif tanpa rate-limit lokal", missing_ratelimit),
        ("INFO", "API_UNBOUNDED_SELECT", "GET list fetch_all tanpa LIMIT", unbounded_list),
    ]:
        tag = "OK" if not hits else lvl
        preview = ", ".join(hits[:5]) + (f" (+{len(hits)-5})" if len(hits) > 5 else "")
        print(f"  - [{tag}] [{code}] {label}: {len(hits)}" + (f" -> {preview}" if hits else ""))
        for h in hits:
            if lvl != "INFO":
                add(lvl, "API", code, label, h)
        if verbose and len(hits) > 5:
            for h in hits[5:]:
                print(f"        {h}")

    # Checks global Rust: DefaultBodyLimit, let _ =, #[allow(, URL/upload validation, hardcoded port/host
    has_body_limit = any("DefaultBodyLimit" in read(f) for f in rs_files)
    let_underscore: list[str] = []
    allows: list[str] = []
    dbg_prints: list[str] = []
    hardcoded_hosts: list[str] = []
    todos: list[str] = []
    upload_mime_ok = False
    url_scheme_ok = False

    for f in rs_files:
        txt = read(f)
        if "proof_image_data" in txt and any(k in txt for k in ("data:image/", "application/pdf", "starts_with")):
            upload_mime_ok = True
        if "download_url" in txt and ("https://" in txt or "starts_with(\"http" in txt):
            url_scheme_ok = True
        for ln, raw in enumerate(txt.splitlines(), 1):
            l = strip_comments_line(raw)
            if not l.strip():
                continue
            if "let _ =" in l and "rollback" not in l:
                let_underscore.append(f"{f.name}:{ln} -> {l.strip()[:70]}")
            if "#[allow(" in l:
                allows.append(f"{f.name}:{ln} -> {l.strip()}")
            if re.search(r"\b(dbg!|println!)\(", l) and f.name != "main.rs":
                dbg_prints.append(f"{f.name}:{ln} -> {l.strip()[:70]}")
            if re.search(r"(:5435|dev-local|changeme|admin123)", l, re.I):
                hardcoded_hosts.append(f"{f.name}:{ln} -> {l.strip()[:70]}")
            if re.search(r"\b(TODO|FIXME|HACK|XXX)\b", raw):
                todos.append(f"{f.name}:{ln}")

    for lvl, code, label, ok, extra in [
        ("WARN", "API_BODY_LIMIT", "Middleware DefaultBodyLimit aktif", has_body_limit, ""),
        ("WARN", "API_UPLOAD_MIME", "Validasi MIME/prefix bukti transfer (proof_image_data)", upload_mime_ok, ""),
        ("WARN", "API_URL_SCHEME", "Validasi skema https:// untuk download_url rilis", url_scheme_ok, ""),
    ]:
        print(f"  - [{'OK' if ok else lvl}] [{code}] {label}: {'YA' if ok else 'TIDAK'}")
        if not ok:
            add(lvl, "API", code, label, extra)

    for lvl, code, label, hits in [
        ("WARN", "API_LET_UNDERSCORE", "Nilai/error dibuang dengan 'let _ ='", let_underscore),
        ("INFO", "API_ALLOW_ATTR", "Supresi compiler #[allow(...)]", allows),
        ("WARN", "API_DBG_PRINT", "Sisa dbg!/println! di luar main.rs", dbg_prints),
        ("HIGH", "API_LEGACY_SECRET_PORT", "Sisa :5435 / dev-local / kredensial lemah", hardcoded_hosts),
        ("INFO", "API_TODO", "Catatan TODO/FIXME/HACK", todos),
    ]:
        tag = "OK" if not hits else lvl
        preview = ", ".join(hits[:4]) + (f" (+{len(hits)-4})" if len(hits) > 4 else "")
        print(f"  - [{tag}] [{code}] {label}: {len(hits)}" + (f" -> {preview}" if hits else ""))
        for h in hits:
            if lvl != "INFO":
                add(lvl, "API", code, label, h)

    return {"routes": len(routes), "route_matrix": route_matrix}


# ==============================================================================
# 3. DEEP AUDIT FRONTEND (ALL FILES — STUDIO & WEB)
# ==============================================================================
FEEDBACK_RE = re.compile(
    r"\b(setErr|setError|setMsg|setMessage|setToast|setNotice|setBanner|setFeedback|setSaved|setStatus|setInfo|setWarn|setAlert|onNotify|onError|toast)\b"
)
CONFIRM_RE = re.compile(r"(confirm|Confirm|Yakin|Hapus\?|pendingDelete|confirmId|setConfirm|deleteTarget)", re.I)
MUTATION_RE = re.compile(r"method\s*:\s*['\"](POST|PUT|PATCH|DELETE)['\"]")


def audit_frontend_app(domain: str, app_dir: Path, src_dir: Path, label: str, verbose: bool) -> dict:
    print(f"\n[{'3' if domain == 'STUDIO' else '4'}] {label} • PEMINDAIAN SELURUH FILE, A11Y, REACT/ASYNC & FORM")
    ts_files = walk_files(src_dir, (".ts", ".tsx"))
    css_files = walk_files(src_dir, (".css",))

    # --- Konfigurasi tsconfig / vite / index.html / public ---
    tsconfig_path = app_dir / "tsconfig.json"
    tsconfig_txt = read(tsconfig_path)
    ts_strict = bool(re.search(r'"strict"\s*:\s*true', tsconfig_txt))
    ts_unused = bool(re.search(r'"noUnusedLocals"\s*:\s*true', tsconfig_txt))
    if not ts_strict:
        add("WARN", domain, f"{domain}_TS_STRICT", "tsconfig.json belum mengaktifkan strict: true", rel(tsconfig_path))
    if not ts_unused:
        add("INFO", domain, f"{domain}_TS_UNUSED", "tsconfig.json belum mengaktifkan noUnusedLocals", rel(tsconfig_path))

    vite_txt = read(app_dir / "vite.config.ts")
    sourcemap_on = bool(re.search(r"sourcemap\s*:\s*true", vite_txt))
    if sourcemap_on:
        add("WARN", domain, f"{domain}_SOURCEMAP_ON", "vite.config.ts mengaktifkan sourcemap di produksi", rel(app_dir / "vite.config.ts"))

    html_txt = read(app_dir / "index.html")
    html_gaps = []
    if 'lang="id"' not in html_txt and "lang='id'" not in html_txt:
        html_gaps.append("missing-lang-id")
    if "<title>" not in html_txt:
        html_gaps.append("missing-title")
    if domain == "WEB":
        if 'name="description"' not in html_txt:
            html_gaps.append("missing-meta-description")
        if 'property="og:title"' not in html_txt:
            html_gaps.append("missing-og-title")
    if "rel=\"icon\"" not in html_txt and "rel='icon'" not in html_txt:
        html_gaps.append("missing-favicon")
    pub_dir = app_dir / "public"
    pub_files = sorted(p.name for p in pub_dir.iterdir() if p.is_file()) if pub_dir.exists() else []
    print(f"  - Config: strict={ts_strict} | noUnusedLocals={ts_unused} | sourcemap={sourcemap_on} | public/={pub_files}")
    print(f"  - [{'OK' if not html_gaps else 'WARN'}] [{domain}_HTML_META] Kelengkapan index.html: {'lengkap' if not html_gaps else ', '.join(html_gaps)}")
    for g in html_gaps:
        add("WARN", domain, f"{domain}_HTML_META", g, rel(app_dir / "index.html"))

    if domain == "WEB":
        for req_pub in ("robots.txt", "404.html"):
            if req_pub not in pub_files:
                alt = [rel(p) for p in ROOT.rglob(req_pub) if "node_modules" not in p.parts]
                add("WARN", domain, "WEB_PUBLIC_PATH", f"{req_pub} tidak ada di apps/web/public/ (ditemukan di: {alt or 'TIDAK ADA'})", rel(pub_dir))
                print(f"  - [WARN] [WEB_PUBLIC_PATH] {req_pub} tidak di apps/web/public/ (lokasi lain: {alt or 'TIDAK ADA'})")

    # --- Pemindaian mendalam setiap file .ts / .tsx ---
    per_file_issues: dict[str, list[str]] = defaultdict(list)
    bucket: dict[str, list[str]] = defaultdict(list)
    storage_keys: set[str] = set()
    ext_urls: set[str] = set()

    for f in ts_files:
        txt = read(f)
        lines = txt.splitlines()
        name = f.name
        rpath = rel(f)

        # 1. Type safety
        for pat, code in [
            (r":\s*any\b|\bas\s+any\b", "ts-any"),
            (r"@ts-(ignore|expect-error|nocheck)", "ts-suppress"),
            (r"eslint-disable", "eslint-disable"),
        ]:
            hits = [ln for ln, l in enumerate(lines, 1) if not l.strip().startswith("//") and re.search(pat, l)]
            if hits:
                bucket[code].append(f"{name}:{hits}")
                per_file_issues[rpath].append(f"{code}:{len(hits)}")

        nn_hits = [ln for ln, l in enumerate(lines, 1) if not l.strip().startswith("//") and re.search(r"[a-zA-Z0-9_\)\]]!\.", l)]
        if nn_hits:
            bucket["non-null-assert"].append(f"{name}:{len(nn_hits)}")

        # 2. Mutasi, feedback, disabled guard, DELETE confirm
        if MUTATION_RE.search(txt):
            if not re.search(r"disabled\s*=\s*\{", txt):
                bucket["no-disabled-guard"].append(name)
                per_file_issues[rpath].append("no-disabled-guard")
            if not FEEDBACK_RE.search(txt):
                bucket["no-ui-feedback"].append(name)
                per_file_issues[rpath].append("no-ui-feedback")
        if re.search(r"method\s*:\s*['\"]DELETE['\"]", txt) and not CONFIRM_RE.search(txt):
            bucket["delete-no-confirm"].append(name)
            per_file_issues[rpath].append("delete-no-confirm")

        # 3. Native dialog & empty catch / silent promise
        for ln, l in enumerate(lines, 1):
            lc = strip_comments_line(l)
            if not lc.strip():
                continue
            if re.search(r"\b(alert|confirm|prompt)\(", lc):
                bucket["native-dialog"].append(f"{name}:{ln}")
            if re.search(r"\b(console\.log|debugger)\b", lc):
                bucket["console-log"].append(f"{name}:{ln}")
            if re.search(r"dangerouslySetInnerHTML|\.innerHTML\s*=|eval\(|new Function", lc):
                bucket["xss-sink"].append(f"{name}:{ln}")
            if re.search(r"window\.open\(", lc) and "noopener" not in lc:
                bucket["window-open-unsafe"].append(f"{name}:{ln}")
            if re.search(r"onClick=\{\(\)\s*=>\s*\{\s*\}\}", lc) or re.search(r'href=["\']#["\']', lc):
                bucket["dead-handler-href"].append(f"{name}:{ln}")
            if re.search(r"key=\{(i|idx|index)\}", lc):
                bucket["key-index"].append(f"{name}:{ln}")
            if re.search(r"\b(TODO|FIXME|HACK|XXX)\b", l):
                bucket["todo"].append(f"{name}:{ln}")
            if re.search(r"(localhost|127\.0\.0\.1|:8787|:5173|:5174)", lc):
                bucket["hardcoded-local-url"].append(f"{name}:{ln}")
            for sk in re.findall(r"(?:local|session)Storage\.(?:get|set|remove)Item\(['\"]([^'\"]+)['\"]", lc):
                storage_keys.add(sk)
            for u in re.findall(r"https?://[a-zA-Z0-9._:/-]+", lc):
                ext_urls.add(u)
            if re.search(r"\.catch\(\s*\(\)\s*=>\s*\{\s*\}\s*\)", lc):
                bucket["silent-catch-empty"].append(f"{name}:{ln}")

        # 4. Async / Lifecycle / Cleanup
        if "addEventListener(" in txt and "removeEventListener(" not in txt:
            bucket["listener-no-cleanup"].append(name)
            per_file_issues[rpath].append("listener-no-cleanup")
        if "setInterval(" in txt and "clearInterval(" not in txt:
            bucket["interval-no-cleanup"].append(name)
            per_file_issues[rpath].append("interval-no-cleanup")
        if "setTimeout(" in txt and "clearTimeout(" not in txt:
            bucket["timeout-no-cleanup"].append(name)
        if "useEffect(" in txt and "fetch(" in txt and not re.search(r"(AbortController|cancelled|canceled|let active|let mounted|ignore)", txt):
            bucket["effect-fetch-no-abort"].append(name)
        if "clipboard.writeText(" in txt and not re.search(r"\.catch\(|try\s*\{", txt):
            bucket["clipboard-no-catch"].append(name)

        # 5. JSX tags: target=_blank, button type di form, img alt, password autocomplete
        has_form = "<form" in txt
        for ln, tag in extract_jsx_tags(txt, "a"):
            if re.search(r'target\s*=\s*["\']_blank["\']', tag):
                if "noopener" not in tag:
                    kind = "noreferrer-only" if "noreferrer" in tag else "no-rel"
                    bucket["blank-no-noopener"].append(f"{name}:{ln}({kind})")
                    per_file_issues[rpath].append(f"blank:{ln}")
        if has_form:
            for ln, tag in extract_jsx_tags(txt, "button"):
                if "type=" not in tag:
                    bucket["button-no-type-in-form"].append(f"{name}:{ln}")
                    per_file_issues[rpath].append(f"btn-no-type:{ln}")
        for ln, tag in extract_jsx_tags(txt, "img"):
            if "alt=" not in tag:
                bucket["img-no-alt"].append(f"{name}:{ln}")
        for ln, tag in extract_jsx_tags(txt, "input"):
            if re.search(r'type\s*=\s*["\']password["\']', tag) and "autoComplete=" not in tag:
                bucket["password-no-autocomplete"].append(f"{name}:{ln}")

        # 6. Legacy CSS / inline style
        if re.search(r"\bzc-neo-|#0D1B4C|#F5C400", txt):
            bucket["legacy-style"].append(name)
        if txt.count("style={{") >= 4:
            bucket["heavy-inline-style"].append(f"{name}:{txt.count('style={{')}")

    # --- CSS checks ---
    css_all = "\n".join(read(c) for c in css_files)
    has_print_css = "@media print" in css_all
    has_no_print = ".no-print" in css_all
    print(f"  - CSS: {len(css_files)} file | @media print={has_print_css} | .no-print={has_no_print}")
    print(f"  - Storage keys: {sorted(storage_keys)}")
    if verbose and ext_urls:
        print(f"  - External URLs ({len(ext_urls)}): {sorted(ext_urls)[:10]}")

    rules = [
        ("CRIT", "xss-sink", "XSS / dynamic eval sink"),
        ("HIGH", "hardcoded-local-url", "Hardcoded localhost/127.0.0.1/port di src/"),
        ("HIGH", "ts-any", "Tipe TypeScript 'any'"),
        ("WARN", "ts-suppress", "Supresi @ts-ignore/@ts-expect-error"),
        ("WARN", "no-disabled-guard", "Mutasi tanpa disabled={} guard"),
        ("WARN", "no-ui-feedback", "Mutasi tanpa state feedback UI"),
        ("WARN", "delete-no-confirm", "DELETE tanpa konfirmasi UI"),
        ("WARN", "blank-no-noopener", "target=_blank tanpa eksplisit rel=noopener"),
        ("WARN", "button-no-type-in-form", "<button> tanpa type= di file ber-<form>"),
        ("WARN", "listener-no-cleanup", "addEventListener tanpa removeEventListener"),
        ("WARN", "interval-no-cleanup", "setInterval tanpa clearInterval"),
        ("WARN", "effect-fetch-no-abort", "fetch() dalam useEffect tanpa AbortController/flag"),
        ("WARN", "clipboard-no-catch", "clipboard.writeText tanpa .catch/try"),
        ("WARN", "silent-catch-empty", ".catch(() => {}) kosong"),
        ("WARN", "key-index", "React key={i/idx/index} rawan bug state"),
        ("WARN", "img-no-alt", "<img> tanpa atribut alt="),
        ("WARN", "dead-handler-href", "Handler onClick kosong / href='#'"),
        ("WARN", "window-open-unsafe", "window.open tanpa noopener"),
        ("WARN", "console-log", "Sisa console.log / debugger"),
        ("WARN", "native-dialog", "Dialog native alert/confirm/prompt"),
        ("INFO", "password-no-autocomplete", "<input type=password> tanpa autoComplete"),
        ("INFO", "non-null-assert", "TypeScript non-null assertion '!.'"),
        ("INFO", "timeout-no-cleanup", "setTimeout tanpa clearTimeout"),
        ("INFO", "legacy-style", "Token/warna CSS lama (zc-neo/#0D1B4C/#F5C400)"),
        ("INFO", "heavy-inline-style", "Inline style={{}} >= 4x dalam 1 file"),
        ("INFO", "todo", "Catatan TODO/FIXME/HACK"),
    ]
    for lvl, key, desc in rules:
        hits = bucket.get(key, [])
        if not hits and lvl == "INFO":
            continue
        tag = "OK" if not hits else lvl
        preview = ", ".join(hits[:5]) + (f" (+{len(hits)-5})" if len(hits) > 5 else "")
        print(f"  - [{tag}] [{domain}_{key.upper().replace('-', '_')}] {desc}: {len(hits)}" + (f" -> {preview}" if hits else ""))
        for h in hits:
            if lvl != "INFO":
                add(lvl, domain, f"{domain}_{key.upper().replace('-', '_')}", desc, h)
        if verbose and len(hits) > 5:
            for h in hits[5:]:
                print(f"        {h}")

    # Matriks kelengkapan khusus Studio per domain
    if domain == "STUDIO":
        print("\n  -- Matriks Kelengkapan Fitur Studio Admin (per Modul) --")
        domain_files = {
            "orders": "features/studio/OrdersFulfillmentTab.tsx",
            "quotations": "features/studio/QuotationPipelineTab.tsx",
            "invoice": "features/print/InvoicePrintView.tsx",
            "licenses": "features/studio/LicenseManagerTab.tsx",
            "organizations": "features/studio/OrganizationsTab.tsx",
            "products": "features/studio/ProductCatalogTab.tsx",
            "releases": "features/studio/ReleaseManagerTab.tsx",
            "settings": "features/studio/ConciergeSettingsTab.tsx",
            "login": "features/studio/StudioLoginForm.tsx",
            "addons_mgr": "features/studio/ProductAddonsManager.tsx",
            "prod_editor": "features/studio/ProductFormEditor.tsx",
            "lic_modal": "features/studio/LicenseModulesModal.tsx",
        }
        print(f"  {'Modul':<14} {'LOC':>4}  {'Load':<5} {'Empty':<5} {'Srch':<5} {'Feed':<5} {'Dis':<4} {'Esc':<4} {'DelC':<4}")
        for mname, sub in domain_files.items():
            fp = src_dir / sub
            if not fp.exists():
                print(f"  {mname:<14}  MISSING ({sub})")
                continue
            t = read(fp)
            loc = len(t.splitlines())
            has_load = "Y" if re.search(r"\b(loading|busy|saving|fetching)\b", t, re.I) else "-"
            has_empty = "Y" if re.search(r"\.length\s*===\s*0|Belum ada|Tidak ada", t) else "-"
            has_srch = "Y" if re.search(r"\b(search|filter|query|cari)\b", t, re.I) else "-"
            has_feed = "Y" if FEEDBACK_RE.search(t) else "-"
            has_dis = "Y" if re.search(r"disabled\s*=\s*\{", t) else "-"
            has_esc = "Y" if "Escape" in t else "-"
            has_del = "Y" if CONFIRM_RE.search(t) else "-" if re.search(r"DELETE|hapus|remove", t, re.I) else "n/a"
            print(f"  {mname:<14} {loc:>4}  {has_load:<5} {has_empty:<5} {has_srch:<5} {has_feed:<5} {has_dis:<4} {has_esc:<4} {has_del:<4}")

    return {"files": len(ts_files), "storage_keys": sorted(storage_keys)}


# ==============================================================================
# 4. CROSS-APP PARITY & BUILD DIST/ FORENSICS
# ==============================================================================
def audit_parity_and_dist() -> None:
    print("\n[5] PARITAS LINTAS-APP & FORENSIK ARTEFAK BUILD (dist/)")
    shared_pairs = [
        ("InvoiceA4Sheet", WEB_SRC / "features/portal/InvoiceA4Sheet.tsx", STU_SRC / "features/print/InvoiceA4Sheet.tsx"),
        ("paymentAccounts", WEB_SRC / "lib/paymentAccounts.ts", STU_SRC / "lib/paymentAccounts.ts"),
        ("fallbackProducts", WEB_SRC / "lib/fallbackProducts.ts", STU_SRC / "lib/fallbackProducts.ts"),
        ("api.ts", WEB_SRC / "lib/api.ts", STU_SRC / "lib/api.ts"),
    ]
    for label, p1, p2 in shared_pairs:
        if not (p1.exists() and p2.exists()):
            print(f"  - [INFO] Paritas {label}: salah satu tidak ada ({p1.exists()} vs {p2.exists()})")
            continue
        t1, t2 = read(p1), read(p2)
        ratio = difflib.SequenceMatcher(None, t1, t2).ratio() * 100
        tag = "OK" if ratio >= 99.5 else "INFO" if ratio >= 70 else "WARN"
        print(f"  - [{tag}] Paritas {label:<18}: {ratio:5.1f}% (web={len(t1.splitlines())} LOC, studio={len(t2.splitlines())} LOC)")

    for label, dist_dir, forbidden in [
        ("WEB", WEB_APP / "dist", [
            ("CRIT", "zc_admin_token"),
            ("CRIT", "/api/v1/admin"),
            ("CRIT", "DEV AUTOFILL"),
            ("HIGH", "127.0.0.1"),
            ("HIGH", "localhost:8787"),
            ("WARN", "console.log("),
            ("WARN", "Jual Putus"),
            ("WARN", "PERMANEN"),
            ("WARN", "On-Premise"),
        ]),
        ("STUDIO", STU_APP / "dist", [
            ("CRIT", "DEV AUTOFILL"),
            ("HIGH", "127.0.0.1"),
            ("HIGH", "localhost:8787"),
            ("WARN", "console.log("),
        ]),
    ]:
        if not dist_dir.exists():
            print(f"  - [INFO] dist/ {label}: tidak ditemukan")
            continue
        maps = list(dist_dir.rglob("*.map"))
        if maps:
            add("WARN", "DIST", f"{label}_SOURCEMAP_EXPOSED", "File .map sourcemap ada di dist/", str(len(maps)))
        js_files = sorted(dist_dir.rglob("*.js"))
        big_chunks = [f"{p.name} ({p.stat().st_size/1024:.1f} kB)" for p in js_files if p.stat().st_size > 500 * 1024]
        leaks = []
        joined = "\n".join(read(p) for p in js_files)
        for sev, needle in forbidden:
            if needle in joined:
                leaks.append(f"{sev}:{needle}")
                add(sev, "DIST", f"{label}_DIST_LEAK", f"String terlarang '{needle}' terdeteksi di {label} dist/", rel(dist_dir))
        print(f"  - dist/{label.lower():<6}: {len(js_files)} JS | .map={len(maps)} | chunk>500kB={len(big_chunks)} | leak={leaks or '0 (bersih)'}")
        if big_chunks:
            print(f"        Chunk besar: {', '.join(big_chunks)}")
            add("WARN", "DIST", f"{label}_BIG_CHUNK", "Chunk JS > 500 kB", ", ".join(big_chunks))


# ==============================================================================
# 5. INFRA, CI/CD, ENV KEY PARITY & GIT HYGIENE
# ==============================================================================
def audit_infra() -> None:
    print("\n[6] INFRA, CI/CD, ENV KEY PARITY & GIT HYGIENE")
    df = API_DIR / "Dockerfile"
    if df.exists():
        txt = read(df)
        checks = [
            ("multi-stage", len(re.findall(r"^FROM\s+", txt, re.M)) >= 2),
            ("non-root-USER", bool(re.search(r"^USER\s+(?!root\b)\S+", txt, re.M))),
            ("HEALTHCHECK", "HEALTHCHECK" in txt),
            ("cargo-locked", "--locked" in txt),
        ]
        missing = [k for k, ok in checks if not ok]
        print(f"  - [{'OK' if not missing else 'WARN'}] [INFRA_DOCKERFILE] Dockerfile API: {'hardened' if not missing else 'kurang ' + ', '.join(missing)}")
        for k in missing:
            add("WARN", "INFRA", "INFRA_DOCKERFILE", f"Dockerfile belum memuat {k}", rel(df))
    else:
        print("  - [INFO] Dockerfile API tidak ditemukan")

    wf_dir = ROOT / ".github/workflows"
    if wf_dir.exists():
        for wf in sorted(wf_dir.glob("*.yml")):
            txt = read(wf)
            has_perm = "permissions:" in txt
            has_sha = bool(re.search(r"uses:\s+[^@]+@[0-9a-f]{40}", txt))
            print(f"  - [INFO] Workflow {wf.name}: permissions={has_perm} | pinned_SHA={has_sha} | VITE_API_URL={'VITE_API_URL' in txt}")
            if not has_perm:
                add("INFO", "INFRA", "CI_NO_PERMISSIONS", f"Workflow {wf.name} tanpa blok permissions: minimal", rel(wf))

    # zero.sh check
    z = ROOT / "zero.sh"
    if z.exists():
        zt = read(z)
        print(f"  - [{'OK' if '5435' not in zt else 'WARN'}] [INFRA_ZERO_SH] zero.sh: strict_shell={'set -e' in zt or 'set -eu' in zt} | sisa_5435={'YA' if '5435' in zt else '0'}")
        if "5435" in zt:
            add("WARN", "INFRA", "INFRA_ZERO_SH", "zero.sh masih menyebut port :5435", rel(z))

    # Env key parity (HANYA baca nama KEY, tidak pernah cetak nilai!)
    def env_keys(p: Path) -> set[str]:
        keys = set()
        for l in read(p).splitlines():
            s = l.strip()
            if not s or s.startswith("#") or "=" not in s:
                continue
            keys.add(s.split("=", 1)[0].strip())
        return keys

    env_p, ex_p = ROOT / ".env", ROOT / ".env.example"
    if env_p.exists() and ex_p.exists():
        ek, xk = env_keys(env_p), env_keys(ex_p)
        only_env = sorted(ek - xk)
        only_ex = sorted(xk - ek)
        tag = "OK" if not (only_env or only_ex) else "WARN"
        print(f"  - [{tag}] [INFRA_ENV_PARITY] .env vs .env.example (key only): hanya_di_.env={only_env} | hanya_di_example={only_ex}")
        if only_env:
            add("WARN", "INFRA", "INFRA_ENV_PARITY", f"Key hanya di .env (belum didokumentasikan): {only_env}", ".env.example")
        if only_ex:
            add("INFO", "INFRA", "INFRA_ENV_PARITY", f"Key hanya di .env.example: {only_ex}", ".env")
    elif not ex_p.exists():
        add("INFO", "INFRA", "INFRA_NO_ENV_EXAMPLE", ".env.example tidak ditemukan", "")
        print("  - [INFO] .env.example tidak ditemukan")

    # git ls-files check untuk file sensitif / artefak build ter-track
    try:
        r = subprocess.run(["git", "ls-files"], cwd=ROOT, capture_output=True, text=True, timeout=10)
        if r.returncode == 0:
            tracked = r.stdout.splitlines()
            bad = [f for f in tracked if re.search(r"(^|/)\.env$|\.sql\.gz$|\.pem$|\.key$|^node_modules/|/node_modules/|^target/|/target/", f)]
            print(f"  - [{'OK' if not bad else 'CRIT'}] [INFRA_GIT_TRACKED] File sensitif/build ter-track git: {len(bad)}" + (f" -> {bad[:5]}" if bad else ""))
            for b in bad:
                add("CRIT", "INFRA", "INFRA_GIT_TRACKED", "File sensitif/build ter-track git", b)
    except Exception:
        print("  - [INFO] git ls-files dilewati")


def main() -> None:
    ap = argparse.ArgumentParser(description="ZEROCODE Hub Deep Forensic Audit v11")
    ap.add_argument("--domain", default="all", choices=["all", "db", "api", "studio", "web", "parity", "infra"])
    ap.add_argument("--verbose", action="store_true", help="Tampilkan seluruh detail tanpa dipotong")
    ap.add_argument("--strict", action="store_true", help="Exit 1 jika ada CRIT/HIGH")
    ap.add_argument("--json", default="/tmp/zerocode_audit_v11.json", help="Lokasi output JSON lengkap")
    args = ap.parse_args()

    print("=" * 88)
    print("ZEROCODE HUB • DEEP FORENSIC AUDIT v11 (100% READ-ONLY)")
    print("=" * 88)

    meta: dict = {}
    if args.domain in ("all", "db"):
        meta["db"] = audit_db(args.verbose)
    if args.domain in ("all", "api"):
        meta["api"] = audit_api(args.verbose)
    if args.domain in ("all", "studio"):
        meta["studio"] = audit_frontend_app("STUDIO", STU_APP, STU_SRC, "STUDIO ADMIN", args.verbose)
    if args.domain in ("all", "web"):
        meta["web"] = audit_frontend_app("WEB", WEB_APP, WEB_SRC, "WEB & PORTAL KLIEN", args.verbose)
    if args.domain in ("all", "parity"):
        audit_parity_and_dist()
    if args.domain in ("all", "infra"):
        audit_infra()

    counts = defaultdict(int)
    dom_counts: dict[str, dict[str, int]] = defaultdict(lambda: defaultdict(int))
    for f in FINDINGS:
        counts[f["sev"]] += 1
        dom_counts[f["domain"]][f["sev"]] += 1

    print("\n" + "=" * 88)
    print(f"RINGKASAN v11 | CRIT={counts['CRIT']}  HIGH={counts['HIGH']}  WARN={counts['WARN']}  INFO={counts['INFO']}")
    print("-" * 88)
    for d in ("DB", "API", "STUDIO", "WEB", "DIST", "INFRA"):
        if d in dom_counts or args.domain == "all":
            dc = dom_counts[d]
            print(f"  {d:<8}: CRIT={dc['CRIT']:2d} | HIGH={dc['HIGH']:2d} | WARN={dc['WARN']:2d}")
    print("=" * 88)

    report = {"version": "v11", "summary": dict(counts), "findings": FINDINGS, "meta": meta}
    out_p = Path(args.json)
    out_p.write_text(json.dumps(report, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"Laporan forensik lengkap (tanpa pemotongan): {out_p}")

    if args.strict and (counts["CRIT"] > 0 or counts["HIGH"] > 0):
        sys.exit(1)


if __name__ == "__main__":
    main()
