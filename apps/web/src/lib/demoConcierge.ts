export interface DemoLeadInput {
  productName: string;
  productSlug: string;
  contactName?: string;
  orgName?: string;
  whatsappNumber?: string;
  telegramUsername?: string;
}

export const FALLBACK_ADMIN_WA = "6281200000000";
export const FALLBACK_ADMIN_TG = "zerocode_studio";

export function normalizeWhatsApp(raw?: string): string {
  const digits = (raw || FALLBACK_ADMIN_WA).replace(/[^0-9]/g, "");
  if (digits.startsWith("0")) return "62" + digits.slice(1);
  return digits || FALLBACK_ADMIN_WA;
}

export function normalizeTelegram(raw?: string): string {
  return (raw || FALLBACK_ADMIN_TG).replace(/^@+/, "").trim() || FALLBACK_ADMIN_TG;
}

export function buildDemoRequestMessage(input: DemoLeadInput): string {
  const lines = [
    `Halo Tim ZEROCODE,`,
    `Saya tertarik mencoba *Live Demo aplikasi ${input.productName}* dan ingin berkonsultasi mengenai kebutuhan kami.`,
  ];
  const name = input.contactName?.trim();
  const org = input.orgName?.trim();
  if (name || org) {
    lines.push("");
    if (name) lines.push(`- Nama: ${name}`);
    if (org) lines.push(`- Instansi / Usaha: ${org}`);
  }
  lines.push("", "Mohon informasi akses demo dan penjelasannya. Terima kasih.");
  return lines.join("\n");
}

export function buildWhatsAppDemoUrl(input: DemoLeadInput): string {
  const phone = normalizeWhatsApp(input.whatsappNumber);
  const text = encodeURIComponent(buildDemoRequestMessage(input));
  return `https://wa.me/${phone}?text=${text}`;
}

export function buildTelegramDemoUrl(input: DemoLeadInput): string {
  const username = normalizeTelegram(input.telegramUsername);
  const text = encodeURIComponent(buildDemoRequestMessage(input));
  return `https://t.me/${username}?text=${text}`;
}
