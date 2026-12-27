export interface LicenseRow {
  id: string;
  key: string;
  valid_until?: string | null;
  org: string;
  product: string;
  product_slug: string;
  model: string;
  status: string;
  max_seats?: number;
  used_seats?: number;
  active_modules?: string[];
  infra_tier?: string;
  provisioning_status?: string;
  instance_url?: string | null;
}

export interface InvoiceDraftContext {
  orgName: string;
  picEmail: string;
  productSlug: string;
  productName: string;
}

export interface OrganizationRow {
  id: string;
  code: string;
  name: string;
  org_type: string;
  pic_name: string;
  pic_phone: string;
  pic_email: string;
  active_licenses: number;
  paid_revenue: number;
}
