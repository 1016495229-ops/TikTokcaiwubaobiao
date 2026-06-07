import { FormEvent, useState } from "react";
import { DataTable } from "../components/DataTable";
import { MetricCard } from "../components/MetricCard";
import { MoneyInput } from "../components/MoneyInput";
import { NumberInput } from "../components/NumberInput";
import { TextInput } from "../components/TextInput";
import { currencyFormatter, numberFormatter, summarizeAds, todayKey } from "../lib/calculations";
import type { AdRecord } from "../types/finance";
import { emptyAdRecord, RowActions, SectionHeader, uid } from "./shared";

function createEmptyAdRecord(): AdRecord {
  return { ...emptyAdRecord, date: todayKey() };
}

export function AdsPage({
  adRecords,
  setAdRecords,
}: {
  adRecords: AdRecord[];
  setAdRecords: (adRecords: AdRecord[]) => void;
}) {
  const [form, setForm] = useState<AdRecord>(createEmptyAdRecord());
  const summary = summarizeAds(adRecords);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const nextAd = { ...form, id: form.id || uid("ad") };
    setAdRecords(form.id ? adRecords.map((item) => (item.id === form.id ? nextAd : item)) : [nextAd, ...adRecords]);
    setForm(createEmptyAdRecord());
  }

  return (
    <section>
      <SectionHeader title="广告数据录入" subtitle="录入 TikTok Ads 关键指标，广告花费口径与财报净利润一致。" />
      <div className="mb-5 grid gap-4 md:grid-cols-4">
        <MetricCard label="累计广告花费" value={currencyFormatter.format(summary.adSpend)} />
        <MetricCard label="曝光" value={numberFormatter.format(summary.impressions)} />
        <MetricCard label="点击" value={numberFormatter.format(summary.clicks)} />
        <MetricCard label="广告归因销售额" value={currencyFormatter.format(summary.attributedSales)} />
      </div>
      <div className="grid gap-5 xl:grid-cols-[420px_1fr]">
        <form className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm" onSubmit={handleSubmit}>
          <div className="grid gap-3">
            <TextInput label="日期" type="date" value={form.date} onChange={(value) => setForm({ ...form, date: value })} />
            <TextInput label="店铺名称" value={form.shopName} onChange={(value) => setForm({ ...form, shopName: value })} />
            <TextInput label="广告系列名称" value={form.campaignName} onChange={(value) => setForm({ ...form, campaignName: value })} />
            <TextInput label="产品名称" value={form.productName} onChange={(value) => setForm({ ...form, productName: value })} />
            <div className="grid grid-cols-2 gap-3">
              <MoneyInput label="广告花费" value={form.adSpend} onChange={(value) => setForm({ ...form, adSpend: value })} />
              <NumberInput label="曝光" value={form.impressions} onChange={(value) => setForm({ ...form, impressions: value })} />
              <NumberInput label="点击" value={form.clicks} onChange={(value) => setForm({ ...form, clicks: value })} />
              <NumberInput label="转化订单" value={form.conversions} onChange={(value) => setForm({ ...form, conversions: value })} />
              <MoneyInput label="归因销售额" value={form.attributedSales} onChange={(value) => setForm({ ...form, attributedSales: value })} />
            </div>
          </div>
          <button className="mt-4 inline-flex h-10 w-full items-center justify-center gap-2 rounded-md bg-ink px-4 text-sm font-semibold text-white" type="submit">
            保存广告数据
          </button>
        </form>

        <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
          <DataTable
            headers={["日期", "店铺", "广告系列", "产品", "花费", "曝光", "点击", "转化", "归因销售额", "操作"]}
            rows={adRecords.map((item) => [
              item.date,
              item.shopName,
              item.campaignName,
              item.productName,
              currencyFormatter.format(item.adSpend),
              numberFormatter.format(item.impressions),
              numberFormatter.format(item.clicks),
              numberFormatter.format(item.conversions),
              currencyFormatter.format(item.attributedSales),
              <RowActions
                key={item.id}
                onEdit={() => setForm(item)}
                onDelete={() => setAdRecords(adRecords.filter((record) => record.id !== item.id))}
              />,
            ])}
          />
        </div>
      </div>
    </section>
  );
}
