import type { AdRecord, CalculatedMetrics, DailyFinanceRecord } from "../types/finance";

export const currencyFormatter = new Intl.NumberFormat("zh-CN", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
});

export const numberFormatter = new Intl.NumberFormat("zh-CN", {
  maximumFractionDigits: 2,
});

export const percentFormatter = new Intl.NumberFormat("zh-CN", {
  style: "percent",
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

export function safeDivide(value: number, divisor: number): number {
  return divisor === 0 ? 0 : value / divisor;
}

export function calculateMetrics(record: DailyFinanceRecord): CalculatedMetrics {
  const grossProfit =
    record.salesAmount - record.productCost - record.shippingCost - record.platformFee;
  const netProfit =
    record.salesAmount -
    record.refundAmount -
    record.adSpend -
    record.productCost -
    record.shippingCost -
    record.platformFee -
    record.influencerCommission -
    record.otherCost;

  return {
    grossProfit,
    netProfit,
    roi: safeDivide(record.salesAmount, record.adSpend),
    profitMargin: safeDivide(netProfit, record.salesAmount),
    refundRate: safeDivide(record.refundAmount, record.salesAmount),
    adSpendRatio: safeDivide(record.adSpend, record.salesAmount),
    profitPerOrder: safeDivide(netProfit, record.orderCount),
  };
}

export function summarizeDailyRecords(records: DailyFinanceRecord[]) {
  const total = records.reduce(
    (sum, record) => ({
      salesAmount: sum.salesAmount + record.salesAmount,
      orderCount: sum.orderCount + record.orderCount,
      refundAmount: sum.refundAmount + record.refundAmount,
      adSpend: sum.adSpend + record.adSpend,
      productCost: sum.productCost + record.productCost,
      shippingCost: sum.shippingCost + record.shippingCost,
      platformFee: sum.platformFee + record.platformFee,
      influencerCommission: sum.influencerCommission + record.influencerCommission,
      otherCost: sum.otherCost + record.otherCost,
    }),
    {
      salesAmount: 0,
      orderCount: 0,
      refundAmount: 0,
      adSpend: 0,
      productCost: 0,
      shippingCost: 0,
      platformFee: 0,
      influencerCommission: 0,
      otherCost: 0,
    },
  );

  const aggregateRecord: DailyFinanceRecord = {
    id: "summary",
    date: "",
    shopName: "",
    productName: "",
    ...total,
  };

  return {
    ...total,
    ...calculateMetrics(aggregateRecord),
  };
}

export function summarizeAds(records: AdRecord[]) {
  return records.reduce(
    (sum, record) => ({
      adSpend: sum.adSpend + record.adSpend,
      impressions: sum.impressions + record.impressions,
      clicks: sum.clicks + record.clicks,
      conversions: sum.conversions + record.conversions,
      attributedSales: sum.attributedSales + record.attributedSales,
    }),
    {
      adSpend: 0,
      impressions: 0,
      clicks: 0,
      conversions: 0,
      attributedSales: 0,
    },
  );
}

export function getDailyConclusion(metrics: CalculatedMetrics) {
  const dangerousMetrics: string[] = [];

  if (metrics.netProfit < 0) dangerousMetrics.push("净利润亏损");
  if (metrics.profitMargin < 0.1) dangerousMetrics.push("利润率低");
  if (metrics.refundRate > 0.15) dangerousMetrics.push("退款率高");
  if (metrics.adSpendRatio > 0.4) dangerousMetrics.push("广告占比高");
  if (metrics.roi < 1.3) dangerousMetrics.push("ROI 偏低");

  const isProfitable = metrics.netProfit >= 0;
  const canScale = isProfitable && metrics.roi > 1.8 && metrics.profitMargin >= 0.1 && metrics.refundRate <= 0.15;

  if (canScale) {
    return {
      profitText: "今天赚钱",
      investText: "可以继续投放",
      dangerText: dangerousMetrics.length ? dangerousMetrics.join("、") : "暂无明显危险指标",
      advice: "利润和 ROI 都达标，可以小幅加预算，同时继续观察退款率。",
      tone: "good" as const,
    };
  }

  if (!isProfitable) {
    return {
      profitText: "今天亏钱",
      investText: "先不要放量",
      dangerText: dangerousMetrics.join("、") || "净利润异常",
      advice: "先检查广告费、产品成本和退款金额，确认单品盈利后再继续加预算。",
      tone: "bad" as const,
    };
  }

  if (metrics.profitMargin < 0.1) {
    return {
      profitText: "今天微利",
      investText: "谨慎投放",
      dangerText: dangerousMetrics.join("、") || "利润率偏低",
      advice: "当前利润空间太薄，建议先优化成本或广告出价，再考虑放量。",
      tone: "warn" as const,
    };
  }

  return {
    profitText: "今天赚钱",
    investText: metrics.roi >= 1.3 ? "观察优化" : "谨慎投放",
    dangerText: dangerousMetrics.join("、") || "暂无明显危险指标",
    advice: metrics.roi >= 1.3 ? "整体可继续观察，优先把预算放在净利润更高的产品。" : "ROI 偏低，建议降低预算并检查素材转化。",
    tone: "warn" as const,
  };
}

export function currentMonthKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

export function todayKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
