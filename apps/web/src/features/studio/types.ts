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
  org: string;
  product: string;
  product_slug: string;
  model: string;
  status: string;
}

export interface InvoiceDraftContext {
  orgName: string;
  picEmail: string;
  productSlug: string;
  productName: string;
}
