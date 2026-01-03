/**
 * DuplicateDataTable 场景测试
 * 测试 NotUniqueError 错误场景
 */

import { test, expect } from '@playwright/test';
import { Table, NotUniqueError, NotFoundError } from '../src/lib/antd-table-playwright';

test.describe('DuplicateDataTable', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/iframe.html?id=tables-duplicatedatatable--default');
  });

  test("where({状态:'启用'}).one() 多匹配抛 NotUniqueError", async ({ page }) => {
    const table = await Table.create(page, undefined, { debugName: 'duplicate-table' });

    // 状态为"启用"的有多行
    const row = table.where({ 状态: '启用' }).one();

    // 调用 data() 应该抛出 NotUniqueError
    await expect(row.data()).rejects.toThrow(NotUniqueError);
  });

  test('验证 queryTrace 可读性', async ({ page }) => {
    const table = await Table.create(page, undefined, { debugName: 'duplicate-table' });

    const row = table.where({ 状态: '启用' }).one();

    try {
      await row.data();
      throw new Error('应该抛出 NotUniqueError');
    } catch (e) {
      if (e instanceof Error && e.message === '应该抛出 NotUniqueError') {
        throw e; // 重新抛出，测试失败
      }
      expect(e).toBeInstanceOf(NotUniqueError);
      const error = e as NotUniqueError;

      // 验证 trace 包含可读信息
      const traceStr = error.trace.render();
      expect(traceStr).toContain('Table(duplicate-table)');
      expect(traceStr).toContain('where');
      expect(traceStr).toContain('one()');

      // 验证错误信息
      expect(error.message).toContain('匹配到多个元素');
      expect(error.matchedCount).toBeGreaterThan(1);
    }
  });

  test("where({姓名:'不存在'}).one() 抛 NotFoundError", async ({ page }) => {
    const table = await Table.create(page, undefined, { debugName: 'duplicate-table' });

    const row = table.where({ 姓名: '不存在的用户' }).one();

    // 调用 data() 应该抛出 NotFoundError
    await expect(row.data()).rejects.toThrow(NotFoundError);
  });

  test('错误信息包含 queryTrace', async ({ page }) => {
    const table = await Table.create(page, undefined, { debugName: 'duplicate-table' });

    const row = table.where({ 姓名: '不存在' }).one();

    try {
      await row.data();
      throw new Error('应该抛出 NotFoundError');
    } catch (e) {
      if (e instanceof Error && e.message === '应该抛出 NotFoundError') {
        throw e;
      }
      expect(e).toBeInstanceOf(NotFoundError);
      const error = e as NotFoundError;

      // 验证错误信息包含查询路径
      expect(error.message).toContain('查询路径');
      expect(error.message).toContain('Table(duplicate-table)');
    }
  });
});
