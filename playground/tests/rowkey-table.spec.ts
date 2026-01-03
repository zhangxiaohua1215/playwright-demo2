/**
 * RowKeyTable 场景测试
 * 测试 Row.bind() 基于 data-row-key 绑定稳定行
 */

import { test, expect } from "@playwright/test";
import { Table } from "../src/lib/antd-table-playwright";

test.describe("RowKeyTable", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/iframe.html?id=tables-rowkeytable--default");
  });

  test("Row.bind() 读取 data-row-key 返回稳定行", async ({ page }) => {
    const table = await Table.create(page);

    // 获取第一行并绑定
    const row = table.at(0);
    const boundRow = await row.bind();

    // 验证绑定行存在
    const exists = await boundRow.exists();
    expect(exists).toBe(true);

    // 验证能正确读取数据
    const name = await boundRow.col("姓名").text();
    expect(name).toBeTruthy();
  });

  test("绑定行后按 key 定位", async ({ page }) => {
    const table = await Table.create(page);

    // 获取张三的行并绑定
    const row = table.where({ 姓名: "张三" }).one();
    const boundRow = await row.bind();

    // 读取绑定行的数据
    const data = await boundRow.data({ cols: ["姓名"] });
    expect(data["姓名"]).toBe("张三");
  });
});

