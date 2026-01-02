import React, { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { Table } from "antd";
import { basicUsers, userColumns, User } from "../../data/mock";

// 可选择行的表格组件
const SelectableTable: React.FC<{ dataSource: User[] }> = ({ dataSource }) => {
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);

  const rowSelection = {
    selectedRowKeys,
    onChange: (newSelectedRowKeys: React.Key[]) => {
      setSelectedRowKeys(newSelectedRowKeys);
    },
  };

  return (
    <div>
      <div style={{ marginBottom: 16 }}>
        已选择 {selectedRowKeys.length} 项
      </div>
      <Table
        rowSelection={rowSelection}
        dataSource={dataSource}
        columns={userColumns}
        pagination={false}
      />
    </div>
  );
};

const meta: Meta<typeof SelectableTable> = {
  title: "Tables/SelectableTable",
  component: SelectableTable,
  parameters: {
    layout: "padded",
  },
};

export default meta;
type Story = StoryObj<typeof SelectableTable>;

// 默认状态
export const Default: Story = {
  args: {
    dataSource: [{
      "key": "1",
      "name": "张三三",
      "age": 28,
      "status": "启用",
      "department": "技术部"
    }, {
      "key": "2",
      "name": "李四",
      "age": 32,
      "status": "禁用",
      "department": "产品部"
    }, {
      "key": "3",
      "name": "王五",
      "age": 24,
      "status": "启用",
      "department": "设计部"
    }],
  },
};

