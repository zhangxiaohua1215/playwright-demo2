# Change: 创建 Storybook 表格测试靶场

## Why

为了验证 antd Table Playwright 自动化测试 API，需要一个包含各种表格场景的测试靶场。Storybook 提供组件隔离环境，每个 Story 可作为独立的 Playwright 测试目标，方便调试和开发。

## What Changes

- 创建纯 Storybook + React 18 + antD 4.23 项目
- 配置 less 支持（antD 4.x 依赖）
- 创建覆盖 Table API 各功能的测试场景 Stories：
  - 基础表格（空表格、单行、多行）
  - 分页表格
  - 带操作列的表格
  - 可排序/筛选表格
  - 各种单元格内容（文本、按钮、tooltip）
- 配置 Playwright 集成

## Impact

- Affected specs: 新增 `storybook-playground` 能力
- Affected code: 新建 `playground/` 目录（或项目根目录）
- 不影响现有 `antd-table-playwright` API 设计

## Scope

MVP 阶段聚焦于：

- 覆盖 `antd-table-playwright-design.md` 中定义的核心场景
- 暂不考虑复杂场景（多级表头、虚拟滚动、树形数据）
