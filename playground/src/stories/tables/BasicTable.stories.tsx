import React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { Table } from "antd";
import { basicUsers, emptyUsers, singleUser, userColumns } from "../../data/mock";

// 基础表格组件
const BasicTable: React.FC<{ dataSource: typeof basicUsers }> = ({ dataSource }) => {
  return (
    <Table
      dataSource={dataSource}
      columns={userColumns}
      pagination={false}
    />
  );
};

const meta: Meta<typeof BasicTable> = {
  title: "Tables/BasicTable",
  component: BasicTable,
  parameters: {
    layout: "padded",
  },
};

export default meta;
type Story = StoryObj<typeof BasicTable>;

// 默认状态：多行数据
export const Default: Story = {
  args: {
    dataSource: basicUsers,
  },
};

// 空表格
export const Empty: Story = {
  args: {
    dataSource: emptyUsers,
  },
};

// 单行表格
export const SingleRow: Story = {
  args: {
    dataSource: singleUser,
  },
};

