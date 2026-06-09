import { Table, Typography, Tag, Select } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useState } from 'react';
import { punchRecords, getEmployeeById, getSiteById, employees } from '../../mock/data';
import type { PunchRecord } from '../../mock/types';

const { Title } = Typography;

const columns: ColumnsType<PunchRecord> = [
  {
    title: '员工',
    dataIndex: 'employeeId',
    key: 'employee',
    width: 100,
    render: (id: string) => getEmployeeById(id)?.name ?? id,
  },
  {
    title: '类型',
    dataIndex: 'type',
    key: 'type',
    width: 80,
    render: (type: string) => (
      <Tag color={type === 'in' ? 'blue' : 'green'}>
        {type === 'in' ? '上班' : '下班'}
      </Tag>
    ),
  },
  { title: '打卡时间', dataIndex: 'time', key: 'time', width: 180 },
  {
    title: '场地',
    dataIndex: 'siteId',
    key: 'site',
    width: 120,
    render: (id: string) => getSiteById(id)?.name ?? id,
  },
  { title: '位置', dataIndex: 'location', key: 'location' },
  { title: '设备信息', dataIndex: 'deviceInfo', key: 'device', width: 200 },
];

export default function RecordsPage() {
  const [filterEmp, setFilterEmp] = useState<string | undefined>();

  const filtered = filterEmp
    ? punchRecords.filter((r) => r.employeeId === filterEmp)
    : punchRecords;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <Title level={5} style={{ marginBottom: 0 }}>
          打卡记录
        </Title>
        <Select
          allowClear
          placeholder="按员工筛选"
          style={{ width: 180 }}
          value={filterEmp}
          onChange={setFilterEmp}
          options={employees.map((e) => ({ label: e.name, value: e.id }))}
        />
      </div>
      <Table
        dataSource={filtered}
        columns={columns}
        rowKey="id"
        pagination={{ pageSize: 10 }}
        bordered
        size="middle"
      />
    </div>
  );
}
