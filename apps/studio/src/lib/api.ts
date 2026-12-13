export async function readApiError(res: Response, fallback: string): Promise<string> {
  if (res.status === 401) return "Sesi admin berakhir atau tidak sah. Silakan masuk ulang.";
  if (res.status === 429) return "Terlalu banyak permintaan. Tunggu beberapa saat lalu coba lagi.";
  const body = await res.json().catch(() => null);
  if (body && typeof body.message === "string" && body.message.trim()) {
    return body.message;
  }
  return `${fallback} (HTTP ${res.status})`;
}
