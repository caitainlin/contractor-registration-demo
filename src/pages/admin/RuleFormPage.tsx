import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Form,
  Input,
  DatePicker,
  Radio,
  Select,
  Button,
  Typography,
  Space,
  message,
  Card,
  Result,
} from 'antd';
import { ArrowLeftOutlined } from '@ant-design/icons';
import type { RuleStatus } from '../../mock/types';
import {
  getRuleById,
  addRule,
  updateRule,
  generateRuleId,
} from '../../utils/ruleStorage';
import { getSites } from '../../utils/siteStorage';
import {
  departments,
  teams,
  employees,
  attendanceGroups,
} from '../../mock/data';
import dayjs, { type Dayjs } from 'dayjs';

const { Title, Text } = Typography;

interface RuleFormValues {
  name: string;
  departmentIds: string[];
  teamIds: string[];
  employeeIds: string[];
  attendanceGroupIds: string[];
  siteIds: string[];
  effectiveDate: Dayjs | null;
  expirationDate: Dayjs | null;
  status: RuleStatus;
}

/** 校验至少选择了一个适用对象 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function validateAtLeastOneTarget(form: any): Promise<void> {
  const deptIds: string[] = form.getFieldValue('departmentIds') ?? [];
  const teamIds: string[] = form.getFieldValue('teamIds') ?? [];
  const empIds: string[] = form.getFieldValue('employeeIds') ?? [];

  if (deptIds.length === 0 && teamIds.length === 0 && empIds.length === 0) {
    return Promise.reject(new Error('请至少选择一个适用对象（部门、班组或员工）'));
  }
  return Promise.resolve();
}

export default function RuleFormPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);
  const [form] = Form.useForm<RuleFormValues>();
  const [loading, setLoading] = useState(false);

  // 已启用场地列表
  const enabledSites = getSites().filter((s) => s.status === 'enabled');

  // 编辑模式下检查规则是否存在（同步计算，避免 effect 中 setState）
  const notFound = useMemo(() => {
    if (isEdit && id) {
      return !getRuleById(id);
    }
    return false;
  }, [isEdit, id]);

  useEffect(() => {
    if (isEdit && id) {
      const rule = getRuleById(id);
      if (!rule) return;
      form.setFieldsValue({
        name: rule.name,
        departmentIds: rule.departmentIds,
        teamIds: rule.teamIds,
        employeeIds: rule.employeeIds,
        attendanceGroupIds: rule.attendanceGroupIds,
        siteIds: rule.siteIds,
        effectiveDate: rule.effectiveDate ? dayjs(rule.effectiveDate) : null,
        expirationDate: rule.expirationDate ? dayjs(rule.expirationDate) : null,
        status: rule.status,
      });
    }
  }, [id, isEdit, form]);

  const handleFinish = (values: RuleFormValues) => {
    setLoading(true);
    try {
      const data = {
        id: isEdit && id ? id : generateRuleId(),
        name: values.name.trim(),
        departmentIds: values.departmentIds ?? [],
        teamIds: values.teamIds ?? [],
        employeeIds: values.employeeIds ?? [],
        attendanceGroupIds: values.attendanceGroupIds,
        siteIds: values.siteIds,
        effectiveDate: values.effectiveDate
          ? values.effectiveDate.format('YYYY-MM-DD')
          : '',
        expirationDate: values.expirationDate
          ? values.expirationDate.format('YYYY-MM-DD')
          : '',
        forceRealTimeSelfie: true as const,
        allowOfflineUpload: false as const,
        status: values.status,
      };

      if (isEdit) {
        updateRule(id!, data);
        message.success('规则已更新');
      } else {
        addRule(data);
        message.success('规则已创建');
      }
      navigate('/admin/rules');
    } finally {
      setLoading(false);
    }
  };

  // 日期校验
  const validateEffectiveDate = (_: unknown, value: Dayjs | null) => {
    const expiration = form.getFieldValue('expirationDate');
    if (value && expiration && value.isAfter(expiration)) {
      return Promise.reject(new Error('生效日期不能晚于失效日期'));
    }
    return Promise.resolve();
  };

  const validateExpirationDate = (_: unknown, value: Dayjs | null) => {
    const effective = form.getFieldValue('effectiveDate');
    if (value && effective && value.isBefore(effective)) {
      return Promise.reject(new Error('失效日期不能早于生效日期'));
    }
    return Promise.resolve();
  };

  if (notFound) {
    return (
      <Result
        status="404"
        title="规则不存在"
        subTitle="未找到该规则，可能已被删除。"
        extra={
          <Button type="primary" onClick={() => navigate('/admin/rules')}>
            返回规则列表
          </Button>
        }
      />
    );
  }

  return (
    <div>
      <div style={{ marginBottom: 16 }}>
        <Space>
          <Button
            icon={<ArrowLeftOutlined />}
            onClick={() => navigate('/admin/rules')}
          >
            返回列表
          </Button>
          <Title level={5} style={{ margin: 0 }}>
            {isEdit ? '编辑规则' : '新增规则'}
          </Title>
        </Space>
      </div>

      <Card style={{ maxWidth: 720 }}>
        <Form
          form={form}
          layout="vertical"
          initialValues={{
            status: 'enabled' as RuleStatus,
            departmentIds: [],
            teamIds: [],
            employeeIds: [],
          }}
          onFinish={handleFinish}
          autoComplete="off"
        >
          <Form.Item
            label="规则名称"
            name="name"
            rules={[
              { required: true, message: '请输入规则名称' },
              { whitespace: true, message: '规则名称不能为纯空格' },
            ]}
          >
            <Input placeholder="请输入规则名称" maxLength={50} />
          </Form.Item>

          {/* 适用对象 */}
          <Form.Item
            label="适用部门"
            name="departmentIds"
            rules={[
              {
                validator: () => validateAtLeastOneTarget(form),
              },
            ]}
            dependencies={['teamIds', 'employeeIds']}
          >
            <Select
              mode="multiple"
              placeholder="选择适用部门（可选）"
              allowClear
              options={departments.map((d) => ({
                value: d.id,
                label: d.name,
              }))}
            />
          </Form.Item>

          <Form.Item
            label="适用班组"
            name="teamIds"
            rules={[
              {
                validator: () => validateAtLeastOneTarget(form),
              },
            ]}
            dependencies={['departmentIds', 'employeeIds']}
          >
            <Select
              mode="multiple"
              placeholder="选择适用班组（可选）"
              allowClear
              options={teams.map((t) => ({
                value: t.id,
                label: `${t.name}（${departments.find((d) => d.id === t.departmentId)?.name ?? ''}）`,
              }))}
            />
          </Form.Item>

          <Form.Item
            label="适用具体员工"
            name="employeeIds"
            rules={[
              {
                validator: () => validateAtLeastOneTarget(form),
              },
            ]}
            dependencies={['departmentIds', 'teamIds']}
          >
            <Select
              mode="multiple"
              placeholder="选择适用员工（可选）"
              allowClear
              options={employees.map((e) => ({
                value: e.id,
                label: `${e.name}（${e.phone}）`,
              }))}
            />
          </Form.Item>

          {/* 关联考勤组 */}
          <Form.Item
            label="关联考勤组"
            name="attendanceGroupIds"
            rules={[
              { required: true, type: 'array', message: '请选择关联考勤组' },
            ]}
          >
            <Select
              mode="multiple"
              placeholder="选择关联考勤组"
              options={attendanceGroups.map((g) => ({
                value: g.id,
                label: g.name,
              }))}
            />
          </Form.Item>

          {/* 允许打卡场地 */}
          <Form.Item
            label="允许打卡场地"
            name="siteIds"
            rules={[
              { required: true, type: 'array', message: '请至少选择一个已启用场地' },
            ]}
          >
            <Select
              mode="multiple"
              placeholder="选择已启用场地"
              options={enabledSites.map((s) => ({
                value: s.id,
                label: s.name,
              }))}
              notFoundContent={
                enabledSites.length === 0 ? '暂无可用的已启用场地' : undefined
              }
            />
          </Form.Item>

          {/* 日期 */}
          <Space size="large">
            <Form.Item
              label="生效日期"
              name="effectiveDate"
              rules={[{ validator: validateEffectiveDate }]}
            >
              <DatePicker
                placeholder="选择生效日期"
                style={{ width: 200 }}
                format="YYYY-MM-DD"
              />
            </Form.Item>

            <Form.Item
              label="失效日期"
              name="expirationDate"
              rules={[{ validator: validateExpirationDate }]}
            >
              <DatePicker
                placeholder="选择失效日期"
                style={{ width: 200 }}
                format="YYYY-MM-DD"
              />
            </Form.Item>
          </Space>

          {/* 固定字段展示 */}
          <Form.Item label="强制实时自拍">
            <Text>是</Text>
          </Form.Item>

          <Form.Item label="允许离线补传">
            <Text>否</Text>
          </Form.Item>

          {/* 状态 */}
          <Form.Item
            label="状态"
            name="status"
            rules={[{ required: true, message: '请选择状态' }]}
          >
            <Radio.Group>
              <Radio value="enabled">启用</Radio>
              <Radio value="disabled">停用</Radio>
            </Radio.Group>
          </Form.Item>

          <Form.Item style={{ marginTop: 24 }}>
            <Space>
              <Button onClick={() => navigate('/admin/rules')}>取消</Button>
              <Button type="primary" htmlType="submit" loading={loading}>
                保存
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
}
