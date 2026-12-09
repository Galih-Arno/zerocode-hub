import { Hono } from "hono";
import { cors } from "hono/cors";
import { runQuery } from "./db";

type Bindings = {
  DATABASE_URL: string;
  ADMIN_EMAIL?: string;
  ADMIN_PASSWORD?: string;
  ADMIN_SECRET?: string;
};

const app = new Hono<{ Bindings: Bindings }>();
app.use("/api/*", cors());

async function signToken(payload: string, secret: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(payload));
  const hex = Array.from(new Uint8Array(sig)).map((b) => b.toString(16).padStart(2, "0")).join("");
  return `${btoa(payload)}.${hex}`;
}

async function verifyToken(token: string, secret: string): Promise<boolean> {
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  try {
    const payload = atob(parts[0]);
    const data = JSON.parse(payload) as { exp: number };
    if (!data.exp || Date.now() > data.exp) return false;
    const expected = await signToken(payload, secret);
    return expected === token;
  } catch {
    return false;
  }
}

async function isAuthorized(c: any): Promise<boolean> {
  const auth = c.req.header("Authorization") || "";
  if (!auth.startsWith("Bearer ")) return false;
  const secret = c.env.ADMIN_SECRET || "zc-studio-secret-key-2026";
  return verifyToken(auth.slice(7).trim(), secret);
}

app.get("/api/health", (c) => {
  return c.json({
    ok: true,
    service: "zerocode-hub-api",
    mode: c.env.DATABASE_URL.includes("neon.tech") ? "neon-cloud" : "local-pg",
  });
});

app.post("/api/v1/auth/login", async (c) => {
  const { email, password } = await c.req.json<{ email: string; password: string }>();
  const validEmail = c.env.ADMIN_EMAIL || "admin@zerocode.id";
  const validPass = c.env.ADMIN_PASSWORD || "zerocode2026";
  const secret = c.env.ADMIN_SECRET || "zc-studio-secret-key-2026";

  if (email?.trim().toLowerCase() !== validEmail.toLowerCase() || password !== validPass) {
    return c.json({ success: false, message: "Email atau kata sandi admin salah" }, 401);
  }

  const payload = JSON.stringify({ email: validEmail, exp: Date.now() + 24 * 60 * 60 * 1000 });
  const token = await signToken(payload, secret);
  return c.json({ success: true, token, email: validEmail });
});

app.get("/api/v1/products", async (c) => {
  const rows = await runQuery(
    c.env.DATABASE_URL,
    "SELECT id, slug, name, category, tagline, description, demo_url, pricing_models FROM products WHERE is_active = TRUE ORDER BY created_at ASC"
  );
  return c.json({ success: true, data: rows });
});

app.get("/api/v1/licenses", async (c) => {
  if (!(await isAuthorized(c))) return c.json({ success: false, message: "Sesi tidak valid" }, 401);
  const rows = await runQuery(
    c.env.DATABASE_URL,
    `SELECT l.id, o.name AS org, p.name AS product, p.slug AS product_slug,
            l.license_model AS model, l.status, l.license_key AS key, l.valid_until
     FROM licenses_subscriptions l
     JOIN organizations o ON o.id = l.organization_id
     JOIN products p ON p.id = l.product_id
     ORDER BY l.created_at DESC`
  );
  return c.json({ success: true, data: rows });
});

app.post("/api/v1/licenses", async (c) => {
  if (!(await isAuthorized(c))) return c.json({ success: false, message: "Sesi tidak valid" }, 401);
  const body = await c.req.json<{
    org_name: string; org_type?: string; pic_name?: string;
    pic_phone?: string; pic_email: string; product_slug: string; license_model: string;
  }>();

  const prod = await runQuery<{ id: string }>(c.env.DATABASE_URL, "SELECT id FROM products WHERE slug = $1 LIMIT 1", [body.product_slug]);
  if (prod.length === 0) return c.json({ success: false, message: "Produk tidak ditemukan" }, 404);

  const orgCode = `ORG-${Date.now().toString().slice(-6)}`;
  const orgRows = await runQuery<{ id: string }>(
    c.env.DATABASE_URL,
    `INSERT INTO organizations (code, name, org_type, pic_name, pic_phone, pic_email)
     VALUES ($1, $2, $3, $4, $5, $6)
     ON CONFLICT (pic_email) DO UPDATE SET name = EXCLUDED.name
     RETURNING id`,
    [orgCode, body.org_name, body.org_type || "GENERAL", body.pic_name || "Admin", body.pic_phone || "-", body.pic_email]
  );

  const prefix = body.product_slug.split("-")[0].toUpperCase();
  const licenseKey = `ZC-${prefix}-2026-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;

  const licRows = await runQuery(
    c.env.DATABASE_URL,
    `INSERT INTO licenses_subscriptions (organization_id, product_id, license_key, license_model, status)
     VALUES ($1, $2, $3, $4, 'ACTIVE')
     RETURNING id, license_key AS key, status`,
    [orgRows[0].id, prod[0].id, licenseKey, body.license_model]
  );
  return c.json({ success: true, data: licRows[0] }, 201);
});

app.patch("/api/v1/licenses/:id/status", async (c) => {
  if (!(await isAuthorized(c))) return c.json({ success: false, message: "Sesi tidak valid" }, 401);
  const id = c.req.param("id");
  const { status } = await c.req.json<{ status: string }>();
  if (!["ACTIVE", "SUSPENDED", "REVOKED"].includes(status)) {
    return c.json({ success: false, message: "Status tidak valid" }, 400);
  }
  await runQuery(c.env.DATABASE_URL, "UPDATE licenses_subscriptions SET status = $1 WHERE id = $2", [status, id]);
  return c.json({ success: true });
});

app.post("/api/v1/license/verify", async (c) => {
  const licenseKey = c.req.header("X-License-Key")?.trim();
  if (!licenseKey) return c.json({ valid: false, message: "Header X-License-Key wajib diisi" }, 400);

  const rows = await runQuery<Record<string, any>>(
    c.env.DATABASE_URL,
    `SELECT l.license_model, l.status, l.valid_until, l.maintenance_until, l.max_quota,
            p.slug AS product_slug, o.name AS organization_name
     FROM licenses_subscriptions l
     JOIN products p ON p.id = l.product_id
     JOIN organizations o ON o.id = l.organization_id
     WHERE l.license_key = $1 LIMIT 1`,
    [licenseKey]
  );
  if (rows.length === 0) return c.json({ valid: false, message: "Kunci lisensi tidak terdaftar" }, 404);

  const lic = rows[0];
  await runQuery(c.env.DATABASE_URL, "UPDATE licenses_subscriptions SET last_verified_at = NOW() WHERE license_key = $1", [licenseKey]);
  return c.json({
    valid: ["TRIAL", "ACTIVE", "GRACE_PERIOD", "READ_ONLY"].includes(lic.status),
    product_slug: lic.product_slug,
    organization_name: lic.organization_name,
    license_model: lic.license_model,
    status: lic.status,
    valid_until: lic.valid_until,
    maintenance_until: lic.maintenance_until,
    offline_grace_days: 14,
    max_quota: lic.max_quota
  });
});

export default app;
