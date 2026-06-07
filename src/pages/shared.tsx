import { ClipboardList, Save, Trash2 } from "lucide-react";
import type { ReactNode } from "react";

export const emptyDailyRecord = {
  id: "",
  date: "",
  shopName: "TikTok US 主店",
  productName: "",
  salesAmount: 0,
  orderCount: 0,
  refundAmount: 0,
  adSpend: 0,
  productCost: 0,
  shippingCost: 0,
  platformFee: 0,
  influencerCommission: 0,
  otherCost: 0,
};

export const emptyProductCost = {
  id: "",
  productName: "",
  sku: "",
  unitCost: 0,
  defaultShippingCost: 0,
  supplier: "",
  note: "",
};

export const emptyAdRecord = {
  id: "",
  date: "",
  shopName: "TikTok US 主店",
  campaignName: "",
  productName: "",
  adSpend: 0,
  impressions: 0,
  clicks: 0,
  conversions: 0,
  attributedSales: 0,
};

export function uid(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function SectionHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-col gap-3 border-b border-slate-200 pb-4 md:flex-row md:items-center md:justify-between">
      <div>
        <h2 className="text-xl font-semibold tracking-tight text-ink">{title}</h2>
        <p className="mt-1 text-sm leading-6 text-slate-500">{subtitle}</p>
      </div>
      {action}
    </div>
  );
}

export function RowActions({ onEdit, onDelete }: { onEdit: () => void; onDelete: () => void }) {
  return (
    <div className="flex items-center gap-2">
      <button className="rounded-md border border-slate-300 p-2 text-slate-600 hover:bg-slate-100" onClick={onEdit} title="编辑" type="button">
        <ClipboardList className="h-4 w-4" />
      </button>
      <button className="rounded-md border border-red-200 p-2 text-red-600 hover:bg-red-50" onClick={onDelete} title="删除" type="button">
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  );
}

export function SaveButton({ children }: { children: ReactNode }) {
  return (
    <button className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-md bg-ink px-4 text-sm font-semibold text-white" type="submit">
      <Save className="h-4 w-4" />
      {children}
    </button>
  );
}
