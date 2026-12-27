#!/usr/bin/env python3
"""
CHAOS SWARM SIMULATOR — ZEROCODE Hub (:8787) <-> SKOLA (:4000)
100% LOKAL (localhost/127.0.0.1 only). Tanpa library eksternal.
"""
import argparse
import concurrent.futures
import json
import os
import random
import string
import subprocess
import threading
import time
import urllib.error
import urllib.request
from collections import Counter, defaultdict
from datetime import datetime, timezone
from pathlib import Path

HUB_URL = "http://127.0.0.1:8787"
SKOLA_URL = "http://127.0.0.1:4000"
ADMIN_EMAIL = os.environ.get("ADMIN_EMAIL", "admin@zerocode.id")
ADMIN_PASSWORD = os.environ.get("ADMIN_PASSWORD", "zerocode2026")
SKOLA_ADMIN_USER = os.environ.get("SKOLA_ADMIN_USER", "admin")
SKOLA_ADMIN_PASS = os.environ.get("SKOLA_ADMIN_PASS", "admin123")

lock = threading.Lock()
stats = Counter()
findings_map: dict[str, dict] = {}
shared_pool = {
    "hub_admin_token": None,
    "skola_admin_token": None,
    "order_ids": [],
    "order_numbers": [],
    "license_keys": [],
    "customer_tokens": [],
    "skola_plan_code": None,
}
stop_event = threading.Event()
log_file = None


def rand_str(n=8):
    return "".join(random.choices(string.ascii_lowercase + string.digits, k=n))


def http_req(base_url, method, path, body=None, token=None, extra_headers=None, timeout=4.0):
    url = base_url + path
    headers = {"Content-Type": "application/json"}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    if extra_headers:
        headers.update(extra_headers)
    data = json.dumps(body).encode("utf-8") if body is not None else None
    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    t0 = time.perf_counter()
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            raw = resp.read().decode("utf-8", errors="ignore")
            ms = (time.perf_counter() - t0) * 1000
            return resp.status, raw, ms
    except urllib.error.HTTPError as e:
        raw = e.read().decode("utf-8", errors="ignore")
        ms = (time.perf_counter() - t0) * 1000
        return e.code, raw, ms
    except Exception as e:
        ms = (time.perf_counter() - t0) * 1000
        return 0, str(e), ms


def record(bot_id, archetype, target, method, path, status, ms, raw, note=""):
    with lock:
        stats[f"HTTP_{status}"] += 1
        stats["TOTAL"] += 1
        if log_file:
            entry = {
                "ts": datetime.now(timezone.utc).isoformat(),
                "bot_id": bot_id,
                "archetype": archetype,
                "target": target,
                "method": method,
                "path": path,
                "status": status,
                "latency_ms": round(ms, 2),
                "note": note,
            }
            log_file.write(json.dumps(entry) + "\n")

        # Detektor Anomali Otomatis
        is_finding = False
        category = ""
        if status >= 500:
            is_finding = True
            category = "SERVER_ERROR_5XX"
        elif status == 0:
            is_finding = True
            category = "NETWORK_OR_TIMEOUT"
        elif note == "EXPECT_DENY" and 200 <= status < 300:
            is_finding = True
            category = "SECURITY_BYPASS_OR_IDOR"
        elif note == "SPAM_CHECKOUT" and 200 <= status < 300:
            pass

        if is_finding:
            sig = f"{category}|{method}|{path}|{status}"
            if sig not in findings_map:
                findings_map[sig] = {
                    "category": category,
                    "method": method,
                    "path": path,
                    "status": status,
                    "count": 1,
                    "sample_bot": bot_id,
                    "sample_archetype": archetype,
                    "sample_response": raw[:300],
                }
            else:
                findings_map[sig]["count"] += 1


def bootstrap_tokens():
    # Login Admin Studio
    st, raw, _ = http_req(
        HUB_URL, "POST", "/api/v1/auth/login",
        {"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD},
    )
    if st == 200:
        j = json.loads(raw)
        shared_pool["hub_admin_token"] = j.get("token")

    # Ambil plan_code SKOLA aktif
    st, raw, _ = http_req(HUB_URL, "GET", "/api/v1/plans")
    if st == 200:
        try:
            plans = json.loads(raw).get("data", [])
            for p in plans:
                if "skola" in str(p.get("product_slug", "")).lower() or "skola" in str(p.get("plan_code", "")).lower():
                    shared_pool["skola_plan_code"] = p.get("plan_code")
                    break
            if not shared_pool["skola_plan_code"] and plans:
                shared_pool["skola_plan_code"] = plans[0].get("plan_code")
        except Exception:
            pass

    # Login Admin SKOLA
    st, raw, _ = http_req(
        SKOLA_URL, "POST", "/api/auth/login",
        {"username": SKOLA_ADMIN_USER, "password": SKOLA_ADMIN_PASS},
    )
    if st == 200:
        j = json.loads(raw)
        shared_pool["skola_admin_token"] = j.get("token") or (j.get("data") or {}).get("token")


def bot_worker(bot_id: int, archetype: str):
    email = f"chaos-bot-{bot_id}-{rand_str(4)}@chaos.local"
    pwd = f"ChaosPass#{bot_id}"
    org_name = f"CHAOS-ORG-{bot_id}-{rand_str(3).upper()}"
    cust_token = None
    machine_id = f"chaos-node-{bot_id}-{rand_str(6)}"

    while not stop_event.is_set():
        try:
            if archetype == "SPAM_CHECKOUT":
                if not cust_token:
                    st, raw, ms = http_req(
                        HUB_URL, "POST", "/api/v1/customer/register",
                        {"email": email, "password": pwd, "full_name": f"Bot {bot_id}", "organization_name": org_name, "phone": "08123456789"},
                    )
                    record(bot_id, archetype, "HUB", "POST", "/api/v1/customer/register", st, ms, raw)
                    if st in (200, 201):
                        cust_token = json.loads(raw).get("token")
                        with lock:
                            shared_pool["customer_tokens"].append(cust_token)
                else:
                    plan = shared_pool["skola_plan_code"] or "SKOLA-1Y"
                    for _ in range(3):
                        st, raw, ms = http_req(
                            HUB_URL, "POST", "/api/v1/checkout",
                            {"plan_code": plan, "organization_name": org_name, "pic_email": email, "pic_name": f"Bot {bot_id}", "addon_codes": ["raporin"]},
                            token=cust_token,
                        )
                        record(bot_id, archetype, "HUB", "POST", "/api/v1/checkout", st, ms, raw, "SPAM_CHECKOUT")
                        if st in (200, 201):
                            try:
                                d = json.loads(raw).get("data", {})
                                oid = d.get("id") or d.get("order_id")
                                onum = d.get("order_number")
                                with lock:
                                    if oid:
                                        shared_pool["order_ids"].append(oid)
                                    if onum:
                                        shared_pool["order_numbers"].append(onum)
                            except Exception:
                                pass

            elif archetype == "IDOR_HUNTER":
                tok = random.choice(shared_pool["customer_tokens"]) if shared_pool["customer_tokens"] else None
                oid = random.choice(shared_pool["order_ids"]) if shared_pool["order_ids"] else f"00000000-0000-0000-0000-{rand_str(12)}"
                st, raw, ms = http_req(HUB_URL, "DELETE", f"/api/v1/portal/orders/{oid}", token=tok)
                record(bot_id, archetype, "HUB", "DELETE", "/api/v1/portal/orders/:id", st, ms, raw, "EXPECT_DENY" if not tok else "")
                st, raw, ms = http_req(HUB_URL, "GET", "/api/v1/admin/orders", token=tok)
                record(bot_id, archetype, "HUB", "GET", "/api/v1/admin/orders", st, ms, raw, "EXPECT_DENY")

            elif archetype == "ORDER_OUT_OF_ORDER":
                fake_key = f"ZC-SKOL-2026-{rand_str(8).upper()}"
                st, raw, ms = http_req(
                    SKOLA_URL, "POST", "/api/interop/license/verify",
                    {"license_key": fake_key, "hub_endpoint": HUB_URL + "/api/v1/license/verify"},
                    token=shared_pool["skola_admin_token"],
                    extra_headers={"X-Machine-Id": machine_id},
                )
                record(bot_id, archetype, "SKOLA", "POST", "/api/interop/license/verify", st, ms, raw, "EXPECT_DENY")
                st, raw, ms = http_req(
                    HUB_URL, "POST", "/api/v1/license/verify",
                    {"license_key": fake_key, "product_slug": "skola"},
                    extra_headers={"X-Machine-Id": machine_id},
                )
                record(bot_id, archetype, "HUB", "POST", "/api/v1/license/verify", st, ms, raw, "EXPECT_DENY")

            elif archetype == "FUZZ_INPUT":
                bad_payloads = [
                    {"plan_code": "' OR '1'='1", "organization_name": "A" * 5000, "pic_email": "bukan-email"},
                    {"plan_code": "", "total_amount": -999999, "addon_codes": ["__INVALID__"]},
                    {"username": "' DROP TABLE users;--", "password": "x" * 2000},
                ]
                p = random.choice(bad_payloads)
                if "username" in p:
                    st, raw, ms = http_req(SKOLA_URL, "POST", "/api/auth/login", p)
                    record(bot_id, archetype, "SKOLA", "POST", "/api/auth/login", st, ms, raw)
                else:
                    st, raw, ms = http_req(HUB_URL, "POST", "/api/v1/checkout", p)
                    record(bot_id, archetype, "HUB", "POST", "/api/v1/checkout", st, ms, raw)

            elif archetype == "BRUTE_FORCE":
                st, raw, ms = http_req(
                    HUB_URL, "POST", "/api/v1/auth/login",
                    {"email": ADMIN_EMAIL, "password": f"salah-{rand_str(6)}"},
                )
                record(bot_id, archetype, "HUB", "POST", "/api/v1/auth/login", st, ms, raw, "EXPECT_DENY")
                st, raw, ms = http_req(
                    SKOLA_URL, "POST", "/api/auth/login",
                    {"username": "admin", "password": f"salah-{rand_str(6)}"},
                )
                record(bot_id, archetype, "SKOLA", "POST", "/api/auth/login", st, ms, raw, "EXPECT_DENY")

            elif archetype == "SKOLA_OPERATOR_WRITE":
                tok = shared_pool["skola_admin_token"]
                action = random.choice(["period", "students_list", "school_get", "license_status"])
                if action == "period":
                    st, raw, ms = http_req(
                        SKOLA_URL, "POST", "/api/admin/periods",
                        {
                            "academic_year_name": f"2099/{2100 + bot_id}",
                            "name": f"CHAOS-PERIOD-{bot_id}-{rand_str(4)}",
                            "semester": random.choice(["GANJIL", "GENAP"]),
                            "period_type": "SAS",
                            "weight_tp": 0.6, "weight_sts": 0.2, "weight_sas": 0.2,
                        },
                        token=tok,
                    )
                    record(bot_id, archetype, "SKOLA", "POST", "/api/admin/periods", st, ms, raw)
                elif action == "students_list":
                    st, raw, ms = http_req(SKOLA_URL, "GET", "/api/admin/students", token=tok)
                    record(bot_id, archetype, "SKOLA", "GET", "/api/admin/students", st, ms, raw)
                elif action == "school_get":
                    st, raw, ms = http_req(SKOLA_URL, "GET", "/api/admin/school", token=tok)
                    record(bot_id, archetype, "SKOLA", "GET", "/api/admin/school", st, ms, raw)
                else:
                    st, raw, ms = http_req(SKOLA_URL, "GET", "/api/interop/license/status", token=tok)
                    record(bot_id, archetype, "SKOLA", "GET", "/api/interop/license/status", st, ms, raw)

            time.sleep(random.uniform(0.05, 0.25))
        except Exception as e:
            record(bot_id, archetype, "ERR", "NONE", "exception", 0, 0.0, str(e))


def cleanup_chaos_data():
    print("[CLEANUP] Membersihkan data @chaos.local & CHAOS- dari DB lokal...")
    subprocess.run([
        "docker", "exec", "-i", "zerocode-hub-db", "psql", "-U", "postgres", "-d", "zerocode_hub", "-c",
        "DELETE FROM orders WHERE pic_email LIKE '%@chaos.local' OR customer_name LIKE 'CHAOS-ORG-%';"
        "DELETE FROM customer_users WHERE email LIKE '%@chaos.local';"
        "DELETE FROM organizations WHERE name LIKE 'CHAOS-ORG-%';"
    ], check=False)
    subprocess.run([
        "docker", "exec", "-i", "eraport-pgri-db", "psql", "-U", "raporin", "-d", "raporin", "-c",
        "DELETE FROM academic_periods WHERE name LIKE 'CHAOS-PERIOD-%';"
        "DELETE FROM academic_years WHERE name LIKE '2099/%';"
    ], check=False)
    print("[CLEANUP] Selesai.")


def write_reports(run_dir: Path, bots: int, elapsed: float):
    total = stats["TOTAL"]
    rps = total / elapsed if elapsed > 0 else 0
    findings_list = sorted(findings_map.values(), key=lambda x: (-x["count"], x["category"]))

    (run_dir / "findings.json").write_text(json.dumps(findings_list, indent=2), encoding="utf-8")

    md = [
        f"# Laporan Chaos Swarm — {run_dir.name}",
        f"- **Bot Paralel:** {bots} | **Durasi:** {elapsed:.1f} detik",
        f"- **Total Request:** {total:,} | **Rata-rata RPS:** {rps:.1f}",
        "",
        "## Distribusi Status HTTP",
    ]
    for k, v in sorted(stats.items()):
        if k.startswith("HTTP_"):
            md.append(f"- `{k}`: {v:,}")
    md.extend(["", f"## Temuan Anomali Unik ({len(findings_list)})"])
    if not findings_list:
        md.append("- Tidak ada HTTP 500, timeout, atau bypass keamanan yang terdeteksi.")
    for f in findings_list:
        md.append(f"### [{f['category']}] `{f['method']} {f['path']}` -> HTTP `{f['status']}` ({f['count']}x)")
        md.append(f"- **Sampel Bot:** #{f['sample_bot']} (`{f['sample_archetype']}`)")
        md.append(f"- **Cuplikan Respons:** `{f['sample_response']}`\n")
    (run_dir / "summary_report.md").write_text("\n".join(md), encoding="utf-8")
    print(f"\n[SELESAI] Total={total:,} req | RPS={rps:.1f} | Temuan Unik={len(findings_list)}")
    print(f"[LAPORAN] {run_dir}/summary_report.md")


def main():
    global log_file
    ap = argparse.ArgumentParser(description="Chaos Swarm Lokal ZEROCODE Hub <-> SKOLA")
    ap.add_argument("--bots", type=int, default=120, help="Jumlah bot paralel (default: 120)")
    ap.add_argument("--duration", type=int, default=180, help="Durasi detik (default: 180)")
    ap.add_argument("--cleanup", action="store_true", help="Hanya bersihkan data CHAOS di DB lokal")
    args = ap.parse_args()

    if args.cleanup:
        cleanup_chaos_data()
        return

    ts = datetime.now().strftime("%Y%m%d_%H%M%S")
    run_dir = Path("logs/chaos_runs") / ts
    run_dir.mkdir(parents=True, exist_ok=True)
    log_file = open(run_dir / "activity_stream.jsonl", "w", encoding="utf-8")

    print(f"[BOOT] Menyiapkan token & metadata lokal untuk {args.bots} bot ({args.duration} detik)...")
    bootstrap_tokens()
    archetypes = [
        "SPAM_CHECKOUT", "IDOR_HUNTER", "ORDER_OUT_OF_ORDER",
        "FUZZ_INPUT", "BRUTE_FORCE", "SKOLA_OPERATOR_WRITE",
    ]

    t_start = time.time()
    try:
        with concurrent.futures.ThreadPoolExecutor(max_workers=args.bots) as ex:
            for i in range(1, args.bots + 1):
                ex.submit(bot_worker, i, archetypes[i % len(archetypes)])
            while time.time() - t_start < args.duration:
                time.sleep(2)
                print(f"  [LIVE {int(time.time() - t_start):3d}s] total={stats['TOTAL']:,} | 5xx={sum(v for k,v in stats.items() if k.startswith('HTTP_5'))} | temuan={len(findings_map)}")
            stop_event.set()
    except KeyboardInterrupt:
        print("\n[STOP] Ctrl+C diterima, menghentikan seluruh bot & menyimpan laporan...")
        stop_event.set()
    finally:
        elapsed = time.time() - t_start
        if log_file:
            log_file.close()
        write_reports(run_dir, args.bots, elapsed)


if __name__ == "__main__":
    main()
