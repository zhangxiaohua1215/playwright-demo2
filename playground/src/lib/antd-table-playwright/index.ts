/**
 * antd Table Playwright 测试组件
 *
 * 为 antd Table 提供面向"表格语义"的自动化测试 API，
 * 按行/列/单元格访问数据与执行操作。
 */

// 实体导出
export { Table, RowsQuery, Rows, Row, Column, Cell } from "./entities";
export type { RowCondition, TableOptions } from "./entities";

// 错误导出
export {
  TableQueryError,
  NotFoundError,
  NotUniqueError,
  QueryTrace,
} from "./errors";
export type { TraceStep } from "./errors";

// 诊断工具导出（高级用法）
export { withDiagnostics, ensureUnique } from "./diagnostics";

// 列元数据导出（高级用法）
export type { ColumnMeta, ScanHeaderResult } from "./column-meta";
export { scanHeader, getDataColumns } from "./column-meta";

