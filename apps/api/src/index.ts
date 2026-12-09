import { Hono } from "hono";
import { cors } from "hono/cors";
import { neon } from "@neondatabase/serverless";

type Bindings = { DATABASE_URL: string };
const app = new Hono<{ Bindings: Bindings }>();

app.use("/api/*", cors());

app.get("/api/health", (c) => {
  return c.json({ ok: true, service: "zerocode-hub-api", time: new Date().toISOString() });
});

app.get("/api/v1/products", async (c) => {
  const sql = neon(c.env.DATABASE_URL);
  const rows = await sql`
    SELECT id, slug, name, category, tagline, description, demo_url, pricing_models
    FROM products
    WHERE is_active = TRUE
    ORDER BY created_at ASC
  `;
  return c.json({ success: true, data: rows });
});

app.post("/api/v1/license/verify", async (c) => {
  const licenseKey = c.req.header("X-License-Key")?.trim();
  if (!licenseKey) {
    return c.json({ valid: false, message: "Header X-License-Key wajib diisi" }, 400);
  }

  const sql = neon(c.env.DATABASE_URL);
  const rows = await sql`
    SELECT l.license_model, l.status, l.valid_until, l.maintenance_until, l.max_quota,
           p.slug AS product_slug, o.name AS organization_name
    FROM licenses_subscriptions l
    JOIN products p ON p.id = l.product_id
    JOIN organizations o ON o.id = l.organization_id
    WHERE l.license_key = ${licenseKey}
    LIMIT 1
  `;

  if (rows.length === 0) {
    return c.json({ valid: false, message: "Kunci lisensi tidak terdaftar" }, 404);
  }

  const lic = rows[0];
  const isExpired = lic.valid_until && new Date(lic.valid_until) < new Date();
  const effectiveStatus = isExpired && lic.status === "ACTIVE" ? "GRACE_PERIOD" : lic.status;
  const isValid = ["TRIAL", "ACTIVE", "GRACE_PERIOD", "READ_ONLY"].includes(effectiveStatus);

  await sql`UPDATE licenses_subscriptions SET last_verified_at = NOW() WHERE license_key = ${licenseKey}`;

  return c.json({
    valid: isValid,
    product_slug: lic.product_slug,
    organization_name: lic.organization_name,
    license_model: lic.license_model,
    status: effectiveStatus,
    valid_until: lic.valid_until,
    maintenance_until: lic.maintenance_until,
    offline_grace_days: 14,
    max_quota: lic.max_quota
  });
});

export default app;
