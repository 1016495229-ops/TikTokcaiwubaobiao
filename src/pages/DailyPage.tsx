import { ClipboardList, Plus } from "lucide-react";
import { FormEvent, useState } from "react";
import { DataTable } from "../components/DataTable";
import { MoneyInput } from "../components/MoneyInput";
import { NumberInput } from "../components/NumberInput";
import { TextInput } from "../components/TextInput";
import {
  calculateMetrics,
  currencyFormatter,
  numberFormatter,
  percentFormatter,
  todayKey,
} from "../lib/calculations";
import type { DailyFinanceRecord, ProductCost } from "../types/finance";
import { emptyDailyRecord, RowActions, SectionHeader, uid } from "./shared";

function createEmptyDailyRecord(): DailyFinanceRecord {
  return {
    ...emptyDailyRecord,
    date: todayKey(),
  };
}

export function DailyPage({
  records,
  setRecords,
  productCosts,
}: {
  records: DailyFinanceRecord[];
  setRecords: (records: DailyFinanceRecord[]) => void;
  productCosts: ProductCost[];
}) {
  const [form, setForm] = useState<DailyFinanceRecord>(createEmptyDailyRecord());
  const [dateFilter, setDateFilter] = useState("");
  const [productFilter, setProductFilter] = useState("");
  const [notice, setNotice] = useState("");
  const metrics = calculateMetrics(form);
  const productNames = Array.from(new Set([...productCosts.map((item) => item.productName), ...records.map((item) => item.productName)])).filter(Boolean);
  const filteredRecords = records.filter((record) => {
    const matchesDate = dateFilter ? record.date === dateFilter : true;
    const matchesProduct = productFilter ? record.productName === productFilter : true;
    return matchesDate && matchesProduct;
  });

  function applyProductCost(productName: string) {
    const cost = productCosts.find((item) => item.productName === productName);
    setForm((current) => ({
      ...current,
      productName,
      productCost: cost ? cost.unitCost * current.orderCount : current.productCost,
      shippingCost: cost ? cost.defaultShippingCost * current.orderCount : current.shippingCost,
    }));
  }

  function handleOrderCountChange(orderCount: number) {
    const cost = productCosts.find((item) => item.productName === form.productName);
    setForm((current) => ({
      ...current,
      orderCount,
      productCost: cost ? cost.unitCost * orderCount : current.productCost,
      shippingCost: cost ? cost.defaultShippingCost * orderCount : current.shippingCost,
    }));
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!form.date || !form.shopName || !form.productName) {
      setNotice("请先填写日期、店铺和产品，再保存财报。");
      return;
    }
    const nextRecord = { ...form, id: form.id || uid("daily") };
    setRecords(form.id ? records.map((item) => (item.id === form.id ? nextRecord : item)) : [nextRecord, ...records]);
    setForm(createEmptyDailyRecord());
    setNotice("已保存今日财报。");
  }

  function copyYesterdayData() {
    const baseDate = form.date || todayKey();
    const yesterday = new Date(`${baseDate}T00:00:00`);
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayKey = todayKey(yesterday);
    const source = records.find(
      (record) =>
        record.date === yesterdayKey &&
        record.shopName === form.shopName &&
        (!form.productName || record.productName === form.productName),
    );

    if (!source) {
      setNotice("没有找到同店铺、同产品的昨日数据。可以先选择产品后再复制。");
      return;
    }

    setForm({
      ...source,
      id: "",
      date: baseDate,
      refundAmount: 0,
    });
    setNotice(`已复制 ${yesterdayKey} 的数据，请核对后保存。`);
  }

  return (
    <section>
      <SectionHeader
        title="每日财报录入"
        subtitle="一屏录入当天核心数据，达人佣金会参与净利润计算。"
        action={
          <div className="flex flex-wrap gap-2">
            <button className="inline-flex h-10 items-center gap-2 rounded-md border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700" onClick={copyYesterdayData} type="button">
              <ClipboardList className="h-4 w-4" />
              复制昨日数据
            </button>
            <button
              className="inline-flex h-10 items-center gap-2 rounded-md border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700"
              onClick={() => {
                setForm(createEmptyDailyRecord());
                setNotice("");
              }}
              type="button"
            >
              <Plus className="h-4 w-4" />
              新增
            </button>
          </div>
        }
      />

      <div className="grid gap-5">
        <form className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm" onSubmit={handleSubmit}>
          <div className="grid gap-3 md:grid-cols-3 xl:grid-cols-4">
            <TextInput label="日期" type="date" value={form.date} onChange={(value) => setForm({ ...form, date: value })} />
            <TextInput label="店铺" value={form.shopName} onChange={(value) => setForm({ ...form, shopName: value })} />
            <label className="block">
              <span className="text-sm font-medium text-slate-600">产品</span>
              <input
                className="mt-1 h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-ink outline-none transition focus:border-mint focus:ring-2 focus:ring-mint/20"
                list="product-options"
                value={form.productName}
                onChange={(event) => applyProductCost(event.target.value)}
              />
              <datalist id="product-options">
                {productCosts.map((item) => (
                  <option value={item.productName} key={item.id} />
                ))}
              </datalist>
            </label>
            <MoneyInput label="销售额" value={form.salesAmount} onChange={(value) => setForm({ ...form, salesAmount: value })} />
            <NumberInput label="订单数" value={form.orderCount} onChange={handleOrderCountChange} />
            <MoneyInput label="退款金额" value={form.refundAmount} onChange={(value) => setForm({ ...form, refundAmount: value })} />
            <MoneyInput label="广告费" value={form.adSpend} onChange={(value) => setForm({ ...form, adSpend: value })} />
            <MoneyInput label="产品总成本" value={form.productCost} onChange={(value) => setForm({ ...form, productCost: value })} />
            <MoneyInput label="运费" value={form.shippingCost} onChange={(value) => setForm({ ...form, shippingCost: value })} />
            <MoneyInput label="平台费" value={form.platformFee} onChange={(value) => setForm({ ...form, platformFee: value })} />
            <MoneyInput label="达人佣金" value={form.influencerCommission} onChange={(value) => setForm({ ...form, influencerCommission: value })} />
            <MoneyInput label="其他成本" value={form.otherCost} onChange={(value) => setForm({ ...form, otherCost: value })} />
          </div>

          <div className="mt-4 grid gap-3 rounded-md bg-slate-50 p-3 text-sm text-slate-700 md:grid-cols-5">
            <div>
              <p className="text-xs text-slate-500">净利润</p>
              <p className={`mt-1 text-lg font-semibold ${metrics.netProfit >= 0 ? "text-emerald-700" : "text-red-700"}`}>
                {currencyFormatter.format(metrics.netProfit)}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">ROI</p>
              <p className="mt-1 text-lg font-semibold text-ink">{numberFormatter.format(metrics.roi)}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">利润率</p>
              <p className="mt-1 text-lg font-semibold text-ink">{percentFormatter.format(metrics.profitMargin)}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">退款率</p>
              <p className="mt-1 text-lg font-semibold text-ink">{percentFormatter.format(metrics.refundRate)}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">广告占比</p>
              <p className="mt-1 text-lg font-semibold text-ink">{percentFormatter.format(metrics.adSpendRatio)}</p>
            </div>
          </div>

          <div className="mt-4 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
            {notice ? <p className="text-sm text-slate-600">{notice}</p> : <p className="text-sm text-slate-500">填写后系统会自动计算，不需要手动算利润。</p>}
            <button className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-md bg-ink px-5 text-sm font-semibold text-white xl:w-auto" type="submit">
              保存今日财报
            </button>
          </div>
        </form>

        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <div className="mb-4 grid gap-3 md:grid-cols-[220px_260px_1fr] md:items-end">
            <TextInput label="按日期筛选" type="date" value={dateFilter} onChange={setDateFilter} />
            <label className="block">
              <span className="text-sm font-medium text-slate-600">按产品筛选</span>
              <select
                className="mt-1 h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-ink outline-none transition focus:border-mint focus:ring-2 focus:ring-mint/20"
                value={productFilter}
                onChange={(event) => setProductFilter(event.target.value)}
              >
                <option value="">全部产品</option>
                {productNames.map((name) => (
                  <option value={name} key={name}>
                    {name}
                  </option>
                ))}
              </select>
            </label>
            <button
              className="inline-flex h-10 w-fit items-center gap-2 rounded-md border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700"
              onClick={() => {
                setDateFilter("");
                setProductFilter("");
              }}
              type="button"
            >
              清除筛选
            </button>
          </div>
          <RecordsTable records={filteredRecords} onEdit={setForm} onDelete={(id) => setRecords(records.filter((item) => item.id !== id))} />
        </div>
      </div>
    </section>
  );
}

function RecordsTable({
  records,
  onEdit,
  onDelete,
}: {
  records: DailyFinanceRecord[];
  onEdit: (record: DailyFinanceRecord) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
      <DataTable
        headers={["日期", "店铺", "产品", "销售额", "广告费", "达人佣金", "净利润", "ROI", "利润率", "结果", "操作"]}
        rows={records.map((record) => {
          const metrics = calculateMetrics(record);
          const result = metrics.netProfit >= 0 ? "赚钱" : "亏钱";
          return [
            record.date,
            record.shopName,
            record.productName,
            currencyFormatter.format(record.salesAmount),
            currencyFormatter.format(record.adSpend),
            currencyFormatter.format(record.influencerCommission),
            currencyFormatter.format(metrics.netProfit),
            numberFormatter.format(metrics.roi),
            percentFormatter.format(metrics.profitMargin),
            <span
              className={`rounded-full border px-2 py-1 text-xs font-medium ${
                metrics.netProfit >= 0 ? "border-emerald-200 bg-emerald-50 text-emerald-700" : "border-red-200 bg-red-50 text-red-700"
              }`}
              key={`result-${record.id}`}
            >
              {result}
            </span>,
            <RowActions key={record.id} onEdit={() => onEdit(record)} onDelete={() => onDelete(record.id)} />,
          ];
        })}
      />
    </div>
  );
}
