import React, { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { Table, Button, Space } from "antd";
import { userColumns, User } from "../../data/mock";

// 初始数据
const initialData: User[] = [
  { key: "1", name: "张三", age: 28, status: "启用", department: "技术部" },
  { key: "2", name: "李四", age: 32, status: "禁用", department: "产品部" },
];

// 动态表格组件
const DynamicTable: React.FC = () => {
  const [dataSource, setDataSource] = useState<User[]>(initialData);
  const [nextKey, setNextKey] = useState(3);

  const handleAdd = () => {
    const newUser: User = {
      key: String(nextKey),
      name: `新用户${nextKey}`,
      age: 25 + nextKey,
      status: nextKey % 2 === 0 ? "禁用" : "启用",
      department: "技术部",
    };
    setDataSource([...dataSource, newUser]);
    setNextKey(nextKey + 1);
  };

  const handleDelete = (key: string) => {
    setDataSource(dataSource.filter((item) => item.key !== key));
  };

  const handleReset = () => {
    setDataSource(initialData);
    setNextKey(3);
  };

  const columnsWithAction = [
    ...userColumns,
    {
      title: "操作",
      key: "action",
      render: (_: unknown, record: User) => (
        <Button
          type="link"
          size="small"
          danger
          onClick={() => handleDelete(record.key)}
        >
          删除
        </Button>
      ),
    },
  ];

  return (
    <div>
      <Space style={{ marginBottom: 16 }}>
        <Button type="primary" onClick={handleAdd}>
          添加一行
        </Button>
        <Button onClick={handleReset}>重置</Button>
      </Space>
      <Table
        dataSource={dataSource}
        columns={columnsWithAction}
        pagination={false}
        rowKey="key"
      />
    </div>
  );
};

const meta: Meta<typeof DynamicTable> = {
  title: "Tables/DynamicTable",
  component: DynamicTable,
  parameters: {
    layout: "padded",
  },
};

export default meta;
type Story = StoryObj<typeof DynamicTable>;

// 默认状态
export const Default: Story = {};

