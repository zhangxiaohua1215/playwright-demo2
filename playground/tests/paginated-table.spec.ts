/**
 * PaginatedTable 场景测试
 * 测试分页场景
 */

import { test, expect } from "@playwright/test";
import { Table, NotFoundError } from "../src/lib/antd-table-playwright";

test.describe("PaginatedTable", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/iframe.html?id=tables-paginatedtable--default");
  });

  test("当前页 count() 正确", async ({ page }) => {
    const table = await Table.create(page);

    // 默认每页 5 条
    const count = await table.count();
    expect(count).toBe(5);
  });

  test("分页后 count() 更新", async ({ page }) => {
    const table = await Table.create(page);

    // 点击下一页
    const nextPage = page.locator(".ant-pagination-next");
    await nextPage.click();
    await page.waitForTimeout(300);

    // 重新获取表格
    const count = await table.count();
    expect(count).toBeGreaterThan(0);
  });

  test("分页后绑定行不在视图中", async ({ page }) => {
    const table = await Table.create(page);

    // 绑定第一页的第一行
    const row = table.at(0);
    const boundRow = await row.bind();

    // 验证绑定行存在
    let exists = await boundRow.exists();
    expect(exists).toBe(true);

    // 翻到下一页
    const nextPage = page.locator(".ant-pagination-next");
    await nextPage.click();
    await page.waitForTimeout(300);

    // 绑定行应该不在当前视图中
    exists = await boundRow.exists();
    expect(exists).toBe(false);
  });

  test("分页后访问不存在的绑定行抛 NotFoundError", async ({ page }) => {
    const table = await Table.create(page, undefined, { debugName: "paginated-table" });

    // 绑定第一页的第一行
    const boundRow = await table.at(0).bind();

    // 翻到下一页
    const nextPage = page.locator(".ant-pagination-next");
    await nextPage.click();
    await page.waitForTimeout(300);

    // 访问绑定行应该抛错
    await expect(boundRow.data()).rejects.toThrow(NotFoundError);
  });
});

