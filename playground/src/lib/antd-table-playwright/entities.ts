/**
 * antd Table Playwright 测试组件 - 实体模型
 */

import { Locator, Page } from 'playwright';
import { QueryTrace, NotFoundError } from './errors';
import { withDiagnostics, ensureUnique } from './diagnostics';
import { ColumnMeta, ScanHeaderResult, scanHeader, updateNonDataFlags, getDataColumns } from './column-meta';

// ============================================================================
// RowCondition 类型
// ============================================================================

export type RowCondition = Record<string, string>;

// ============================================================================
// Table Options
// ============================================================================

export interface TableOptions {
  debugName?: string;
}

// ============================================================================
// Cell 实体
// ============================================================================

export class Cell {
  readonly root: Locator;
  readonly trace: QueryTrace;

  constructor(locator: Locator, trace: QueryTrace) {
    this.root = locator;
    this.trace = trace;
  }

  /**
   * 读取单元格文本（使用 innerText）
   */
  async text(): Promise<string> {
    return withDiagnostics(this.root, this.trace, 'text()', async () => {
      return await this.root.innerText();
    });
  }

  /**
   * 点击单元格内的可交互元素
   * @param btnName 可选，指定按钮名称
   */
  async click(btnName?: string): Promise<void> {
    const action = btnName ? `click('${btnName}')` : 'click()';

    if (btnName) {
      // 点击指定按钮
      const btn = this.root.getByText(btnName, { exact: true });
      return withDiagnostics(btn, this.trace, action, async () => {
        await btn.click();
      });
    } else {
      // 点击单元格内的唯一子元素
      const child = this.root.locator(':scope > *');
      return withDiagnostics(child, this.trace, action, async () => {
        await child.click();
      });
    }
  }

  /**
   * 获取单元格子元素的 tooltip 文本
   * @throws TimeoutError 如果 tooltip 未出现
   */
  async tooltip(): Promise<string> {
    // 如果有子元素，hover 子元素；否则 hover 单元格本身
    const hoverTarget = this.root.locator(':scope > *').or(this.root).last();

    return withDiagnostics(hoverTarget, this.trace, 'tooltip()', async () => {
      await hoverTarget.hover();

      // 等待 tooltip 出现
      const page = this.root.page();
      const tooltipLocator = page.locator('.ant-tooltip:visible');

      await tooltipLocator.waitFor({ state: 'visible', timeout: 2000 });
      const text = await tooltipLocator.innerText();
      return text.trim();
    });
  }
}

// ============================================================================
// Column 实体
// ============================================================================

export class Column {
  private readonly rowsLocator: Locator;
  private readonly columnIndex: number;
  readonly trace: QueryTrace;

  constructor(rowsLocator: Locator, columnIndex: number, trace: QueryTrace) {
    this.rowsLocator = rowsLocator;
    this.columnIndex = columnIndex;
    this.trace = trace;
  }

  /**
   * 返回该列的单元格数量
   */
  async count(): Promise<number> {
    return await this.rowsLocator.count();
  }

  /**
   * 返回该列所有单元格的文本数组
   */
  async texts(): Promise<string[]> {
    const rowCount = await this.rowsLocator.count();
    const texts: string[] = [];

    for (let i = 0; i < rowCount; i++) {
      const row = this.rowsLocator.nth(i);
      const cell = row.locator('td').nth(this.columnIndex);
      const text = await cell.innerText();
      texts.push(text.trim());
    }

    return texts;
  }

  /**
   * 返回该列所有单元格的 Cell 数组
   */
  async cells(): Promise<Cell[]> {
    const rowCount = await this.rowsLocator.count();
    const cells: Cell[] = [];

    for (let i = 0; i < rowCount; i++) {
      const row = this.rowsLocator.nth(i);
      const cellLocator = row.locator('td').nth(this.columnIndex);
      const cellTrace = this.trace.append({ type: 'at', index: i });
      cells.push(new Cell(cellLocator, cellTrace));
    }

    return cells;
  }
}

// ============================================================================
// Row 实体
// ============================================================================

export class Row {
  readonly locator: Locator;
  readonly trace: QueryTrace;
  private readonly tableRef: Table;

  constructor(locator: Locator, trace: QueryTrace, tableRef: Table) {
    this.locator = locator;
    this.trace = trace;
    this.tableRef = tableRef;
  }

  /**
   * 获取指定列的单元格
   */
  col(title: string): Cell {
    const meta = this.tableRef.getColumnMeta(title);
    if (!meta) {
      throw new Error(`列 '${title}' 不存在`);
    }

    const cellLocator = this.locator.locator('td').nth(meta.index);
    const cellTrace = this.trace.append({ type: 'col', title });
    return new Cell(cellLocator, cellTrace);
  }

  /**
   * 判断行是否存在
   */
  async exists(): Promise<boolean> {
    const count = await this.locator.count();
    return count > 0;
  }

  /**
   * 操作行级复选框
   * @param selected true 选中，false 取消选中，默认 true
   */
  async select(selected: boolean = true): Promise<void> {
    await ensureUnique(this.locator, this.trace, 'select()');

    const checkbox = this.locator.locator('.ant-checkbox-input');
    if (selected) {
      await checkbox.check();
    } else {
      await checkbox.uncheck();
    }
  }

  /**
   * 点击行使其高亮
   */
  async highlight(): Promise<void> {
    return withDiagnostics(this.locator, this.trace, 'highlight()', async () => {
      await this.locator.click();
    });
  }

  /**
   * 读取行数据
   * @param options.cols 列白名单，若指定则仅返回这些列
   */
  async data(options?: { cols?: string[] }): Promise<Record<string, string>> {
    await ensureUnique(this.locator, this.trace, 'data()');

    // 确保非数据列标记已更新
    await this.tableRef.ensureNonDataFlagsUpdated(this.locator);

    const columns = options?.cols
      ? this.tableRef.getColumnsByTitles(options.cols)
      : getDataColumns(this.tableRef.columns);

    const result: Record<string, string> = {};
    const cells = this.locator.locator('td');

    for (const col of columns) {
      const cell = cells.nth(col.index);
      const text = await cell.innerText();
      result[col.title] = text.trim();
    }

    return result;
  }

  /**
   * 绑定到 data-row-key，返回稳定行
   */
  async bind(): Promise<Row> {
    return withDiagnostics(this.locator, this.trace, 'bind()', async () => {
      const key = await this.locator.getAttribute('data-row-key');
      if (!key) {
        throw new NotFoundError(this.trace, 'bind()');
      }

      const boundLocator = this.tableRef.root.locator(`tbody tr[data-row-key="${key}"]`);
      return new Row(boundLocator, this.trace, this.tableRef);
    });
  }
}

// ============================================================================
// Rows 实体（行集合）
// ============================================================================

export class Rows {
  readonly locator: Locator;
  readonly trace: QueryTrace;
  private readonly tableRef: Table;

  constructor(locator: Locator, trace: QueryTrace, tableRef: Table) {
    this.locator = locator;
    this.trace = trace;
    this.tableRef = tableRef;
  }

  /**
   * 获取指定索引的行（支持负数索引）
   */
  at(index: number): Row {
    const rowTrace = this.trace.append({ type: 'at', index });

    if (index < 0) {
      // 负数索引需要异步计算，这里返回一个延迟计算的 Row
      // 使用 nth(-1) 等效于最后一个
      const rowLocator = this.locator.nth(index);
      return new Row(rowLocator, rowTrace, this.tableRef);
    }

    const rowLocator = this.locator.nth(index);
    return new Row(rowLocator, rowTrace, this.tableRef);
  }

  /**
   * 获取指定列
   */
  col(title: string): Column {
    const meta = this.tableRef.getColumnMeta(title);
    if (!meta) {
      throw new Error(`列 '${title}' 不存在`);
    }

    const colTrace = this.trace.append({ type: 'col', title });
    return new Column(this.locator, meta.index, colTrace);
  }

  /**
   * 返回行数
   */
  async count(): Promise<number> {
    return await this.locator.count();
  }

  /**
   * 判断是否存在匹配行
   */
  async exists(): Promise<boolean> {
    const count = await this.locator.count();
    return count > 0;
  }

  /**
   * 返回 Row 数组
   * @param limit 最多返回的行数
   */
  async rows(limit?: number): Promise<Row[]> {
    const total = await this.locator.count();
    const count = limit !== undefined ? Math.min(limit, total) : total;

    const rows: Row[] = [];
    for (let i = 0; i < count; i++) {
      const rowLocator = this.locator.nth(i);
      const rowTrace = this.trace.append({ type: 'at', index: i });
      rows.push(new Row(rowLocator, rowTrace, this.tableRef));
    }

    return rows;
  }

  /**
   * 返回数据数组
   * @param options.cols 列白名单
   * @param options.limit 最多返回的行数
   */
  async data(options?: { cols?: string[]; limit?: number }): Promise<Array<Record<string, string>>> {
    const total = await this.locator.count();
    const count = options?.limit !== undefined ? Math.min(options.limit, total) : total;

    if (count === 0) {
      return [];
    }

    // 确保非数据列标记已更新（使用第一行）
    const firstRow = this.locator.first();
    await this.tableRef.ensureNonDataFlagsUpdated(firstRow);

    const columns = options?.cols
      ? this.tableRef.getColumnsByTitles(options.cols)
      : getDataColumns(this.tableRef.columns);

    const result: Array<Record<string, string>> = [];

    for (let i = 0; i < count; i++) {
      const row = this.locator.nth(i);
      const cells = row.locator('td');
      const rowData: Record<string, string> = {};

      for (const col of columns) {
        const cell = cells.nth(col.index);
        const text = await cell.innerText();
        rowData[col.title] = text.trim();
      }

      result.push(rowData);
    }

    return result;
  }
}

// ============================================================================
// RowsQuery 实体（查询对象）
// ============================================================================

interface QueryCondition {
  type: 'and' | 'or';
  conditions: RowCondition;
}

export class RowsQuery {
  private readonly tableRef: Table;
  private readonly initialCondition: RowCondition;
  private readonly additionalConditions: QueryCondition[];
  readonly trace: QueryTrace;

  constructor(
    tableRef: Table,
    initialCondition: RowCondition,
    trace: QueryTrace,
    additionalConditions: QueryCondition[] = []
  ) {
    this.tableRef = tableRef;
    this.initialCondition = initialCondition;
    this.additionalConditions = additionalConditions;
    this.trace = trace;
  }

  /**
   * AND 条件组合
   */
  and(cond: RowCondition): RowsQuery {
    const newTrace = this.trace.append({ type: 'and', conditions: cond });
    return new RowsQuery(this.tableRef, this.initialCondition, newTrace, [
      ...this.additionalConditions,
      { type: 'and', conditions: cond },
    ]);
  }

  /**
   * OR 条件组合
   */
  or(cond: RowCondition): RowsQuery {
    const newTrace = this.trace.append({ type: 'or', conditions: cond });
    return new RowsQuery(this.tableRef, this.initialCondition, newTrace, [
      ...this.additionalConditions,
      { type: 'or', conditions: cond },
    ]);
  }

  /**
   * 返回所有匹配行
   */
  all(): Rows {
    const newTrace = this.trace.append({ type: 'all' });
    const locator = this.buildLocator();
    return new Rows(locator, newTrace, this.tableRef);
  }

  /**
   * 返回唯一行（语义要求唯一）
   */
  one(): Row {
    const newTrace = this.trace.append({ type: 'one' });
    const locator = this.buildLocator();
    return new Row(locator, newTrace, this.tableRef);
  }

  /**
   * 返回指定索引的行（支持负数索引）
   */
  at(index: number): Row {
    const newTrace = this.trace.append({ type: 'at', index });
    const locator = this.buildLocator();

    if (index < 0) {
      return new Row(locator.nth(index), newTrace, this.tableRef);
    }
    return new Row(locator.nth(index), newTrace, this.tableRef);
  }

  /**
   * 构建 Locator
   */
  private buildLocator(): Locator {
    const allRows = this.tableRef.root.locator('tbody tr.ant-table-row');

    // 构建筛选条件
    const conditions = [this.initialCondition];
    const orConditions: RowCondition[] = [];

    for (const cond of this.additionalConditions) {
      if (cond.type === 'and') {
        conditions.push(cond.conditions);
      } else {
        orConditions.push(cond.conditions);
      }
    }

    // 使用 filter 进行行筛选
    let result = allRows.filter({
      has: this.buildConditionLocator(conditions[0]),
    });

    // 添加 AND 条件
    for (let i = 1; i < conditions.length; i++) {
      result = result.filter({
        has: this.buildConditionLocator(conditions[i]),
      });
    }

    // OR 条件需要特殊处理
    if (orConditions.length > 0) {
      // 使用 locator.or() 组合 OR 条件
      // 策略：原条件结果 OR 每个 OR 条件的结果
      for (const orCond of orConditions) {
        const orFilter = allRows.filter({
          has: this.buildConditionLocator(orCond),
        });
        result = result.or(orFilter);
      }
    }

    return result;
  }

  /**
   * 为条件构建 Locator
   */
  private buildConditionLocator(cond: RowCondition): Locator {
    const page = this.tableRef.root.page();
    let locator: Locator | null = null;

    for (const [title, value] of Object.entries(cond)) {
      const meta = this.tableRef.getColumnMeta(title);
      if (!meta) {
        throw new Error(`列 '${title}' 不存在`);
      }

      // 构建 :has(td:nth-child(N):text-is("value")) 形式的选择器
      // nth-child 是 1-based
      const cellIndex = meta.index + 1;
      const cellLocator = page.locator(`td:nth-child(${cellIndex})`, {
        hasText: new RegExp(`^${escapeRegex(value)}$`),
      });

      if (!locator) {
        locator = cellLocator;
      } else {
        // 多列条件：需要同时满足
        locator = locator.and(cellLocator);
      }
    }

    return locator!;
  }
}

// ============================================================================
// Table 实体（入口）
// ============================================================================

export class Table {
  readonly root: Locator;
  readonly columns: ColumnMeta[];
  readonly titleToMeta: Map<string, ColumnMeta>;
  readonly trace: QueryTrace;
  private nonDataFlagsUpdated = false;

  private constructor(root: Locator, headerResult: ScanHeaderResult, debugName?: string) {
    this.root = root;
    this.columns = headerResult.columns;
    this.titleToMeta = headerResult.titleToMeta;
    this.trace = new QueryTrace([{ type: 'table', name: debugName }]);
  }

  /**
   * 异步工厂创建 Table
   */
  static async create(page: Page, selector?: string | Locator, options?: TableOptions): Promise<Table> {
    let root: Locator;

    if (!selector) {
      root = page.locator('.ant-table');
    } else if (typeof selector === 'string') {
      root = page.locator(selector);
    } else {
      root = selector;
    }

    // 等待表格出现
    await root.waitFor({ state: 'visible' });

    // 扫描表头
    const headerResult = await scanHeader(root);

    return new Table(root, headerResult, options?.debugName);
  }

  /**
   * 获取列元数据
   */
  getColumnMeta(title: string): ColumnMeta | undefined {
    return this.titleToMeta.get(title);
  }

  /**
   * 根据标题列表获取列元数据
   */
  getColumnsByTitles(titles: string[]): ColumnMeta[] {
    return titles.map((title) => this.titleToMeta.get(title)).filter((meta): meta is ColumnMeta => meta !== undefined);
  }

  /**
   * 确保非数据列标记已更新
   */
  async ensureNonDataFlagsUpdated(rowLocator: Locator): Promise<void> {
    if (this.nonDataFlagsUpdated) return;
    await updateNonDataFlags(this.columns, rowLocator);
    this.nonDataFlagsUpdated = true;
  }

  // -------------------------------------------------------------------------
  // 同步方法（构造）
  // -------------------------------------------------------------------------

  /**
   * 条件查询
   */
  where(cond: RowCondition): RowsQuery {
    const queryTrace = this.trace.append({ type: 'where', conditions: cond });
    return new RowsQuery(this, cond, queryTrace);
  }

  /**
   * 通过索引获取行（支持负数索引）
   */
  at(index: number): Row {
    const rowTrace = this.trace.append({ type: 'at', index });
    const allRows = this.root.locator('tbody tr.ant-table-row');
    return new Row(allRows.nth(index), rowTrace, this);
  }

  /**
   * 获取所有行
   */
  allRows(): Rows {
    const rowsTrace = this.trace.append({ type: 'allRows' });
    const allRows = this.root.locator('tbody tr.ant-table-row');
    return new Rows(allRows, rowsTrace, this);
  }

  // -------------------------------------------------------------------------
  // 异步方法（访问）
  // -------------------------------------------------------------------------

  /**
   * 返回表格总行数
   */
  async count(): Promise<number> {
    const allRows = this.root.locator('tbody tr.ant-table-row');
    return await allRows.count();
  }

  /**
   * 判断表格是否为空
   */
  async isEmpty(): Promise<boolean> {
    const count = await this.count();
    return count === 0;
  }
}

// ============================================================================
// 工具函数
// ============================================================================

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
