import { FormEvent, useState } from "react";
import { DataTable } from "../components/DataTable";
import { MoneyInput } from "../components/MoneyInput";
import { TextInput } from "../components/TextInput";
import { currencyFormatter } from "../lib/calculations";
import type { ProductCost } from "../types/finance";
import { emptyProductCost, RowActions, SectionHeader, uid } from "./shared";

export function ProductCostPage({
  productCosts,
  setProductCosts,
}: {
  productCosts: ProductCost[];
  setProductCosts: (productCosts: ProductCost[]) => void;
}) {
  const [form, setForm] = useState<ProductCost>(emptyProductCost);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const nextProduct = { ...form, id: form.id || uid("product") };
    setProductCosts(
      form.id ? productCosts.map((item) => (item.id === form.id ? nextProduct : item)) : [nextProduct, ...productCosts],
    );
    setForm(emptyProductCost);
  }

  return (
    <section>
      <SectionHeader title="产品成本管理" subtitle="维护 SKU、单件成本和默认运费，财报录入时可快速带出成本。" />
      <div className="grid gap-5 xl:grid-cols-[380px_1fr]">
        <form className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm" onSubmit={handleSubmit}>
          <div className="grid gap-3">
            <TextInput label="产品名称" value={form.productName} onChange={(value) => setForm({ ...form, productName: value })} />
            <TextInput label="SKU" value={form.sku} onChange={(value) => setForm({ ...form, sku: value })} />
            <MoneyInput label="单件产品成本" value={form.unitCost} onChange={(value) => setForm({ ...form, unitCost: value })} />
            <MoneyInput label="默认单件运费" value={form.defaultShippingCost} onChange={(value) => setForm({ ...form, defaultShippingCost: value })} />
            <TextInput label="供应商" value={form.supplier} onChange={(value) => setForm({ ...form, supplier: value })} />
            <TextInput label="备注" value={form.note} onChange={(value) => setForm({ ...form, note: value })} />
          </div>
          <button className="mt-4 inline-flex h-10 w-full items-center justify-center gap-2 rounded-md bg-ink px-4 text-sm font-semibold text-white" type="submit">
            保存成本
          </button>
        </form>

        <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
          <DataTable
            headers={["产品", "SKU", "单件成本", "默认运费", "供应商", "备注", "操作"]}
            rows={productCosts.map((item) => [
              item.productName,
              item.sku,
              currencyFormatter.format(item.unitCost),
              currencyFormatter.format(item.defaultShippingCost),
              item.supplier,
              item.note,
              <RowActions
                key={item.id}
                onEdit={() => setForm(item)}
                onDelete={() => setProductCosts(productCosts.filter((product) => product.id !== item.id))}
              />,
            ])}
          />
        </div>
      </div>
    </section>
  );
}
