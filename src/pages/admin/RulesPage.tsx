import { Table, Typography, Tag } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { punchRules, getSiteById, getAttendanceGroupById } from '../../mock/data';
import type { PunchRule } from '../../mock/types';

const { Title } = Typography;

const columns: ColumnsType<PunchRule> = [
  { title: '规则名称', dataIndex: 'name', key: 'name', width: 180 },
  {
    title: '适用场地',
    dataIndex: 'siteIds',
    key: 'sites',
    render: (siteIds: string[]) =>
      siteIds.map((id) => {
        const site = getSiteById(id);
        return (
          <Tag color="blue" key={id}>
            {site?.name ?? id}
          </Tag>
        );
      }),
  },
  {
    title: '适用考勤组',
    dataIndex: 'attendanceGroupIds',
    key: 'groups',
    render: (groupIds: string[]) =>
      groupIds.map((id) => {
        const group = getAttendanceGroupById(id);
        return (
          <Tag color="purple" key={id}>
            {group?.name ?? id}
          </Tag>
        );
      }),
  },
  {
    title: '允许时段',
    key: 'timeRange',
    width: 200,
    render: (_: unknown, record: PunchRule) =>
      `${record.allowedTimeStart} - ${record.allowedTimeEnd}`,
  },
  {
    title: '最大距离',
    dataIndex: 'maxDistance',
    key: 'maxDistance',
    width: 120,
    render: (d: number) => `${d} 米`,
  },
];

export default function RulesPage() {
  return (
    <div>
      <Title level={5} style={{ marginBottom: 16 }}>
        打卡规则管理
      </Title>
      <Table
        dataSource={punchRules}
        columns={columns}
        rowKey="id"
        pagination={false}
        bordered
        size="middle"
      />
    </div>
  );
}
