// 用户数据 - 基础测试数据
export interface User {
    key: string;
    name: string;
    age: number;
    status: "启用" | "禁用";
    department: string;
    email?: string;
}

// 基础用户数据（3行）
export const basicUsers: User[] = [
    { key: "1", name: "张三", age: 28, status: "启用", department: "技术部" },
    { key: "2", name: "李四", age: 32, status: "禁用", department: "产品部" },
    { key: "3", name: "王五", age: 24, status: "启用", department: "设计部" },
];

// 单行数据
export const singleUser: User[] = [
    { key: "1", name: "张三", age: 28, status: "启用", department: "技术部" },
];

// 空数据
export const emptyUsers: User[] = [];

// 大量数据（用于分页测试，20条）
export const manyUsers: User[] = [
    { key: "1", name: "张三", age: 28, status: "启用", department: "技术部" },
    { key: "2", name: "李四", age: 32, status: "禁用", department: "产品部" },
    { key: "3", name: "王五", age: 24, status: "启用", department: "设计部" },
    { key: "4", name: "赵六", age: 35, status: "启用", department: "技术部" },
    { key: "5", name: "钱七", age: 29, status: "禁用", department: "市场部" },
    { key: "6", name: "孙八", age: 31, status: "启用", department: "人事部" },
    { key: "7", name: "周九", age: 27, status: "启用", department: "财务部" },
    { key: "8", name: "吴十", age: 33, status: "禁用", department: "技术部" },
    { key: "9", name: "郑一", age: 26, status: "启用", department: "产品部" },
    { key: "10", name: "陈二", age: 30, status: "启用", department: "设计部" },
    { key: "11", name: "林三", age: 34, status: "禁用", department: "技术部" },
    { key: "12", name: "黄四", age: 25, status: "启用", department: "市场部" },
    { key: "13", name: "刘五", age: 36, status: "启用", department: "人事部" },
    { key: "14", name: "杨六", age: 28, status: "禁用", department: "财务部" },
    { key: "15", name: "何七", age: 31, status: "启用", department: "技术部" },
    { key: "16", name: "马八", age: 29, status: "启用", department: "产品部" },
    { key: "17", name: "朱九", age: 32, status: "禁用", department: "设计部" },
    { key: "18", name: "胡十", age: 27, status: "启用", department: "市场部" },
    { key: "19", name: "高一", age: 33, status: "启用", department: "人事部" },
    { key: "20", name: "郭二", age: 30, status: "禁用", department: "财务部" },
];

// 重复状态数据（多个"启用"状态，用于测试 NotUniqueError）
export const duplicateStatusUsers: User[] = [
    { key: "1", name: "张三", age: 28, status: "启用", department: "技术部" },
    { key: "2", name: "李四", age: 32, status: "启用", department: "产品部" },
    { key: "3", name: "王五", age: 24, status: "启用", department: "设计部" },
    { key: "4", name: "赵六", age: 35, status: "禁用", department: "技术部" },
];

// 超长文本数据（用于 Tooltip 测试）
export const longTextUsers: User[] = [
    {
        key: "1",
        name: "张三",
        age: 28,
        status: "启用",
        department: "技术部",
        email: "zhangsan.very.long.email.address@example.company.com",
    },
    {
        key: "2",
        name: "李四",
        age: 32,
        status: "禁用",
        department: "产品部",
        email: "lisi.another.extremely.long.email@example.organization.net",
    },
];

// 表格列定义
export const userColumns = [
    { title: "姓名", dataIndex: "name", key: "name" },
    { title: "年龄", dataIndex: "age", key: "age" },
    { title: "状态", dataIndex: "status", key: "status" },
    { title: "部门", dataIndex: "department", key: "department" },
];

// 带邮箱的列定义
export const userColumnsWithEmail = [
    ...userColumns,
    { title: "邮箱", dataIndex: "email", key: "email" },
];

