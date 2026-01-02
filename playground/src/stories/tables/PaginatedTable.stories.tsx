import React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { Table } from "antd";
import { manyUsers, userColumns } from "../../data/mock";

// 分页表格组件
const PaginatedTable: React.FC<{
  dataSource: typeof manyUsers;
  pageSize?: number;
}> = ({ dataSource, pageSize = 5 }) => {
  return (
    <Table
      dataSource={dataSource}
      columns={userColumns}
      pagination={{
        pageSize,
        showSizeChanger: false,
        showTotal: (total) => `共 ${total} 条`,
      }}
    />
  );
};

const meta: Meta<typeof PaginatedTable> = {
  title: "Tables/PaginatedTable",
  component: PaginatedTable,
  parameters: {
    layout: "padded",
  },
};

export default meta;
type Story = StoryObj<typeof PaginatedTable>;

// 默认分页：每页 5 条
export const Default: Story = {
  args: {
    dataSource: manyUsers,
    pageSize: 5,
  },
};

// 每页 10 条
export const PageSize10: Story = {
  args: {
    dataSource: manyUsers,
    pageSize: 10,
  },
};

