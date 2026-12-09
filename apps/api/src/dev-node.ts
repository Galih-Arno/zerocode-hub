import "dotenv/config";
import { serve } from "@hono/node-server";
import app from "./index";

const port = 8787;
console.log(`ZEROCODE API lokal berjalan di http://127.0.0.1:${port}`);
serve({
  fetch: (req) => app.fetch(req, { DATABASE_URL: process.env.DATABASE_URL || "" }),
  port,
});
