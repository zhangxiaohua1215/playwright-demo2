# Change: 新增 antd Table Playwright 测试组件 API（MVP）

## Why
- 现有 Playwright 用例直接操作 antd Table DOM 成本高且不稳定（列顺序、分页、排序、虚拟滚动、固定列等都会造成定位脆弱）。
- 需要一套无需用户预先声明表结构的表格语义 API，统一行/列/单元格访问、批量取数与稳定报错。

## What Changes
- 新增 `Table/RowsQuery/Rows/Row/Column/Cell` 这组表格语义实体与 API（同步构造定位，异步执行访问）。
- 新增异步工厂 `Table.create(...)`：创建时扫描表头并缓存列结构（列标题→索引映射）。
- 新增 `RowsQuery.and/or` 条件组合能力（MVP：按列标题精确文本匹配）。
- 新增批量取数：
  - `Row.data({ cols? })` 支持列白名单过滤
  - `Rows.data({ cols? })` 返回多行数据数组
  - `Column.texts()` 返回一列的文本数组
- 新增 `Row.bind()`：读取 `data-row-key` 并返回绑定到 key 的稳定 Row。
- 新增统一错误模型（`NotFoundError`/`NotUniqueError`）与 `queryTrace` 轨迹；默认“失败后诊断”以降低成功路径开销。

## Impact
- Affected specs: 新增能力 `antd-table-playwright`
- Affected code: 预计新增表格测试组件源码与单元测试（实现阶段完成）
- Breaking: 无（新能力新增）
- 参考设计文档: `openspec/antd-table-playwright-design.md`

