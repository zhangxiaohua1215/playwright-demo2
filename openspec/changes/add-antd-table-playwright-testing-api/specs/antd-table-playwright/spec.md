## ADDED Requirements

### Requirement: 表格语义实体与分层 API
系统 SHALL 提供 antd Table 的表格语义 API，包含 `Table/RowsQuery/Rows/Row/Column/Cell` 实体，并将 API 分为同步的定位构造与异步的访问执行两层。

#### Scenario: 构造定位不触发异步访问
- **WHEN** 用户调用 `table.where(...).and(...).one().col("状态")`
- **THEN** 调用过程不执行 DOM 读取或等待

### Requirement: 异步工厂创建与表头扫描
系统 SHALL 提供 `Table.create(page, root, options?)` 作为异步工厂，并在创建时扫描表头以构建列结构缓存（至少包含列标题与列索引）。

#### Scenario: 创建后可按标题访问列
- **WHEN** 用户 `await Table.create(...)` 创建表格对象
- **THEN** 后续 `row.col("姓名")` 与 `row.data({ cols: ["姓名"] })` 可使用标题定位列

### Requirement: RowsQuery 条件组合与对称出口
系统 SHALL 提供 `RowsQuery` 作为查询对象，支持 `where(cond)` 返回 `RowsQuery`，并提供 `all/first/one/at` 对称出口与 `and/or` 条件组合；MVP 条件仅支持按列标题的精确文本匹配。

#### Scenario: 组合条件筛选并取唯一行
- **WHEN** 用户调用 `table.where({姓名:"张三"}).and({状态:"启用"}).one()`
- **THEN** 系统按 AND 语义构造查询并期望匹配唯一行

### Requirement: 批量读取数据与按列过滤
系统 SHALL 支持批量读取表格文本数据：`Row.data({ cols? })` 返回单行对象，`Rows.data({ cols? })` 返回多行数组；当指定 `cols` 时 SHALL 仅返回白名单列。

#### Scenario: 按列白名单读取单行数据
- **WHEN** 用户调用 `row.data({ cols: ["姓名","状态"] })`
- **THEN** 返回对象仅包含 `姓名` 与 `状态` 两个键

### Requirement: Column.texts 一列批量读取
系统 SHALL 提供 `Column.texts()`，用于读取某一列在行集合中的文本数组，顺序 SHALL 与 Rows 的行顺序一致。

#### Scenario: 读取列文本数组
- **WHEN** 用户调用 `table.where({状态:"启用"}).all().col("姓名").texts()`
- **THEN** 返回值为该集合内每行“姓名”单元格的文本数组

### Requirement: Row.bind 基于 data-row-key 绑定稳定行
系统 SHALL 提供 `Row.bind()`，读取当前行元素的 `data-row-key` 并返回一个新的 `Row`，其定位 SHALL 基于该 key 以提升排序/插入场景下的稳定性。

#### Scenario: 绑定后排序不影响行定位
- **WHEN** 用户对某行调用 `bind()` 获得绑定行对象
- **AND** 表格发生排序导致行顺序变化
- **THEN** 绑定行对象仍按原 key 定位到同一业务行

### Requirement: 统一错误模型与失败后诊断
系统 SHALL 在语义要求唯一的访问中提供清晰错误：匹配 0 个元素时抛 `NotFoundError`，匹配 >1 个元素时抛 `NotUniqueError`；对会等待的访问操作 SHALL 默认采用“失败后诊断”，成功路径不增加额外探测。

#### Scenario: one() 多匹配抛 NotUniqueError
- **WHEN** 用户调用 `table.where({状态:"启用"}).one().data()`
- **AND** 实际匹配到多行
- **THEN** 抛出 `NotUniqueError` 且包含可读的 `queryTrace`

