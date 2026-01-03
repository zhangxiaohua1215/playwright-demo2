/**
 * SelectableTable 场景测试
 * 测试 Row.select() 选中/取消选中行复选框
 */

import { test, expect } from "@playwright/test";
import { Table } from "../src/lib/antd-table-playwright";

test.describe("SelectableTable", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/iframe.html?id=tables-selectabletable--default");
  });

  test("Row.select() 选中行复选框", async ({ page }) => {
    const table = await Table.create(page);
    const row = table.at(0);

    // 选中
    await row.select();

    // 验证选中状态
    const checkbox = row.locator.locator(".ant-checkbox-input");
    await expect(checkbox).toBeChecked();
  });

  test("Row.select(false) 取消选中", async ({ page }) => {
    const table = await Table.create(page);
    const row = table.at(0);

    // 先选中
    await row.select();

    // 取消选中
    await row.select(false);

    // 验证未选中状态
    const checkbox = row.locator.locator(".ant-checkbox-input");
    await expect(checkbox).not.toBeChecked();
  });

  test("选中多行", async ({ page }) => {
    const table = await Table.create(page);

    // 选中前两行
    await table.at(0).select();
    await table.at(1).select();

    // 验证页面显示已选择数量
    const selectedText = page.locator("text=已选择 2 项");
    await expect(selectedText).toBeVisible();
  });
});

