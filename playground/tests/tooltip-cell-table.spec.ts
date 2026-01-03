/**
 * TooltipCellTable 场景测试
 * 测试 Cell.tooltip()
 */

import { test, expect } from '@playwright/test';
import { errors } from 'playwright';
import { Table } from '../src/lib/antd-table-playwright';

test.describe('TooltipCellTable', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/iframe.html?id=tables-tooltipcelltable--default');
  });

  test('Cell.tooltip() 获取 tooltip 文本', async ({ page }) => {
    const table = await Table.create(page);

    // 找到有 tooltip 的单元格（邮箱列有省略文本）
    const row = table.at(0);

    // 邮箱列有 tooltip
    const tooltip = await row.col('邮箱').tooltip();

    // 应该返回完整邮箱文本
    expect(tooltip).toContain('@');
  });

  test('无 tooltip 的单元格抛错', async ({ page }) => {
    const table = await Table.create(page);
    const row = table.at(0);

    // 姓名列没有 tooltip，应该抛 TimeoutError
    await expect(row.col('姓名').tooltip()).rejects.toThrow(errors.TimeoutError);
  });
});
