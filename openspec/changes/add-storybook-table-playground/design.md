# Design: Storybook 表格测试靶场

## Context

为 antd Table Playwright API 提供测试环境。需要覆盖 `antd-table-playwright-design.md` 中定义的各种表格场景，便于 API 开发和回归测试。

**约束**：

- 使用 antD 4.23（与生产环境一致）
- 保持简单，暂不引入 Next.js

## Goals / Non-Goals

**Goals**:

- 创建可独立运行的 Storybook 项目
- 覆盖 Table API 的核心测试场景
- 支持 Playwright 直接访问每个 Story

**Non-Goals**:

- 不实现后端 API 模拟（Phase 2 再做）
- 不考虑多级表头、虚拟滚动等复杂场景
- 不做样式美化

## Decisions

### 技术选型

| 选项       | 决策               | 原因                   |
| ---------- | ------------------ | ---------------------- |
| 构建工具   | Storybook 8 + Vite | 默认配置，启动快       |
| React 版本 | 18.2.x             | 稳定版，antD 4.23 兼容 |
| antD 版本  | 4.23.0             | 与生产环境一致         |
| 样式预处理 | less 4.x           | antD 4.x 依赖          |

### 目录结构

```
playground/
├── package.json
├── .storybook/
│   ├── main.ts
│   └── preview.ts
├── src/
│   ├── components/
│   │   └── tables/           # 表格组件封装
│   │       ├── BasicTable.tsx
│   │       └── ...
│   ├── stories/
│   │   └── tables/           # 表格 Stories
│   │       ├── BasicTable.stories.tsx
│   │       └── ...
│   └── data/
│       └── mock.ts           # 模拟数据
├── tests/
│   └── table.spec.ts         # Playwright 测试
└── playwright.config.ts
```

### Story 命名约定

每个 Story 对应一个测试场景，命名清晰：

```typescript
// BasicTable.stories.tsx
export default {
  title: "Tables/BasicTable",
  component: BasicTable,
};

export const Default = {}; // 默认状态
export const Empty = {}; // 空数据
export const SingleRow = {}; // 单行
export const ManyRows = {}; // 多行
```

Playwright 访问 URL：

```
http://localhost:6006/iframe.html?id=tables-basictable--default
http://localhost:6006/iframe.html?id=tables-basictable--empty
```

### 模拟数据设计

统一使用中文数据，便于验证 `where({ 姓名: '张三' })` 等 API：

```typescript
// src/data/mock.ts
export const users = [
  { key: "1", name: "张三", age: 28, status: "启用", department: "技术部" },
  { key: "2", name: "李四", age: 32, status: "禁用", department: "产品部" },
  { key: "3", name: "王五", age: 24, status: "启用", department: "设计部" },
];
```

## Risks / Trade-offs

| 风险                           | 缓解措施                   |
| ------------------------------ | -------------------------- |
| antD 4.23 + Storybook 8 兼容性 | 先验证基础配置，再扩展场景 |
| less 配置复杂                  | 使用 vite-plugin-less      |

## Open Questions

- [ ] 是否需要支持 antD 主题切换？（暂定：不需要）
- [ ] Stories 是否需要支持 args/controls 动态调参？（暂定：基础支持即可）
