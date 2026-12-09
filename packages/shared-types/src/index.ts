export type LicenseModel = "ONE_TIME" | "SUBSCRIPTION_ANNUAL" | "TRIAL";
export type LicenseStatus = "TRIAL" | "ACTIVE" | "GRACE_PERIOD" | "READ_ONLY" | "REVOKED";

export interface ProductItem {
  id: string;
  slug: string;
  name: string;
  category: string;
  tagline: string;
  description: string;
  demo_url: string | null;
  pricing_models: Array<{ model: LicenseModel; label: string; price?: number }>;
}

export interface LicenseVerifyResponse {
  valid: boolean;
  product_slug: string;
  organization_name: string;
  license_model: LicenseModel;
  status: LicenseStatus;
  valid_until: string | null;
  maintenance_until: string | null;
  offline_grace_days: number;
  max_quota: Record<string, unknown>;
}
