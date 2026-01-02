# Storybook 表格测试靶场规格

## ADDED Requirements

### Requirement: Storybook 项目配置

系统 SHALL 提供一个可独立运行的 Storybook 项目，包含 React 18、antD 4.23 和 less 支持。

#### Scenario: 项目启动成功

- **GIVEN** 已安装所有依赖
- **WHEN** 执行 `npm run storybook`
- **THEN** Storybook 在 localhost:6006 正常启动
- **AND** antD Table 组件样式正确渲染（无样式丢失）

---

### Requirement: 基础表格场景覆盖

系统 SHALL 提供基础表格 Stories，覆盖空表格、单行、多行等基本状态。

#### Scenario: 空表格渲染

- **GIVEN** EmptyTable Story
- **WHEN** 访问该 Story
- **THEN** 显示 antD Table 的空状态（"暂无数据"）
- **AND** 表格结构完整（表头存在）

#### Scenario: 单行表格渲染

- **GIVEN** SingleRowTable Story
- **WHEN** 访问该 Story
- **THEN** 表格显示一行数据
- **AND** 列包含：姓名、年龄、状态、部门

#### Scenario: 多行表格渲染

- **GIVEN** BasicTable Story
- **WHEN** 访问该 Story
- **THEN** 表格显示多行数据（至少 3 行）
- **AND** 包含不同状态值（如"启用"、"禁用"）

---

### Requirement: 分页表格场景

系统 SHALL 提供分页表格 Story，用于测试分页交互。

#### Scenario: 分页表格渲染

- **GIVEN** PaginatedTable Story，数据超过单页容量
- **WHEN** 访问该 Story
- **THEN** 显示分页控件
- **AND** 当前页显示指定条数（如 5 条）

---

### Requirement: 操作列场景

系统 SHALL 提供带操作按钮的表格 Story。

#### Scenario: 操作列渲染

- **GIVEN** ActionColumnTable Story
- **WHEN** 访问该 Story
- **THEN** 表格包含"操作"列
- **AND** 操作列包含"编辑"、"删除"按钮

---

### Requirement: Tooltip 单元格场景

系统 SHALL 提供带 tooltip 的单元格 Story。

#### Scenario: Tooltip 显示

- **GIVEN** TooltipCellTable Story，某单元格内容超长
- **WHEN** 鼠标悬停在该单元格
- **THEN** 显示 tooltip，内容为完整文本

---

### Requirement: Row Key 场景

系统 SHALL 提供带 `data-row-key` 属性的表格 Story。

#### Scenario: Row Key 属性存在

- **GIVEN** RowKeyTable Story
- **WHEN** 检查表格行的 DOM
- **THEN** 每行 `<tr>` 元素包含 `data-row-key` 属性
- **AND** 属性值与数据的 key 字段一致

---

### Requirement: 重复数据场景

系统 SHALL 提供包含重复数据的表格 Story。

#### Scenario: 重复状态值

- **GIVEN** DuplicateDataTable Story
- **WHEN** 访问该 Story
- **THEN** 存在多行"状态"列值相同（如多个"启用"）
- **AND** 可用于验证多行匹配场景

---

### Requirement: Story URL 可访问性

系统 SHALL 确保每个 Story 可通过 iframe URL 独立访问。

#### Scenario: iframe 访问

- **GIVEN** Storybook 已启动
- **WHEN** 访问 `http://localhost:6006/iframe.html?id=tables-basictable--default`
- **THEN** 页面仅渲染该 Story 内容（无 Storybook 侧边栏）
- **AND** 表格 DOM 结构可被外部工具定位
