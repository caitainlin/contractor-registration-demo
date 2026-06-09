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
import type { PunchRule, RuleStatus } from '../../mock/types';
import { getRules, toggleRuleStatus } from '../../utils/ruleStorage';
import {
  employees,
  getAttendanceGroupById,
} from '../../mock/data';

const { Title } = Typography;

/** 计算规则适用的去重员工数 */
function countApplicablePersons(rule: PunchRule): number {
  const ids = new Set<string>();

  for (const emp of employees) {
    if (rule.departmentIds.includes(emp.departmentId)) {
      ids.add(emp.id);
    }
    if (rule.teamIds.includes(emp.teamId)) {
      ids.add(emp.id);
    }
    if (rule.employeeIds.includes(emp.id)) {
      ids.add(emp.id);
    }
  }

  return ids.size;
}

export default function RulesPage() {
  const navigate = useNavigate();
  const [rules, setRules] = useState<PunchRule[]>(getRules);
  const [filterName, setFilterName] = useState('');
  const [filterStatus, setFilterStatus] = useState<RuleStatus | ''>('');

  const filteredRules = useMemo(() => {
    return rules.filter((rule) => {
      if (filterName && !rule.name.includes(filterName)) return false;
      if (filterStatus && rule.status !== filterStatus) return false;
      return true;
    });
  }, [rules, filterName, filterStatus]);

  const handleToggleStatus = (id: string) => {
    const updated = toggleRuleStatus(id);
    if (updated) {
      setRules(getRules());
      message.success(
        updated.status === 'enabled'
          ? `「${updated.name}」已启用`
          : `「${updated.name}」已停用`,
      );
    }
  };

  const columns: ColumnsType<PunchRule> = [
    {
      title: '规则名称',
      dataIndex: 'name',
      key: 'name',
      width: 200,
    },
    {
      title: '适用人数',
      key: 'applicableCount',
      width: 100,
      render: (_: unknown, record: PunchRule) => countApplicablePersons(record),
    },
    {
      title: '场地数量',
      key: 'siteCount',
      width: 100,
      render: (_: unknown, record: PunchRule) => record.siteIds.length,
    },
    {
      title: '关联考勤组',
      dataIndex: 'attendanceGroupIds',
      key: 'groups',
      width: 200,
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
      title: '有效期',
      key: 'dateRange',
      width: 200,
      render: (_: unknown, record: PunchRule) =>
        record.effectiveDate && record.expirationDate
          ? `${record.effectiveDate} ~ ${record.expirationDate}`
          : '-',
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 80,
      render: (status: RuleStatus) =>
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
      render: (_: unknown, record: PunchRule) => (
        <Space size="small">
          <Button
            type="link"
            size="small"
            onClick={() => navigate(`/admin/rules/${record.id}/edit`)}
          >
            编辑
          </Button>
          <Popconfirm
            title={
              record.status === 'enabled'
                ? `确认停用规则「${record.name}」？`
                : `确认启用规则「${record.name}」？`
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
          打卡规则管理
        </Title>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => navigate('/admin/rules/new')}
        >
          新增规则
        </Button>
      </div>

      <Space style={{ marginBottom: 16 }} size="middle" wrap>
        <Input
          placeholder="搜索规则名称"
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
        dataSource={filteredRules}
        columns={columns}
        rowKey="id"
        pagination={false}
        bordered
        size="middle"
        locale={{ emptyText: '暂无规则数据' }}
      />
    </div>
  );
}
