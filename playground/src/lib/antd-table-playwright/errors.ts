/**
 * antd Table Playwright 测试组件 - 错误模型
 */

// ============================================================================
// TraceStep 类型定义
// ============================================================================

export type TraceStep =
    | { type: "table"; name?: string }
    | { type: "where"; conditions: Record<string, string> }
    | { type: "and"; conditions: Record<string, string> }
    | { type: "or"; conditions: Record<string, string> }
    | { type: "at"; index: number }
    | { type: "one" }
    | { type: "all" }
    | { type: "col"; title: string }
    | { type: "allRows" };

// ============================================================================
// QueryTrace 类
// ============================================================================

export class QueryTrace {
    private steps: TraceStep[];

    constructor(steps: TraceStep[] = []) {
        this.steps = steps;
    }

    /**
     * 追加一个步骤，返回新的 QueryTrace（不可变）
     */
    append(step: TraceStep): QueryTrace {
        return new QueryTrace([...this.steps, step]);
    }

    /**
     * 渲染为可读字符串
     */
    render(): string {
        return this.steps
            .map((step) => {
                switch (step.type) {
                    case "table":
                        return step.name ? `Table(${step.name})` : "Table";
                    case "where":
                        return `where(${this.formatConditions(step.conditions)})`;
                    case "and":
                        return `and(${this.formatConditions(step.conditions)})`;
                    case "or":
                        return `or(${this.formatConditions(step.conditions)})`;
                    case "at":
                        return `at(${step.index})`;
                    case "one":
                        return "one()";
                    case "all":
                        return "all()";
                    case "col":
                        return `col('${step.title}')`;
                    case "allRows":
                        return "allRows()";
                }
            })
            .join(" -> ");
    }

    private formatConditions(conditions: Record<string, string>): string {
        return Object.entries(conditions)
            .map(([k, v]) => `${k}='${v}'`)
            .join(", ");
    }
}

// ============================================================================
// 错误基类
// ============================================================================

export class TableQueryError extends Error {
    readonly trace: QueryTrace;
    readonly action: string;
    readonly cause?: Error;

    constructor(
        message: string,
        trace: QueryTrace,
        action: string,
        cause?: Error
    ) {
        super(message);
        this.name = "TableQueryError";
        this.trace = trace;
        this.action = action;
        this.cause = cause;

        // 保持正确的原型链
        Object.setPrototypeOf(this, new.target.prototype);
    }

    protected static formatMessage(
        description: string,
        trace: QueryTrace,
        action: string
    ): string {
        return `${description}\n  查询路径: ${trace.render()}\n  操作: ${action}`;
    }
}

// ============================================================================
// NotFoundError
// ============================================================================

export class NotFoundError extends TableQueryError {
    readonly timeoutMs?: number;

    constructor(
        trace: QueryTrace,
        action: string,
        cause?: Error,
        timeoutMs?: number
    ) {
        const msg = TableQueryError.formatMessage(
            "未匹配到任何元素（期望 1 个）",
            trace,
            action
        );
        super(msg, trace, action, cause);
        this.name = "NotFoundError";
        this.timeoutMs = timeoutMs;
    }
}

// ============================================================================
// NotUniqueError
// ============================================================================

export class NotUniqueError extends TableQueryError {
    readonly matchedCount: number;

    constructor(
        trace: QueryTrace,
        action: string,
        matchedCount: number,
        cause?: Error
    ) {
        const msg = TableQueryError.formatMessage(
            `匹配到多个元素（期望 1 个，实际 ${matchedCount} 个）`,
            trace,
            action
        );
        super(msg, trace, action, cause);
        this.name = "NotUniqueError";
        this.matchedCount = matchedCount;
    }
}

