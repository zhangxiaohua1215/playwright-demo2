# Storybook Story URLs

本文档记录所有表格 Stories 的访问 URL，供 Playwright 测试使用。

## 基础 URL

- **Storybook 主页**: http://localhost:6006/
- **iframe 模式前缀**: http://localhost:6006/iframe.html?id=

## 表格 Stories

### 基础表格 (BasicTable)

| Story | iframe URL |
|-------|------------|
| Default (多行) | http://localhost:6006/iframe.html?id=tables-basictable--default |
| Empty (空表格) | http://localhost:6006/iframe.html?id=tables-basictable--empty |
| SingleRow (单行) | http://localhost:6006/iframe.html?id=tables-basictable--single-row |

### 分页表格 (PaginatedTable)

| Story | iframe URL |
|-------|------------|
| Default (每页5条) | http://localhost:6006/iframe.html?id=tables-paginatedtable--default |
| PageSize10 (每页10条) | http://localhost:6006/iframe.html?id=tables-paginatedtable--page-size-10 |

### 可排序表格 (SortableTable)

| Story | iframe URL |
|-------|------------|
| Default | http://localhost:6006/iframe.html?id=tables-sortabletable--default |

### 可选择表格 (SelectableTable)

| Story | iframe URL |
|-------|------------|
| Default | http://localhost:6006/iframe.html?id=tables-selectabletable--default |

### 操作列表格 (ActionColumnTable)

| Story | iframe URL |
|-------|------------|
| Default | http://localhost:6006/iframe.html?id=tables-actioncolumntable--default |

### Tooltip 单元格表格 (TooltipCellTable)

| Story | iframe URL |
|-------|------------|
| Default | http://localhost:6006/iframe.html?id=tables-tooltipcellTable--default |

### Row Key 表格 (RowKeyTable)

| Story | iframe URL |
|-------|------------|
| Default | http://localhost:6006/iframe.html?id=tables-rowkeytable--default |

### 重复数据表格 (DuplicateDataTable)

| Story | iframe URL |
|-------|------------|
| Default | http://localhost:6006/iframe.html?id=tables-duplicatedatatable--default |

### 动态表格 (DynamicTable)

| Story | iframe URL |
|-------|------------|
| Default | http://localhost:6006/iframe.html?id=tables-dynamictable--default |

## 使用方式

在 Playwright 测试中使用 iframe URL：

```typescript
import { test, expect } from '@playwright/test';

test('table basic', async ({ page }) => {
  // 访问指定 Story
  await page.goto('http://localhost:6006/iframe.html?id=tables-basictable--default');
  
  // 等待表格加载
  await page.waitForSelector('.ant-table');
  
  // 使用你的 Table API 进行测试
  // const table = await Table.create(page, '.ant-table');
  // ...
});
```

## 注意事项

1. 使用 `iframe.html` 模式访问，避免 Storybook 侧边栏干扰
2. Story ID 格式：`{category}-{component}--{story-name}`（小写，连字符分隔）
3. 启动 Storybook 后再运行 Playwright 测试

