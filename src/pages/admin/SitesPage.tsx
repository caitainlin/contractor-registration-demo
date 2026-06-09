import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Table,
  Typography,
  Tag,
  Button,
  Input,
  Select,
  Space,
  Popconfirm,
  message,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { PlusOutlined } from '@ant-design/icons';
import type { Site, SiteStatus } from '../../mock/types';
import { getSites, toggleSiteStatus } from '../../utils/siteStorage';

const { Title } = Typography;

export default function SitesPage() {
  const navigate = useNavigate();
  const [sites, setSites] = useState<Site[]>(getSites);
  const [filterName, setFilterName] = useState('');
  const [filterStatus, setFilterStatus] = useState<SiteStatus | ''>('');

  const filteredSites = useMemo(() => {
    return sites.filter((site) => {
      if (filterName && !site.name.includes(filterName)) return false;
      if (filterStatus && site.status !== filterStatus) return false;
      return true;
    });
  }, [sites, filterName, filterStatus]);

  const handleToggleStatus = (id: string) => {
    const updated = toggleSiteStatus(id);
    if (updated) {
      setSites(getSites());
      message.success(
        updated.status === 'enabled' ? `「${updated.name}」已启用` : `「${updated.name}」已停用`,
      );
    }
  };

  const columns: ColumnsType<Site> = [
    {
      title: '场地名称',
      dataIndex: 'name',
      key: 'name',
      width: 140,
    },
    {
      title: '地址',
      dataIndex: 'address',
      key: 'address',
      ellipsis: true,
    },
    {
      title: '坐标 (lat, lng)',
      key: 'coords',
      width: 180,
      render: (_: unknown, record: Site) =>
        `${record.lat.toFixed(4)}, ${record.lng.toFixed(4)}`,
    },
    {
      title: '允许半径',
      dataIndex: 'radius',
      key: 'radius',
      width: 100,
      render: (v: number) => `${v} 米`,
    },
    {
      title: '最大定位误差',
      dataIndex: 'maxLocationError',
      key: 'maxLocationError',
      width: 120,
      render: (v: number) => `${v} 米`,
    },
    {
      title: '负责人',
      dataIndex: 'manager',
      key: 'manager',
      width: 100,
    },
    {
      title: '有效期',
      key: 'dateRange',
      width: 200,
      render: (_: unknown, record: Site) =>
        record.effectiveDate && record.expirationDate
          ? `${record.effectiveDate} ~ ${record.expirationDate}`
          : '-',
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 80,
      render: (status: SiteStatus) =>
        status === 'enabled' ? (
          <Tag color="success">启用</Tag>
        ) : (
          <Tag color="error">停用</Tag>
        ),
    },
    {
      title: '操作',
      key: 'actions',
      width: 160,
      render: (_: unknown, record: Site) => (
        <Space size="small">
          <Button
            type="link"
            size="small"
            onClick={() => navigate(`/admin/sites/${record.id}/edit`)}
          >
            编辑
          </Button>
          <Popconfirm
            title={
              record.status === 'enabled'
                ? `确认停用场地「${record.name}」？`
                : `确认启用场地「${record.name}」？`
            }
            onConfirm={() => handleToggleStatus(record.id)}
            okText="确认"
            cancelText="取消"
          >
            <Button type="link" size="small">
              {record.status === 'enabled' ? '停用' : '启用'}
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 16,
        }}
      >
        <Title level={5} style={{ margin: 0 }}>
          场地管理
        </Title>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => navigate('/admin/sites/new')}
        >
          新增场地
        </Button>
      </div>

      <Space style={{ marginBottom: 16 }} size="middle" wrap>
        <Input
          placeholder="搜索场地名称"
          value={filterName}
          onChange={(e) => setFilterName(e.target.value)}
          style={{ width: 200 }}
          allowClear
        />
        <Select
          placeholder="状态筛选"
          value={filterStatus}
          onChange={(val) => setFilterStatus(val)}
          style={{ width: 120 }}
          allowClear
          options={[
            { value: '', label: '全部' },
            { value: 'enabled', label: '启用' },
            { value: 'disabled', label: '停用' },
          ]}
        />
      </Space>

      <Table
        dataSource={filteredSites}
        columns={columns}
        rowKey="id"
        pagination={false}
        bordered
        size="middle"
        locale={{ emptyText: '暂无场地数据' }}
        rowClassName={(record: Site) =>
          record.status === 'disabled' ? 'site-row--disabled' : ''
        }
      />
    </div>
  );
}
