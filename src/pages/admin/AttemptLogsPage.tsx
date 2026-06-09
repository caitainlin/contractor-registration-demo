import { Table, Typography, Tag } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { attemptLogs, getEmployeeById, getSiteById } from '../../mock/data';
import type { AttemptLog } from '../../mock/types';

const { Title } = Typography;

const columns: ColumnsType<AttemptLog> = [
  {
    title: '员工',
    dataIndex: 'employeeId',
    key: 'employee',
    width: 100,
    render: (id: string) => getEmployeeById(id)?.name ?? id,
  },
  { title: '尝试时间', dataIndex: 'time', key: 'time', width: 180 },
  {
    title: '失败原因',
    dataIndex: 'reason',
    key: 'reason',
    render: (reason: string) => (
      <Tag color="error" style={{ whiteSpace: 'normal', lineHeight: '20px' }}>
        {reason}
      </Tag>
    ),
  },
  {
    title: '目标场地',
    dataIndex: 'siteId',
    key: 'site',
    width: 120,
    render: (id?: string) => (id ? (getSiteById(id)?.name ?? id) : '-'),
  },
  {
    title: '尝试位置',
    dataIndex: 'location',
    key: 'location',
    render: (loc?: string) => loc ?? '-',
  },
];

export default function AttemptLogsPage() {
  return (
    <div>
      <Title level={5} style={{ marginBottom: 16 }}>
        失败打卡日志
      </Title>
      <Table
        dataSource={attemptLogs}
        columns={columns}
        rowKey="id"
        pagination={false}
        bordered
        size="middle"
      />
    </div>
  );
}
