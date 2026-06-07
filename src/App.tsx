import {
  Activity,
  BarChart3,
  CalendarDays,
  CircleDollarSign,
  ClipboardList,
  Database,
  Download,
  FileSpreadsheet,
  Gauge,
  Megaphone,
  Package,
  RotateCcw,
  Trash2,
  TrendingUp,
  Upload,
} from "lucide-react";
import { useRef, useState } from "react";
import { sampleAdRecords, sampleDailyRecords, sampleProductCosts } from "./data/sampleData";
import { useLocalStorage } from "./hooks/useLocalStorage";
import { buildBackup, parseBackupJson, STORAGE_KEYS } from "./lib/storage";
import { AdsPage } from "./pages/AdsPage";
import { DailyPage } from "./pages/DailyPage";
import { DashboardPage } from "./pages/DashboardPage";
import { ImportPage } from "./pages/ImportPage";
import { MonthlyPage } from "./pages/MonthlyPage";
import { ProductCostPage } from "./pages/ProductCostPage";
import type { AdRecord, DailyFinanceRecord, PageKey, ProductCost } from "./types/finance";

const navItems: Array<{ key: PageKey; label: string; icon: typeof BarChart3 }> = [
  { key: "dashboard", label: "首页仪表盘", icon: Gauge },
  { key: "daily", label: "每日财报录入", icon: ClipboardList },
  { key: "products", label: "产品成本管理", icon: Package },
  { key: "ads", label: "广告数据录入", icon: Megaphone },
  { key: "import", label: "CSV 导入", icon: FileSpreadsheet },
  { key: "monthly", label: "月度汇总", icon: CalendarDays },
];

export default function App() {
  const [activePage, setActivePage] = useState<PageKey>("dashboard");
  const [records, setRecords] = useLocalStorage<DailyFinanceRecord[]>(STORAGE_KEYS.dailyRecords, sampleDailyRecords);
  const [productCosts, setProductCosts] = useLocalStorage<ProductCost[]>(STORAGE_KEYS.productCosts, sampleProductCosts);
  const [adRecords, setAdRecords] = useLocalStorage<AdRecord[]>(STORAGE_KEYS.adRecords, sampleAdRecords);
  const backupInputRef = useRef<HTMLInputElement>(null);

  function resetSampleData() {
    const confirmed = window.confirm("加载示例数据会覆盖当前财报、产品成本和广告数据。确认继续吗？");
    if (!confirmed) return;
    setRecords(sampleDailyRecords);
    setProductCosts(sampleProductCosts);
    setAdRecords(sampleAdRecords);
  }

  function clearAllData() {
    const firstConfirm = window.confirm("确认清空所有财报、成本和广告数据吗？这个操作不能撤销。");
    if (!firstConfirm) return;
    const secondConfirm = window.prompt("请再次输入“清空”确认删除全部本地数据。");
    if (secondConfirm !== "清空") return;
    setRecords([]);
    setProductCosts([]);
    setAdRecords([]);
  }

  function exportBackup() {
    const backup = buildBackup({
      dailyRecords: records,
      productCosts,
      adRecords,
    });
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `tiktok-shop-finance-backup-${backup.exportedAt.slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  }

  function importBackup(file: File | undefined) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const backup = parseBackupJson(String(reader.result || ""));
        const confirmed = window.confirm("导入备份会覆盖当前全部本地数据。确认继续吗？");
        if (!confirmed) return;
        setRecords(backup.dailyRecords);
        setProductCosts(backup.productCosts);
        setAdRecords(backup.adRecords);
      } catch (error) {
        window.alert(error instanceof Error ? error.message : "备份文件无法导入。");
      } finally {
        if (backupInputRef.current) backupInputRef.current.value = "";
      }
    };
    reader.readAsText(file);
  }

  return (
    <div className="min-h-screen bg-[#f4f6f8]">
      <header className="border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-ink text-white shadow-sm">
              <CircleDollarSign className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl font-semibold tracking-tight text-ink">TikTok Shop 运营财报系统 V1.2</h1>
              <p className="text-sm text-slate-500">销售、广告、退款、达人佣金和成本的本地化利润看板</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <span className="inline-flex h-9 items-center gap-2 rounded-md border border-emerald-200 bg-emerald-50 px-3 text-sm font-medium text-emerald-700">
              <Activity className="h-4 w-4" />
              运行中
            </span>
            <span className="inline-flex h-9 items-center gap-2 rounded-md border border-slate-200 bg-slate-50 px-3 text-sm text-slate-600">
              <Database className="h-4 w-4" />
              localStorage v1
            </span>
            <button className="inline-flex h-9 items-center gap-2 rounded-md border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50" onClick={exportBackup} type="button">
              <Download className="h-4 w-4" />
              导出备份
            </button>
            <button className="inline-flex h-9 items-center gap-2 rounded-md border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50" onClick={() => backupInputRef.current?.click()} type="button">
              <Upload className="h-4 w-4" />
              导入备份
            </button>
            <input
              accept="application/json,.json"
              className="hidden"
              ref={backupInputRef}
              type="file"
              onChange={(event) => importBackup(event.target.files?.[0])}
            />
            <button className="inline-flex h-9 items-center gap-2 rounded-md border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50" onClick={resetSampleData} type="button">
              <RotateCcw className="h-4 w-4" />
              加载示例数据
            </button>
            <button className="inline-flex h-9 items-center gap-2 rounded-md border border-red-200 bg-white px-3 text-sm font-medium text-red-700 hover:bg-red-50" onClick={clearAllData} type="button">
              <Trash2 className="h-4 w-4" />
              一键清空
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-5 px-4 py-5 lg:grid-cols-[248px_1fr]">
        <nav className="scrollbar-thin overflow-x-auto rounded-lg border border-slate-200 bg-white p-2 shadow-sm lg:sticky lg:top-5 lg:h-fit lg:overflow-visible lg:p-3">
          <div className="hidden border-b border-slate-100 px-2 pb-3 lg:mb-3 lg:block">
            <p className="text-xs font-semibold uppercase text-slate-400">运营模块</p>
          </div>
          <div className="flex gap-2 lg:block">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activePage === item.key;
              return (
                <button
                  className={`flex h-10 min-w-[132px] shrink-0 items-center justify-center gap-2 rounded-md px-3 text-sm font-medium transition lg:mb-1 lg:h-11 lg:w-full lg:justify-start ${
                    isActive ? "bg-ink text-white shadow-sm" : "text-slate-600 hover:bg-slate-100"
                  }`}
                  key={item.key}
                  onClick={() => setActivePage(item.key)}
                  type="button"
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </button>
              );
            })}
          </div>
          <div className="mt-4 hidden rounded-md border border-slate-200 bg-slate-50 p-3 lg:block">
            <p className="text-xs font-medium text-slate-500">数据提示</p>
            <p className="mt-1 text-xs leading-5 text-slate-500">当前版本使用浏览器本地存储，建议定期导出 JSON 备份。</p>
          </div>
        </nav>

        <main className="min-w-0">
          {activePage === "dashboard" ? <DashboardPage records={records} /> : null}
          {activePage === "daily" ? <DailyPage records={records} setRecords={setRecords} productCosts={productCosts} /> : null}
          {activePage === "products" ? <ProductCostPage productCosts={productCosts} setProductCosts={setProductCosts} /> : null}
          {activePage === "ads" ? <AdsPage adRecords={adRecords} setAdRecords={setAdRecords} /> : null}
          {activePage === "import" ? (
            <ImportPage
              records={records}
              setRecords={setRecords}
              adRecords={adRecords}
              setAdRecords={setAdRecords}
              productCosts={productCosts}
            />
          ) : null}
          {activePage === "monthly" ? <MonthlyPage records={records} /> : null}
        </main>
      </div>

      <footer className="mx-auto max-w-7xl px-4 pb-6 text-xs text-slate-500">
        <div className="flex items-center gap-2">
          <TrendingUp className="h-4 w-4" />
          V1.2 统一净利润口径：销售额 - 退款金额 - 广告费 - 产品成本 - 运费 - 平台费 - 达人佣金 - 其他成本。
        </div>
      </footer>
    </div>
  );
}
