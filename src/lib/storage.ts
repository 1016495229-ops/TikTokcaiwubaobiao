import type { AdRecord, DailyFinanceRecord, ProductCost } from "../types/finance";

export const STORAGE_SCHEMA_VERSION = 1;

export const STORAGE_KEYS = {
  dailyRecords: "tiktok-shop-daily-records",
  productCosts: "tiktok-shop-product-costs",
  adRecords: "tiktok-shop-ad-records",
} as const;

type VersionedValue<T> = {
  schemaVersion: number;
  data: T;
};

export type BackupData = {
  schemaVersion: number;
  exportedAt: string;
  dailyRecords: DailyFinanceRecord[];
  productCosts: ProductCost[];
  adRecords: AdRecord[];
};

export function readVersionedStorage<T>(key: string, initialValue: T): T {
  try {
    const savedValue = window.localStorage.getItem(key);
    if (!savedValue) return initialValue;
    const parsed = JSON.parse(savedValue) as T | VersionedValue<T>;
    if (parsed && typeof parsed === "object" && "schemaVersion" in parsed && "data" in parsed) {
      return (parsed as VersionedValue<T>).data;
    }
    return parsed as T;
  } catch {
    return initialValue;
  }
}

export function writeVersionedStorage<T>(key: string, data: T) {
  const value: VersionedValue<T> = {
    schemaVersion: STORAGE_SCHEMA_VERSION,
    data,
  };
  window.localStorage.setItem(key, JSON.stringify(value));
}

export function buildBackup(data: Omit<BackupData, "schemaVersion" | "exportedAt">): BackupData {
  return {
    schemaVersion: STORAGE_SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    ...data,
  };
}

export function parseBackupJson(text: string): BackupData {
  const parsed = JSON.parse(text) as BackupData;
  if (!parsed || typeof parsed !== "object") {
    throw new Error("备份文件格式不正确。");
  }
  if (!Array.isArray(parsed.dailyRecords) || !Array.isArray(parsed.productCosts) || !Array.isArray(parsed.adRecords)) {
    throw new Error("备份文件缺少必要数据。");
  }
  return {
    schemaVersion: parsed.schemaVersion || STORAGE_SCHEMA_VERSION,
    exportedAt: parsed.exportedAt || new Date().toISOString(),
    dailyRecords: parsed.dailyRecords,
    productCosts: parsed.productCosts,
    adRecords: parsed.adRecords,
  };
}
