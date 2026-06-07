import { FileSpreadsheet, Save, Upload, Wand2 } from "lucide-react";
import { useState } from "react";
import { DataTable } from "../components/DataTable";
import {
  adImportFields,
  applyAdSpendToDaily,
  buildAdRecordsFromCsv,
  buildDailyRecordsFromOrders,
  CsvImportKind,
  CsvMapping,
  CsvRow,
  detectImportKind,
  detectMapping,
  mergeDailyRecords,
  orderImportFields,
  parseCsv,
  requiredFieldsMissing,
} from "../lib/csvImport";
import type { AdRecord, DailyFinanceRecord, ProductCost } from "../types/finance";
import { SectionHeader, uid } from "./shared";

export function ImportPage({
  records,
  setRecords,
  adRecords,
  setAdRecords,
  productCosts,
}: {
  records: DailyFinanceRecord[];
  setRecords: (records: DailyFinanceRecord[]) => void;
  adRecords: AdRecord[];
  setAdRecords: (adRecords: AdRecord[]) => void;
  productCosts: ProductCost[];
}) {
  const [kind, setKind] = useState<CsvImportKind>("orders");
  const [fileName, setFileName] = useState("");
  const [headers, setHeaders] = useState<string[]>([]);
  const [rows, setRows] = useState<CsvRow[]>([]);
  const [mapping, setMapping] = useState<CsvMapping>({});
  const [message, setMessage] = useState("");

  const fields = kind === "orders" ? orderImportFields : adImportFields;
  const missingFields = requiredFieldsMissing(kind, mapping);
  const previewRows = rows.slice(0, 5);

  function handleKindChange(nextKind: CsvImportKind) {
    setKind(nextKind);
    setMapping(detectMapping(headers, nextKind));
    setMessage("");
  }

  function handleFileUpload(file: File | undefined) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || "");
      const parsed = parseCsv(text);
      const detectedKind = detectImportKind(parsed.headers);
      setFileName(file.name);
      setHeaders(parsed.headers);
      setRows(parsed.rows);
      setKind(detectedKind);
      setMapping(detectMapping(parsed.headers, detectedKind));
      setMessage(`已读取 ${parsed.rows.length} 行数据，请检查字段映射后导入。`);
    };
    reader.readAsText(file);
  }

  function handleImport() {
    if (rows.length === 0) {
      setMessage("请先上传 CSV 文件。");
      return;
    }
    if (missingFields.length > 0) {
      setMessage(`请先完成必填字段映射：${missingFields.map((field) => field.label).join("、")}。`);
      return;
    }

    if (kind === "orders") {
      const importedDailyRecords = buildDailyRecordsFromOrders(rows, mapping, productCosts, () => uid("import-daily"));
      setRecords(mergeDailyRecords(records, importedDailyRecords));
      setMessage(`订单表导入完成：已生成 ${importedDailyRecords.length} 条每日财报记录。`);
      return;
    }

    const importedAdRecords = buildAdRecordsFromCsv(rows, mapping, () => uid("import-ad"));
    setAdRecords([...importedAdRecords, ...adRecords]);
    setRecords(applyAdSpendToDaily(records, importedAdRecords));
    setMessage(`广告表导入完成：已导入 ${importedAdRecords.length} 条广告记录，并同步广告花费到匹配财报。`);
  }

  return (
    <section>
      <SectionHeader
        title="CSV 导入"
        subtitle="上传 TikTok Shop 订单表或广告表，字段映射统一使用净利润口径。"
      />

      <div className="grid gap-5 xl:grid-cols-[360px_1fr]">
        <div className="space-y-4">
          <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-center gap-2">
              <Upload className="h-5 w-5 text-mint" />
              <h3 className="font-semibold text-ink">上传文件</h3>
            </div>
            <label className="mt-4 flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-8 text-center transition hover:border-mint hover:bg-emerald-50/40">
              <FileSpreadsheet className="h-9 w-9 text-slate-500" />
              <span className="mt-3 text-sm font-medium text-ink">选择 CSV 文件</span>
              <span className="mt-1 text-xs text-slate-500">支持逗号、Tab、分号分隔</span>
              <input
                accept=".csv,text/csv"
                className="hidden"
                type="file"
                onChange={(event) => handleFileUpload(event.target.files?.[0])}
              />
            </label>
            {fileName ? <p className="mt-3 text-sm text-slate-600">当前文件：{fileName}</p> : null}
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
            <div className="mb-3 flex items-center gap-2">
              <Wand2 className="h-5 w-5 text-sky" />
              <h3 className="font-semibold text-ink">导入类型</h3>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                className={`h-10 rounded-md border text-sm font-medium ${kind === "orders" ? "border-ink bg-ink text-white" : "border-slate-300 bg-white text-slate-700"}`}
                onClick={() => handleKindChange("orders")}
                type="button"
              >
                订单表
              </button>
              <button
                className={`h-10 rounded-md border text-sm font-medium ${kind === "ads" ? "border-ink bg-ink text-white" : "border-slate-300 bg-white text-slate-700"}`}
                onClick={() => handleKindChange("ads")}
                type="button"
              >
                广告表
              </button>
            </div>
            <div className="mt-4 rounded-md bg-slate-50 p-3 text-xs leading-5 text-slate-600">
              订单表支持销售额、广告费、产品成本、平台费、达人佣金等字段；广告表会同步广告花费到匹配财报。
            </div>
          </div>

          <button
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-ink px-4 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-slate-300"
            disabled={rows.length === 0}
            onClick={handleImport}
            type="button"
          >
            <Save className="h-4 w-4" />
            确认导入
          </button>
          {message ? (
            <div className="rounded-lg border border-slate-200 bg-white p-3 text-sm leading-6 text-slate-700 shadow-sm">
              {message}
            </div>
          ) : null}
        </div>

        <div className="space-y-5">
          <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 px-4 py-3">
              <h3 className="font-semibold text-ink">字段映射</h3>
            </div>
            <DataTable
              headers={["系统字段", "是否必填", "CSV 字段"]}
              rows={fields.map((field) => [
                field.label,
                field.required ? (
                  <span className="rounded-full bg-red-50 px-2 py-1 text-xs font-medium text-red-700" key={`${field.key}-required`}>
                    必填
                  </span>
                ) : (
                  <span className="rounded-full bg-slate-100 px-2 py-1 text-xs font-medium text-slate-600" key={`${field.key}-optional`}>
                    可选
                  </span>
                ),
                <select
                  className="h-9 min-w-[220px] rounded-md border border-slate-300 bg-white px-2 text-sm text-ink outline-none focus:border-mint focus:ring-2 focus:ring-mint/20"
                  key={field.key}
                  value={mapping[field.key] || ""}
                  onChange={(event) => setMapping({ ...mapping, [field.key]: event.target.value })}
                >
                  <option value="">不映射</option>
                  {headers.map((header) => (
                    <option value={header} key={header}>
                      {header}
                    </option>
                  ))}
                </select>,
              ])}
            />
          </div>

          <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-col gap-1 border-b border-slate-200 px-4 py-3 md:flex-row md:items-center md:justify-between">
              <h3 className="font-semibold text-ink">数据预览</h3>
              <span className="text-sm text-slate-500">{rows.length ? `${rows.length} 行` : "暂无文件"}</span>
            </div>
            <DataTable
              headers={headers.length ? headers.slice(0, 8) : ["提示"]}
              rows={headers.length ? previewRows.map((row) => headers.slice(0, 8).map((header) => row[header] || "")) : []}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
