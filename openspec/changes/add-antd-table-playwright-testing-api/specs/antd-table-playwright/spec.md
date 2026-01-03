## ADDED Requirements

### Requirement: 表格语义实体与分层 API

系统 SHALL 提供 antd Table 的表格语义 API，包含 `Table/RowsQuery/Rows/Row/Column/Cell` 实体，并将 API 分为同步的定位构造层与异步的访问执行层两层。定位层仅构造 Playwright Locator 与查询对象，不触发 DOM 读取。访问层执行点击、读取文本、批量读取数据、判断存在性、计数等操作。

#### Scenario: 构造定位不触发异步访问

- **WHEN** 用户调用 `table.where(...).and(...).one().col("状态")`
- **THEN** 调用过程不执行 DOM 读取或等待，仅构造 Locator 和 queryTrace

### Requirement: 异步工厂创建与表头扫描

系统 SHALL 提供 `Table.create(page, selector?, options?)` 作为异步工厂，selector 可为字符串或 Locator，默认为 `.ant-table`，options 支持 `debugName`。创建时 SHALL 执行 `scanHeader()` 扫描表头以构建列结构缓存 `ColumnMeta[]`，包含列标题、索引与非数据列标记。同时 SHALL 等待表格元素出现，确保表格已加载完成。

#### Scenario: 使用默认选择器创建表格

- **WHEN** 用户调用 `await Table.create(page)`
- **THEN** 系统使用 `.ant-table` 选择器定位表格并扫描表头

#### Scenario: 使用自定义 Locator 创建表格

- **WHEN** 用户调用 `await Table.create(page, page.getByTestId("user-table"), { debugName: "user-table" })`
- **THEN** 系统使用指定 Locator 定位表格，debugName 用于增强错误信息可读性

#### Scenario: 创建后可按标题访问列

- **WHEN** 用户 `await Table.create(...)` 创建表格对象
- **THEN** 后续 `row.col("姓名")` 与 `row.data({ cols: ["姓名"] })` 可使用标题定位列

### Requirement: Table 级别统计方法

系统 SHALL 提供 `Table.count()` 返回表格总行数，`Table.isEmpty()` 判断表格是否为空（无数据行）。

#### Scenario: 获取表格总行数

- **WHEN** 用户调用 `await table.count()`
- **THEN** 返回表格中的数据行数量

#### Scenario: 判断表格是否为空

- **WHEN** 用户调用 `await table.isEmpty()`
- **THEN** 若表格无数据行返回 `true`，否则返回 `false`

### Requirement: Table 同步构造方法

系统 SHALL 提供 `Table.where(cond)` 返回 `RowsQuery`，`Table.at(index)` 返回指定索引的 `Row`（支持负数索引，`-1` 表示最后一行），`Table.allRows()` 返回所有行的 `Rows`。

#### Scenario: 通过索引访问行

- **WHEN** 用户调用 `table.at(0)`
- **THEN** 返回表格第一行的 Row 对象

#### Scenario: 使用负数索引访问最后一行

- **WHEN** 用户调用 `table.at(-1)`
- **THEN** 返回表格最后一行的 Row 对象

### Requirement: RowsQuery 条件组合与对称出口

系统 SHALL 提供 `RowsQuery` 作为查询对象，支持 `where(cond)` 返回 `RowsQuery`，并提供 `all()/one()/at(index)` 对称出口与 `and(cond)/or(cond)` 条件组合。MVP 条件 `RowCondition` 仅支持 `Record<string, string>` 格式的按列标题精确文本匹配，多键默认 AND。`at(index)` SHALL 支持负数索引。

#### Scenario: 组合条件筛选并取唯一行

- **WHEN** 用户调用 `table.where({姓名:"张三"}).and({状态:"启用"}).one()`
- **THEN** 系统按 AND 语义构造查询并期望匹配唯一行

#### Scenario: OR 条件组合筛选

- **WHEN** 用户调用 `table.where({状态:"启用"}).or({状态:"禁用"}).all()`
- **THEN** 系统按 OR 语义构造查询返回匹配任一条件的所有行

#### Scenario: 使用负数索引获取匹配结果的最后一行

- **WHEN** 用户调用 `table.where({状态:"启用"}).at(-1)`
- **THEN** 返回匹配结果中的最后一行

### Requirement: Rows 行集合与批量操作

系统 SHALL 提供 `Rows` 表示可能为 0/1/多行的集合，提供同步方法 `at(index)` 返回 `Row`（支持负数索引），`col(title)` 返回 `Column`；异步方法 `count()` 返回行数，`exists()` 判断是否存在匹配行，`rows(limit?)` 返回 `Row[]` 数组，`data({ cols?, limit? })` 返回数据数组。

#### Scenario: 获取行集合数量

- **WHEN** 用户调用 `await rows.count()`
- **THEN** 返回行集合中的行数量

#### Scenario: 判断是否存在匹配行

- **WHEN** 用户调用 `await rows.exists()`
- **THEN** 若存在匹配行返回 `true`，否则返回 `false`

#### Scenario: 获取 Row 数组用于遍历操作

- **WHEN** 用户调用 `await rows.rows()`
- **THEN** 返回集合内所有行的 `Row[]` 数组，顺序与 DOM 行顺序一致

#### Scenario: 限制返回的 Row 数量

- **WHEN** 用户调用 `await rows.rows(5)`
- **THEN** 最多返回前 5 行的 Row 对象

### Requirement: 批量读取数据与按列过滤

系统 SHALL 支持批量读取表格文本数据：`Row.data({ cols? })` 返回单行对象，`Rows.data({ cols?, limit? })` 返回多行数组。当指定 `cols` 时 SHALL 仅返回白名单列。当指定 `limit` 时 SHALL 最多返回前 n 行数据。未指定 `cols` 时 SHALL 按默认列集合返回（自动排除非数据列）。

#### Scenario: 按列白名单读取单行数据

- **WHEN** 用户调用 `row.data({ cols: ["姓名","状态"] })`
- **THEN** 返回对象仅包含 `姓名` 与 `状态` 两个键

#### Scenario: 限制返回的数据行数

- **WHEN** 用户调用 `rows.data({ cols: ["姓名","状态"], limit: 10 })`
- **THEN** 最多返回前 10 行的数据

### Requirement: Column 一列视图与批量读取

系统 SHALL 提供 `Column` 表示某个 Rows 集合中的某一列，提供异步方法 `count()` 返回单元格数量，`texts()` 返回文本数组，`cells()` 返回 `Cell[]` 数组。顺序 SHALL 与 Rows 的行顺序一致，Rows 为空则返回空数组。

#### Scenario: 读取列文本数组

- **WHEN** 用户调用 `table.where({状态:"启用"}).all().col("姓名").texts()`
- **THEN** 返回值为该集合内每行"姓名"单元格的文本数组

#### Scenario: 获取列单元格数量

- **WHEN** 用户调用 `await column.count()`
- **THEN** 返回该列的单元格数量（等于 Rows 的行数）

#### Scenario: 获取 Cell 数组用于遍历操作

- **WHEN** 用户调用 `await column.cells()`
- **THEN** 返回该列所有单元格的 `Cell[]` 数组

### Requirement: Row 单行实体与操作

系统 SHALL 提供 `Row` 表示语义上必须唯一的单行，提供同步方法 `col(title)` 返回 `Cell`；异步方法 `exists()` 判断是否存在，`select(selected?)` 操作行级复选框，`highlight()` 点击行使其高亮，`data({ cols? })` 读取行数据，`bind()` 绑定到 data-row-key。若底层 locator 匹配 0 或 >1，访问层方法 SHALL 抛错。

#### Scenario: 判断行是否存在

- **WHEN** 用户调用 `await row.exists()`
- **THEN** 若行存在返回 `true`，否则返回 `false`

#### Scenario: 选中行复选框

- **WHEN** 用户调用 `await row.select()` 或 `await row.select(true)`
- **THEN** 选中该行的复选框

#### Scenario: 取消选中行复选框

- **WHEN** 用户调用 `await row.select(false)`
- **THEN** 取消选中该行的复选框

#### Scenario: 高亮行

- **WHEN** 用户调用 `await row.highlight()`
- **THEN** 点击行元素使其高亮

### Requirement: Row.bind 基于 data-row-key 绑定稳定行

系统 SHALL 提供 `Row.bind()`，使用 `getAttribute('data-row-key')` 读取当前行元素的 row-key 属性值，返回一个新的 `Row`，其定位 SHALL 基于该 key（如 `[data-row-key="<key>"]`）以提升排序/插入场景下的稳定性。若读取到的 key 为空/缺失 SHALL 抛 `NotFoundError`。

#### Scenario: 绑定后排序不影响行定位

- **WHEN** 用户对某行调用 `bind()` 获得绑定行对象
- **AND** 表格发生排序导致行顺序变化
- **THEN** 绑定行对象仍按原 key 定位到同一业务行

#### Scenario: 绑定后行不在视图中抛错

- **WHEN** 用户对某行调用 `bind()` 获得绑定行对象
- **AND** 该行因分页/过滤不在当前视图中
- **THEN** 后续访问 SHALL 抛 `NotFoundError`

### Requirement: Cell 单元格实体与操作

系统 SHALL 提供 `Cell` 表示语义上必须唯一的单元格，提供异步方法 `text()` 使用 `innerText` 读取文本，`click(btnName?)` 点击单元格内可交互元素，`tooltip()` 获取子元素的 tooltip 文本。

#### Scenario: 读取单元格文本

- **WHEN** 用户调用 `await cell.text()`
- **THEN** 返回单元格的 innerText 内容

#### Scenario: 点击单元格内唯一子元素

- **WHEN** 用户调用 `await row.col("姓名").click()`
- **THEN** 点击单元格内的子元素（`:scope > *`），期望唯一

#### Scenario: 点击单元格内指定按钮

- **WHEN** 用户调用 `await row.col("操作").click("编辑")`
- **THEN** 使用 `getByText("编辑")` 定位并点击该按钮

#### Scenario: 获取单元格 tooltip

- **WHEN** 用户调用 `await cell.tooltip()`
- **THEN** hover 到单元格内子元素上，等待 tooltip 出现并返回其文本；若无 tooltip 返回 `null`

### Requirement: 非数据列策略

系统 SHALL 在 scanHeader 时基于表头启发式标记非数据列（如标题包含"操作"则 `nonDataByHeader = true`）。首次调用 `data()` 且未传 `cols` 时 SHALL 基于当前行的单元格内容做懒加载识别（含控件/图片/图标则 `nonDataByCells = true`）。`data()` 默认 SHALL 自动排除非数据列，但若指定 `cols` 白名单则严格按白名单返回。

#### Scenario: 自动排除操作列

- **WHEN** 表头包含"操作"列
- **AND** 用户调用 `row.data()` 未指定 cols
- **THEN** 返回数据不包含"操作"列

#### Scenario: 白名单覆盖自动排除

- **WHEN** 用户调用 `row.data({ cols: ["姓名", "操作"] })`
- **THEN** 返回数据包含"操作"列（白名单优先）

### Requirement: 统一错误模型与 queryTrace

系统 SHALL 提供统一基类 `TableQueryError`（携带 trace、action、cause），子类 `NotFoundError`（匹配 0 个元素时抛出，可携带 timeoutMs）和 `NotUniqueError`（匹配 >1 个元素时抛出，携带 matchedCount）。每个实体 SHALL 持有 `locator` + `trace`，每个同步链式方法追加结构化 `TraceStep`（如 table/where/at/one/col/all），最后 `render()` 成可读信息。

#### Scenario: one() 多匹配抛 NotUniqueError

- **WHEN** 用户调用 `table.where({状态:"启用"}).one().data()`
- **AND** 实际匹配到多行
- **THEN** 抛出 `NotUniqueError` 且包含可读的 `queryTrace`，如 `Table(user-table) -> where(状态='启用') -> one()`

#### Scenario: 零匹配抛 NotFoundError

- **WHEN** 用户调用 `table.where({姓名:"不存在"}).one().text()`
- **AND** 实际匹配 0 行
- **THEN** 抛出 `NotFoundError` 且包含可读的 `queryTrace`

### Requirement: 失败后诊断策略

对会自然等待的动作类操作（click、hover、innerText、getAttribute 等），系统 SHALL 采用"失败后诊断"策略（`withDiagnostics`）：成功路径不增加额外探测，超时后调用 `count()` 诊断并抛出正确错误类型；对 strict mode violation 从错误信息提取匹配数量。对不会自然失败的 evaluate 类方法（如 Row.data），系统 SHALL 采用"先判唯一性"策略（`ensureUnique`）。

#### Scenario: 动作类操作超时后诊断

- **WHEN** 用户调用 `cell.click()` 但单元格不存在
- **AND** 操作超时
- **THEN** 系统调用 count 诊断后抛出 `NotFoundError`

#### Scenario: evaluate 类方法先判唯一性

- **WHEN** 用户调用 `row.data()` 但行定位匹配多个元素
- **THEN** 系统先调用 count 检查，立即抛出 `NotUniqueError`
