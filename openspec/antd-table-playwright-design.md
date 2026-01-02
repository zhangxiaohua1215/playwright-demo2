# Antd Table Playwright 自动化测试组件：API 设计文档（MVP）

## 1. 目标与范围

### 目标
- 为 antd `Table` 提供一套面向“表格语义”的自动化测试 API：按行/列/单元格访问数据与执行操作。
- 用户无需事先声明表结构；组件运行时扫描表头以建立列映射。
- API 分为两层：同步的定位层与异步的访问层，使用体验类似 ORM（构造查询 → 执行访问）。

### MVP 范围
- `where` 条件仅支持“按列标题精确匹配文本”。
- 不考虑多级表头。
- 不考虑重复列标题。
- `col`、`data` 仅支持精确标题匹配。
- `Cell.text()` 使用 `innerText`。

## 2. 总体架构：定位层 + 访问层

### 定位层（同步）
- 仅构造 Playwright `Locator` 与查询对象，不触发 DOM 读取。
- 返回实体对象：`RowsQuery / Rows / Row / Column / Cell`。
- 链式调用只追加查询语义轨迹 `queryTrace`，不执行等待或计数。

### 访问层（异步）
- 执行点击、读取文本、批量读取数据、判断存在性、计数等。
- 对语义上“必须唯一”的实体（`Row`、`Cell`、`RowsQuery.one()`）提供清晰错误：
  - `NotFoundError`：匹配 0 个
  - `NotUniqueError`：匹配 >1 个
- 默认采用“失败后诊断”：成功路径不额外增加异步探测。

## 3. 核心入口：异步工厂创建 Table

为避免隐式异步，Table 使用异步工厂创建，确保表头扫描完成：

```ts
const table = await Table.create(page, '.ant-table');
```

`Table.create(...)` 内部执行一次 `scanHeader()`，构造列缓存（见第 6 节）。

## 4. 实体模型与 API

### 4.1 Table
- 职责：
  - 保存表格根定位器 `root`
  - 保存列结构缓存：`columns: ColumnMeta[]` 与 `titleToMeta: Map<string, ColumnMeta>`
  - 构造查询入口与基础定位

建议提供的同步方法：
- `where(cond: RowCondition): RowsQuery`
- `at(index: number): Row`
- `allRows(): Rows`

### 4.2 RowsQuery（查询对象）
`RowsQuery` 是 `where` 的返回值，用于提供对称的单行/多行出口，并作为扩展点（and/or）。

同步方法（仅构造）：
- `all(): Rows`
- `first(): Row`：取匹配结果第一行（内部等价 `nth(0)`）
- `one(): Row`：期望唯一行（访问时多行抛 `NotUniqueError`）
- `at(index: number): Row`
- `and(cond: RowCondition): RowsQuery`：与条件（交集）
- `or(cond: RowCondition): RowsQuery`：或条件（并集）

`RowCondition`（MVP）：
- 仅支持单列精确匹配或多列同时精确匹配（多列默认 AND）：

```ts
type RowCondition = Record<string, string>;
```

使用示例：

```ts
const row = table.where({ 姓名: '张三' }).and({ 状态: '启用' }).one();
const rows = table.where({ 状态: '启用' }).or({ 状态: '禁用' }).all();
```

### 4.3 Rows（行集合）
`Rows` 表示可能为 0/1/多行的集合。

同步方法（构造）：
- `first(): Row`
- `at(index: number): Row`
- `col(title: string): Column`

异步方法（访问）：
- `count(): Promise<number>`
- `exists(): Promise<boolean>`
- `data(options?: { cols?: string[] }): Promise<Array<Record<string, string>>>`

`Rows.data(...)` 语义：
- 返回集合内每一行的数据数组，顺序与当前 DOM 行顺序一致。
- 若提供 `cols`：仅返回这些列。
- 若不提供 `cols`：按默认列集合返回（会自动排除非数据列，见第 6 节）。

### 4.4 Row（单行）
`Row` 语义上必须唯一；若底层 locator 匹配 0 或 >1，访问层方法抛错。

同步方法（构造）：
- `col(title: string): Cell`

异步方法（访问）：
- `exists(): Promise<boolean>`
- `select(): Promise<void>`
- `data(options?: { cols?: string[] }): Promise<Record<string, string>>`
- `bind(): Promise<Row>`

#### Row.bind()
目的：将“按当前顺序/筛选得到的行定位”绑定为“按 `data-row-key` 定位”，避免排序、新增行后指向错误行。

语义：
- `bind()` 会读取当前行元素的 `data-row-key` 属性值（异步）。
- 返回一个新的 `Row`，其定位器改为在当前表格内通过该 key 精确定位：
  - 典型定位：`[data-row-key="<key>"]`
- 绑定后的 `Row` 更稳定，但如果该行因分页/过滤不在当前视图中，后续访问会得到 `NotFoundError`。

错误行为：
- 当前 `Row` 匹配 0：抛 `NotFoundError`
- 当前 `Row` 匹配 >1：抛 `NotUniqueError`
- 读取到的 key 为空/缺失：抛 `NotFoundError`（视为不可绑定）

使用示例：

```ts
const row = table.where({ 姓名: '张三' }).first();
const bound = await row.bind();

await table.where({ 状态: '启用' }).all().count();
await bound.col('状态').text();
```

### 4.5 Column（一列视图）
`Column` 表示“某个 Rows 集合中的某一列”。

异步方法（访问）：
- `texts(): Promise<string[]>`

`Column.texts()` 语义：
- 返回该列在 Rows 集合里每一行对应单元格的 `innerText` 数组。
- 顺序与 Rows 的行顺序一致。
- 行为为集合语义：Rows 为空则返回空数组。

### 4.6 Cell（单元格）
`Cell` 语义上必须唯一。

异步方法（访问）：
- `text(): Promise<string>`：使用 `innerText`
- `click(btnName?: string): Promise<void>` ：点击单元格内的第一个子元素,若提供`btnName`则点击指定按钮，采用getByText定位
- `tooltip(): Promise<string | null>`

## 5. 错误处理规范：queryTrace + 两类错误 + 失败后诊断

### 5.1 queryTrace（查询语义轨迹）
每个实体都携带结构化的 `queryTrace`，在同步构造阶段追加步骤，用于生成高可读错误信息，例如：

`Table(user-table) -> where(姓名="张三") -> one() -> col("状态") -> text()`

### 5.2 两类领域错误
- `NotFoundError`：期望唯一但匹配 0 个（或等待超时后诊断为 0）
- `NotUniqueError`：期望唯一但匹配 >1 个（含 `matchedCount`）

### 5.3 失败后诊断（默认）
对会自然等待的操作（例如 `click()`、`Cell.text()` 使用 `innerText()`）：
- 先直接执行 Playwright 操作（成功路径无额外开销）
- 捕获到超时或 strict violation 后，调用一次 `count()` 分类：
  - `count===0` → 抛 `NotFoundError`
  - `count>1` → 抛 `NotUniqueError`
  - `count===1` → 原错误透传（如被遮挡、不可点击等）

### 5.4 evaluate 类读取的特殊规则
对 `Row.data()`、`Rows.data()` 等可能通过 `evaluate/evaluateAll` 批量读取的实现：
- 读取前做一次唯一性/存在性判定，避免“空结果静默返回”掩盖定位失败。

## 6. 列结构缓存与非数据列策略（MVP）

### 6.1 ColumnMeta
`columns: ColumnMeta[]` 是权威列列表（含顺序与索引），`titleToMeta` 是按标题快速检索的加速索引（MVP 假设标题唯一）。

建议结构：

```ts
type ColumnMeta = {
  title: string;
  index: number;
  flags: {
    nonDataByHeader?: boolean;
    nonDataByCells?: boolean;
  };
};
```

### 6.2 scanHeader（在 Table.create 内执行）
构建：
- `columns: ColumnMeta[]`
- `titleToMeta: Map<string, ColumnMeta>`

表头启发式（可配置）：
- 标题包含“操作” → `maybeNonDataByHeader = true`

### 6.3 data 的非数据列懒加载识别
首次调用 `data()` 且未传 `cols` 时：
- 基于当前行的单元格内容做一次启发式识别：
  - 含控件（input/select/button 等）→ `nonDataByCells = true`
  - 含图片/图标（img/svg 等）→ `nonDataByCells = true`
- 后续 `data()` 默认自动排除：
  - `maybeNonDataByHeader || nonDataByCells` 的列

优先级规则：
- 若 `data({ cols })` 指定白名单：严格按白名单返回，不应用自动排除。

## 7. 典型用法（示意）

```ts
const table = await Table.create(page, page.getByTestId('user-table'), { debugName: 'user-table' });

const row = table.where({ 姓名: '张三' }).and({ 状态: '启用' }).one();
const bound = await row.bind();

await bound.col('状态').click();
const statusText = await bound.col('状态').text();

const rows = table.where({ 状态: '启用' }).all();
const list = await rows.data({ cols: ['姓名', '状态'] });

const statusTexts = await rows.col('状态').texts();
```

