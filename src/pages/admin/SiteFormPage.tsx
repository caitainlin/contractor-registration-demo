import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Form,
  Input,
  InputNumber,
  DatePicker,
  Radio,
  Button,
  Typography,
  Space,
  message,
  Card,
  Result,
} from 'antd';
import { ArrowLeftOutlined } from '@ant-design/icons';
import type { SiteStatus } from '../../mock/types';
import {
  getSiteById,
  addSite,
  updateSite,
  generateSiteId,
} from '../../utils/siteStorage';
import dayjs, { type Dayjs } from 'dayjs';

const { Title } = Typography;

interface SiteFormValues {
  name: string;
  address: string;
  lng: number;
  lat: number;
  radius: number;
  maxLocationError: number;
  manager: string;
  effectiveDate: Dayjs | null;
  expirationDate: Dayjs | null;
  status: SiteStatus;
}

export default function SiteFormPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);
  const [form] = Form.useForm<SiteFormValues>();
  const [loading, setLoading] = useState(false);

  // 监听允许半径，用于联动校验最大定位误差
  const watchedRadius = Form.useWatch('radius', form);

  // 编辑模式下检查场地是否存在（同步计算）
  const notFound = useMemo(() => {
    if (isEdit && id) {
      return !getSiteById(id);
    }
    return false;
  }, [isEdit, id]);

  useEffect(() => {
    if (isEdit && id) {
      const site = getSiteById(id);
      if (!site) return;
      form.setFieldsValue({
        name: site.name,
        address: site.address,
        lng: site.lng,
        lat: site.lat,
        radius: site.radius,
        maxLocationError: site.maxLocationError,
        manager: site.manager,
        effectiveDate: site.effectiveDate ? dayjs(site.effectiveDate) : null,
        expirationDate: site.expirationDate ? dayjs(site.expirationDate) : null,
        status: site.status,
      });
    }
  }, [id, isEdit, form]);

  const handleFinish = (values: SiteFormValues) => {
    setLoading(true);
    try {
      const data = {
        id: isEdit && id ? id : generateSiteId(),
        name: values.name.trim(),
        address: values.address?.trim() ?? '',
        lat: values.lat,
        lng: values.lng,
        radius: values.radius,
        maxLocationError: values.maxLocationError,
        manager: values.manager?.trim() ?? '',
        effectiveDate: values.effectiveDate
          ? values.effectiveDate.format('YYYY-MM-DD')
          : '',
        expirationDate: values.expirationDate
          ? values.expirationDate.format('YYYY-MM-DD')
          : '',
        status: values.status,
      };

      if (isEdit) {
        updateSite(id!, data);
        message.success('场地信息已更新');
      } else {
        addSite(data);
        message.success('场地已创建');
      }
      navigate('/admin/sites');
    } finally {
      setLoading(false);
    }
  };

  if (notFound) {
    return (
      <Result
        status="404"
        title="场地不存在"
        subTitle="未找到该场地，可能已被删除。"
        extra={
          <Button type="primary" onClick={() => navigate('/admin/sites')}>
            返回场地列表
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
            onClick={() => navigate('/admin/sites')}
          >
            返回列表
          </Button>
          <Title level={5} style={{ margin: 0 }}>
            {isEdit ? '编辑场地' : '新增场地'}
          </Title>
        </Space>
      </div>

      <Card style={{ maxWidth: 640 }}>
        <Form
          form={form}
          layout="vertical"
          initialValues={{
            status: 'enabled' as SiteStatus,
          }}
          onFinish={handleFinish}
          autoComplete="off"
        >
          <Form.Item
            label="场地名称"
            name="name"
            rules={[
              { required: true, message: '请输入场地名称' },
              { whitespace: true, message: '场地名称不能为纯空格' },
            ]}
          >
            <Input placeholder="请输入场地名称" maxLength={50} />
          </Form.Item>

          <Form.Item
            label="场地地址"
            name="address"
          >
            <Input placeholder="请输入场地地址" maxLength={200} />
          </Form.Item>

          <Space size="large">
            <Form.Item
              label="中心经度"
              name="lng"
              rules={[
                { required: true, message: '请输入中心经度' },
                {
                  type: 'number',
                  min: -180,
                  max: 180,
                  message: '经度范围为 -180 至 180',
                },
              ]}
            >
              <InputNumber
                placeholder="例如 116.4074"
                style={{ width: 200 }}
                stringMode={false}
              />
            </Form.Item>

            <Form.Item
              label="中心纬度"
              name="lat"
              rules={[
                { required: true, message: '请输入中心纬度' },
                {
                  type: 'number',
                  min: -90,
                  max: 90,
                  message: '纬度范围为 -90 至 90',
                },
              ]}
            >
              <InputNumber
                placeholder="例如 39.9042"
                style={{ width: 200 }}
                stringMode={false}
              />
            </Form.Item>
          </Space>

          <Form.Item
            label="允许半径（米）"
            name="radius"
            rules={[
              { required: true, message: '请输入允许半径' },
              {
                type: 'number',
                min: 50,
                max: 1000,
                message: '允许半径范围为 50 至 1000 米',
              },
            ]}
          >
            <InputNumber
              placeholder="50-1000 米"
              style={{ width: 200 }}
              min={50}
              max={1000}
            />
          </Form.Item>

          <Form.Item
            label="最大定位误差（米）"
            name="maxLocationError"
            rules={[
              { required: true, message: '请输入最大定位误差' },
              {
                type: 'number',
                min: 0.000001,
                message: '最大定位误差必须大于 0',
              },
              {
                validator: (_, value) => {
                  const radius = watchedRadius ?? form.getFieldValue('radius');
                  if (value !== undefined && radius !== undefined && value >= radius) {
                    return Promise.reject(
                      new Error('最大定位误差必须小于允许半径'),
                    );
                  }
                  return Promise.resolve();
                },
              },
            ]}
            dependencies={['radius']}
          >
            <InputNumber
              placeholder="须大于 0 且小于允许半径"
              style={{ width: 200 }}
              min={0.000001}
            />
          </Form.Item>

          <Form.Item
            label="场地负责人"
            name="manager"
          >
            <Input placeholder="请输入负责人姓名" maxLength={20} />
          </Form.Item>

          <Space size="large">
            <Form.Item
              label="生效日期"
              name="effectiveDate"
              rules={[
                {
                  validator: (_, value) => {
                    const expiration = form.getFieldValue('expirationDate');
                    if (value && expiration && (value as Dayjs).isAfter(expiration)) {
                      return Promise.reject(
                        new Error('生效日期不能晚于失效日期'),
                      );
                    }
                    return Promise.resolve();
                  },
                },
              ]}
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
              rules={[
                {
                  validator: (_, value) => {
                    const effective = form.getFieldValue('effectiveDate');
                    if (value && effective && (value as Dayjs).isBefore(effective)) {
                      return Promise.reject(
                        new Error('失效日期不能早于生效日期'),
                      );
                    }
                    return Promise.resolve();
                  },
                },
              ]}
            >
              <DatePicker
                placeholder="选择失效日期"
                style={{ width: 200 }}
                format="YYYY-MM-DD"
              />
            </Form.Item>
          </Space>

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
              <Button onClick={() => navigate('/admin/sites')}>取消</Button>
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
