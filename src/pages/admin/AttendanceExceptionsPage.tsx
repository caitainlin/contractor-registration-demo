import { Table, Typography, Tag } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { attendanceExceptions, getEmployeeById } from '../../mock/data';
import type { AttendanceException } from '../../mock/types';

const { Title } = Typography;

const typeMap: Record<string, { label: string; color: string }> = {
  late: { label: '迟到', color: 'orange' },
  early: { label: '早退', color: 'gold' },
  missing: { label: '缺卡', color: 'red' },
  overtime: { label: '加班', color: 'blue' },
};

const columns: ColumnsType<AttendanceException> = [
  {
    title: '员工',
    dataIndex: 'employeeId',
    key: 'employee',
    width: 100,
    render: (id: string) => getEmployeeById(id)?.name ?? id,
  },
  { title: '日期', dataIndex: 'date', key: 'date', width: 120 },
  {
    title: '异常类型',
    dataIndex: 'type',
    key: 'type',
    width: 100,
    render: (type: string) => {
      const m = typeMap[type];
      return <Tag color={m?.color}>{m?.label ?? type}</Tag>;
    },
  },
  { title: '说明', dataIndex: 'description', key: 'description' },
];

export default function AttendanceExceptionsPage() {
  return (
    <div>
      <Title level={5} style={{ marginBottom: 16 }}>
        异常考勤
      </Title>
      <Table
        dataSource={attendanceExceptions}
        columns={columns}
        rowKey="id"
        pagination={false}
        bordered
        size="middle"
      />
    </div>
  );
}
