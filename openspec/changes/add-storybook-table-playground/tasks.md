# Tasks: Storybook 表格测试靶场

## 1. 项目初始化

- [x] 1.1 创建 `playground/` 目录和 package.json
- [x] 1.2 安装依赖（React 18, antD 4.23, Storybook 8, less）
- [x] 1.3 配置 Storybook（.storybook/main.ts, preview.ts）
- [x] 1.4 配置 less 支持（antD 4.x 样式）
- [x] 1.5 验证 Storybook 可正常启动，antD 样式正确

## 2. 基础表格 Stories

- [x] 2.1 创建 BasicTable Story（标准多行表格，中文列名：姓名、年龄、状态、部门）
- [x] 2.2 创建 EmptyTable Story（空数据表格，显示"暂无数据"）
- [x] 2.3 创建 SingleRowTable Story（单行表格）

## 3. 交互功能 Stories

- [x] 3.1 创建 PaginatedTable Story（分页表格，每页 5 条）
- [x] 3.2 创建 SortableTable Story（可排序表格）
- [x] 3.3 创建 SelectableTable Story（可选择行的表格，带 checkbox）

## 4. 操作列与特殊内容 Stories

- [x] 4.1 创建 ActionColumnTable Story（带"编辑"、"删除"按钮的操作列）
- [x] 4.2 创建 TooltipCellTable Story（超长文本 + tooltip）
- [x] 4.3 创建 RowKeyTable Story（带 data-row-key 属性的表格）

## 5. 边界场景 Stories

- [x] 5.1 创建 DuplicateDataTable Story（多行相同"状态"值，用于测试 NotUniqueError）
- [x] 5.2 创建 DynamicTable Story（支持动态增删行的表格）

## 6. 验证环境可用

- [x] 6.1 确认所有 Stories 可在 Storybook 中正常渲染
- [x] 6.2 记录每个 Story 的访问 URL（见 playground/STORY_URLS.md）
