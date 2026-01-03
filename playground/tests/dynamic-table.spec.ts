/**
 * DynamicTable 场景测试
 * 测试动态数据变化场景
 */

import { test, expect } from "@playwright/test";
import { Table } from "../src/lib/antd-table-playwright";

test.describe("DynamicTable", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/iframe.html?id=tables-dynamictable--default");
  });

  test("动态新增行后 count() 正确", async ({ page }) => {
    const table = await Table.create(page);

    // 记录初始行数
    const initialCount = await table.count();

    // 点击添加按钮
    const addButton = page.locator("button", { hasText: "添加一行" });
    await addButton.click();
    await page.waitForTimeout(300);

    // 验证行数增加
    const newCount = await table.count();
    expect(newCount).toBe(initialCount + 1);
  });

  test("绑定行在动态变化后仍稳定", async ({ page }) => {
    const table = await Table.create(page);

    // 绑定第一行
    const boundRow = await table.at(0).bind();
    const nameBefore = await boundRow.col("姓名").text();

    // 点击添加按钮
    const addButton = page.locator("button", { hasText: "添加一行" });
    await addButton.click();
    await page.waitForTimeout(300);

    // 验证绑定行仍指向原来的数据
    const nameAfter = await boundRow.col("姓名").text();
    expect(nameAfter).toBe(nameBefore);
  });
});

