export interface DailyFinanceRecord {
  id: string;
  date: string;
  shopName: string;
  productName: string;
  salesAmount: number;
  orderCount: number;
  refundAmount: number;
  adSpend: number;
  productCost: number;
  shippingCost: number;
  platformFee: number;
  influencerCommission: number;
  otherCost: number;
}

export interface ProductCost {
  id: string;
  productName: string;
  sku: string;
  unitCost: number;
  defaultShippingCost: number;
  supplier: string;
  note: string;
}

export interface AdRecord {
  id: string;
  date: string;
  shopName: string;
  campaignName: string;
  productName: string;
  adSpend: number;
  impressions: number;
  clicks: number;
  conversions: number;
  attributedSales: number;
}

export interface CalculatedMetrics {
  grossProfit: number;
  netProfit: number;
  roi: number;
  profitMargin: number;
  refundRate: number;
  adSpendRatio: number;
  profitPerOrder: number;
}

export type PageKey = "dashboard" | "daily" | "products" | "ads" | "import" | "monthly";
