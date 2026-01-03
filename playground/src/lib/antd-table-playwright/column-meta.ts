/**
 * antd Table Playwright 测试组件 - 列结构缓存
 */

import { Locator } from 'playwright';

// ============================================================================
// ColumnMeta 类型
// ============================================================================

export interface ColumnMeta {
  title: string;
  index: number;
  flags: {
    nonDataByHeader?: boolean;
    nonDataByCells?: boolean;
  };
}

// ============================================================================
// 非数据列标题启发式模式
// ============================================================================

const NON_DATA_HEADER_PATTERNS = ['操作', 'action', 'Action', 'Actions'];

/**
 * 基于表头标题判断是否为非数据列
 */
function isNonDataByHeader(title: string): boolean {
  return NON_DATA_HEADER_PATTERNS.some(
    (pattern) => title.includes(pattern) || title.toLowerCase() === pattern.toLowerCase()
  );
}

// ============================================================================
// scanHeader
// ============================================================================

export interface ScanHeaderResult {
  columns: ColumnMeta[];
  titleToMeta: Map<string, ColumnMeta>;
}

/**
 * 扫描表头构建列结构缓存
 * @param tableRoot 表格根 Locator
 * @returns 列元数据数组和标题到元数据的映射
 */
export async function scanHeader(tableRoot: Locator): Promise<ScanHeaderResult> {
  // 获取所有表头单元格
  const headerCells = tableRoot.locator('thead th');
  const count = await headerCells.count();

  const columns: ColumnMeta[] = [];
  const titleToMeta = new Map<string, ColumnMeta>();

  for (let i = 0; i < count; i++) {
    const cell = headerCells.nth(i);
    const title = (await cell.innerText()).trim();

    // 跳过空标题（如选择列）
    if (!title) continue;

    const meta: ColumnMeta = {
      title,
      index: i,
      flags: {
        nonDataByHeader: isNonDataByHeader(title),
      },
    };

    columns.push(meta);
    titleToMeta.set(title, meta);
  }

  return { columns, titleToMeta };
}

// ============================================================================
// 懒加载非数据列识别
// ============================================================================

const NON_DATA_CELL_SELECTORS = [
  'input',
  'select',
  'button',
  'a[href]',
  'img',
  'svg',
  '.ant-btn',
  '.ant-checkbox',
  '.ant-radio',
  '.ant-switch',
];

/**
 * 基于单元格内容检测是否为非数据列
 * @param cell 单元格 Locator
 * @returns 是否包含交互控件或图标
 */
export async function detectNonDataByCells(cell: Locator): Promise<boolean> {
  for (const selector of NON_DATA_CELL_SELECTORS) {
    const count = await cell.locator(selector).count();
    if (count > 0) {
      return true;
    }
  }
  return false;
}

/**
 * 更新列的非数据标记（懒加载识别）
 * @param columns 列元数据数组
 * @param rowLocator 某一行的 Locator
 */
export async function updateNonDataFlags(columns: ColumnMeta[], rowLocator: Locator): Promise<void> {
  const cells = rowLocator.locator('td');

  for (const meta of columns) {
    // 如果已经被表头标记为非数据列，跳过
    if (meta.flags.nonDataByHeader) continue;
    // 如果已经做过懒加载检测，跳过
    if (meta.flags.nonDataByCells !== undefined) continue;

    const cell = cells.nth(meta.index);
    meta.flags.nonDataByCells = await detectNonDataByCells(cell);
  }
}

/**
 * 获取数据列列表（排除非数据列）
 */
export function getDataColumns(columns: ColumnMeta[]): ColumnMeta[] {
  return columns.filter((col) => !col.flags.nonDataByHeader && !col.flags.nonDataByCells);
}
