#!/usr/bin/env python3
"""
ZEROCODE HUB • UNIFIED FORENSIC AUDIT v12 (100% READ-ONLY)
Gabungan audit_system.py (Quality Gate, Modularitas, Live Probe) + audit_deep.py (Forensik DB, API, FE, Dist, Infra)
"""
import argparse, json, re, subprocess, sys, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DB_MIG = ROOT / "apps/api-rust/migrations"
API_SRC = ROOT / "apps/api-rust/src"
STUDIO_SRC = ROOT / "apps/studio/src"
WEB_SRC = ROOT / "apps/web/src"

findings = []  # (sev, domain, code, msg)

def add(sev, dom, code, msg):
    findings.append({"sev": sev, "dom": dom, "code": code, "msg": msg})

def read_txt(p: Path) -> str:
    return p.read_text(encoding="utf-8", errors="ignore") if p.exists() else ""

def rel(p: Path) -> str:
    try:
        return str(p.relative_to(ROOT))
    except ValueError:
        return str(p)

def run_cmd(cmd, cwd=None, timeout=120):
    try:
        r = subprocess.run(cmd, cwd=cwd, capture_output=True, text=True, timeout=timeout)
        return r.returncode, r.stdout + r.stderr
    except Exception as e:
        return 1, str(e)

print("=" * 88)
print("ZEROCODE HUB • UNIFIED FORENSIC AUDIT v12 (100% READ-ONLY)")
print("=" * 88)

# ---------------------------------------------------------------------------
# [1] DB & MIGRASI SQL
# ---------------------------------------------------------------------------
print("\n[1] DB & MIGRASI SQL")
migs = sorted(DB_MIG.glob("*.sql")) if DB_MIG.exists() else []
all_sql = "\n".join(read_txt(m) for m in migs)
created_tables = re.findall(r"CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?([a-zA-Z0-9_]+)", all_sql, re.I)
indexed_cols = set()
for m in re.finditer(r"CREATE\s+(?:UNIQUE\s+)?INDEX\s+.*?\s+ON\s+([a-zA-Z0-9_]+)\s*\(([^)]+)\)", all_sql, re.I | re.S):
    tbl = m.group(1).lower()
    for col in m.group(2).split(","):
        c = col.strip().split()[0].strip('"').lower()
        indexed_cols.add((tbl, c))

fk_no_idx, fk_no_on_del, float_money, naive_ts = [], [], [], []
for mig in migs:
    txt = read_txt(mig)
    cur_tbl = None
    for raw in txt.splitlines():
        line = raw.strip()
        if not line or line.startswith("--"):
            continue
        mt = re.match(r"CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?([a-zA-Z0-9_]+)", line, re.I)
        ma = re.match(r"ALTER\s+TABLE\s+(?:IF\s+EXISTS\s+)?([a-zA-Z0-9_]+)", line, re.I)
        if mt:
            cur_tbl = mt.group(1).lower()
        elif ma:
            cur_tbl = ma.group(1).lower()
        if cur_tbl and re.search(r"\bREFERENCES\b", line, re.I):
            mc = re.search(r"(?:ADD\s+COLUMN\s+(?:IF\s+NOT\s+EXISTS\s+)?)?([a-zA-Z0-9_]+)\s+(?:UUID|INTEGER|BIGINT|INT|TEXT)", line, re.I)
            if mc:
                col = mc.group(1).lower()
                if col not in ("foreign", "constraint", "primary"):
                    if (cur_tbl, col) not in indexed_cols:
                        fk_no_idx.append(f"{cur_tbl}.{col}")
                    if not re.search(r"ON\s+DELETE\s+(CASCADE|SET\s+NULL|RESTRICT|NO\s+ACTION)", line, re.I):
                        fk_no_on_del.append(f"{cur_tbl}.{col}")
        if re.search(r"\b(price|amount|total|discount|subtotal)\w*\s+(FLOAT|REAL|DOUBLE)\b", line, re.I):
            float_money.append(f"{mig.name}: {line[:60]}")
        if re.search(r"\bTIMESTAMP\b(?!\s+WITH\s+TIME\s+ZONE)(?!TZ)", line, re.I) and "CREATE" not in line.upper():
            naive_ts.append(f"{mig.name}: {line[:60]}")

fk_no_idx = sorted(set(fk_no_idx))
fk_no_on_del = sorted(set(fk_no_on_del))
print(f"- Migrasi: {len(migs)} file | Tabel CREATE: {len(set(created_tables))}")
if fk_no_idx: add("WARN", "DB", "DB_FK_NO_INDEX", f"{len(fk_no_idx)} FK tanpa indeks: {', '.join(fk_no_idx)}")
if fk_no_on_del: add("INFO", "DB", "DB_FK_NO_ON_DELETE", f"{len(fk_no_on_del)} FK tanpa ON DELETE eksplisit: {', '.join(fk_no_on_del)}")
if float_money: add("HIGH", "DB", "DB_FLOAT_MONEY", f"{len(float_money)} kolom uang float/double")
if naive_ts: add("WARN", "DB", "DB_NAIVE_TIMESTAMP", f"{len(naive_ts)} kolom TIMESTAMP tanpa TZ")
print(f"- FK tanpa indeks: {len(fk_no_idx)} | Tanpa ON DELETE: {len(fk_no_on_del)} | Float money: {len(float_money)} | Naive TS: {len(naive_ts)}")

# ---------------------------------------------------------------------------
# [2] BACKEND RUST (MODULARITAS, KEAMANAN, RUTE & TX)
# ---------------------------------------------------------------------------
print("\n[2] BACKEND RUST")
rs_files = sorted(API_SRC.rglob("*.rs")) if API_SRC.exists() else []
rs_over = [(rel(p), len(read_txt(p).splitlines())) for p in rs_files if len(read_txt(p).splitlines()) > 150]
rs_unwrap, rs_let_under, rs_dbg, rs_todo, rs_allow = [], [], [], [], []
audit_gaps, multi_write_no_tx, unbounded_sel = [], [], []
rl_verify = False
url_scheme_ok = False
mime_ok = False

for p in rs_files:
    txt = read_txt(p)
    lines = txt.splitlines()
    for i, l in enumerate(lines, 1):
        s = l.strip()
        if s.startswith("//"): continue
        if ".unwrap()" in s or ".expect(" in s: rs_unwrap.append(f"{rel(p)}:{i}")
        if re.search(r"\blet\s+_\s*=", s): rs_let_under.append(f"{rel(p)}:{i}")
        if p.name != "main.rs" and re.search(r"\b(dbg!|println!)\s*\(", s): rs_dbg.append(f"{rel(p)}:{i}")
        if re.search(r"\b(TODO|FIXME|HACK)\b", s): rs_todo.append(f"{rel(p)}:{i}")
        if "#[allow(" in s: rs_allow.append(f"{rel(p)}:{i} -> {s}")
    if p.name == "public.rs" and "check_rate_limit" in txt and "verify_license" in txt:
        rl_verify = True
    if p.name == "releases_admin.rs" and 'starts_with("https://")' in txt:
        url_scheme_ok = True
    if "proof_image_data" in txt and ("data:image/" in txt or "application/pdf" in txt):
        mime_ok = True

    if "handlers" in p.parts:
        # Per-handler checks
        chunks = re.split(r"(?=pub\s+async\s+fn\s+)", txt)
        for ch in chunks:
            mf = re.match(r"pub\s+async\s+fn\s+([a-zA-Z0-9_]+)", ch)
            if not mf: continue
            fn = mf.group(1)
            writes = len(re.findall(r"(INSERT\s+INTO|UPDATE\s+[a-zA-Z0-9_]+\s+SET|DELETE\s+FROM)", ch, re.I))
            if writes >= 2 and ".begin(" not in ch:
                multi_write_no_tx.append(f"{p.name}::{fn} ({writes} write)")
            if "require_admin" in ch and writes >= 1 and ("admin_audit_logs" not in ch and "log_admin_action" not in ch):
                audit_gaps.append(f"{p.name}::{fn}")
            if "fetch_all" in ch and "SELECT " in ch.upper() and "LIMIT" not in ch.upper() and fn.startswith("list_"):
                unbounded_sel.append(f"{p.name}::{fn}")

main_txt = read_txt(API_SRC / "main.rs")
routes = re.findall(r'\.route\(\s*"([^"]+)"\s*,([^;\n]+)', main_txt)
route_pairs = 0
for path, expr in routes:
    methods = re.findall(r"\b(get|post|put|patch|delete)\s*\(", expr)
    route_pairs += max(1, len(methods))

body_limit = "DefaultBodyLimit" in main_txt
print(f"- File Rust: {len(rs_files)} | >150 LOC: {len(rs_over)} | Rute (method+path): {route_pairs}")
print(f"- DefaultBodyLimit={body_limit} | RateLimit verify={rl_verify} | HTTPS download_url={url_scheme_ok} | MIME proof={mime_ok}")
print(f"- Panic(.unwrap/.expect)={len(rs_unwrap)} | let _={len(rs_let_under)} | dbg/println={len(rs_dbg)} | TODO={len(rs_todo)}")
print(f"- Audit gap admin={len(audit_gaps)} | Multi-write no tx={len(multi_write_no_tx)} | Unbounded list={len(unbounded_sel)}")

for path, loc in rs_over: add("HIGH", "API", "API_OVER_150_LOC", f"{path} ({loc} LOC)")
if rs_unwrap: add("HIGH", "API", "API_PANIC", f"{len(rs_unwrap)} titik panic: {', '.join(rs_unwrap[:5])}")
if not body_limit: add("WARN", "API", "API_BODY_LIMIT", "DefaultBodyLimit tidak aktif")
if not rl_verify: add("WARN", "API", "API_PUBLIC_NO_RL", "verify_license tanpa rate-limit lokal")
if not url_scheme_ok: add("WARN", "API", "API_URL_SCHEME", "download_url belum validasi https://")
if audit_gaps: add("WARN", "API", "API_AUDIT_GAP", f"{len(audit_gaps)} mutasi admin tanpa admin_audit_logs")
if multi_write_no_tx: add("WARN", "API", "API_MULTI_WRITE_NO_TX", f"{len(multi_write_no_tx)}: {', '.join(multi_write_no_tx)}")
if unbounded_sel: add("INFO", "API", "API_UNBOUNDED_SELECT", f"{len(unbounded_sel)}: {', '.join(unbounded_sel)}")
if rs_allow: add("INFO", "API", "API_ALLOW_ATTR", f"{len(rs_allow)} supresi #[allow(...)]")

# ---------------------------------------------------------------------------
# [3] & [4] FRONTEND SCAN (STUDIO & WEB)
# ---------------------------------------------------------------------------
def scan_fe(dom: str, src_dir: Path, app_dir: Path):
    print(f"\n[{3 if dom=='STUDIO' else 4}] FRONTEND {dom}")
    files = sorted(list(src_dir.rglob("*.ts")) + list(src_dir.rglob("*.tsx"))) if src_dir.exists() else []
    over_250 = [(rel(p), len(read_txt(p).splitlines())) for p in files if len(read_txt(p).splitlines()) > 250]
    ts_any, xss, localhost, console_l, native_dlg, empty_catch, btn_no_type, key_idx, clip_no_catch, pw_no_ac = [], [], [], [], [], [], [], [], [], []
    eff_no_abort, no_feedback, no_disabled = [], [], []
    legacy_lic = []

    for p in files:
        txt = read_txt(p)
        lines = txt.splitlines()
        has_form = "<form" in txt
        for i, l in enumerate(lines, 1):
            s = l.strip()
            if s.startswith("//"): continue
            if re.search(r":\s*any\b|\bas\s+any\b|<any>", s): ts_any.append(f"{p.name}:{i}")
            if any(k in s for k in ("dangerouslySetInnerHTML", "innerHTML =", "eval(")): xss.append(f"{p.name}:{i}")
            if re.search(r"http://(localhost|127\.0\.0\.1)", s): localhost.append(f"{p.name}:{i}")
            if re.search(r"\b(console\.log|debugger)\b", s): console_l.append(f"{p.name}:{i}")
            if re.search(r"\b(alert|confirm|prompt)\s*\(", s): native_dlg.append(f"{p.name}:{i}")
            if ".catch(() => {})" in s or ".catch(()=>{})" in s: empty_catch.append(f"{p.name}:{i}")
            if has_form and "<button" in s and "type=" not in s: btn_no_type.append(f"{p.name}:{i}")
            if re.search(r"key=\{(i|idx|index)\}", s): key_idx.append(f"{p.name}:{i}")
            if 'type="password"' in s and "autoComplete=" not in s: pw_no_ac.append(f"{p.name}:{i}")
            if re.search(r"\b(Jual Putus|ONE_TIME|PERPETUAL|LIFETIME)\b", s) and "billing_cycle" not in s:
                legacy_lic.append(f"{p.name}:{i}")
        if "clipboard.writeText" in txt and ".catch" not in txt and "try {" not in txt:
            clip_no_catch.append(p.name)
        if "useEffect(" in txt and "fetch(" in txt and "AbortController" not in txt and "cancelled" not in txt and "alive" not in txt:
            eff_no_abort.append(p.name)
        is_mut = bool(re.search(r'method:\s*"(POST|PATCH|PUT|DELETE)"', txt))
        if is_mut:
            if not re.search(r"(setErr|setError|setMsg|setPassMsg|setSaved|notifyError|setToast|setNotice|setFeedback)", txt):
                no_feedback.append(p.name)
            if "disabled=" not in txt and "disabled={" not in txt:
                no_disabled.append(p.name)

    idx_html = read_txt(app_dir / "index.html")
    has_fav = 'rel="icon"' in idx_html or "rel='icon'" in idx_html
    wf_txt = read_txt(ROOT / ".github/workflows/deploy-pages.yml")
    has_404 = (app_dir / "public/404.html").exists() or (dom == "WEB" and "404.html" in wf_txt)

    print(f"- File TS/TSX: {len(files)} | >250 LOC: {len(over_250)} | any={len(ts_any)} | XSS={len(xss)} | localhost={len(localhost)}")
    print(f"- console/dbg={len(console_l)} | native_dlg={len(native_dlg)} | empty_catch={len(empty_catch)} | btn_no_type={len(btn_no_type)}")
    print(f"- effect_no_abort={len(eff_no_abort)} | no_feedback={len(no_feedback)} | no_disabled={len(no_disabled)} | favicon={has_fav} | 404_ci={has_404}")

    for path, loc in over_250: add("HIGH", dom, f"{dom}_OVER_250_LOC", f"{path} ({loc} LOC)")
    if xss: add("CRIT", dom, f"{dom}_XSS", ", ".join(xss[:5]))
    if ts_any: add("WARN", dom, f"{dom}_TS_ANY", f"{len(ts_any)} titik")
    if localhost: add("WARN", dom, f"{dom}_LOCALHOST", ", ".join(localhost[:5]))
    if native_dlg: add("WARN", dom, f"{dom}_NATIVE_DIALOG", f"{len(native_dlg)} titik")
    if empty_catch: add("WARN", dom, f"{dom}_EMPTY_CATCH", f"{len(empty_catch)} titik")
    if btn_no_type: add("WARN", dom, f"{dom}_BTN_NO_TYPE", f"{len(btn_no_type)}: {', '.join(btn_no_type[:5])}")
    if clip_no_catch: add("WARN", dom, f"{dom}_CLIPBOARD_NO_CATCH", ", ".join(clip_no_catch))
    if key_idx: add("WARN", dom, f"{dom}_KEY_INDEX", ", ".join(key_idx))
    if eff_no_abort: add("WARN", dom, f"{dom}_EFFECT_NO_ABORT", f"{len(eff_no_abort)} file")
    if no_feedback: add("WARN", dom, f"{dom}_NO_FEEDBACK", ", ".join(no_feedback))
    if no_disabled: add("WARN", dom, f"{dom}_NO_DISABLED", ", ".join(no_disabled))
    if not has_fav: add("WARN", dom, f"{dom}_MISSING_FAVICON", "index.html belum memiliki favicon")
    if dom == "WEB" and not has_404: add("WARN", dom, "WEB_MISSING_404", "404.html belum ada di public/ maupun CI")
    if pw_no_ac: add("INFO", dom, f"{dom}_PW_NO_AUTOCOMPLETE", f"{len(pw_no_ac)} input password")
    if legacy_lic: add("INFO", dom, f"{dom}_LEGACY_LICENSE_TERM", f"{len(legacy_lic)} kemunculan")

scan_fe("STUDIO", STUDIO_SRC, ROOT / "apps/studio")
scan_fe("WEB", WEB_SRC, ROOT / "apps/web")

# ---------------------------------------------------------------------------
# [5] PARITAS LINTAS-APP & ARTEFAK DIST
# ---------------------------------------------------------------------------
print("\n[5] PARITAS LINTAS-APP & DIST/")
pairs = [
    ("InvoiceA4Sheet", WEB_SRC / "features/portal/InvoiceA4Sheet.tsx", STUDIO_SRC / "features/print/InvoiceA4Sheet.tsx"),
    ("api.ts", WEB_SRC / "lib/api.ts", STUDIO_SRC / "lib/api.ts"),
    ("fallbackProducts", WEB_SRC / "lib/fallbackProducts.ts", STUDIO_SRC / "lib/fallbackProducts.ts"),
]
for name, pw, ps in pairs:
    if pw.exists() and ps.exists():
        lw, ls = read_txt(pw).splitlines(), read_txt(ps).splitlines()
        same = sum(1 for a, b in zip(lw, ls) if a == b)
        pct = (same / max(len(lw), len(ls), 1)) * 100
        print(f"- Paritas {name:<18}: {pct:5.1f}% (web={len(lw)}, studio={len(ls)})")
        if pct < 90: add("WARN", "DIST", f"PARITY_{name.upper()}", f"{pct:.1f}% (web={len(lw)}, studio={len(ls)})")

for app in ("web", "studio"):
    dist = ROOT / f"apps/{app}/dist"
    if not dist.exists():
        print(f"- dist/{app}: belum dibangun")
        continue
    js_files = list(dist.rglob("*.js"))
    maps = list(dist.rglob("*.map"))
    big = [f"{f.name}({f.stat().st_size//1024}kB)" for f in js_files if f.stat().st_size > 500 * 1024]
    leaks = []
    if app == "web":
        for jf in js_files:
            t = read_txt(jf)
            for k in ("zc_admin_token", "DEV AUTOFILL", "ADMIN_PANEL"):
                if k in t: leaks.append(f"{jf.name}:{k}")
    print(f"- dist/{app:<6}: {len(js_files)} JS | .map={len(maps)} | >500kB={len(big)} | leak={len(leaks)}")
    if maps: add("WARN", "DIST", f"DIST_{app.upper()}_SOURCEMAP", f"{len(maps)} file .map")
    if big: add("WARN", "DIST", f"DIST_{app.upper()}_CHUNK", ", ".join(big))
    if leaks: add("CRIT", "DIST", f"DIST_{app.upper()}_LEAK", ", ".join(leaks))

# ---------------------------------------------------------------------------
# [6] INFRA, GIT & DOCKERFILE
# ---------------------------------------------------------------------------
print("\n[6] INFRA & GIT HYGIENE")
df = read_txt(ROOT / "apps/api-rust/Dockerfile")
df_missing = []
if "USER " not in df: df_missing.append("non-root-USER")
if "HEALTHCHECK" not in df: df_missing.append("HEALTHCHECK")
if "--locked" not in df: df_missing.append("cargo-locked")
print(f"- Dockerfile API: {'hardened' if not df_missing else 'kurang ' + ', '.join(df_missing)}")
if df_missing: add("WARN", "INFRA", "INFRA_DOCKERFILE", ", ".join(df_missing))

_, tracked_raw = run_cmd(["git", "ls-files"], cwd=ROOT)
sensitive = [f for f in tracked_raw.splitlines() if re.search(r"(\.env$|\.sql\.gz$|\.bak$|\.pem$|\.key$)", f)]
print(f"- File sensitif/backup ter-track Git: {len(sensitive)}")
if sensitive: add("CRIT", "INFRA", "INFRA_GIT_TRACKED", ", ".join(sensitive))

# ---------------------------------------------------------------------------
# [7] QUALITY GATE (cargo check + typecheck web & studio) + LIVE PROBE :8787
# ---------------------------------------------------------------------------
print("\n[7] QUALITY GATE & LIVE PROBE")
rc_rust, out_rust = run_cmd(["cargo", "check"], cwd=ROOT / "apps/api-rust")
rust_warn = len(re.findall(r"^warning:", out_rust, re.M))
print(f"- Rust cargo check : {'LULUS' if rc_rust == 0 else 'GAGAL'} | warnings={rust_warn}")
if rc_rust != 0: add("CRIT", "QG", "QG_RUST_BUILD", "cargo check gagal")
elif rust_warn: add("WARN", "QG", "QG_RUST_WARN", f"{rust_warn} warning")

for ws in ("apps/web", "apps/studio"):
    rc_ts, _ = run_cmd(["npm", f"--workspace={ws}", "run", "typecheck"], cwd=ROOT)
    print(f"- {ws:<12} tsc : {'LULUS' if rc_ts == 0 else 'GAGAL'}")
    if rc_ts != 0: add("HIGH", "QG", f"QG_{ws.replace('/','_').upper()}_TSC", "typecheck gagal")

try:
    with urllib.request.urlopen("http://127.0.0.1:8787/api/health", timeout=2) as r:
        print(f"- Live API :8787   : AKTIF (HTTP {r.status})")
except Exception:
    print("- Live API :8787   : TIDAK AKTIF (probe dilewati)")

# ---------------------------------------------------------------------------
# RINGKASAN & JSON
# ---------------------------------------------------------------------------
counts = {"CRIT": 0, "HIGH": 0, "WARN": 0, "INFO": 0}
dom_counts = {}
for f in findings:
    counts[f["sev"]] += 1
    dom_counts.setdefault(f["dom"], {"CRIT": 0, "HIGH": 0, "WARN": 0})
    if f["sev"] in ("CRIT", "HIGH", "WARN"):
        dom_counts[f["dom"]][f["sev"]] += 1

print("\n" + "=" * 88)
verdict = "READY TO PUSH" if counts["CRIT"] == 0 and counts["HIGH"] == 0 else "HOLD — SELESAIKAN CRIT/HIGH"
print(f"RINGKASAN v12 | CRIT={counts['CRIT']}  HIGH={counts['HIGH']}  WARN={counts['WARN']}  INFO={counts['INFO']} | VERDICT: {verdict}")
print("-" * 88)
for d in ("DB", "API", "STUDIO", "WEB", "DIST", "INFRA", "QG"):
    c = dom_counts.get(d, {"CRIT": 0, "HIGH": 0, "WARN": 0})
    print(f"  {d:<7}: CRIT={c['CRIT']:2d} | HIGH={c['HIGH']:2d} | WARN={c['WARN']:2d}")
print("=" * 88)

out_json = Path("/tmp/zerocode_audit_unified.json")
out_json.write_text(json.dumps({"summary": counts, "verdict": verdict, "findings": findings}, indent=2), encoding="utf-8")
print(f"Laporan JSON lengkap: {out_json}")

if "--strict" in sys.argv and (counts["CRIT"] > 0 or counts["HIGH"] > 0):
    sys.exit(1)
