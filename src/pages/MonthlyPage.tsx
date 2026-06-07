import { useMemo, useState } from "react";
import { DataTable } from "../components/DataTable";
import { MetricCard } from "../components/MetricCard";
import { TextInput } from "../components/TextInput";
import {
  currencyFormatter,
  currentMonthKey,
  numberFormatter,
  percentFormatter,
  summarizeDailyRecords,
} from "../lib/calculations";
import type { DailyFinanceRecord } from "../types/finance";
import { SectionHeader } from "./shared";

export function MonthlyPage({ records }: { records: DailyFinanceRecord[] }) {
  const [month, setMonth] = useState(currentMonthKey());
  const monthRecords = records.filter((record) => record.date.startsWith(month));
  const summary = summarizeDailyRecords(monthRecords);
  const byProduct = useMemo(() => {
    const grouped = new Map<string, DailyFinanceRecord[]>();
    monthRecords.forEach((record) => {
      grouped.set(record.productName, [...(grouped.get(record.productName) || []), record]);
    });
    return Array.from(grouped.entries()).map(([productName, items]) => ({
      productName,
      summary: summarizeDailyRecords(items),
    }));
  }, [monthRecords]);

  return (
    <section>
      <SectionHeader
        title="月度汇总"
        subtitle="按月份查看销售、成本、达人佣金、利润、ROI 和关键风险指标。"
        action={<TextInput label="选择月份" type="month" value={month} onChange={setMonth} />}
      />
      <div className="grid gap-4 md:grid-cols-3 xl:grid-cols-5">
        <MetricCard label="销售额" value={currencyFormatter.format(summary.salesAmount)} />
        <MetricCard label="订单数" value={numberFormatter.format(summary.orderCount)} />
        <MetricCard label="退款金额" value={currencyFormatter.format(summary.refundAmount)} />
        <MetricCard label="广告花费" value={currencyFormatter.format(summary.adSpend)} />
        <MetricCard label="达人佣金" value={currencyFormatter.format(summary.influencerCommission)} />
        <MetricCard label="净利润" value={currencyFormatter.format(summary.netProfit)} tone={summary.netProfit >= 0 ? "good" : "bad"} />
        <MetricCard label="毛利润" value={currencyFormatter.format(summary.grossProfit)} />
        <MetricCard label="ROI" value={numberFormatter.format(summary.roi)} />
        <MetricCard label="利润率" value={percentFormatter.format(summary.profitMargin)} />
        <MetricCard label="广告占比" value={percentFormatter.format(summary.adSpendRatio)} />
      </div>

      <div className="mt-6 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-4 py-3">
          <h3 className="font-semibold text-ink">产品维度汇总</h3>
        </div>
        <DataTable
          headers={["产品", "销售额", "订单数", "广告花费", "达人佣金", "净利润", "ROI", "利润率", "退款率"]}
          rows={byProduct.map((item) => [
            item.productName,
            currencyFormatter.format(item.summary.salesAmount),
            numberFormatter.format(item.summary.orderCount),
            currencyFormatter.format(item.summary.adSpend),
            currencyFormatter.format(item.summary.influencerCommission),
            currencyFormatter.format(item.summary.netProfit),
            numberFormatter.format(item.summary.roi),
            percentFormatter.format(item.summary.profitMargin),
            percentFormatter.format(item.summary.refundRate),
          ])}
        />
      </div>
    </section>
  );
}
