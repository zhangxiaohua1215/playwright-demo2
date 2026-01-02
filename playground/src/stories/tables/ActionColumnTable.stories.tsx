import React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { Table, Button, Space, message } from "antd";
import type { ColumnsType } from "antd/es/table";
import { basicUsers, User } from "../../data/mock";

// 操作列定义
const getActionColumns = (): ColumnsType<User> => [
  { title: "姓名", dataIndex: "name", key: "name" },
  { title: "年龄", dataIndex: "age", key: "age" },
  { title: "状态", dataIndex: "status", key: "status" },
  { title: "部门", dataIndex: "department", key: "department" },
  {
    title: "操作",
    key: "action",
    render: (_, record) => (
      <Space size="middle">
        <Button
          type="link"
          size="small"
          onClick={() => message.info(`编辑: ${record.name}`)}
        >
          编辑
        </Button>
        <Button
          type="link"
          size="small"
          danger
          onClick={() => message.warning(`删除: ${record.name}`)}
        >
          删除
        </Button>
      </Space>
    ),
  },
];

// 带操作列的表格组件
const ActionColumnTable: React.FC<{ dataSource: User[] }> = ({ dataSource }) => {
  return (
    <Table
      dataSource={dataSource}
      columns={getActionColumns()}
      pagination={false}
    />
  );
};

const meta: Meta<typeof ActionColumnTable> = {
  title: "Tables/ActionColumnTable",
  component: ActionColumnTable,
  parameters: {
    layout: "padded",
  },
};

export default meta;
type Story = StoryObj<typeof ActionColumnTable>;

// 默认状态
export const Default: Story = {
  args: {
    dataSource: basicUsers,
  },
};

