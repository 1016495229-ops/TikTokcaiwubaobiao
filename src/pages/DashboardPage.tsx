import { ArrowUpRight, Megaphone, Percent, ReceiptText, ShoppingCart, Wallet } from "lucide-react";
import { DataTable } from "../components/DataTable";
import { MetricCard } from "../components/MetricCard";
import {
  calculateMetrics,
  currencyFormatter,
  getDailyConclusion,
  numberFormatter,
  percentFormatter,
  summarizeDailyRecords,
  todayKey,
} from "../lib/calculations";
import type { DailyFinanceRecord } from "../types/finance";
import { SectionHeader } from "./shared";

export function DashboardPage({ records }: { records: DailyFinanceRecord[] }) {
  const today = todayKey();
  const todaySummary = summarizeDailyRecords(records.filter((record) => record.date === today));
  const conclusion = getDailyConclusion(todaySummary);
  const latestRecords = [...records].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);
  const conclusionStyles =
    conclusion.tone === "good"
      ? "border-emerald-200 bg-emerald-50 text-emerald-900"
      : conclusion.tone === "bad"
        ? "border-red-200 bg-red-50 text-red-900"
        : "border-amber-200 bg-amber-50 text-amber-900";

  return (
    <section>
      <SectionHeader title="首页仪表盘" subtitle={`今日口径：${today}，只看今天是否赚钱和能不能继续投放。`} />

      <div className={`mb-5 rounded-lg border p-5 shadow-sm ${conclusionStyles}`}>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm font-medium opacity-80">今日结论</p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <span className="text-2xl font-semibold tracking-tight">{conclusion.profitText}</span>
              <span className="rounded-full bg-white/70 px-3 py-1 text-sm font-semibold">{conclusion.investText}</span>
            </div>
            <p className="mt-3 text-sm font-medium">危险指标：{conclusion.dangerText}</p>
            <p className="mt-2 text-sm leading-6">{conclusion.advice}</p>
          </div>
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded-md bg-white/70 px-4 py-3">
              <p className="text-xs opacity-70">订单数</p>
              <p className="mt-1 text-lg font-semibold">{numberFormatter.format(todaySummary.orderCount)}</p>
            </div>
            <div className="rounded-md bg-white/70 px-4 py-3">
              <p className="text-xs opacity-70">单均利润</p>
              <p className="mt-1 text-lg font-semibold">{currencyFormatter.format(todaySummary.profitPerOrder)}</p>
            </div>
            <div className="rounded-md bg-white/70 px-4 py-3">
              <p className="text-xs opacity-70">广告占比</p>
              <p className="mt-1 text-lg font-semibold">{percentFormatter.format(todaySummary.adSpendRatio)}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <MetricCard label="今日销售额" value={currencyFormatter.format(todaySummary.salesAmount)} icon={ShoppingCart} />
        <MetricCard label="今日广告花费" value={currencyFormatter.format(todaySummary.adSpend)} icon={Megaphone} />
        <MetricCard label="今日净利润" value={currencyFormatter.format(todaySummary.netProfit)} tone={todaySummary.netProfit >= 0 ? "good" : "bad"} icon={Wallet} />
        <MetricCard label="今日 ROI" value={numberFormatter.format(todaySummary.roi)} icon={ArrowUpRight} />
        <MetricCard label="今日利润率" value={percentFormatter.format(todaySummary.profitMargin)} icon={Percent} />
        <MetricCard label="今日退款率" value={percentFormatter.format(todaySummary.refundRate)} icon={ReceiptText} />
      </div>

      <div className="mt-6 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-4 py-3">
          <h3 className="font-semibold text-ink">最近财报</h3>
        </div>
        <DataTable
          headers={["日期", "店铺", "产品", "销售额", "净利润", "ROI"]}
          rows={latestRecords.map((record) => {
            const metrics = calculateMetrics(record);
            return [
              record.date,
              record.shopName,
              record.productName,
              currencyFormatter.format(record.salesAmount),
              currencyFormatter.format(metrics.netProfit),
              numberFormatter.format(metrics.roi),
            ];
          })}
        />
      </div>
    </section>
  );
}
