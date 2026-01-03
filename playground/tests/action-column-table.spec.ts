/**
 * ActionColumnTable 场景测试
 * 测试 Cell.click()、非数据列策略
 */

import { test, expect } from "@playwright/test";
import { Table } from "../src/lib/antd-table-playwright";

test.describe("ActionColumnTable", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/iframe.html?id=tables-actioncolumntable--default");
  });

  test("Cell.click('编辑') 点击指定按钮", async ({ page }) => {
    const table = await Table.create(page);
    const row = table.at(0);

    // 点击编辑按钮
    await row.col("操作").click("编辑");

    // 验证 message 提示出现
    const message = page.locator(".ant-message");
    await expect(message).toContainText("编辑");
  });

  test("Cell.click('删除') 点击指定按钮", async ({ page }) => {
    const table = await Table.create(page);
    const row = table.at(0);

    // 点击删除按钮
    await row.col("操作").click("删除");

    // 验证 message 提示出现
    const message = page.locator(".ant-message");
    await expect(message).toContainText("删除");
  });

  test("非数据列策略：data() 自动排除操作列", async ({ page }) => {
    const table = await Table.create(page);
    const row = table.at(0);

    // 不指定 cols，应自动排除操作列
    const data = await row.data();

    // 验证不包含操作列
    expect(data).not.toHaveProperty("操作");

    // 验证包含数据列
    expect(data).toHaveProperty("姓名");
    expect(data).toHaveProperty("状态");
  });

  test("data({ cols }) 白名单可强制包含操作列", async ({ page }) => {
    const table = await Table.create(page);
    const row = table.at(0);

    // 指定 cols 包含操作列
    const data = await row.data({ cols: ["姓名", "操作"] });

    // 验证包含操作列（虽然内容可能是按钮文本）
    expect(data).toHaveProperty("操作");
    expect(data).toHaveProperty("姓名");
  });

  test("遍历行点击编辑按钮", async ({ page }) => {
    const table = await Table.create(page);
    const rows = await table.allRows().rows(2);

    for (const row of rows) {
      await row.col("操作").click("编辑");
      // 等待 message 消失
      await page.waitForTimeout(500);
    }
  });
});

