import React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { Table } from "antd";
import type { ColumnsType } from "antd/es/table";
import { basicUsers, User } from "../../data/mock";

// 可排序列定义
const sortableColumns: ColumnsType<User> = [
  {
    title: "姓名",
    dataIndex: "name",
    key: "name",
    sorter: (a, b) => a.name.localeCompare(b.name),
  },
  {
    title: "年龄",
    dataIndex: "age",
    key: "age",
    sorter: (a, b) => a.age - b.age,
    defaultSortOrder: "ascend",
  },
  {
    title: "状态",
    dataIndex: "status",
    key: "status",
    sorter: (a, b) => a.status.localeCompare(b.status),
  },
  {
    title: "部门",
    dataIndex: "department",
    key: "department",
    sorter: (a, b) => a.department.localeCompare(b.department),
  },
];

// 可排序表格组件
const SortableTable: React.FC<{ dataSource: User[] }> = ({ dataSource }) => {
  return (
    <Table
      dataSource={dataSource}
      columns={sortableColumns}
      pagination={false}
    />
  );
};

const meta: Meta<typeof SortableTable> = {
  title: "Tables/SortableTable",
  component: SortableTable,
  parameters: {
    layout: "padded",
  },
};

export default meta;
type Story = StoryObj<typeof SortableTable>;

// 默认状态
export const Default: Story = {
  args: {
    dataSource: basicUsers,
  },
};

