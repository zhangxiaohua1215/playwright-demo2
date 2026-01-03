## 1. 基础类型与错误模型

- [x] 1.1 定义 `TraceStep` 类型（table/where/at/one/col/all 等）与 `QueryTrace` 类
- [x] 1.2 实现 `QueryTrace.append(step)` 和 `QueryTrace.render()` 方法
- [x] 1.3 定义 `TableQueryError` 基类（携带 trace、action、cause）
- [x] 1.4 定义 `NotFoundError`（携带 timeoutMs）和 `NotUniqueError`（携带 matchedCount）

## 2. 诊断策略工具函数

- [x] 2.1 实现 `withDiagnostics()` 高阶函数（失败后诊断策略）
- [x] 2.2 实现 `extractStrictViolationCount()` 从 strict mode violation 提取匹配数量
- [x] 2.3 实现 `ensureUnique()` 函数（先判唯一性策略）

## 3. 列结构缓存

- [x] 3.1 定义 `ColumnMeta` 类型（title、index、flags）
- [x] 3.2 实现 `scanHeader()` 函数：扫描表头构建 `columns` 数组和 `titleToMeta` Map
- [x] 3.3 实现表头启发式非数据列标记（如标题含"操作"）
- [x] 3.4 实现单元格内容懒加载非数据列识别（含控件/图片/图标）

## 4. Table 实体

- [x] 4.1 实现 `Table.create(page, selector?, options?)` 异步工厂
- [x] 4.2 实现 `Table.where(cond)` 返回 `RowsQuery`
- [x] 4.3 实现 `Table.at(index)` 返回 `Row`（支持负数索引）
- [x] 4.4 实现 `Table.allRows()` 返回 `Rows`
- [x] 4.5 实现 `Table.count()` 和 `Table.isEmpty()`

## 5. RowsQuery 实体

- [x] 5.1 实现 `RowsQuery` 类与构造函数
- [x] 5.2 实现 `all()` 返回 `Rows`
- [x] 5.3 实现 `one()` 返回 `Row`（语义唯一）
- [x] 5.4 实现 `at(index)` 返回 `Row`（支持负数索引）
- [x] 5.5 实现 `and(cond)` 与 `or(cond)` 条件组合

## 6. Rows 实体

- [x] 6.1 实现 `Rows` 类与构造函数
- [x] 6.2 实现 `at(index)` 返回 `Row`（支持负数索引）
- [x] 6.3 实现 `col(title)` 返回 `Column`
- [x] 6.4 实现 `count()` 和 `exists()`
- [x] 6.5 实现 `rows(limit?)` 返回 `Row[]`
- [x] 6.6 实现 `data({ cols?, limit? })` 返回数据数组

## 7. Row 实体

- [x] 7.1 实现 `Row` 类与构造函数
- [x] 7.2 实现 `col(title)` 返回 `Cell`
- [x] 7.3 实现 `exists()` 判断行是否存在
- [x] 7.4 实现 `select(selected?)` 操作行级复选框
- [x] 7.5 实现 `highlight()` 点击行使其高亮
- [x] 7.6 实现 `data({ cols? })` 读取行数据（使用 ensureUnique）
- [x] 7.7 实现 `bind()` 基于 data-row-key 绑定稳定行

## 8. Column 实体

- [x] 8.1 实现 `Column` 类与构造函数
- [x] 8.2 实现 `count()` 返回单元格数量
- [x] 8.3 实现 `texts()` 返回文本数组
- [x] 8.4 实现 `cells()` 返回 `Cell[]` 数组

## 9. Cell 实体

- [x] 9.1 实现 `Cell` 类与构造函数
- [x] 9.2 实现 `text()` 读取单元格文本（使用 withDiagnostics）
- [x] 9.3 实现 `click(btnName?)` 点击单元格内元素（使用 withDiagnostics）
- [x] 9.4 实现 `tooltip()` 获取子元素 tooltip 文本

## 10. Storybook 场景测试（Playwright E2E）

基于项目 Storybook 已有场景编写 Playwright 测试用例，验证组件功能。

### 10.1 BasicTable 场景测试

- [x] 10.1.1 Default: Table.create、count()=3、at(0)/at(-1)、where 条件筛选
- [x] 10.1.2 Empty: isEmpty()=true、count()=0、where 返回空
- [x] 10.1.3 SingleRow: one() 成功、count()=1

### 10.2 SelectableTable 场景测试

- [x] 10.2.1 Row.select() 选中行复选框
- [x] 10.2.2 Row.select(false) 取消选中

### 10.3 ActionColumnTable 场景测试

- [x] 10.3.1 Cell.click("编辑") 点击指定按钮
- [x] 10.3.2 Cell.click("删除") 点击指定按钮
- [x] 10.3.3 非数据列策略：data() 自动排除"操作"列
- [x] 10.3.4 data({ cols: ["操作"] }) 白名单强制包含

### 10.4 TooltipCellTable 场景测试

- [x] 10.4.1 Cell.tooltip() 获取 tooltip 文本
- [x] 10.4.2 无 tooltip 时返回 null

### 10.5 RowKeyTable 场景测试

- [x] 10.5.1 Row.bind() 读取 data-row-key 返回稳定行
- [x] 10.5.2 绑定行后按 key 定位

### 10.6 DuplicateDataTable 场景测试

- [x] 10.6.1 where({状态:"启用"}).one() 多匹配抛 NotUniqueError
- [x] 10.6.2 验证 queryTrace 可读性

### 10.7 SortableTable 场景测试

- [x] 10.7.1 排序后 bind() 行仍能正确定位

### 10.8 PaginatedTable 场景测试

- [x] 10.8.1 当前页 count() 正确
- [x] 10.8.2 分页后绑定行 NotFoundError（行不在视图中）

### 10.9 DynamicTable 场景测试

- [x] 10.9.1 动态新增行后 count() 正确
- [x] 10.9.2 绑定行在动态变化后仍稳定

### 10.10 批量操作测试

- [x] 10.10.1 Rows.data({ cols, limit }) 批量读取
- [x] 10.10.2 Column.texts() 读取列文本数组
- [x] 10.10.3 Rows.rows(limit) 遍历行操作

### 10.11 错误场景测试

- [x] 10.11.1 where({姓名:"不存在"}).one() 抛 NotFoundError
- [x] 10.11.2 Cell.click() 目标不存在抛 NotFoundError
- [x] 10.11.3 验证错误信息包含 queryTrace

## 11. CI 集成

- [x] 11.1 配置 Playwright 测试脚本
- [x] 11.2 运行 lint/typecheck/test 流程并修复失败
