export interface CustomerUser {
  id: string;
  org_id: string;
  org_name: string;
  org_type?: string;
  full_name: string;
  email: string;
  phone: string;
  city?: string;
}

export interface CustomerSession {
  token: string;
  user: CustomerUser;
}

export interface CheckoutIntent {
  product_slug: string;
  plan_code: string;
}

const TOKEN_KEY = "zc_customer_token";
const USER_KEY = "zc_customer_user";
const INTENT_KEY = "zc_checkout_intent";

export function getCustomerSession(): CustomerSession | null {
  try {
    const token = localStorage.getItem(TOKEN_KEY) || "";
    const rawUser = localStorage.getItem(USER_KEY) || "";
    if (!token || !rawUser) return null;
    const user = JSON.parse(rawUser) as CustomerUser;
    if (!user?.email || !user?.org_id) return null;
    return { token, user };
  } catch {
    return null;
  }
}

export function saveCustomerSession(session: CustomerSession): void {
  localStorage.setItem(TOKEN_KEY, session.token);
  localStorage.setItem(USER_KEY, JSON.stringify(session.user));
}

export function clearCustomerSession(): void {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

export function saveCheckoutIntent(intent: CheckoutIntent): void {
  try {
    sessionStorage.setItem(INTENT_KEY, JSON.stringify(intent));
  } catch {}
}

export function consumeCheckoutIntent(): CheckoutIntent | null {
  try {
    const raw = sessionStorage.getItem(INTENT_KEY) || "";
    sessionStorage.removeItem(INTENT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CheckoutIntent;
    return parsed?.product_slug ? parsed : null;
  } catch {
    return null;
  }
}

export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (file.size > 5 * 1024 * 1024) {
      reject(new Error("Ukuran file bukti transfer maksimal 5 MB"));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Gagal membaca file bukti transfer"));
    reader.readAsDataURL(file);
  });
}

export function sanitizeInternalRedirect(raw: string | null | undefined, fallback = "/portal"): string {
  const val = (raw || "").trim();
  if (!val.startsWith("/") || val.startsWith("//") || val.includes("://")) return fallback;
  return val;
}
