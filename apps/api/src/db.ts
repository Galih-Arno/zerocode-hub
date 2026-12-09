import { neon } from "@neondatabase/serverless";
import { Client } from "pg";

export async function runQuery<T = Record<string, unknown>>(
  databaseUrl: string,
  text: string,
  params: unknown[] = []
): Promise<T[]> {
  if (databaseUrl.includes("neon.tech")) {
    const sql = neon(databaseUrl);
    return (await sql(text, params)) as T[];
  }

  const client = new Client({ connectionString: databaseUrl });
  await client.connect();
  try {
    const res = await client.query(text, params);
    return res.rows as T[];
  } finally {
    await client.end();
  }
}
