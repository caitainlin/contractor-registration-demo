import { Empty, Typography } from 'antd';

const { Title } = Typography;

export default function DevicesPage() {
  return (
    <div>
      <Title level={5} style={{ marginBottom: 16 }}>
        设备管理
      </Title>
      <Empty
        description="设备管理功能开发中"
        style={{ padding: '80px 0' }}
      />
    </div>
  );
}
