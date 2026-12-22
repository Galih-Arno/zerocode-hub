#!/usr/bin/env python3
"""
Audit Sistem Forensik v7 (Final) — ZEROCODE Hub (100% read-only)
Selaras dengan ARCHITECTURE.md, ENGINEERING_GOVERNANCE.md, ZEROCODE_BLUEPRINT.md v2.1,
dan AUDIT_DAN_EVALUASI_ZEROCODE_HUB.txt (Tahap 1 - Tahap 33).

Pemakaian:
  python3 scripts/audit_system.py                  # Audit penuh (read-only)
  python3 scripts/audit_system.py --gate           # + cargo check warnings & typecheck
  python3 scripts/audit_system.py --full           # + npm audit --omit=dev (& cargo audit jika ada)
  python3 scripts/audit_system.py --strict         # Exit 1 jika ada CRIT atau HIGH
  python3 scripts/audit_system.py --json           # Simpan ke /tmp/zerocode_audit_v7.json
"""
import argparse
import difflib
import gzip
import json
import re
import shutil
import subprocess
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
RS_DIR = ROOT / "apps/api-rust/src"
CARGO_TOML = ROOT / "apps/api-rust/Cargo.toml"
MIG_DIR = ROOT / "apps/api-rust/migrations"
WEB_DIR = ROOT / "apps/web/src"
STU_DIR = ROOT / "apps/studio/src"

EXPECTED_TABLES = [
    "organizations", "products", "product_plans", "orders",
    "licenses_subscriptions", "invoices_payments", "quotations",
    "product_releases", "support_tickets", "product_addons",
    "customer_users", "admin_audit_logs", "studio_settings",
    "license_activations", "customer_password_resets",
]
REQUIRED_COLUMNS = [
    ("licenses_subscriptions", "active_modules"),
    ("licenses_subscriptions", "max_seats"),
    ("licenses_subscriptions", "infra_tier"),
    ("orders", "selected_category"),
    ("orders", "selected_modules"),
    ("product_plans", "is_active"),
    ("products", "is_active"),
]
ACTIVE_UMBRELLA = {"skola", "kasirin", "kantorin"}
ROADMAP_SLUGS = {"netin", "klinikin", "sewain"}
PROTECTED_SEGS = ("/admin/", "/portal/", "/licenses", "/organizations", "/invoices")
ARCHIVE_PERMANEN_RX = re.compile(r"tersimpan\s+permanen|secara\s+permanen", re.I)


def read(p: Path) -> str:
    return p.read_text(encoding="utf-8", errors="ignore") if p.exists() else ""


def files_in(base: Path, exts: tuple[str, ...]) -> list[Path]:
    if not base.exists():
        return []
    return sorted(p for p in base.rglob("*") if p.is_file() and p.suffix in exts)


def norm_api(raw: str) -> str:
    base = raw.split("?")[0].rstrip("/")
    base = re.sub(r"\$\{[^}]+\}", ":param", base)
    base = re.sub(r"\{[^}]+\}", ":param", base)
    return base


def psql_lines(sql: str) -> tuple[bool, list[str]]:
    try:
        proc = subprocess.run(
            ["docker", "exec", "-i", "zerocode-hub-db", "psql", "-U", "postgres",
             "-d", "zerocode_hub", "-t", "-A", "-c", sql],
            capture_output=True, text=True, timeout=6, check=False,
        )
        out = (proc.stdout or proc.stderr or "").strip()
        lines = [ln.strip() for ln in out.splitlines() if ln.strip()]
        return (proc.returncode == 0), lines
    except Exception as exc:
        return False, [str(exc)]


def extract_axum_routes(txt: str) -> list[tuple[str, set[str], str]]:
    out = []
    idx = 0
    while True:
        pos = txt.find(".route(", idx)
        if pos == -1:
            break
        start = pos + len(".route(")
        depth, i = 1, start
        while i < len(txt) and depth > 0:
            if txt[i] == "(":
                depth += 1
            elif txt[i] == ")":
                depth -= 1
            i += 1
        call_body = txt[start:i - 1]
        idx = i
        m = re.match(r'\s*"(/api[^"]*)"\s*,\s*(.*)', call_body, re.S)
        if not m:
            continue
        path_raw, expr = m.group(1), m.group(2).strip()
        methods = set(re.findall(r"(?:^|[.\s:])(get|post|put|patch|delete)\s*\(", expr.lower()))
        out.append((norm_api(path_raw), methods, expr))
    return out


def http_probe(url: str, method: str = "GET", headers: dict[str, str] | None = None, body: bytes | None = None):
    req = urllib.request.Request(url, data=body, headers=headers or {}, method=method)
    t0 = time.perf_counter()
    try:
        with urllib.request.urlopen(req, timeout=3.0) as resp:
            raw = resp.read().decode("utf-8", errors="ignore")
            return resp.status, dict(resp.headers.items()), raw, (time.perf_counter() - t0) * 1000, None
    except urllib.error.HTTPError as e:
        raw = e.read().decode("utf-8", errors="ignore")
        return e.code, dict(e.headers.items()), raw, (time.perf_counter() - t0) * 1000, None
    except Exception as exc:
        return 0, {}, "", (time.perf_counter() - t0) * 1000, str(exc)


def parse_rust_structs(files: list[Path]) -> dict[str, tuple[str, list[str], bool]]:
    structs: dict[str, tuple[str, list[str], bool]] = {}
    rx = re.compile(r"((?:#\[[^\]]+\]\s*)*)pub\s+struct\s+([A-Z]\w*)\s*\{([^}]+)\}", re.S)
    for f in files:
        txt = read(f)
        rel = str(f.relative_to(ROOT))
        for m in rx.finditer(txt):
            attrs, name, body = m.group(1), m.group(2), m.group(3)
            fields = re.findall(r"pub\s+([a-z_0-9]+)\s*:", body)
            if fields:
                structs[name] = (rel, fields, "camelCase" in attrs)
    return structs


def parse_ts_interfaces(files: list[Path]) -> dict[str, tuple[str, list[str]]]:
    ifaces: dict[str, tuple[str, list[str]]] = {}
    rx = re.compile(r"(?:export\s+)?interface\s+([A-Z]\w*)\s*(?:extends\s+[^{]+)?\{([^}]+)\}", re.S)
    for f in files:
        txt = read(f)
        rel = str(f.relative_to(ROOT))
        for m in rx.finditer(txt):
            name, body = m.group(1), m.group(2)
            props = []
            for ln in body.splitlines():
                s = ln.strip()
                if not s or s.startswith(("//", "*")):
                    continue
                pm = re.match(r"^([a-zA-Z_][a-zA-Z0-9_]*)\??\s*:", s)
                if pm:
                    props.append(pm.group(1))
            if props:
                ifaces[f"{rel}::{name}"] = (rel, props)
    return ifaces


def parse_env_keys(env_path: Path) -> dict[str, str]:
    vals: dict[str, str] = {}
    if not env_path.exists():
        return vals
    for ln in read(env_path).splitlines():
        s = ln.strip()
        if not s or s.startswith("#") or "=" not in s:
            continue
        k, v = s.split("=", 1)
        vals[k.strip()] = v.strip().strip('"').strip("'")
    return vals


def gate_score(issues: list[dict[str, str]], gate: str, skipped: bool = False) -> str:
    if skipped:
        return "SKIPPED"
    penalty = 0
    for x in issues:
        if x["gate"] != gate:
            continue
        penalty += 25 if x["level"] == "CRIT" else 10 if x["level"] == "HIGH" else 2
    return f"{max(0, 100 - penalty):3d}/100"


def main():
    ap = argparse.ArgumentParser(description="Audit Sistem Forensik v7 (Final) — ZEROCODE Hub")
    ap.add_argument("--gate", action="store_true", help="Jalankan Quality Gate (cargo check + typecheck)")
    ap.add_argument("--full", action="store_true", help="Tambah audit dependensi read-only (npm audit / cargo audit)")
    ap.add_argument("--strict", action="store_true", help="Exit 1 jika ditemukan CRIT atau HIGH")
    ap.add_argument("--json", nargs="?", const="/tmp/zerocode_audit_v7.json", help="Simpan laporan JSON")
    args = ap.parse_args()

    rs_files = files_in(RS_DIR, (".rs",))
    web_files = files_in(WEB_DIR, (".ts", ".tsx"))
    stu_files = files_in(STU_DIR, (".ts", ".tsx"))
    all_ui = web_files + stu_files
    all_rs_text = "\n".join(read(f) for f in rs_files)
    all_ui_text_joined = "\n".join(read(f) for f in all_ui)

    issues: list[dict[str, str]] = []
    g4_skipped = False

    def add(level: str, gate: str, rule: str, msg: str):
        issues.append({"level": level, "gate": gate, "rule": rule, "msg": msg})

    print("=" * 88)
    print("AUDIT SISTEM FORENSIK v10 (ULTRA-DEEP STUDIO & PORTAL) (+UX-FLOW & ROUTE ISOLATION) — ZEROCODE HUB (100% READ-ONLY)")
    print("=" * 88)

    # ------------------------------------------------------------------
    # [1] GATE 1 — MODULARITAS KODE
    # ------------------------------------------------------------------
    print("\n[1] GATE 1 • MODULARITAS KODE (Rust <=150 LOC | UI <=250 soft / 350 hard)")
    for label, flist, soft, hard in [
        ("Backend Rust", rs_files, 150, 220),
        ("Frontend Web", web_files, 250, 350),
        ("Frontend Studio", stu_files, 250, 350),
    ]:
        total = sum(len(read(f).splitlines()) for f in flist)
        over = sorted(
            [(len(read(f).splitlines()), f.relative_to(ROOT)) for f in flist if len(read(f).splitlines()) > soft],
            reverse=True,
        )
        print(f"  {label:<16}: {len(flist):3d} file | {total:6,d} LOC | >{soft} LOC: {len(over)}")
        for loc, rel in over:
            lvl = "HIGH" if loc > hard else "WARN"
            print(f"    [{lvl}] {loc:4d} LOC -> {rel}")
            add(lvl, "G1", "R4", f"{rel} ({loc} LOC)")

    # ------------------------------------------------------------------
    # [2] GATE 1 — MIGRASI SQL, SKEMA DB & SINKRONISASI FALLBACK PLAN
    # ------------------------------------------------------------------
    print("\n[2] GATE 1 • MIGRASI SQL (R8), SKEMA DB & SINKRONISASI PLAN")
    migs = sorted(MIG_DIR.glob("*.sql")) if MIG_DIR.exists() else []
    nums = [int(m.name[:4]) for m in migs if m.name[:4].isdigit()]
    if nums:
        gaps = [f"{g:04d}" for g in range(nums[0], nums[-1] + 1) if g not in nums]
        print(f"  Migrasi SQL: {len(migs)} file ({nums[0]:04d}..{nums[-1]:04d})" + (f" | gap historis: {gaps}" if gaps else ""))
    non_idem = []
    for mf in migs:
        mtxt = read(mf)
        for pat, desc in [
            (r"CREATE\s+TABLE\s+(?!IF\s+NOT\s+EXISTS\b)(\S+)", "CREATE TABLE"),
            (r"CREATE\s+(?:UNIQUE\s+)?INDEX\s+(?!IF\s+NOT\s+EXISTS\b)(\S+)", "CREATE INDEX"),
            (r"ALTER\s+TABLE\s+\S+\s+ADD\s+COLUMN\s+(?!IF\s+NOT\s+EXISTS\b)(\S+)", "ADD COLUMN"),
        ]:
            for m in re.finditer(pat, mtxt, re.I):
                non_idem.append(f"{mf.name}: {desc} tanpa IF NOT EXISTS ({m.group(1)})")
    print(f"  - [{'OK' if not non_idem else 'WARN'}] DDL migrasi non-idempotent: {len(non_idem)}")
    for x in non_idem[:5]:
        print(f"      {x}")
        add("WARN", "G1", "R8", x)

    ok_tbl, live_tables = psql_lines("SELECT tablename FROM pg_tables WHERE schemaname='public' ORDER BY tablename;")
    if ok_tbl:
        tset = set(live_tables)
        miss_tbl = [t for t in EXPECTED_TABLES if t not in tset]
        print(f"  - [{'OK' if not miss_tbl else 'HIGH'}] Tabel publik DB: {len(live_tables)} | Kurang dari target: {miss_tbl if miss_tbl else 'TIDAK ADA'}")
        for mt in miss_tbl:
            add("HIGH", "G1", "SCHEMA", f"Tabel hilang: {mt}")

        miss_cols = []
        for tbl, col in REQUIRED_COLUMNS:
            ok_c, rows_c = psql_lines(
                f"SELECT column_name FROM information_schema.columns WHERE table_schema='public' AND table_name='{tbl}' AND column_name='{col}';"
            )
            if not ok_c or not rows_c:
                miss_cols.append(f"{tbl}.{col}")
        print(f"  - [{'OK' if not miss_cols else 'CRIT'}] Kolom kunci migrasi 0014-0018: {'lengkap' if not miss_cols else miss_cols}")
        for mc in miss_cols:
            add("CRIT", "G1", "SCHEMA", f"Kolom wajib hilang: {mc}")

        # Subscription-only dipisah aktif vs nonaktif
        for label, sql_a, sql_i in [
            ("product_plans.billing_cycle",
             "SELECT DISTINCT billing_cycle FROM product_plans WHERE is_active = TRUE;",
             "SELECT billing_cycle || ':' || COUNT(*) FROM product_plans WHERE is_active = FALSE GROUP BY billing_cycle;"),
            ("orders.billing_cycle", "SELECT DISTINCT billing_cycle FROM orders;", ""),
            ("licenses_subscriptions.license_model", "SELECT DISTINCT license_model FROM licenses_subscriptions;", ""),
        ]:
            ok_a, act_rows = psql_lines(sql_a)
            if ok_a:
                bad_a = [r for r in act_rows if r and r.upper() not in ("MONTHLY", "YEARLY")]
                if bad_a:
                    print(f"  - [CRIT] Nilai AKTIF non-subscription pada {label}: {bad_a}")
                    add("CRIT", "G1", "TAHAP29", f"{label} aktif berisi {bad_a}")
                else:
                    extra = ""
                    if sql_i:
                        ok_i, inact_rows = psql_lines(sql_i)
                        if ok_i and inact_rows:
                            extra = f" | nonaktif historis: {', '.join(inact_rows)}"
                    print(f"  - [OK] {label} (aktif): {act_rows if act_rows else '(kosong)'}{extra}")

        # FIX BUG v6: normalisasi boolean SQL ke '1'/'0' (bebas beda 't'/'true')
        ok_p, p_rows = psql_lines(
            "SELECT p.slug || '|' || (CASE WHEN p.is_active THEN '1' ELSE '0' END) || '|' || "
            "(SELECT COUNT(*) FROM product_plans pp WHERE pp.product_id = p.id AND pp.is_active = TRUE) || '|' || "
            "(SELECT COUNT(*) FROM product_addons pa WHERE pa.product_id = p.id) "
            "FROM products p ORDER BY p.slug;"
        )
        if ok_p:
            print("  - Portofolio Produk DB (slug | aktif | plans_aktif | addons):")
            for r in p_rows:
                parts = r.split("|")
                if len(parts) < 4:
                    continue
                slug, is_act, n_plans, n_addons = parts[0], parts[1] == "1", int(parts[2]), int(parts[3])
                tag, note = "OK", ""
                if slug == "raporin":
                    if is_act:
                        tag, note = "WARN", " (seharusnya is_active=FALSE sbg modul SKOLA per Tahap 30)"
                        add("WARN", "G1", "TAHAP30", "raporin masih is_active=TRUE di products")
                    elif n_plans > 0:
                        tag, note = "INFO", " (tersembunyi; cek filter p.is_active di /api/v1/plans)"
                    else:
                        note = " (modul SKOLA, tersembunyi)"
                elif slug in ACTIVE_UMBRELLA and not is_act:
                    tag, note = "HIGH", " (produk payung aktif tapi is_active=FALSE!)"
                    add("HIGH", "G1", "TAHAP30", f"Produk inti {slug} tidak aktif")
                elif slug in ROADMAP_SLUGS and n_plans == 0:
                    tag, note = "INFO", " (kandidat roadmap)"
                elif slug in ACTIVE_UMBRELLA and n_plans == 0 and n_addons == 0:
                    tag, note = "WARN", " (aktif tapi tanpa plan & add-on)"
                    add("WARN", "G1", "DB", f"{slug} aktif tanpa plan/add-on")
                print(f"      [{tag}] {slug:<11} aktif={'YA ' if is_act else 'TDK'} plans_aktif={n_plans:<2} addons={n_addons:<2}{note}")

        # Cek filter p.is_active pada query list_plans di public.rs
        pub_txt = read(RS_DIR / "handlers/public.rs")
        plan_fn_m = re.search(r"pub\s+async\s+fn\s+list_plans\b.*?(?=\npub\s+async\s+fn|\Z)", pub_txt, re.S)
        if plan_fn_m:
            filters_prod_active = "p.is_active" in plan_fn_m.group(0)
            print(f"  - [{'OK' if filters_prod_active else 'WARN'}] Query list_plans memfilter produk aktif (p.is_active): {'YA' if filters_prod_active else 'BELUM'}")
            if not filters_prod_active:
                add("WARN", "G1", "TAHAP30", "list_plans di public.rs belum memfilter p.is_active = TRUE")

        # Sinkronisasi plan_code DB <-> fallbackProducts.ts (tampilkan dua sisi!)
        fb_path = WEB_DIR / "lib/fallbackProducts.ts"
        ok_pc, db_active_codes = psql_lines(
            "SELECT pp.plan_code FROM product_plans pp JOIN products p ON p.id = pp.product_id "
            "WHERE pp.is_active = TRUE AND p.is_active = TRUE ORDER BY pp.plan_code;"
        )
        ok_pa, db_all_codes = psql_lines("SELECT plan_code FROM product_plans ORDER BY plan_code;")
        if fb_path.exists() and ok_pc and ok_pa:
            fb_codes = set(re.findall(r'plan_code\s*:\s*["\']([^"\']+)["\']', read(fb_path)))
            db_all_set = set(db_all_codes)
            db_act_set = set(db_active_codes)
            only_fb = sorted(fb_codes - db_all_set)
            only_db = sorted(db_act_set - fb_codes)
            if only_fb:
                print(f"  - [HIGH] F2-FE-01 plan_code di fallbackProducts.ts TIDAK ADA di DB ({len(only_fb)}): {only_fb}")
                print(f"      [INFO] plan_code aktif di DB saat ini ({len(db_act_set)}): {sorted(db_act_set)}")
                add("HIGH", "G1", "F2-FE-01", f"plan_code drift: {only_fb}")
            else:
                print(f"  - [OK] F2-FE-01 plan_code fallbackProducts.ts ({len(fb_codes)}) cocok dengan DB.")
            if only_db and not only_fb:
                print(f"      [INFO] plan_code aktif di DB belum tercantum di fallback: {only_db}")

        # Snapshot baris & integritas
        ok_cnt, cnt_rows = psql_lines(
            "SELECT 'orders=' || COUNT(*) FROM orders "
            "UNION ALL SELECT 'licenses=' || COUNT(*) FROM licenses_subscriptions "
            "UNION ALL SELECT 'invoices=' || COUNT(*) FROM invoices_payments "
            "UNION ALL SELECT 'customers=' || COUNT(*) FROM customer_users "
            "UNION ALL SELECT 'orgs=' || COUNT(*) FROM organizations "
            "UNION ALL SELECT 'releases=' || COUNT(*) FROM product_releases "
            "UNION ALL SELECT 'audit_logs=' || COUNT(*) FROM admin_audit_logs "
            "UNION ALL SELECT 'studio_settings=' || COUNT(*) FROM studio_settings "
            "UNION ALL SELECT 'pw_resets=' || COUNT(*) FROM customer_password_resets "
            "UNION ALL SELECT 'activations=' || COUNT(*) FROM license_activations;"
        )
        if ok_cnt:
            print("  - Snapshot baris DB: " + " | ".join(cnt_rows))

        integrity = [
            ("Add-on harga <= 0", "SELECT code FROM product_addons WHERE price_monthly_idr <= 0 OR price_yearly_idr <= 0;"),
            ("Add-on tanpa category_tags", "SELECT code FROM product_addons WHERE category_tags IS NULL OR jsonb_array_length(category_tags) = 0;"),
            ("Order total <= 0", "SELECT order_number FROM orders WHERE total_amount <= 0;"),
            ("Duplikat order_number", "SELECT order_number FROM orders GROUP BY order_number HAVING COUNT(*) > 1;"),
            ("Duplikat license_key", "SELECT license_key FROM licenses_subscriptions GROUP BY license_key HAVING COUNT(*) > 1;"),
            ("Customer orphan", "SELECT email FROM customer_users c WHERE NOT EXISTS (SELECT 1 FROM organizations o WHERE o.id = c.organization_id);"),
            ("License orphan", "SELECT license_key FROM licenses_subscriptions l WHERE NOT EXISTS (SELECT 1 FROM organizations o WHERE o.id = l.organization_id);"),
            ("Invoice orphan", "SELECT invoice_number FROM invoices_payments i WHERE NOT EXISTS (SELECT 1 FROM organizations o WHERE o.id = i.organization_id);"),
            ("studio_settings kosong", "SELECT 'kosong' WHERE NOT EXISTS (SELECT 1 FROM studio_settings);"),
        ]
        for label, sql in integrity:
            ok_q, rows = psql_lines(sql)
            if ok_q and rows:
                print(f"  - [WARN] {label}: {len(rows)} -> {', '.join(rows[:4])}")
                add("WARN", "G1", "DB", f"{label}: {', '.join(rows[:4])}")
            elif ok_q:
                print(f"  - [OK] {label}: 0")
    else:
        print(f"  - [WARN] DB tidak terjangkau: {live_tables[0] if live_tables else '?'}")
        add("WARN", "G1", "DB", "PostgreSQL tidak terjangkau")

    # ------------------------------------------------------------------
    # [3] GATE 2 — ISOLASI ADMIN, API SYNC, DYNAMIC ROUTE & MUTATION ERROR HANDLING
    # ------------------------------------------------------------------
    print("\n[3] GATE 2 • ISOLASI ADMIN (R9), API SYNC & ERROR HANDLING MUTASI")
    admin_leak_rx = re.compile(
        r"(from\s+[\"'][^\"']*apps/studio|/api/v1/admin/|/api/v1/licenses|/api/v1/organizations|\bAdminPanel\b|\bStudioLoginForm\b|zc_admin_token)",
        re.I,
    )
    web_leaks = [
        f"{f.relative_to(ROOT)}:{ln}"
        for f in web_files
        for ln, l in enumerate(read(f).splitlines(), 1)
        if not l.strip().startswith("//") and admin_leak_rx.search(l)
    ]
    print(f"  - [{'OK' if not web_leaks else 'CRIT'}] Isolasi apps/web dari Studio Admin: {len(web_leaks)} kebocoran")
    for wl in web_leaks[:5]:
        add("CRIT", "G2", "ISO_ADMIN", wl)

    be_routes: dict[str, set[str]] = {}
    be_handlers: list[tuple[str, set[str], str]] = []
    for f in rs_files:
        for norm, methods, expr in extract_axum_routes(read(f)):
            be_routes.setdefault(norm, set()).update(methods)
            be_handlers.append((norm, methods, expr))

    # Kumpulkan juga string literal /api/... di luar fetch() untuk deteksi rute dinamis
    all_api_refs_ui = set()
    for m in re.finditer(r'["\'`](/api/[a-zA-Z0-9_\-/{}:$]+)["\'`]', all_ui_text_joined):
        all_api_refs_ui.add(norm_api(m.group(1)))

    fetch_rx = re.compile(r'fetch\(\s*["\'`](/api/[^"\'`]+)["\'`](?:\s*,\s*\{([^}]{0,420})\})?', re.S)
    sync_err = auth_hdr_err = 0
    fe_paths_seen = set()
    r9_findings = []
    for f in all_ui:
        rel = str(f.relative_to(ROOT))
        txt = read(f)
        lines = txt.splitlines()
        for m in fetch_rx.finditer(txt):
            norm = norm_api(m.group(1))
            opts = m.group(2) or ""
            mm = re.search(r'method\s*:\s*["\']([A-Za-z]+)["\']', opts)
            method = mm.group(1).lower() if mm else "get"
            ln = txt[:m.start()].count("\n") + 1
            fe_paths_seen.add(norm)
            if norm not in be_routes:
                print(f"    [HIGH] PATH TIDAK ADA DI BE: {norm} <- {rel}:{ln}")
                add("HIGH", "G2", "API_PATH", f"{norm} <- {rel}:{ln}")
                sync_err += 1
            elif method not in be_routes[norm]:
                print(f"    [HIGH] METHOD MISMATCH: {method.upper()} {norm} (BE: {sorted(be_routes[norm])}) <- {rel}:{ln}")
                add("HIGH", "G2", "API_METHOD", f"{method.upper()} {norm} <- {rel}:{ln}")
                sync_err += 1
            is_prot = any(s in norm for s in PROTECTED_SEGS) and not norm.startswith("/api/v1/portal/lookup")
            if is_prot and "Authorization" not in opts and "headers" not in opts:
                print(f"    [HIGH] FETCH TANPA HEADER AUTH: {method.upper()} {norm} <- {rel}:{ln}")
                add("HIGH", "G2", "FE_AUTH", f"{method.upper()} {norm} <- {rel}:{ln}")
                auth_hdr_err += 1
            if method in ("post", "put", "patch", "delete"):
                win = "\n".join(lines[max(0, ln - 1):min(len(lines), ln + 25)])
                has_chk = any(k in win for k in ("res.ok", "!res.ok", ".status", "catch", "readApiError"))
                has_msg = any(k in win for k in ("alert(", "setError", "setErr", "setMsg", "setMessage", "setFeedback", "setNotice", "setStatus", "toast", "readApiError", "throw "))
                if not has_chk or not has_msg:
                    r9_findings.append(f"{method.upper()} {norm} <- {rel}:{ln} (check={has_chk}, ui_msg={has_msg})")

    unused_be = sorted(r for r in be_routes if r not in all_api_refs_ui and r != "/api/health" and r != "/api/v1/license/verify")
    print(f"  - Rute BE unik: {len(be_routes)} | Fetch literal FE: {len(fe_paths_seen)} | Rute BE tanpa literal UI: {len(unused_be)}")
    if unused_be:
        print(f"      [INFO] Cek manual (mungkin dipanggil via template/admin): {', '.join(unused_be)}")
    print(f"  - [{'OK' if sync_err == 0 else 'HIGH'}] Sinkronisasi path & method BE<->FE: {sync_err} mismatch")
    print(f"  - [{'OK' if auth_hdr_err == 0 else 'HIGH'}] Header Authorization FE pada rute terlindungi: {auth_hdr_err} celah")
    print(f"  - [{'OK' if not r9_findings else 'WARN'}] Mutasi FE tanpa cek res.ok / pesan error UI: {len(r9_findings)}")
    for rf in r9_findings:
        print(f"      {rf}")
        add("WARN", "G2", "UI_ERR", rf)

    # ------------------------------------------------------------------
    # [4] GATE 2 — FORENSIK KRIPTO, PASSWORD HASH, SQL HANDLERS & KONTROL
    # ------------------------------------------------------------------
    print("\n[4] GATE 2 • KRIPTO, PASSWORD HASH AKTUAL, SQL & KONTROL TAHAP 19-33")
    cargo_txt = read(CARGO_TOML)
    crypto_deps = re.findall(r'^((?:argon2|bcrypt|scrypt|pbkdf2|sha2|hmac|hex|base64|rand|jsonwebtoken|subtle|ring)\w*)\s*=', cargo_txt, re.M)
    print(f"  - Dependensi kripto Cargo.toml: {', '.join(crypto_deps) if crypto_deps else 'tidak ada'}")
    has_slow_hash = any(k in (cargo_txt + "\n" + all_rs_text).lower() for k in ("argon2", "bcrypt", "scrypt", "pbkdf2"))
    if has_slow_hash:
        print("  - [OK] Slow KDF password hash terdeteksi (argon2/bcrypt/scrypt/pbkdf2).")
    else:
        print("  - [HIGH] Slow KDF password hash TIDAK ditemukan! Detail implementasi saat ini:")
        ca_txt = read(RS_DIR / "customer_auth.rs")
        m_fn = re.search(r"(pub\s+fn\s+hash_password\s*\([^)]*\).*?\n\})", ca_txt, re.S)
        if m_fn:
            for ln in m_fn.group(1).splitlines()[:10]:
                print(f"      | {ln}")
        add("HIGH", "G2", "PWD_HASH", "Migrasi hash_password di customer_auth.rs ke argon2/bcrypt/scrypt")

    # Cek perbandingan admin password di auth.rs
    adm_auth = read(RS_DIR / "auth.rs") + read(RS_DIR / "handlers/auth.rs")
    adm_ct = "constant_time_eq" in adm_auth
    print(f"  - [{'OK' if adm_ct else 'WARN'}] Verifikasi admin auth memakai constant_time_eq: {'YA' if adm_ct else 'TIDAK'}")
    if not adm_ct:
        add("WARN", "G2", "ADMIN_AUTH", "Verifikasi auth admin belum terdeteksi memakai constant_time_eq")

    # Cek batas pending payment di orders_public.rs secara lebih cerdas
    op_txt = read(RS_DIR / "handlers/orders_public.rs")
    has_pending_cap = bool(re.search(r"PENDING_PAYMENT", op_txt, re.I) and re.search(r"(>=|>)\s*[12]\b|MAX_PENDING|COUNT\(\*\)", op_txt, re.I))

    controls = [
        ("SEC-02: TRUST_PROXY guard rate-limiter", "HIGH", "trust_proxy" in all_rs_text.lower()),
        ("SEC-02: RATE_BUCKETS pruning", "WARN", bool(re.search(r"retain\(", all_rs_text)) and "rate" in all_rs_text.lower()),
        ("F2-BE-02: COALESCE/NULLIF anti-overwrite org", "HIGH", "coalesce(" in op_txt.lower()),
        ("Tahap 19: admin_audit_logs INSERT", "WARN", "insert into admin_audit_logs" in all_rs_text.lower()),
        ("Tahap 20: Lockout 5x gagal login admin", "WARN", bool(re.search(r"(>=|==)\s*5\b|MAX_FAIL.*5", all_rs_text))),
        ("Tahap 20: Idle auto-logout 30 menit Studio", "WARN", "30 * 60 * 1000" in "\n".join(read(f) for f in stu_files)),
        ("Tahap 20: Batas order PENDING_PAYMENT aktif", "WARN", has_pending_cap),
        ("Tahap 28: X-Machine-Id device seat binding", "WARN", "x-machine-id" in all_rs_text.lower()),
        ("Tahap 28: Reset token expiry 15 menit & used_at", "WARN", "used_at" in read(RS_DIR / "handlers/customer_password_reset.rs").lower() and "15" in read(RS_DIR / "handlers/customer_password_reset.rs")),
        ("Tahap 30: active_modules di public_verify.rs", "WARN", "active_modules" in read(RS_DIR / "handlers/public_verify.rs")),
        ("Tahap 30: active_modules di LicenseCertificateClaims", "WARN", "active_modules" in all_rs_text and "LicenseCertificateClaims" in all_rs_text),
        ("Tahap 30: HMAC-SHA256 + toleransi 120s + grace 14 hari", "HIGH", bool(re.search(r"offline_grace_days.{0,12}14", all_rs_text)) and bool(re.search(r"\b120\b", all_rs_text)) and "x-zc-signature" in all_rs_text.lower()),
        ("Tahap 33: Anti open-redirect (// & ://) di App.tsx", "HIGH", 'startsWith("//")' in read(WEB_DIR / "App.tsx") and 'includes("://")' in read(WEB_DIR / "App.tsx")),
    ]
    for label, lvl, ok in controls:
        print(f"  - [{'OK' if ok else lvl}] {label}")
        if not ok:
            add(lvl, "G2", "CONTROL", label)

    # Tampilkan SEMUA temuan let _ = sqlx::
    rs_hazards = [
        ("CRIT", "Rust .unwrap()/.expect() di src/", r"\.(unwrap|expect)\("),
        ("CRIT", "SQL dinamis format!()", r'format!\([^)]*(SELECT|INSERT|UPDATE|DELETE)\s'),
        ("WARN", "Error SQL ditelan (let _ = sqlx::)", r"let\s+_\s*=\s*sqlx::"),
        ("WARN", "Blok unsafe / panic! / todo!", r"\b(unsafe\s*\{|panic!\(|todo!\(|unimplemented!\()"),
        ("WARN", "CORS wildcard / permissive", r"(permissive\(\)|AllowOrigin::any\(\))"),
    ]
    for lvl, desc, pat in rs_hazards:
        rx = re.compile(pat)
        hits = [f"{f.relative_to(ROOT)}:{ln}" for f in rs_files for ln, l in enumerate(read(f).splitlines(), 1) if not l.strip().startswith("//") and rx.search(l)]
        print(f"  - [{'OK' if not hits else lvl}] {desc}: {len(hits)}")
        for h in hits[:12]:
            print(f"      {h}")
            add(lvl, "G2", "R6", f"{desc}: {h}")

    # SQLx struct check
    sqlx_err = 0
    for mfile in files_in(RS_DIR / "models", (".rs",)):
        for m in re.finditer(r"pub struct (\w*Row)\s*\{([^}]+)\}", read(mfile), re.S):
            sname, cols = m.group(1), re.findall(r"pub\s+([a-z_0-9]+)\s*:", m.group(2))
            for rf in rs_files:
                rtxt = read(rf)
                if f"query_as::<_, {sname}>" in rtxt:
                    missing = [c for c in cols if not re.search(rf"\b{c}\b", rtxt)]
                    if missing:
                        print(f"    [CRIT] SQLx {sname} di {rf.relative_to(ROOT)} kurang: {missing}")
                        add("CRIT", "G2", "SQLX", f"{sname} di {rf.relative_to(ROOT)} kurang {missing}")
                        sqlx_err += 1
    if sqlx_err == 0:
        print("  - [OK] Semua query_as::<_, *Row> cocok 100% dengan struct.")

    # ------------------------------------------------------------------
    # [5] GATE 2 — KONTRAK DTO, ENV, DEPLOY, SPA 404 & AUTOMATED TESTS
    # ------------------------------------------------------------------
    print("\n[5] GATE 2 • KONTRAK DTO (R5), ENV, DEPLOYMENT & TEST COVERAGE")
    rs_structs = parse_rust_structs(files_in(RS_DIR / "models", (".rs",)))
    ts_ifaces = parse_ts_interfaces(all_ui)
    drift_cnt = 0
    for rs_name, ts_name in [
        ("OrderRow", "PortalOrder"), ("LicenseRow", "LicenseRow"),
        ("ProductRow", "Product"), ("ProductPlanRow", "ProductPlan"),
        ("ProductAddonRow", "ProductAddon"), ("OrganizationRow", "OrganizationRow"),
        ("QuotationRow", "QuotationRow"),
    ]:
        if rs_name not in rs_structs:
            continue
        _, rs_fields, is_camel = rs_structs[rs_name]
        matches = [(k, v) for k, v in ts_ifaces.items() if k.endswith(f"::{ts_name}")]
        if not matches or is_camel:
            continue
        ts_rel, ts_fields = matches[0][1]
        only_ts = sorted(set(ts_fields) - set(rs_fields))
        if only_ts:
            print(f"  - [WARN] DTO drift {ts_name} ({ts_rel}) ekstra vs {rs_name}: {only_ts}")
            add("WARN", "G2", "R5", f"{ts_name} extra: {only_ts}")
            drift_cnt += 1
    if drift_cnt == 0:
        print("  - [OK] Seluruh pasangan DTO Rust <-> TypeScript sinkron.")

    env_path = ROOT / ".env" if (ROOT / ".env").exists() else ROOT / "apps/api-rust/.env"
    if env_path.exists():
        env = parse_env_keys(env_path)
        app_env = env.get("APP_ENV", "unset (cek default config.rs)")
        trust_p = env.get("TRUST_PROXY", "unset (default aman=false)")
        print(f"  - Env ({env_path.relative_to(ROOT)}): APP_ENV={app_env} | PW_len={len(env.get('ADMIN_PASSWORD',''))} | SECRET_len={len(env.get('ADMIN_SECRET',''))} | TRUST_PROXY={trust_p}")
    gi_txt = read(ROOT / ".gitignore")
    for pat in (".env", "backups/*.sql.gz"):
        ok_g = pat in gi_txt
        print(f"  - [{'OK' if ok_g else 'HIGH'}] .gitignore memuat '{pat}': {'YA' if ok_g else 'TIDAK'}")
        if not ok_g:
            add("HIGH", "G2", "R7", f".gitignore belum memuat {pat}")

    # Deployment & SPA routing hygiene (GitHub Pages + Railway)
    has_docker = (ROOT / "apps/api-rust/Dockerfile").exists()
    wf_files = sorted((ROOT / ".github/workflows").glob("*.y*ml")) if (ROOT / ".github/workflows").exists() else []
    web_404 = (ROOT / "apps/web/public/404.html").exists() or any("404.html" in read(wf) for wf in wf_files)
    robots = (ROOT / "apps/web/public/robots.txt").exists()
    web_vite_api = any("VITE_API_URL" in read(f) for f in web_files)
    stu_vite_api = any("VITE_API_URL" in read(f) for f in stu_files)
    print(f"  - [{'OK' if has_docker else 'WARN'}] Dockerfile API: {'ada' if has_docker else 'tidak ada'} | Workflow CI: {len(wf_files)} | VITE_API_URL: web={web_vite_api}, studio={stu_vite_api}")
    print(f"  - [{'OK' if web_404 else 'INFO'}] SPA fallback 404.html (GitHub Pages deep-link): {'ada' if web_404 else 'tidak ditemukan'} | robots.txt: {'ada' if robots else 'tidak ada'}")
    if not (web_vite_api and stu_vite_api):
        add("HIGH", "G2", "DEPLOY", "VITE_API_URL belum lengkap")

    # Automated tests check
    rs_tests = sum(len(re.findall(r"#\[(?:tokio::)?test\]", read(f))) for f in rs_files)
    ui_test_files = [p for p in (WEB_DIR, STU_DIR) for f in p.rglob("*.test.*") if f.is_file()] if False else (
        list(WEB_DIR.rglob("*.test.*")) + list(WEB_DIR.rglob("*.spec.*")) +
        list(STU_DIR.rglob("*.test.*")) + list(STU_DIR.rglob("*.spec.*"))
    )
    print(f"  - [{'OK' if (rs_tests + len(ui_test_files)) > 0 else 'WARN'}] Test otomatis: Rust={rs_tests} fungsi #[test] | UI={len(ui_test_files)} file test")
    if rs_tests == 0 and len(ui_test_files) == 0:
        add("WARN", "G2", "TESTING", "Belum ada unit/integration test otomatis (Rust #[test] maupun UI test)")

    # Git hygiene
    gs = subprocess.run(["git", "status", "--porcelain"], cwd=ROOT, capture_output=True, text=True, check=False)
    if gs.returncode == 0:
        dirty = [ln for ln in gs.stdout.splitlines() if ln.strip()]
        sens = [ln for ln in dirty if any(k in ln for k in (".env", ".sql.gz", "backups/"))]
        print(f"  - [{'OK' if not sens else 'CRIT'}] Git status: {len(dirty)} file berubah | file sensitif terekspos: {len(sens)}")
        for s in sens:
            add("CRIT", "G2", "GIT_SEC", s)

    # ------------------------------------------------------------------
    # [6] GATE 3 — ALUR LAMA, FILE MATI & ARTEFAK BUILD (BEBAS FALSE POSITIVE)
    # ------------------------------------------------------------------
    print("\n[6] GATE 3 • KONSISTENSI TAHAP 32-33, FILE MATI & ARTEFAK BUILD")
    patterns = [
        ("HIGH", "Modal lama DirectCheckoutModal dirender", r"<DirectCheckoutModal\b", False),
        ("WARN", "Import type dari DirectCheckoutModal", r'from\s+["\'].*DirectCheckoutModal["\']', False),
        ("WARN", "Opsi QRIS_INSTANT (belum ada gateway otomatis)", r"QRIS_INSTANT", False),
        ("WARN", "Istilah lisensi lama (ONE_TIME/PERPETUAL/LIFETIME/Jual Putus/PERMANEN)", r"(ONE_TIME|PERPETUAL|LIFETIME|jual\s*putus|PERMANEN)", True),
        ("WARN", "Istilah dicoret: On-Premise", r"on[\s-]?premise", False),
        ("WARN", "Dialog native alert()/confirm()/prompt()", r"\b(alert|confirm|prompt)\(", False),
        ("WARN", ".catch(() => {}) diam-diam", r"\.catch\(\(\)\s*=>\s*\{\s*\}\)", False),
        ("WARN", "window.location.href =", r"window\.location\.href\s*=", False),
        ("WARN", "Hardcoded rekening BCA/BRI berulang di UI", r"(8890-1122-3344|0021-01-009988-50-1)", False),
    ]
    for lvl, desc, pat, skip_archive in patterns:
        rx = re.compile(pat, re.I)
        hits = []
        for f in all_ui + rs_files:
            for ln, l in enumerate(read(f).splitlines(), 1):
                if l.strip().startswith(("//", "*")):
                    continue
                if skip_archive and ARCHIVE_PERMANEN_RX.search(l):
                    continue
                if rx.search(l):
                    hits.append(f"{f.relative_to(ROOT)}:{ln}")
        print(f"  - [{'OK' if not hits else lvl}] {desc}: {len(hits)}")
        if hits:
            if len(hits) <= 5:
                for h in hits:
                    print(f"      {h}")
            add(lvl, "G3", "CONSISTENCY", f"{desc}: {len(hits)}")

    # File orphan & InvoiceA4Sheet similarity
    all_ui_text = {f: read(f) for f in all_ui}
    orphans = [
        f.relative_to(ROOT) for f in all_ui
        if f.name not in {"main.tsx", "App.tsx", "vite-env.d.ts"}
        and not any(
            other != f and re.search(rf'(?:from|import)\s*\(?["\'][^"\']*(?:/|\./){re.escape(f.stem)}["\']', txt)
            for other, txt in all_ui_text.items()
        )
    ]
    print(f"  - [{'OK' if not orphans else 'WARN'}] File UI tidak pernah diimpor: {len(orphans)}")
    for o in orphans:
        print(f"      {o}")
        add("WARN", "G3", "DEAD_FILE", str(o))

    a4_stu = STU_DIR / "features/print/InvoiceA4Sheet.tsx"
    a4_web = WEB_DIR / "features/portal/InvoiceA4Sheet.tsx"
    if a4_stu.exists() and a4_web.exists():
        ratio = difflib.SequenceMatcher(None, read(a4_stu), read(a4_web)).ratio() * 100
        print(f"  - [{'OK' if ratio > 95 else 'WARN'}] Kesamaan InvoiceA4Sheet Studio vs Web: {ratio:.1f}%")

    # Stale binary & dist/ (cek konteks legacy!)
    bin_path = ROOT / "apps/api-rust/target/debug/zerocode-hub-api"
    if bin_path.exists() and rs_files:
        stale = bin_path.stat().st_mtime < max(f.stat().st_mtime for f in rs_files)
        print(f"  - [{'HIGH' if stale else 'OK'}] Binary Rust debug: {'STALE (restart ./zero.sh dev!)' if stale else 'mutakhir'}")
        if stale:
            add("HIGH", "G3", "STALE_BIN", "Binary debug lebih lama dari file .rs terbaru")

    for label, dist_dir, src_files in [
        ("web/dist", ROOT / "apps/web/dist", web_files),
        ("studio/dist", ROOT / "apps/studio/dist", stu_files),
    ]:
        if not dist_dir.exists():
            continue
        newest_src = max((f.stat().st_mtime for f in src_files), default=0)
        for jf in dist_dir.rglob("*.js"):
            raw = jf.read_bytes()
            txt = raw.decode("utf-8", errors="ignore")
            gz_kb = len(gzip.compress(raw)) / 1024
            stale_d = jf.stat().st_mtime < newest_src
            bad_leg = [m.group(0) for m in re.finditer(r"Jual\s*Putus|ONE_TIME|PERPETUAL|PERMANEN", txt, re.I)
                       if not ARCHIVE_PERMANEN_RX.search(txt[max(0, m.start() - 25):m.end() + 25])]
            adm_dist = bool(re.search(r"zc_admin_token|StudioLoginForm|/api/v1/admin/", txt)) if label == "web/dist" else False
            print(f"  - {label}/{jf.name}: {len(raw)/1024:.1f} kB (gz {gz_kb:.1f} kB) | stale={'YA' if stale_d else 'TIDAK'} | legacy_lisensi={len(bad_leg)}")
            if stale_d:
                add("WARN", "G3", "STALE_DIST", f"{label}/{jf.name} tertinggal dari src/")
            if bad_leg:
                add("WARN", "G3", "DIST_LEGACY", f"{label}/{jf.name} memuat istilah lisensi lama ({len(bad_leg)})")
            if adm_dist:
                print(f"    [CRIT] Bundel publik {label} bocor simbol Studio Admin!")
                add("CRIT", "G3", "ISO_ADMIN_DIST", f"{label}/{jf.name} bocor simbol Studio")


    # ------------------------------------------------------------------
    # [6.5] GATE 3.5 — UX-FLOW, ROUTE & SHELL ISOLATION (v8)
    # ------------------------------------------------------------------
    # UX_FLOW_V8
    print("\n[6.5] GATE 3.5 • AUDIT UX-FLOW, ROUTE & SHELL ISOLATION (/portal)")
    portal_files = files_in(WEB_DIR / "features/portal", (".ts", ".tsx"))
    shell_escapes = []
    for f in portal_files:
        for ln, l in enumerate(read(f).splitlines(), 1):
            if l.strip().startswith(("//", "*")):
                continue
            if re.search(r"window\.location\.(assign|href\s*=|replace)|navigate\(.*/produk/", l):
                shell_escapes.append(f"{f.relative_to(ROOT)}:{ln} -> {l.strip()[:90]}")
    print(f"  - [{'OK' if not shell_escapes else 'HIGH'}] Shell Escape dari /portal (keluar route dashboard): {len(shell_escapes)}")
    for se in shell_escapes:
        print(f"      {se}")
        add("HIGH", "G3", "UX_SHELL_ESCAPE", se)

    bad_backlinks = []
    for f in portal_files + [WEB_DIR / "features/catalog/ProductDetailPage.tsx"]:
        if not f.exists():
            continue
        for ln, l in enumerate(read(f).splitlines(), 1):
            if "Kembali ke Katalog Produk" in l:
                bad_backlinks.append(f"{f.relative_to(ROOT)}:{ln} -> {l.strip()[:90]}")
    print(f"  - [{'OK' if not bad_backlinks else 'WARN'}] Back-link statis 'Kembali ke Katalog Produk': {len(bad_backlinks)}")
    for bb in bad_backlinks:
        print(f"      {bb}")
        add("WARN", "G3", "UX_BACKLINK", bb)

    # Deteksi tombol logout (clearCustomerSession) di dalam form checkout/konfigurator
    pd_path = WEB_DIR / "features/catalog/ProductDetailPage.tsx"
    if pd_path.exists():
        pd_txt = read(pd_path)
        pd_logout = [f"ProductDetailPage.tsx:{ln}" for ln, l in enumerate(pd_txt.splitlines(), 1) if "clearCustomerSession" in l and "onClick" in l]
        print(f"  - [{'OK' if not pd_logout else 'WARN'}] Tombol Logout rawan terpencet di ProductDetailPage: {len(pd_logout)}")
        for lo in pd_logout:
            add("WARN", "G3", "UX_LOGOUT_IN_FORM", lo)

        has_zero_guard = bool(re.search(r"disabled=\{[^}]*(totalAmount|total|selectedModules\.length)\s*(===|<=)\s*0", pd_txt))
        print(f"  - [{'OK' if has_zero_guard else 'WARN'}] Guard tombol Checkout saat total Rp 0 / 0 modul: {'YA' if has_zero_guard else 'BELUM'}")
        if not has_zero_guard:
            add("WARN", "G3", "UX_ZERO_CHECKOUT", "ProductDetailPage.tsx belum menonaktifkan tombol checkout saat total/modul == 0")

    # Deteksi navigasi hard-reload (window.location.assign) di seluruh UI
    hard_reloads = []
    for f in all_ui:
        for ln, l in enumerate(read(f).splitlines(), 1):
            if not l.strip().startswith(("//", "*")) and "window.location.assign(" in l:
                hard_reloads.append(f"{f.relative_to(ROOT)}:{ln}")
    print(f"  - [{'OK' if not hard_reloads else 'WARN'}] Hard reload SPA (window.location.assign): {len(hard_reloads)}")
    for hr in hard_reloads:
        print(f"      {hr}")
        add("WARN", "G3", "UX_HARD_RELOAD", hr)

    # ------------------------------------------------------------------
    # [7] GATE 4 — LIVE SMOKE, NEGATIVE PROBES & SECURITY HEADERS (AUTO-SKIP)
    # ------------------------------------------------------------------
    # --- Tahap 35: UX Business Flow Checks ---
    _pcc_txt = read(WEB_DIR / "features/catalog/ProductCatalogCard.tsx")
    _has_lp = "Mulai Dari" in _pcc_txt or "lowestPlan" in _pcc_txt
    print(f"  - [{'WARN' if _has_lp else 'OK'}] [UX_LANDING_PRICE] Harga paket di kartu halaman utama: {'ADA' if _has_lp else '0 (bersih)'}")
    if _has_lp:
        add("WARN", "G3", "UX_LANDING_PRICE", "Kartu halaman utama masih menampilkan harga paket bundle")

    _pdp_txt = read(WEB_DIR / "features/catalog/ProductDetailPage.tsx")
    _redir_pub = "const currentUrl = `/produk/" in _pdp_txt
    print(f"  - [{'WARN' if _redir_pub else 'OK'}] [UX_AUTH_REDIRECT_PUBLIC] goAuth mengembalikan ke halaman publik /produk/: {'YA' if _redir_pub else '0 (ke /portal)'}")
    if _redir_pub:
        add("WARN", "G3", "UX_AUTH_REDIRECT_PUBLIC", "goAuth masih melempar user kembali ke /produk/:slug")

    _has_labels = "<label" in _pdp_txt
    print(f"  - [{'OK' if _has_labels else 'WARN'}] [UX_FORM_LABELS] Label input pada sidebar checkout ProductDetailPage: {'YA' if _has_labels else 'TIDAK'}")
    if not _has_labels:
        add("WARN", "G3", "UX_FORM_LABELS", "Sidebar checkout ProductDetailPage belum memiliki <label>")

    # --- Gate 3.6: Deep Audit Studio Admin (apps/studio) ---
    print("\n[6.6] GATE 3.6 • DEEP AUDIT STUDIO ADMIN (apps/studio)")
    _st_app = read(STU_DIR / "App.tsx")
    _st_ap = read(STU_DIR / "features/admin/AdminPanel.tsx")
    _st_sb_path = STU_DIR / "features/studio/StudioSidebar.tsx"
    _st_tabs = files_in(STU_DIR / "features/studio", (".ts", ".tsx"))
    _st_all_txt = "\n".join(read(f) for f in stu_files)

    _st_checks = [
        ("OK" if _st_sb_path.exists() else "WARN", "STUDIO_SIDEBAR", "StudioSidebar.tsx tersedia & dipakai", _st_sb_path.exists() and "StudioSidebar" in _st_ap),
        ("OK" if ("Keluar Sesi" in _st_app and "LogOut" in _st_app) else "WARN", "STUDIO_NAVBAR_LOGOUT", "Tombol Keluar Sesi di navbar App.tsx", "Keluar Sesi" in _st_app and "LogOut" in _st_app),
        ("OK" if "Studio Manajemen Komersial" not in _st_ap else "WARN", "STUDIO_HERO_BLOAT", "Bebas hero banner besar di AdminPanel.tsx", "Studio Manajemen Komersial" not in _st_ap),
        ("OK" if 'params.get("tab") === "invoice" ? "invoice" : "orders"' in _st_ap else "WARN", "STUDIO_DEFAULT_ORDERS", "Tab default Studio mengarah ke 'orders'", 'params.get("tab") === "invoice" ? "invoice" : "orders"' in _st_ap),
        ("OK" if ("res.status === 401" in _st_ap and "zc_admin_token" in _st_ap) else "WARN", "STUDIO_AUTH_401", "Auto-clear token pada respons HTTP 401", "res.status === 401" in _st_ap and "zc_admin_token" in _st_ap),
        ("OK" if "30 * 60 * 1000" in _st_ap else "WARN", "STUDIO_IDLE_LOGOUT", "Idle auto-logout 30 menit aktif", "30 * 60 * 1000" in _st_ap),
    ]
    for _lvl, _code, _desc, _ok in _st_checks:
        print(f"  - [{'OK' if _ok else _lvl}] [{_code}] {_desc}: {'YA' if _ok else 'BELUM'}")
        if not _ok:
            add("WARN", "G3", _code, _desc)

    _st_dialogs = [f"{f.relative_to(ROOT)}:{ln}" for f in stu_files for ln, l in enumerate(read(f).splitlines(), 1) if not l.strip().startswith("//") and re.search(r"\b(alert|confirm|prompt)\(", l)]
    print(f"  - [{'OK' if not _st_dialogs else 'WARN'}] [STUDIO_NO_NATIVE_DIALOG] Dialog native di Studio: {len(_st_dialogs)}")
    if _st_dialogs:
        add("WARN", "G3", "STUDIO_NO_NATIVE_DIALOG", f"{len(_st_dialogs)} dialog native di Studio")

    _st_over_tabs = [(len(read(f).splitlines()), str(f.relative_to(ROOT))) for f in _st_tabs if len(read(f).splitlines()) > 250]
    print(f"  - [{'OK' if not _st_over_tabs else 'WARN'}] [STUDIO_TAB_LOC] Modul features/studio <=250 LOC: {len(_st_over_tabs)} pelanggaran")
    for _loc, _rel in _st_over_tabs:
        add("WARN", "G3", "STUDIO_TAB_LOC", f"{_rel} ({_loc} LOC)")

    # --- Gate 3.7: Deep Audit Web & Portal Klien (apps/web) ---
    print("\n[6.7] GATE 3.7 • DEEP AUDIT WEB & PORTAL KLIEN (apps/web)")
    _portal_files = files_in(WEB_DIR / "features/portal", (".ts", ".tsx"))
    _portal_txt = "\n".join(read(f) for f in _portal_files)
    _web_all_txt = "\n".join(read(f) for f in web_files)

    _web_checks = [
        ("OK" if ("reset-seats" in _portal_txt) else "WARN", "WEB_PORTAL_RESET_SEATS", "Fitur Reset Aktivasi Perangkat/Seat tersedia", "reset-seats" in _portal_txt),
        ("OK" if ("/api/v1/portal/orders/" in _portal_txt and "delete" in _portal_txt.lower()) else "WARN", "WEB_PORTAL_CANCEL_ORDER", "Fitur Batalkan Pesanan PENDING_PAYMENT tersedia", "/api/v1/portal/orders/" in _portal_txt and "delete" in _portal_txt.lower()),
        ("OK" if (WEB_DIR / "features/portal/InvoiceA4Sheet.tsx").exists() else "WARN", "WEB_PORTAL_A4_PRINT", "Komponen cetak Invoice A4 tersedia di portal", (WEB_DIR / "features/portal/InvoiceA4Sheet.tsx").exists()),
        ("OK" if ("clipboard.writeText" in _portal_txt) else "WARN", "WEB_PORTAL_COPY_BUTTON", "Tombol salin 1-klik (clipboard) tersedia di portal", "clipboard.writeText" in _portal_txt),
        ("OK" if ("DEV AUTOFILL" not in _web_all_txt) else "CRIT", "WEB_NO_DEV_AUTOFILL", "Bebas tombol/kredensial DEV AUTOFILL di Web", "DEV AUTOFILL" not in _web_all_txt),
        ("OK" if ((ROOT / "apps/web/public/robots.txt").exists() and (ROOT / "apps/web/public/404.html").exists()) else "WARN", "WEB_SEO_HYGIENE", "robots.txt & SPA 404.html tersedia", (ROOT / "apps/web/public/robots.txt").exists() and (ROOT / "apps/web/public/404.html").exists()),
    ]
    for _lvl, _code, _desc, _ok in _web_checks:
        print(f"  - [{'OK' if _ok else _lvl}] [{_code}] {_desc}: {'YA' if _ok else 'BELUM'}")
        if not _ok:
            add(_lvl if _lvl == "CRIT" else "WARN", "G3", _code, _desc)

    _web_dialogs = [f"{f.relative_to(ROOT)}:{ln}" for f in web_files for ln, l in enumerate(read(f).splitlines(), 1) if not l.strip().startswith("//") and re.search(r"\b(alert|confirm|prompt)\(", l)]
    print(f"  - [{'OK' if not _web_dialogs else 'WARN'}] [WEB_NO_NATIVE_DIALOG] Dialog native di Web/Portal: {len(_web_dialogs)}")
    if _web_dialogs:
        add("WARN", "G3", "WEB_NO_NATIVE_DIALOG", f"{len(_web_dialogs)} dialog native di Web/Portal")

    # --- Gate 3.8: Forensik Celah Tersembunyi per-Tab Studio Admin ---
    print("\n[6.8] GATE 3.8 • FORENSIK UI/UX & CELAH TERSEMBUNYI STUDIO (PER TAB)")
    _st_tab_files = sorted((STU_DIR / "features/studio").glob("*Tab.tsx"))
    _st_tab_files += sorted((STU_DIR / "features/print").glob("*.tsx"))
    for _tf in _st_tab_files:
        _t = read(_tf)
        _name = _tf.name
        _flags = []
        if re.search(r"method\s*:\s*['\"](POST|PUT|PATCH|DELETE)['\"]", _t):
            if not re.search(r"disabled\s*=\s*\{", _t):
                _flags.append("no-double-submit-guard")
            if not re.search(r"(setError|setErr|setMsg|setMessage|setFeedback|toast)", _t):
                _flags.append("no-ui-feedback")
            if "res.ok" not in _t and "!res.ok" not in _t:
                _flags.append("no-res-ok-check")
        if re.search(r"method\s*:\s*['\"]DELETE['\"]", _t) and not re.search(r"(confirm|Confirm|Yakin|Hapus\?|setConfirm|pendingDelete)", _t, re.I):
            _flags.append("delete-no-confirm")
        if "JSON.parse(" in _t and "try" not in _t:
            _flags.append("unsafe-json-parse")
        if "dangerouslySetInnerHTML" in _t:
            _flags.append("xss-dangerouslySetInnerHTML")
        if re.search(r"target\s*=\s*['\"]_blank['\"]", _t) and "noopener" not in _t:
            _flags.append("blank-no-noopener")
        _console_logs = len(re.findall(r"\bconsole\.log\(", _t))
        if _console_logs:
            _flags.append(f"console.log:{_console_logs}")
        _tag = "OK" if not _flags else "WARN"
        print(f"  - [{_tag}] {_name:<28} ({len(_t.splitlines()):3d} LOC) -> {', '.join(_flags) if _flags else 'bersih'}")
        for _fl in _flags:
            add("WARN", "G3", "STUDIO_DEEP", f"{_name}: {_fl}")

    # --- Gate 3.9: Forensik Celah Tersembunyi Web/Portal (Security, Async, A11y) ---
    print("\n[6.9] GATE 3.9 • FORENSIK UI/UX, KEAMANAN & ASYNC WEB/PORTAL")
    _web_unsafe_json = [f"{f.relative_to(ROOT)}" for f in web_files if "JSON.parse(" in read(f) and "try" not in read(f)]
    _web_xss = [f"{f.relative_to(ROOT)}" for f in web_files if "dangerouslySetInnerHTML" in read(f)]
    _web_blank = [
        f"{f.relative_to(ROOT)}:{ln}"
        for f in web_files
        for ln, l in enumerate(read(f).splitlines(), 1)
        if 'target="_blank"' in l and "noopener" not in l
    ]
    _web_console = [
        f"{f.relative_to(ROOT)}:{ln}"
        for f in web_files
        for ln, l in enumerate(read(f).splitlines(), 1)
        if not l.strip().startswith("//") and re.search(r"\bconsole\.log\(", l)
    ]
    _web_no_disabled = [
        f"{f.name}"
        for f in web_files
        if re.search(r"method\s*:\s*['\"](POST|PUT|PATCH|DELETE)['\"]", read(f))
        and not re.search(r"disabled\s*=\s*\{", read(f))
    ]
    for _lvl, _code, _desc, _hits in [
        ("CRIT", "WEB_XSS", "dangerouslySetInnerHTML di Web/Portal", _web_xss),
        ("WARN", "WEB_TABNABBING", "target=_blank tanpa rel=noopener", _web_blank),
        ("WARN", "WEB_JSON_PARSE", "JSON.parse tanpa try/catch", _web_unsafe_json),
        ("WARN", "WEB_CONSOLE_LOG", "Sisa console.log() debug di Web/Portal", _web_console),
        ("WARN", "WEB_DOUBLE_SUBMIT", "Mutasi Web/Portal tanpa disabled={} guard", _web_no_disabled),
    ]:
        print(f"  - [{'OK' if not _hits else _lvl}] [{_code}] {_desc}: {len(_hits)}" + (f" -> {', '.join(_hits[:5])}" if _hits else ""))
        for _h in _hits[:5]:
            add(_lvl, "G3", _code, f"{_desc}: {_h}")

    print("\n[7] GATE 4 • LIVE SMOKE TEST & NEGATIVE SECURITY PROBES (:8787)")
    st0, _, _, ms0, err0 = http_probe("http://127.0.0.1:8787/api/health")
    if err0:
        g4_skipped = True
        print("  - [INFO] API :8787 sedang tidak aktif — Gate 4 live probes DILEWATI.")
        print("           Jalankan './zero.sh dev' di terminal lain lalu ulangi audit untuk menguji Gate 4.")
    else:
        print(f"  - [{'OK' if st0 == 200 else 'HIGH'}] GET /api/health                       -> HTTP {st0} ({ms0:.1f} ms)")
        for ep in ["/api/v1/products", "/api/v1/plans", "/api/v1/public/settings", "/api/v1/products/skola/addons", "/api/v1/products/kasirin/addons"]:
            st, _, _, ms, err = http_probe(f"http://127.0.0.1:8787{ep}")
            tag = "OK" if (not err and st == 200) else "HIGH"
            print(f"  - [{tag}] GET {ep:<33} -> HTTP {st} ({ms:.1f} ms)")
            if tag != "OK":
                add("HIGH", "G4", "LIVE_API", f"{ep} -> HTTP {st}")
        for ep in ["/api/v1/licenses", "/api/v1/organizations", "/api/v1/admin/orders", "/api/v1/quotations", "/api/v1/invoices", "/api/v1/portal/my-orders", "/api/v1/portal/orders/by-number/ORD-AUDIT-MISSING"]:
            if norm_api(ep) not in be_routes:
                continue
            st, _, _, ms, err = http_probe(f"http://127.0.0.1:8787{ep}")
            tag = "OK" if (not err and st in (401, 403, 404)) else "CRIT"
            print(f"  - [{tag}] GET {ep:<52} -> HTTP {st} ({ms:.1f} ms)")
            if tag == "CRIT":
                add("CRIT", "G4", "AUTH_PROBE", f"GET {ep} tanpa auth mengembalikan HTTP {st}")
        st, _, body, ms, err = http_probe("http://127.0.0.1:8787/api/v1/public/verify?code=INV-AUDIT-FAKE")
        if not err:
            pii = bool(re.search(r"@gmail\.|08\d{8,}|password_hash", body, re.I))
            tag = "CRIT" if (st >= 500 or pii) else "OK"
            print(f"  - [{tag}] GET /api/v1/public/verify (fiktif)              -> HTTP {st} ({ms:.1f} ms, pii={pii})")
            if tag == "CRIT":
                add("CRIT", "G4", "VERIFY_PROBE", f"HTTP {st} pii={pii}")
        st, _, _, ms, err = http_probe(
            "http://127.0.0.1:8787/api/v1/license/verify", method="POST",
            headers={"Content-Type": "application/json", "X-License-Key": "ZC-FAKE",
                     "X-ZC-Timestamp": "1000000", "X-ZC-Nonce": "audit-nonce", "X-ZC-Signature": "bad"},
            body=b"{}",
        )
        if not err:
            tag = "OK" if st in (400, 401, 403, 404) else "CRIT"
            print(f"  - [{tag}] POST /api/v1/license/verify (signature palsu)       -> HTTP {st} ({ms:.1f} ms)")
            if tag == "CRIT":
                add("CRIT", "G4", "CRYPTO_PROBE", f"HTTP {st}")
        st, hdrs, _, _, err = http_probe("http://127.0.0.1:8787/api/health", headers={"Origin": "https://evil.example.com"})
        if not err:
            lh = {k.lower(): v for k, v in hdrs.items()}
            acao = lh.get("access-control-allow-origin", "")
            if acao == "*" or "evil.example.com" in acao:
                print(f"  - [HIGH] CORS longgar: ACAO='{acao}'")
                add("HIGH", "G4", "CORS", f"ACAO={acao}")
            else:
                print(f"  - [OK] CORS menolak Origin asing (ACAO='{acao}')")

    # ------------------------------------------------------------------
    # [8] QUALITY GATE (--gate) & AUDIT DEPENDENSI (--full)
    # ------------------------------------------------------------------
    if args.gate:
        print("\n[8] QUALITY GATE (cargo check + warnings + typecheck web & studio)")
        proc = subprocess.run(["cargo", "check", "--message-format=short"], cwd=ROOT / "apps/api-rust", capture_output=True, text=True, check=False)
        warns = [ln for ln in (proc.stderr or "").splitlines() if ": warning:" in ln]
        print(f"  - [{'OK' if proc.returncode == 0 else 'CRIT'}] Rust cargo check: {'LULUS' if proc.returncode == 0 else 'GAGAL'} | warnings={len(warns)}")
        if proc.returncode != 0:
            add("CRIT", "G3", "R10", "cargo check gagal")
        if warns:
            add("WARN", "G3", "CARGO_WARN", f"{len(warns)} compiler warnings Rust")
        for label, cmd in [
            ("Web typecheck", ["npm", "--workspace=apps/web", "run", "typecheck"]),
            ("Studio typecheck", ["npm", "--workspace=apps/studio", "run", "typecheck"]),
        ]:
            p = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True, check=False)
            print(f"  - [{'OK' if p.returncode == 0 else 'CRIT'}] {label}: {'LULUS' if p.returncode == 0 else 'GAGAL'}")
            if p.returncode != 0:
                add("CRIT", "G3", "R10", f"{label} gagal")

    if args.full:
        print("\n[9] AUDIT DEPENDENSI SUPPLY-CHAIN (--full, read-only)")
        if shutil.which("npm"):
            p = subprocess.run(["npm", "audit", "--omit=dev", "--audit-level=high"], cwd=ROOT, capture_output=True, text=True, check=False)
            tag = "OK" if p.returncode == 0 else "WARN"
            last_ln = (p.stdout or p.stderr or "").strip().splitlines()
            summary_npm = last_ln[-1] if last_ln else "selesai"
            print(f"  - [{tag}] npm audit (--omit=dev, >=high): {summary_npm[:95]}")
            if p.returncode != 0:
                add("WARN", "G2", "DEPS", f"npm audit: {summary_npm[:80]}")
        if shutil.which("cargo-audit"):
            p = subprocess.run(["cargo", "audit"], cwd=ROOT / "apps/api-rust", capture_output=True, text=True, check=False)
            print(f"  - [{'OK' if p.returncode == 0 else 'WARN'}] cargo audit: exit={p.returncode}")
            if p.returncode != 0:
                add("WARN", "G2", "DEPS", "cargo audit menemukan advisory")
        else:
            print("  - [INFO] cargo-audit belum terpasang (lewati).")

    # ------------------------------------------------------------------
    # SCORECARD & PRIORITAS PERBAIKAN
    # ------------------------------------------------------------------
    crit = sum(1 for x in issues if x["level"] == "CRIT")
    high = sum(1 for x in issues if x["level"] == "HIGH")
    warn = sum(1 for x in issues if x["level"] == "WARN")
    verdict = "BLOCKED (CRIT > 0)" if crit > 0 else ("CONDITIONAL (selesaikan HIGH)" if high > 0 else ("READY (live Gate 4 belum diuji)" if g4_skipped else "PRODUCTION-READY"))

    print("\n" + "=" * 88)
    print(f"SCORECARD FORENSIK v10  |  CRIT={crit}  HIGH={high}  WARN={warn}  |  VERDICT: {verdict}")
    print("-" * 88)
    for g, name in [("G1", "Skema, Migrasi & Modularitas"), ("G2", "API, Keamanan & Kontrak"), ("G3", "UI, Build & Konsistensi"), ("G4", "Live API & Security Probe")]:
        gc = sum(1 for x in issues if x["gate"] == g and x["level"] == "CRIT")
        gh = sum(1 for x in issues if x["gate"] == g and x["level"] == "HIGH")
        gw = sum(1 for x in issues if x["gate"] == g and x["level"] == "WARN")
        sc = gate_score(issues, g, skipped=(g == "G4" and g4_skipped))
        print(f"  {g} ({name:<28}): {sc:<7}  | CRIT={gc} HIGH={gh} WARN={gw}")

    prio = [x for x in issues if x["level"] in ("CRIT", "HIGH")]
    if prio:
        print("-" * 88)
        print("PRIORITAS PERBAIKAN (CRIT -> HIGH):")
        for idx, x in enumerate(sorted(prio, key=lambda d: 0 if d["level"] == "CRIT" else 1), 1):
            print(f"  {idx:2d}. [{x['level']}] [{x['gate']}/{x['rule']}] {x['msg']}")
    print("=" * 88)

    if args.json:
        Path(args.json).write_text(
            json.dumps({"verdict": verdict, "summary": {"crit": crit, "high": high, "warn": warn}, "g4_skipped": g4_skipped, "issues": issues}, indent=2),
            encoding="utf-8",
        )
        print(f"Laporan JSON disimpan ke: {args.json}")

    if args.strict and (crit > 0 or high > 0):
        sys.exit(1)


if __name__ == "__main__":
    main()
