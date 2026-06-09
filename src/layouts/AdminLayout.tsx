import { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { Layout, Menu, Typography } from 'antd';
import type { MenuProps } from 'antd';
import {
  EnvironmentOutlined,
  FileTextOutlined,
  CheckSquareOutlined,
  WarningOutlined,
  TabletOutlined,
  ExceptionOutlined,
} from '@ant-design/icons';

const { Header, Sider, Content } = Layout;
const { Title } = Typography;

const menuItems: MenuProps['items'] = [
  { key: '/admin/sites', icon: <EnvironmentOutlined />, label: '场地管理' },
  { key: '/admin/rules', icon: <FileTextOutlined />, label: '规则管理' },
  { key: '/admin/records', icon: <CheckSquareOutlined />, label: '打卡记录' },
  { key: '/admin/attempt-logs', icon: <WarningOutlined />, label: '失败日志' },
  { key: '/admin/devices', icon: <TabletOutlined />, label: '设备管理' },
  { key: '/admin/attendance-exceptions', icon: <ExceptionOutlined />, label: '异常考勤' },
];

export default function AdminLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider
        collapsible
        collapsed={collapsed}
        onCollapse={setCollapsed}
        theme="dark"
        width={220}
      >
        <div
          style={{
            height: 64,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderBottom: '1px solid rgba(255,255,255,0.1)',
          }}
        >
          <Title
            level={5}
            style={{
              color: '#fff',
              margin: 0,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
            }}
          >
            {collapsed ? '打卡' : '移动打卡管理'}
          </Title>
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems}
          onClick={({ key }) => navigate(key)}
        />
      </Sider>
      <Layout>
        <Header
          style={{
            background: '#fff',
            padding: '0 24px',
            borderBottom: '1px solid #e8e8e8',
            display: 'flex',
            alignItems: 'center',
          }}
        >
          <Title level={4} style={{ margin: 0 }}>
            移动打卡管理系统
          </Title>
        </Header>
        <Content
          style={{
            margin: 16,
            padding: 24,
            background: '#fff',
            borderRadius: 4,
            minHeight: 280,
            overflow: 'auto',
          }}
        >
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
}
