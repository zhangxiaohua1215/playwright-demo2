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
// 使用默认选择器 .ant-table
const table = await Table.create(page);

// 使用自定义选择器
const table = await Table.create(page, ".my-table");

// 使用 Locator
const table = await Table.create(page, page.getByTestId("user-table"), {
  debugName: "user-table",
});
```

签名：

```ts
Table.create(
  page: Page,
  selector?: string | Locator,  // 可选，默认 '.ant-table'
  options?: { debugName?: string }
): Promise<Table>
```

`Table.create(...)` 内部执行一次 `scanHeader()`，构造列缓存（见第 6 节）。同时会等待表格元素出现，确保表格已加载完成。

## 4. 实体模型与 API

### 4.1 Table

- 职责：
  - 保存表格根定位器 `root`
  - 保存列结构缓存：`columns: ColumnMeta[]` 与 `titleToMeta: Map<string, ColumnMeta>`
  - 构造查询入口与基础定位

同步方法（构造）：

- `where(cond: RowCondition): RowsQuery`
- `at(index: number): Row`：支持负数索引，`-1` 表示最后一行
- `allRows(): Rows`

异步方法（访问）：

- `count(): Promise<number>`：返回表格总行数
- `isEmpty(): Promise<boolean>`：判断表格是否为空（无数据行）

### 4.2 RowsQuery（查询对象）

`RowsQuery` 是 `where` 的返回值，用于提供对称的单行/多行出口，并作为扩展点（and/or）。

同步方法（仅构造）：

- `all(): Rows`
- `one(): Row`：期望唯一行，访问时若匹配 0 行抛 `NotFoundError`，多行抛 `NotUniqueError`
- `at(index: number): Row`：支持负数索引，`-1` 表示最后一行，`0` 表示第一行
- `and(cond: RowCondition): RowsQuery`：与条件（交集）
- `or(cond: RowCondition): RowsQuery`：或条件（并集）

`RowCondition`（MVP）：

- 仅支持单列精确匹配或多列同时精确匹配（多列默认 AND）：

```ts
type RowCondition = Record<string, string>;
```

使用示例：

```ts
const row = table.where({ 姓名: "张三" }).and({ 状态: "启用" }).one();
const rows = table.where({ 状态: "启用" }).or({ 状态: "禁用" }).all();
```

### 4.3 Rows（行集合）

`Rows` 表示可能为 0/1/多行的集合。

同步方法（构造）：

- `at(index: number): Row`：支持负数索引，`-1` 表示最后一行，`0` 表示第一行
- `col(title: string): Column`

异步方法（访问）：

- `count(): Promise<number>`
- `exists(): Promise<boolean>`
- `rows(limit?: number): Promise<Row[]>`
- `data(options?: { cols?: string[]; limit?: number }): Promise<Array<Record<string, string>>>`

`Rows.rows(...)` 语义：

- 返回集合内所有行的 `Row[]` 数组，顺序与当前 DOM 行顺序一致。
- 若提供 `limit`：最多返回前 n 行。
- 适用于需要遍历每行执行不同操作的场景。
- 集合为空则返回空数组。

`Rows.data(...)` 语义：

- 返回集合内每一行的数据数组，顺序与当前 DOM 行顺序一致。
- 若提供 `cols`：仅返回这些列，列顺序与 `cols` 数组顺序一致。
- 若不提供 `cols`：按默认列集合返回（会自动排除非数据列，见第 6 节），列顺序与 `ColumnMeta[]` 顺序一致。
- 若提供 `limit`：最多返回前 n 行的数据。

### 4.4 Row（单行）

`Row` 语义上必须唯一；若底层 locator 匹配 0 或 >1，访问层方法抛错。

同步方法（构造）：

- `col(title: string): Cell`

异步方法（访问）：

- `exists(): Promise<boolean>`
- `select(selected?: boolean): Promise<void>`
- `highlight(): Promise<void>`
- `data(options?: { cols?: string[] }): Promise<Record<string, string>>`
- `bind(): Promise<Row>`

#### Row.select()

目的：操作行级复选框，用于选中或取消选中该行。

语义：

- `select()` 或 `select(true)`：选中该行的复选框
- `select(false)`：取消选中该行的复选框
- 内部定位行内的复选框元素（如 `.ant-checkbox-input`）并执行 `check()` 或 `uncheck()`

错误行为：

- 当前 `Row` 匹配 0：抛 `NotFoundError`
- 当前 `Row` 匹配 >1：抛 `NotUniqueError`
- 行内无复选框：抛 `NotFoundError`

#### Row.highlight()

目的：点击行使其高亮（获得焦点或选中样式），适用于非复选框的行选择场景。

语义：

- 点击行元素本身，触发行高亮效果
- 常用于单选表格或需要视觉反馈的场景
- 采用"失败后诊断"策略

错误行为：

- 当前 `Row` 匹配 0：抛 `NotFoundError`
- 当前 `Row` 匹配 >1：抛 `NotUniqueError`

#### Row.data()

目的：读取该行的数据。

语义：

- 返回该行各列的键值对
- 若提供 `cols`：仅返回这些列
- 若不提供 `cols`：按默认列集合返回（自动排除非数据列）
- 采用"先判唯一性"策略（因为是 evaluate 类方法，不会自然失败）

错误行为：

- 当前 `Row` 匹配 0：抛 `NotFoundError`
- 当前 `Row` 匹配 >1：抛 `NotUniqueError`

#### Row.bind()

目的：将"按当前顺序/筛选得到的行定位"绑定为"按 `data-row-key` 定位"，避免排序、新增行后指向错误行。

语义：

- `bind()` 使用 `getAttribute('data-row-key')` 读取当前行元素的 row-key 属性值
- 返回一个新的 `Row`，其定位器改为在当前表格内通过该 key 精确定位：
  - 典型定位：`[data-row-key="<key>"]`
- 绑定后的 `Row` 更稳定，但如果该行因分页/过滤不在当前视图中，后续访问会得到 `NotFoundError`
- 采用"失败后诊断"策略（getAttribute 会自然等待和失败）

错误行为：

- 当前 `Row` 匹配 0：抛 `NotFoundError`
- 当前 `Row` 匹配 >1：抛 `NotUniqueError`
- 读取到的 key 为空/缺失：抛 `NotFoundError`（视为不可绑定）

使用示例：

```ts
const row = table.where({ 姓名: "张三" }).at(0);
const bound = await row.bind();

await table.where({ 状态: "启用" }).all().count();
await bound.col("状态").text();
```

### 4.5 Column（一列视图）

`Column` 表示"某个 Rows 集合中的某一列"。

异步方法（访问）：

- `count(): Promise<number>`：返回该列的单元格数量（等于 Rows 的行数）
- `texts(): Promise<string[]>`
- `cells(): Promise<Cell[]>`：返回该列所有单元格的数组

`Column.texts()` 语义：

- 返回该列在 Rows 集合里每一行对应单元格的 `innerText` 数组。
- 顺序与 Rows 的行顺序一致。
- 行为为集合语义：Rows 为空则返回空数组。

`Column.cells()` 语义：

- 返回该列所有单元格的 `Cell[]` 数组，顺序与 Rows 的行顺序一致。
- 适用于需要遍历每个单元格执行不同操作的场景。
- Rows 为空则返回空数组。

### 4.6 Cell（单元格）

`Cell` 语义上必须唯一。

异步方法（访问）：

- `text(): Promise<string>`：使用 `innerText`
- `click(btnName?: string): Promise<void>`
- `tooltip(): Promise<string | null>`

#### Cell.text()

目的：读取单元格的文本内容。

语义：

- 使用 Playwright 的 `innerText()` 方法读取单元格文本
- 采用"失败后诊断"策略：操作超时后判断是 NotFoundError 还是 NotUniqueError

错误行为：

- Cell 匹配 0 个：抛 `NotFoundError`
- Cell 匹配 >1 个：抛 `NotUniqueError`

#### Cell.click()

目的：点击单元格内的可交互元素（如链接、按钮）。

语义：

- 无参数：点击单元格内的子元素（`:scope > *`），期望唯一
- 有参数 `btnName`：点击单元格内匹配的按钮，采用 `getByText(btnName)` 定位，期望唯一

错误行为：

- 匹配 0 个子元素/按钮：抛 `NotFoundError`
- 匹配 >1 个子元素/按钮：抛 `NotUniqueError`
- 采用"失败后诊断"策略

设计说明：

- 一般我们点击的是单元格内的链接，而非单元格本身
- 链接可能是 `<a>`、`<span>` 等不同标签，所以统一匹配子元素
- 如果需要点击单元格本身，可以使用底层 locator

使用示例：

```ts
// 点击单元格内的链接（期望唯一子元素）
await row.col("姓名").click();

// 点击指定按钮
await row.col("操作").click("编辑");
```

#### Cell.tooltip()

目的：获取单元格内子元素的 tooltip 文本内容。

语义：

- hover 到单元格内的子元素（`:scope > *`）上，触发 tooltip 显示
- 期望唯一子元素
- 等待 tooltip 元素出现并读取其文本内容
- 若 hover 后无 tooltip 出现，返回 `null`

错误行为：

- 匹配 0 个子元素：抛 `NotFoundError`
- 匹配 >1 个子元素：抛 `NotUniqueError`
- 采用"失败后诊断"策略

## 5. 错误处理规范

错误处理机制分为 3 个可复用部件：`queryTrace`（携带语义）、`withDiagnostics`（失败后诊断）、`TableQueryError`（统一错误格式）。

### 5.1 queryTrace（查询语义轨迹）

每个实体都持有 `locator` + `trace`，每个同步链式方法只做两件事：

1. 生成新的 locator
2. 生成新的 trace = trace.append(step)

trace 使用结构化 step（而非纯字符串），最后 `render()` 成可读信息：

```ts
type TraceStep =
  | { type: "table"; name?: string }
  | { type: "where"; conditions: Record<string, string> }
  | { type: "at"; index: number }
  | { type: "first" }
  | { type: "one" }
  | { type: "col"; title: string }
  | { type: "all" };

// 渲染示例
trace.render();
// => "Table(user-table) -> where(姓名='张三') -> one() -> col('状态')"
```

`debugName` 从入口传入，极大提升报错可读性（Playwright Locator 难以反查出用户友好的 selector）：

```ts
const table = await Table.create(page, ".my-table", {
  debugName: "user-table",
});
```

### 5.2 错误类型

只定义两类错误，都继承统一基类 `TableQueryError`：

```ts
// 基类：统一携带上下文
class TableQueryError extends Error {
  trace: QueryTrace; // 查询轨迹
  action: string; // 触发错误的操作（click/text/data 等）
  cause?: Error; // 原始 Playwright 错误
}

// 未找到：期望唯一但匹配 0 个
class NotFoundError extends TableQueryError {
  timeoutMs?: number; // 超时时长（如有）
}

// 不唯一：期望唯一但匹配 >1 个
class NotUniqueError extends TableQueryError {
  matchedCount: number; // 实际匹配数量
}
```

错误信息格式示例：

```
NotFoundError: 未匹配到任何元素（期望 1 个）
  查询路径: Table(user-table) -> where(姓名="不存在") -> one() -> col("状态")
  操作: text()

NotUniqueError: 匹配到多个元素（期望 1 个，实际 3 个）
  查询路径: Table(user-table) -> where(状态="启用") -> one()
  操作: data()
```

### 5.3 失败后诊断策略（withDiagnostics）

对会自然等待的**动作类操作**（click、hover、innerText、getAttribute 等），采用高阶函数包装：

```ts
import { errors } from "playwright";

async function withDiagnostics<T>(
  locator: Locator,
  trace: QueryTrace,
  action: string,
  fn: () => Promise<T>
): Promise<T> {
  try {
    return await fn();
  } catch (e) {
    // 超时错误：需要调用 count 诊断
    if (e instanceof errors.TimeoutError) {
      const count = await locator.count();
      if (count === 0) {
        throw new NotFoundError(trace, action, e);
      }
      // count >= 1 但超时：原错误透传（如被遮挡、不可点击等）
      throw e;
    }

    // strict mode violation：从错误信息提取匹配数量
    const strictMatch = extractStrictViolationCount(e);
    if (strictMatch !== null) {
      if (strictMatch === 0) {
        throw new NotFoundError(trace, action, e);
      }
      // 直接使用提取的数量，无需额外 count 调用
      throw new NotUniqueError(trace, action, strictMatch, e);
    }

    // 其他错误：原错误透传
    throw e;
  }
}

// 从 strict mode violation 错误信息中提取匹配数量
function extractStrictViolationCount(e: unknown): number | null {
  if (!(e instanceof Error)) return null;
  // Playwright 错误格式: "strict mode violation: locator('...') resolved to N elements"
  const match = e.message.match(/resolved to (\d+) elements/);
  if (match) {
    return parseInt(match[1], 10);
  }
  return null;
}
```

错误类型判断：

- **超时**：使用 `e instanceof errors.TimeoutError`（稳定的类型检查）
- **strict mode violation**：从错误信息提取匹配数量 `/resolved to (\d+) elements/`
  - 优点：避免额外的 `count()` 调用
  - 注意：需要验证 Playwright 不同版本的错误格式

### 5.4 先判唯一性策略（ensureUnique）

对**不会自然失败的 evaluate 类方法**（如 Row.data），封装唯一性检查：

```ts
// 封装唯一性检查
async function ensureUnique(
  locator: Locator,
  trace: QueryTrace,
  action: string
): Promise<void> {
  const count = await locator.count();
  if (count === 0) {
    throw new NotFoundError(trace, action);
  }
  if (count > 1) {
    throw new NotUniqueError(trace, action, count);
  }
}

// Row.data() 实现示例
async data(options?: { cols?: string[] }): Promise<Record<string, string>> {
  await ensureUnique(this.locator, this.trace, "data");

  return await this.locator.evaluate((el) => {
    // ... 读取数据
  });
}
```

原因：`evaluate` / `evaluateAll` 在 0 匹配时会立即返回空，不触发超时，"失败后诊断"没机会介入。

### 5.5 方法分类策略

| 方法类型                  | 策略       | 原因                            | 示例                                  |
| ------------------------- | ---------- | ------------------------------- | ------------------------------------- |
| 动作类                    | 失败后诊断 | 会自然超时或抛 strict violation | click、hover、innerText、getAttribute |
| evaluate 类（唯一性实体） | 先判唯一性 | 不会自然失败，0 行会悄悄返回空  | Row.data                              |
| evaluate 类（集合实体）   | 不检查     | 空是合法结果                    | Rows.data、Column.texts               |

唯一性实体 vs 集合实体：

- **唯一性实体**（Row、Cell）：0 或 >1 都抛错
- **集合实体**（Rows、Column）：0 个返回空数组，合法

注意：`Row.bind` 使用 `getAttribute`，属于动作类，采用失败后诊断策略。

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

- 标题包含"操作" → `nonDataByHeader = true`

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
// 使用默认选择器创建表格
const table = await Table.create(page);

// 使用自定义 Locator 创建表格
const table = await Table.create(page, page.getByTestId("user-table"), {
  debugName: "user-table",
});

// 表格级别操作
const totalCount = await table.count();
const empty = await table.isEmpty();

// 查询并绑定行
const row = table.where({ 姓名: "张三" }).and({ 状态: "启用" }).one();
const bound = await row.bind();

// 单元格操作
await bound.col("操作").click("编辑"); // 点击指定按钮
await bound.col("姓名").click(); // 点击单元格本身
const statusText = await bound.col("状态").text();
const tip = await bound.col("备注").tooltip();

// 行级复选框操作
await bound.select(); // 选中
await bound.select(false); // 取消选中

// 行高亮
await bound.highlight();

// 批量读取
const rows = table.where({ 状态: "启用" }).all();
const list = await rows.data({ cols: ["姓名", "状态"] });
const statusTexts = await rows.col("状态").texts();

// 遍历每行执行操作
for (const row of await rows.rows()) {
  await row.col("操作").click("编辑");
}

// 只处理前 5 行
for (const row of await rows.rows(5)) {
  await row.col("操作").click("编辑");
}

// 只读取前 10 条数据
const limitedData = await rows.data({ cols: ["姓名", "状态"], limit: 10 });

// 遍历某列的所有单元格
for (const cell of await rows.col("状态").cells()) {
  console.log(await cell.text());
}

// 负数索引访问最后一行
const lastRow = table.at(-1);
await lastRow.col("操作").click("删除");
```
