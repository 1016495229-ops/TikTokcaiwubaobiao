import type { AdRecord, DailyFinanceRecord, ProductCost } from "../types/finance";
import { todayKey } from "./calculations";

export type CsvImportKind = "orders" | "ads";
export type CsvMapping = Record<string, string>;
export type CsvRow = Record<string, string>;

export const orderImportFields = [
  { key: "date", label: "日期", required: true },
  { key: "shopName", label: "店铺名称", required: false },
  { key: "productName", label: "产品名称", required: true },
  { key: "salesAmount", label: "销售额", required: true },
  { key: "orderCount", label: "订单数", required: false },
  { key: "refundAmount", label: "退款金额", required: false },
  { key: "adSpend", label: "广告费", required: false },
  { key: "productCost", label: "产品成本", required: false },
  { key: "shippingCost", label: "运费", required: false },
  { key: "platformFee", label: "平台费", required: false },
  { key: "influencerCommission", label: "达人佣金", required: false },
  { key: "otherCost", label: "其他成本", required: false },
] as const;

export const adImportFields = [
  { key: "date", label: "日期", required: true },
  { key: "shopName", label: "店铺名称", required: false },
  { key: "campaignName", label: "广告系列名称", required: false },
  { key: "productName", label: "产品名称", required: true },
  { key: "adSpend", label: "广告花费", required: true },
  { key: "impressions", label: "曝光", required: false },
  { key: "clicks", label: "点击", required: false },
  { key: "conversions", label: "转化订单", required: false },
  { key: "attributedSales", label: "归因销售额", required: false },
] as const;

const fieldAliases: Record<string, string[]> = {
  date: ["日期", "下单时间", "订单创建时间", "创建时间", "date", "created time", "order date", "day", "reporting starts", "time"],
  shopName: ["店铺", "店铺名称", "shop", "shop name", "store", "store name", "seller name"],
  productName: ["产品", "产品名称", "商品", "商品名称", "sku名称", "product", "product name", "item name", "goods name"],
  salesAmount: ["销售额", "订单金额", "支付金额", "商品金额", "成交金额", "总金额", "sales", "revenue", "order amount", "paid amount", "subtotal"],
  orderCount: ["订单数", "订单数量", "数量", "件数", "order count", "orders", "quantity", "qty"],
  refundAmount: ["退款金额", "退款", "售后金额", "refund", "refund amount", "refunded amount"],
  adSpend: ["广告花费", "广告费", "消耗", "花费", "成本", "spend", "cost", "ad spend", "amount spent"],
  productCost: ["产品成本", "产品总成本", "采购成本", "商品成本", "cost of goods", "cogs", "product cost"],
  shippingCost: ["运费", "物流费", "shipping", "shipping cost", "freight"],
  platformFee: ["平台手续费", "平台费", "手续费", "transaction fee", "platform fee", "service fee"],
  influencerCommission: ["达人佣金", "佣金", "creator commission", "affiliate commission", "commission"],
  otherCost: ["其他成本", "其他费用", "other cost", "other fees", "misc cost"],
  campaignName: ["广告系列", "广告系列名称", "计划名称", "campaign", "campaign name", "ad group name"],
  impressions: ["曝光", "展示", "impressions", "impression"],
  clicks: ["点击", "clicks", "click"],
  conversions: ["转化", "转化订单", "购买数", "conversions", "purchases", "orders"],
  attributedSales: ["归因销售额", "广告销售额", "转化价值", "attributed sales", "total sales", "conversion value", "purchase value"],
};

export function normalizeHeader(value: string) {
  return value
    .toLowerCase()
    .replace(/^\uFEFF/, "")
    .replace(/[\s_\-./()（）[\]【】:：]/g, "");
}

function detectDelimiter(line: string) {
  const candidates = [",", "\t", ";"];
  return candidates
    .map((delimiter) => ({ delimiter, count: line.split(delimiter).length }))
    .sort((a, b) => b.count - a.count)[0].delimiter;
}

function parseCsvLine(line: string, delimiter: string) {
  const cells: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let index = 0; index < line.length; index += 1) {
    const char = line[index];
    const nextChar = line[index + 1];

    if (char === "\"" && inQuotes && nextChar === "\"") {
      current += "\"";
      index += 1;
      continue;
    }
    if (char === "\"") {
      inQuotes = !inQuotes;
      continue;
    }
    if (char === delimiter && !inQuotes) {
      cells.push(current.trim());
      current = "";
      continue;
    }
    current += char;
  }

  cells.push(current.trim());
  return cells;
}

export function parseCsv(text: string) {
  const normalizedText = text.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  const lines = normalizedText.split("\n").filter((line) => line.trim().length > 0);
  if (lines.length === 0) return { headers: [] as string[], rows: [] as CsvRow[] };

  const delimiter = detectDelimiter(lines[0]);
  const headers = parseCsvLine(lines[0], delimiter).map((header) => header.replace(/^\uFEFF/, "").trim());
  const rows = lines.slice(1).map((line) => {
    const cells = parseCsvLine(line, delimiter);
    return headers.reduce<CsvRow>((row, header, index) => {
      row[header] = cells[index] || "";
      return row;
    }, {});
  });

  return { headers, rows };
}

export function detectMapping(headers: string[], kind: CsvImportKind): CsvMapping {
  const fields = kind === "orders" ? orderImportFields : adImportFields;
  const normalizedHeaders = headers.map((header) => ({ raw: header, normalized: normalizeHeader(header) }));

  return fields.reduce<CsvMapping>((mapping, field) => {
    const normalizedAliases = (fieldAliases[field.key] || []).map(normalizeHeader);
    const exactMatch = normalizedHeaders.find((header) => normalizedAliases.includes(header.normalized));
    const fuzzyMatch =
      exactMatch ||
      normalizedHeaders.find((header) =>
        normalizedAliases.some((alias) => header.normalized.includes(alias) || alias.includes(header.normalized)),
      );
    mapping[field.key] = fuzzyMatch?.raw || "";
    return mapping;
  }, {});
}

export function detectImportKind(headers: string[]) {
  const orderMapping = detectMapping(headers, "orders");
  const adMapping = detectMapping(headers, "ads");
  const orderScore = orderImportFields.filter((field) => orderMapping[field.key]).length;
  const adScore = adImportFields.filter((field) => adMapping[field.key]).length;
  return adScore > orderScore ? "ads" : "orders";
}

export function parseAmount(value: string | undefined) {
  if (!value) return 0;
  const isNegative = /^\(.*\)$/.test(value.trim());
  const cleaned = value
    .replace(/[,$¥￥USDEURGBP\s]/gi, "")
    .replace(/[()]/g, "")
    .replace(/%/g, "");
  const parsed = Number(cleaned);
  return Number.isFinite(parsed) ? (isNegative ? -parsed : parsed) : 0;
}

export function parseDateValue(value: string | undefined) {
  if (!value) return todayKey();
  const trimmed = value.trim();
  const isoMatch = trimmed.match(/(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/);
  if (isoMatch) {
    const [, year, month, day] = isoMatch;
    return `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
  }
  const slashMatch = trimmed.match(/(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})/);
  if (slashMatch) {
    const [, month, day, year] = slashMatch;
    return `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
  }
  const parsed = new Date(trimmed);
  return Number.isNaN(parsed.getTime()) ? todayKey() : todayKey(parsed);
}

export function cell(row: CsvRow, mapping: CsvMapping, key: string) {
  const sourceField = mapping[key];
  return sourceField ? row[sourceField] || "" : "";
}

export function requiredFieldsMissing(kind: CsvImportKind, mapping: CsvMapping) {
  const fields = kind === "orders" ? orderImportFields : adImportFields;
  return fields.filter((field) => field.required && !mapping[field.key]);
}

export function mergeDailyRecords(existing: DailyFinanceRecord[], imported: DailyFinanceRecord[]) {
  const recordsByKey = new Map<string, DailyFinanceRecord>();
  const keyFor = (record: DailyFinanceRecord) => `${record.date}__${record.shopName}__${record.productName}`;

  existing.forEach((record) => recordsByKey.set(keyFor(record), record));
  imported.forEach((record) => {
    const key = keyFor(record);
    const current = recordsByKey.get(key);
    recordsByKey.set(
      key,
      current
        ? {
            ...current,
            salesAmount: current.salesAmount + record.salesAmount,
            orderCount: current.orderCount + record.orderCount,
            refundAmount: current.refundAmount + record.refundAmount,
            adSpend: current.adSpend + record.adSpend,
            productCost: current.productCost + record.productCost,
            shippingCost: current.shippingCost + record.shippingCost,
            platformFee: current.platformFee + record.platformFee,
            influencerCommission: current.influencerCommission + record.influencerCommission,
            otherCost: current.otherCost + record.otherCost,
          }
        : record,
    );
  });

  return Array.from(recordsByKey.values()).sort((a, b) => b.date.localeCompare(a.date));
}

export function applyAdSpendToDaily(records: DailyFinanceRecord[], adRecords: AdRecord[]) {
  const adSpendByKey = new Map<string, number>();
  adRecords.forEach((record) => {
    const key = `${record.date}__${record.shopName}__${record.productName}`;
    adSpendByKey.set(key, (adSpendByKey.get(key) || 0) + record.adSpend);
  });

  return records.map((record) => {
    const key = `${record.date}__${record.shopName}__${record.productName}`;
    const importedSpend = adSpendByKey.get(key);
    return importedSpend ? { ...record, adSpend: record.adSpend + importedSpend } : record;
  });
}

export function buildDailyRecordsFromOrders(rows: CsvRow[], mapping: CsvMapping, productCosts: ProductCost[], makeId: () => string) {
  const productCostMap = new Map(productCosts.map((product) => [product.productName, product]));
  const grouped = new Map<string, DailyFinanceRecord>();

  rows.forEach((row) => {
    const date = parseDateValue(cell(row, mapping, "date"));
    const shopName = cell(row, mapping, "shopName") || "未识别店铺";
    const productName = cell(row, mapping, "productName") || "未识别产品";
    const orderCount = mapping.orderCount ? parseAmount(cell(row, mapping, "orderCount")) || 1 : 1;
    const productCost = productCostMap.get(productName);
    const key = `${date}__${shopName}__${productName}`;
    const current =
      grouped.get(key) ||
      ({
        id: makeId(),
        date,
        shopName,
        productName,
        salesAmount: 0,
        orderCount: 0,
        refundAmount: 0,
        adSpend: 0,
        productCost: 0,
        shippingCost: 0,
        platformFee: 0,
        influencerCommission: 0,
        otherCost: 0,
      } satisfies DailyFinanceRecord);

    grouped.set(key, {
      ...current,
      salesAmount: current.salesAmount + parseAmount(cell(row, mapping, "salesAmount")),
      orderCount: current.orderCount + orderCount,
      refundAmount: current.refundAmount + parseAmount(cell(row, mapping, "refundAmount")),
      adSpend: current.adSpend + parseAmount(cell(row, mapping, "adSpend")),
      productCost: current.productCost + (mapping.productCost ? parseAmount(cell(row, mapping, "productCost")) : (productCost?.unitCost || 0) * orderCount),
      shippingCost: current.shippingCost + (mapping.shippingCost ? parseAmount(cell(row, mapping, "shippingCost")) : (productCost?.defaultShippingCost || 0) * orderCount),
      platformFee: current.platformFee + parseAmount(cell(row, mapping, "platformFee")),
      influencerCommission: current.influencerCommission + parseAmount(cell(row, mapping, "influencerCommission")),
      otherCost: current.otherCost + parseAmount(cell(row, mapping, "otherCost")),
    });
  });

  return Array.from(grouped.values());
}

export function buildAdRecordsFromCsv(rows: CsvRow[], mapping: CsvMapping, makeId: () => string) {
  return rows.map((row) => ({
    id: makeId(),
    date: parseDateValue(cell(row, mapping, "date")),
    shopName: cell(row, mapping, "shopName") || "未识别店铺",
    campaignName: cell(row, mapping, "campaignName") || "未识别广告系列",
    productName: cell(row, mapping, "productName") || "未识别产品",
    adSpend: parseAmount(cell(row, mapping, "adSpend")),
    impressions: parseAmount(cell(row, mapping, "impressions")),
    clicks: parseAmount(cell(row, mapping, "clicks")),
    conversions: parseAmount(cell(row, mapping, "conversions")),
    attributedSales: parseAmount(cell(row, mapping, "attributedSales")),
  }));
}
