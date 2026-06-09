import { useNavigate } from 'react-router-dom';
import { Button, Card, Tag } from 'antd-mobile';
import { useAuth } from '../../store/useAuth';
import { getDepartmentById, getTeamById, getAttendanceGroupById } from '../../mock/data';
import styles from './HomePage.module.css';

export default function HomePage() {
  const { currentEmployee, setCurrentEmployee } = useAuth();
  const navigate = useNavigate();

  if (!currentEmployee) {
    return (
      <div className="mobile-page">
        <div className="empty-placeholder" style={{ paddingTop: 120 }}>
          <p>尚未登录</p>
          <Button
            color="primary"
            size="small"
            style={{ marginTop: 16 }}
            onClick={() => navigate('/mobile/login')}
          >
            去登录
          </Button>
        </div>
      </div>
    );
  }

  const dept = getDepartmentById(currentEmployee.departmentId);
  const team = getTeamById(currentEmployee.teamId);
  const ag = getAttendanceGroupById(currentEmployee.attendanceGroupId);

  return (
    <div className="mobile-page">
      <div className={styles.header}>
        <div className={styles.avatar}>
          {currentEmployee.name[0]}
        </div>
        <div className={styles.headerInfo}>
          <div className={styles.headerName}>{currentEmployee.name}</div>
          <div className={styles.headerMeta}>
            {dept?.name} · {team?.name}
          </div>
        </div>
      </div>

      <Card className={styles.permissionCard}>
        <div className={styles.permissionRow}>
          <span className={styles.permissionLabel}>移动打卡权限</span>
          {currentEmployee.hasMobilePunch ? (
            <Tag color="success" fill="solid">
              已开通
            </Tag>
          ) : (
            <Tag color="danger" fill="solid">
              未开通
            </Tag>
          )}
        </div>
        <div className={styles.permissionRow}>
          <span className={styles.permissionLabel}>考勤组</span>
          <span className={styles.permissionValue}>{ag?.name ?? '-'}</span>
        </div>
        <div className={styles.permissionRow}>
          <span className={styles.permissionLabel}>手机号</span>
          <span className={styles.permissionValue}>{currentEmployee.phone}</span>
        </div>
      </Card>

      <div className={styles.actions}>
        <Button
          block
          color="primary"
          size="large"
          disabled={!currentEmployee.hasMobilePunch}
          onClick={() => navigate('/mobile/punch')}
        >
          {currentEmployee.hasMobilePunch ? '去打卡' : '未开通打卡权限'}
        </Button>
        <Button
          block
          size="large"
          style={{ marginTop: 12 }}
          onClick={() => {
            setCurrentEmployee(null);
            navigate('/mobile/login', { replace: true });
          }}
        >
          退出登录
        </Button>
      </div>
    </div>
  );
}
