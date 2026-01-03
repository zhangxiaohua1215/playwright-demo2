/**
 * BasicTable 场景测试
 * 测试 Table.create、count、isEmpty、at、where 条件筛选
 */

import { test, expect } from '@playwright/test';
import { Table } from '../src/lib/antd-table-playwright';

test.describe('BasicTable - Default（多行）', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/iframe.html?id=tables-basictable--default');
  });

  test('Table.create 成功创建表格对象', async ({ page }) => {
    const table = await Table.create(page);
    expect(table).toBeDefined();
    expect(table.columns.length).toBeGreaterThan(0);
  });

  test('count() 返回正确行数', async ({ page }) => {
    const table = await Table.create(page);
    const count = await table.count();
    expect(count).toBe(3);
  });

  test('isEmpty() 返回 false', async ({ page }) => {
    const table = await Table.create(page);
    const empty = await table.isEmpty();
    expect(empty).toBe(false);
  });

  test('at(0) 返回第一行', async ({ page }) => {
    const table = await Table.create(page);
    const row = table.at(0);
    const exists = await row.exists();
    expect(exists).toBe(true);

    const name = await row.col('姓名').text();
    expect(name).toBe('张三');
  });

  test('at(-1) 返回最后一行', async ({ page }) => {
    const table = await Table.create(page);
    const row = table.at(-1);
    const name = await row.col('姓名').text();
    expect(name).toBe('王五');
  });

  test('where 条件筛选成功', async ({ page }) => {
    const table = await Table.create(page);
    const rows = table.where({ 姓名: '张三' }).all();
    const count = await rows.count();
    expect(count).toBe(1);
  });

  test('where.and 组合条件筛选', async ({ page }) => {
    const table = await Table.create(page);
    const row = table.where({ 姓名: '张三' }).and({ 状态: '启用' }).one();
    const exists = await row.exists();
    expect(exists).toBe(true);
  });

  test('where.or 组合条件筛选', async ({ page }) => {
    const table = await Table.create(page);
    // 张三(启用) 或 李四(禁用)，应该匹配 2 行
    const rows = table.where({ 姓名: '张三' }).or({ 姓名: '李四' }).all();
    const count = await rows.count();
    expect(count).toBe(2);

    // 验证返回的数据
    const names = await rows.col('姓名').texts();
    expect(names).toContain('张三');
    expect(names).toContain('李四');
  });

  test('allRows() 返回所有行', async ({ page }) => {
    const table = await Table.create(page);
    const rows = table.allRows();
    const count = await rows.count();
    expect(count).toBe(3);
  });

  test('Row.data() 读取行数据', async ({ page }) => {
    const table = await Table.create(page);
    const row = table.at(0);
    const data = await row.data();
    expect(data['姓名']).toBe('张三');
    expect(data['状态']).toBe('启用');
    expect(data['部门']).toBe('技术部');
  });

  test('Row.data({ cols }) 按列白名单读取', async ({ page }) => {
    const table = await Table.create(page);
    const row = table.at(0);
    const data = await row.data({ cols: ['姓名', '状态'] });
    expect(Object.keys(data)).toEqual(['姓名', '状态']);
    expect(data['姓名']).toBe('张三');
    expect(data['状态']).toBe('启用');
  });

  test('Column.texts() 读取列文本数组', async ({ page }) => {
    const table = await Table.create(page);
    const texts = await table.allRows().col('姓名').texts();
    expect(texts).toEqual(['张三', '李四', '王五']);
  });

  test('Rows.data() 批量读取', async ({ page }) => {
    const table = await Table.create(page);
    const data = await table.allRows().data({ cols: ['姓名', '状态'] });
    expect(data).toHaveLength(3);
    expect(data[0]['姓名']).toBe('张三');
    expect(data[1]['姓名']).toBe('李四');
    expect(data[2]['姓名']).toBe('王五');
  });

  test('Rows.data({ limit }) 限制行数', async ({ page }) => {
    const table = await Table.create(page);
    const data = await table.allRows().data({ cols: ['姓名'], limit: 2 });
    expect(data).toHaveLength(2);
  });

  test('Rows.rows() 返回 Row 数组', async ({ page }) => {
    const table = await Table.create(page);
    const rows = await table.allRows().rows();
    expect(rows).toHaveLength(3);

    const name = await rows[0].col('姓名').text();
    expect(name).toBe('张三');
  });

  test('Rows.rows(limit) 限制返回数量', async ({ page }) => {
    const table = await Table.create(page);
    const rows = await table.allRows().rows(2);
    expect(rows).toHaveLength(2);
  });

  test('Column.count() 返回单元格数量', async ({ page }) => {
    const table = await Table.create(page);
    const count = await table.allRows().col('姓名').count();
    expect(count).toBe(3);
  });

  test('Column.cells() 返回 Cell 数组', async ({ page }) => {
    const table = await Table.create(page);
    const cells = await table.allRows().col('姓名').cells();
    expect(cells).toHaveLength(3);

    const text = await cells[0].text();
    expect(text).toBe('张三');
  });
});

test.describe('BasicTable - Empty（空表格）', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/iframe.html?id=tables-basictable--empty');
  });

  test('isEmpty() 返回 true', async ({ page }) => {
    const table = await Table.create(page);
    const empty = await table.isEmpty();
    expect(empty).toBe(true);
  });

  test('count() 返回 0', async ({ page }) => {
    const table = await Table.create(page);
    const count = await table.count();
    expect(count).toBe(0);
  });

  test('where 返回空集合', async ({ page }) => {
    const table = await Table.create(page);
    const rows = table.where({ 姓名: '张三' }).all();
    const count = await rows.count();
    expect(count).toBe(0);
  });

  test('allRows().exists() 返回 false', async ({ page }) => {
    const table = await Table.create(page);
    const exists = await table.allRows().exists();
    expect(exists).toBe(false);
  });

  test('Rows.data() 返回空数组', async ({ page }) => {
    const table = await Table.create(page);
    const data = await table.allRows().data();
    expect(data).toEqual([]);
  });

  test('Column.texts() 返回空数组', async ({ page }) => {
    const table = await Table.create(page);
    const texts = await table.allRows().col('姓名').texts();
    expect(texts).toEqual([]);
  });
});

test.describe('BasicTable - SingleRow（单行）', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/iframe.html?id=tables-basictable--single-row');
  });

  test('count() 返回 1', async ({ page }) => {
    const table = await Table.create(page);
    const count = await table.count();
    expect(count).toBe(1);
  });

  test('one() 成功返回唯一行', async ({ page }) => {
    const table = await Table.create(page);
    const row = table.where({ 姓名: '张三' }).one();
    const exists = await row.exists();
    expect(exists).toBe(true);
  });

  test('at(0) 和 at(-1) 返回同一行', async ({ page }) => {
    const table = await Table.create(page);
    const first = await table.at(0).col('姓名').text();
    const last = await table.at(-1).col('姓名').text();
    expect(first).toBe(last);
  });
});
