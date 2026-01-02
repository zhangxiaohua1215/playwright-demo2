import React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { Table } from "antd";
import { duplicateStatusUsers, userColumns, User } from "../../data/mock";

// 重复数据表格组件
// 用于测试 where({ 状态: '启用' }).one() 会抛出 NotUniqueError 的场景
const DuplicateDataTable: React.FC<{ dataSource: User[] }> = ({ dataSource }) => {
  return (
    <Table
      dataSource={dataSource}
      columns={userColumns}
      pagination={false}
      rowKey="key"
    />
  );
};

const meta: Meta<typeof DuplicateDataTable> = {
  title: "Tables/DuplicateDataTable",
  component: DuplicateDataTable,
  parameters: {
    layout: "padded",
  },
};

export default meta;
type Story = StoryObj<typeof DuplicateDataTable>;

// 默认状态：多行状态为"启用"
export const Default: Story = {
  args: {
    dataSource: duplicateStatusUsers,
  },
};

