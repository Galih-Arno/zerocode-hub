export interface ProductPlan {
  id: string;
  product_id: string;
  product_slug: string;
  product_name: string;
  plan_code: string;
  name: string;
  billing_cycle: string;
  price_idr: number;
  max_quota?: number;
  features?: string[];
  is_popular?: boolean;
}
