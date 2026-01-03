/**
 * antd Table Playwright 测试组件 - 诊断策略工具函数
 */

import { Locator, errors } from 'playwright';
import { QueryTrace, NotFoundError, NotUniqueError } from './errors';

// ============================================================================
// extractStrictViolationCount
// ============================================================================

/**
 * 从 strict mode violation 错误信息中提取匹配数量
 * Playwright 错误格式: "strict mode violation: locator('...') resolved to N elements"
 */
export function extractStrictViolationCount(e: unknown): number | null {
  if (!(e instanceof Error)) return null;
  const match = e.message.match(/resolved to (\d+) elements/);
  if (match) {
    return parseInt(match[1], 10);
  }
  return null;
}

// ============================================================================
// withDiagnostics（失败后诊断策略）
// ============================================================================

/**
 * 对会自然等待的动作类操作，采用失败后诊断策略
 * 成功路径不增加额外探测，失败后诊断并抛出正确错误类型
 */
export async function withDiagnostics<T>(
  locator: Locator,
  trace: QueryTrace,
  action: string,
  fn: () => Promise<T>
): Promise<T> {
  try {
    return await fn();
  } catch (e) {
    // 超时错误：需要调用 count 诊断
    if (e instanceof errors.TimeoutError) {
      const count = await locator.count();
      if (count === 0) {
        throw new NotFoundError(trace, action, e);
      }
      // count >= 1 但超时：原错误透传（如被遮挡、不可点击等）
      throw e;
    }

    // strict mode violation：从错误信息提取匹配数量
    const strictMatch = extractStrictViolationCount(e);
    if (strictMatch !== null) {
      if (strictMatch === 0) {
        throw new NotFoundError(trace, action, e as Error);
      }
      // 直接使用提取的数量，无需额外 count 调用
      throw new NotUniqueError(trace, action, strictMatch, e as Error);
    }

    // 其他错误：原错误透传
    throw e;
  }
}

// ============================================================================
// ensureUnique（先判唯一性策略）
// ============================================================================

/**
 * 对不会自然失败的 evaluate 类方法，先检查唯一性
 */
export async function ensureUnique(locator: Locator, trace: QueryTrace, action: string): Promise<void> {
  const count = await locator.count();
  if (count === 0) {
    throw new NotFoundError(trace, action);
  }
  if (count > 1) {
    throw new NotUniqueError(trace, action, count);
  }
}
