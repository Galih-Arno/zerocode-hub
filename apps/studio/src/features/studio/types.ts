export interface QuotationRow {
  id: string;
  quote_number: string;
  org_name: string;
  pic_name: string;
  pic_contact: string;
  product_slug: string;
  product_name: string;
  plan_type: string;
  notes?: string;
  status: string;
  created_at: string;
}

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
