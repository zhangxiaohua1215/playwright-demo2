import React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { Table, Tooltip } from "antd";
import type { ColumnsType } from "antd/es/table";
import { longTextUsers, User } from "../../data/mock";

// 带 Tooltip 的列定义
const tooltipColumns: ColumnsType<User> = [
  { title: "姓名", dataIndex: "name", key: "name" },
  { title: "年龄", dataIndex: "age", key: "age" },
  { title: "状态", dataIndex: "status", key: "status" },
  { title: "部门", dataIndex: "department", key: "department" },
  {
    title: "邮箱",
    dataIndex: "email",
    key: "email",
    width: 150,
    ellipsis: {
      showTitle: false,
    },
    render: (email: string) => (
      <Tooltip placement="topLeft" title={email}>
        {email}
      </Tooltip>
    ),
  },
];

// 带 Tooltip 的表格组件
const TooltipCellTable: React.FC<{ dataSource: User[] }> = ({ dataSource }) => {
  return (
    <Table
      dataSource={dataSource}
      columns={tooltipColumns}
      pagination={false}
    />
  );
};

const meta: Meta<typeof TooltipCellTable> = {
  title: "Tables/TooltipCellTable",
  component: TooltipCellTable,
  parameters: {
    layout: "padded",
  },
};

export default meta;
type Story = StoryObj<typeof TooltipCellTable>;

// 默认状态
export const Default: Story = {
  args: {
    dataSource: longTextUsers,
  },
};

