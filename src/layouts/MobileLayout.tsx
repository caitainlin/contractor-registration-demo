import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { TabBar } from 'antd-mobile';
import { AppOutline, CheckCircleOutline, UnorderedListOutline } from 'antd-mobile-icons';
import styles from './MobileLayout.module.css';

const tabs = [
  { key: '/mobile/home', title: '首页', icon: <AppOutline /> },
  { key: '/mobile/punch', title: '打卡', icon: <CheckCircleOutline /> },
  { key: '/mobile/records', title: '记录', icon: <UnorderedListOutline /> },
];

export default function MobileLayout() {
  const location = useLocation();
  const navigate = useNavigate();

  const activeKey = tabs.some((t) => t.key === location.pathname)
    ? location.pathname
    : '/mobile/home';

  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <Outlet />
      </div>
      <div className={styles.tabBar}>
        <TabBar
          activeKey={activeKey}
          onChange={(key) => navigate(key)}
        >
          {tabs.map((tab) => (
            <TabBar.Item key={tab.key} icon={tab.icon} title={tab.title} />
          ))}
        </TabBar>
      </div>
    </div>
  );
}
