import { Table, Typography, Tag } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { sites } from '../../mock/data';
import type { Site } from '../../mock/types';

const { Title } = Typography;

const columns: ColumnsType<Site> = [
  { title: '场地名称', dataIndex: 'name', key: 'name', width: 150 },
  { title: '地址', dataIndex: 'address', key: 'address' },
  {
    title: '打卡半径',
    dataIndex: 'radius',
    key: 'radius',
    width: 120,
    render: (radius: number) => `${radius} 米`,
  },
  {
    title: '坐标',
    key: 'coords',
    width: 180,
    render: (_: unknown, record: Site) => `${record.lat}, ${record.lng}`,
  },
  {
    title: '状态',
    key: 'status',
    width: 100,
    render: () => <Tag color="success">启用</Tag>,
  },
];

export default function SitesPage() {
  return (
    <div>
      <Title level={5} style={{ marginBottom: 16 }}>
        场地管理
      </Title>
      <Table
        dataSource={sites}
        columns={columns}
        rowKey="id"
        pagination={false}
        bordered
        size="middle"
      />
    </div>
  );
}
