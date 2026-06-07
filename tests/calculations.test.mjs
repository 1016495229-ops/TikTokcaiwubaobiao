import assert from "node:assert/strict";
import test from "node:test";
import { calculateMetrics } from "../.test-dist/lib/calculations.js";

const record = {
  id: "test",
  date: "2026-06-07",
  shopName: "TikTok US 主店",
  productName: "公式测试产品",
  salesAmount: 771.19,
  orderCount: 100,
  refundAmount: 80,
  adSpend: 587.8,
  productCost: 212.5,
  shippingCost: 50,
  platformFee: 38,
  influencerCommission: 0,
  otherCost: 0,
};

test("calculates TikTok Shop daily finance metrics", () => {
  const metrics = calculateMetrics(record);
  assert.equal(Number(metrics.netProfit.toFixed(2)), -197.11);
  assert.equal(Number(metrics.roi.toFixed(2)), 1.31);
  assert.equal(Number(metrics.profitMargin.toFixed(3)), -0.256);
  assert.equal(Number(metrics.refundRate.toFixed(3)), 0.104);
  assert.equal(Number(metrics.adSpendRatio.toFixed(3)), 0.762);
  assert.equal(Number(metrics.profitPerOrder.toFixed(2)), -1.97);
});

test("handles zero ad spend", () => {
  const metrics = calculateMetrics({ ...record, adSpend: 0 });
  assert.equal(metrics.roi, 0);
});

test("handles zero sales", () => {
  const metrics = calculateMetrics({ ...record, salesAmount: 0 });
  assert.equal(metrics.profitMargin, 0);
  assert.equal(metrics.refundRate, 0);
  assert.equal(metrics.adSpendRatio, 0);
});

test("handles zero order count", () => {
  const metrics = calculateMetrics({ ...record, orderCount: 0 });
  assert.equal(metrics.profitPerOrder, 0);
});

test("includes influencer commission in net profit", () => {
  const metrics = calculateMetrics({ ...record, influencerCommission: 10 });
  assert.equal(Number(metrics.netProfit.toFixed(2)), -207.11);
});
