# Change: 新增 antd Table Playwright 测试组件 API（MVP）

## Why

- 现有 Playwright 用例直接操作 antd Table DOM 成本高且不稳定（列顺序、分页、排序、虚拟滚动、固定列等都会造成定位脆弱）。
- 需要一套无需用户预先声明表结构的表格语义 API，统一行/列/单元格访问、批量取数与稳定报错。

## What Changes

- 新增 `Table/RowsQuery/Rows/Row/Column/Cell` 这组表格语义实体与 API（同步构造定位，异步执行访问）。
- 新增异步工厂 `Table.create(page, selector?, options?)`：创建时扫描表头并缓存列结构（列标题 → 索引映射），同时等待表格元素出现。
- 新增 `Table.count()` 和 `Table.isEmpty()` 表格级别统计方法。
- 新增 `RowsQuery.and/or` 条件组合能力（MVP：按列标题精确文本匹配）。
- 新增 `RowsQuery.at(index)` 支持负数索引（`-1` 表示最后一行）。
- 新增批量取数：
  - `Row.data({ cols? })` 支持列白名单过滤
  - `Rows.data({ cols?, limit? })` 返回多行数据数组，支持限制行数
  - `Rows.rows(limit?)` 返回 Row 数组，便于遍历操作
  - `Column.texts()` 返回一列的文本数组
  - `Column.cells()` 返回一列的 Cell 数组
  - `Column.count()` 返回该列单元格数量
- 新增 `Row.bind()`：读取 `data-row-key` 并返回绑定到 key 的稳定 Row。
- 新增 `Row.select(selected?)` 操作行级复选框。
- 新增 `Row.highlight()` 点击行使其高亮。
- 新增 `Row.exists()` 和 `Rows.exists()` 判断行是否存在。
- 新增 `Cell.click(btnName?)` 点击单元格内的可交互元素。
- 新增 `Cell.tooltip()` 获取单元格子元素的 tooltip 文本。
- 新增非数据列策略：表头启发式识别（如"操作"列）+ 单元格内容懒加载识别（含控件/图标）。
- 新增统一错误模型（`NotFoundError`/`NotUniqueError`/`TableQueryError`）与 `queryTrace` 结构化轨迹；默认"失败后诊断"以降低成功路径开销。

## Impact

- Affected specs: 新增能力 `antd-table-playwright`
- Affected code: 预计新增表格测试组件源码与单元测试（实现阶段完成）
- Breaking: 无（新能力新增）
- 参考设计文档: `openspec/antd-table-playwright-design.md`
