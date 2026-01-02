import React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { Table } from "antd";
import { basicUsers, userColumns, User } from "../../data/mock";

// 带 data-row-key 的表格组件
// antD Table 默认会将 rowKey 作为 data-row-key 添加到每行 tr 上
const RowKeyTable: React.FC<{ dataSource: User[] }> = ({ dataSource }) => {
  return (
    <Table
      dataSource={dataSource}
      columns={userColumns}
      pagination={false}
      rowKey="key" // 显式指定 rowKey，antD 会自动添加 data-row-key 属性
    />
  );
};

const meta: Meta<typeof RowKeyTable> = {
  title: "Tables/RowKeyTable",
  component: RowKeyTable,
  parameters: {
    layout: "padded",
  },
};

export default meta;
type Story = StoryObj<typeof RowKeyTable>;

// 默认状态：每行都有 data-row-key 属性
export const Default: Story = {
  args: {
    dataSource: basicUsers,
  },
};

