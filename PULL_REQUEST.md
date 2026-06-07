# V1.2 稳定版重构

## 本次修改目标

将 TikTok Shop 运营财报系统从可用原型整理为更稳定、清晰、可维护的 V1.2 版本，重点统一财务口径、增强本地数据安全、拆分大型 `App.tsx`、补充计算逻辑测试。

## 修改了哪些文件

- 新增页面拆分：`src/pages/DashboardPage.tsx`、`src/pages/DailyPage.tsx`、`src/pages/ProductCostPage.tsx`、`src/pages/AdsPage.tsx`、`src/pages/ImportPage.tsx`、`src/pages/MonthlyPage.tsx`
- 新增通用组件：`src/components/MetricCard.tsx`、`src/components/DataTable.tsx`、`src/components/TextInput.tsx`、`src/components/MoneyInput.tsx`、`src/components/NumberInput.tsx`
- 新增库文件：`src/lib/csvImport.ts`、`src/lib/storage.ts`
- 更新：`src/App.tsx`、`src/lib/calculations.ts`、`src/hooks/useLocalStorage.ts`、`src/types/finance.ts`、`README.md`、`package.json`
- 新增测试：`tests/calculations.test.mjs`

## 修复了哪些问题

- 统一达人佣金口径：每日录入页、CSV 导入、月度汇总、示例数据和净利润公式均使用同一口径。
- 修复手动录入页缺少“达人佣金”字段的问题。
- 增加 localStorage schema version，兼容旧数据并按版本格式写入。
- 增加导出备份 JSON、导入备份 JSON。
- “加载示例数据”前增加覆盖确认。
- “一键清空”增加二次确认。
- 将 1000+ 行 `App.tsx` 拆分为页面、组件、CSV 导入库和存储库。
- 删除旧的未使用判断逻辑。

## 当前净利润公式

```text
净利润 = 销售额 - 退款金额 - 广告费 - 产品成本 - 运费 - 平台费 - 达人佣金 - 其他成本
```

## 如何测试

```bash
npm install
npm run build
npm test
```

## npm run build 是否通过

通过。

```text
✓ built in 778ms
```

## npm test 是否通过

通过。

```text
tests 5
pass 5
fail 0
```

## 是否有风险点

- 远程 `main` 当前只有简短 README，本分支会引入完整 React 项目并替换 README，属于预期差异。
- localStorage 新增 schema version，但已兼容旧的数组格式数据。
- 备份导入会覆盖当前本地数据，界面已增加确认提示。
- 未合并 `main`，本 PR 目标为 `dev`，等待确认后再合并。
