import { useNavigate } from 'react-router-dom';
import { Button, Toast } from 'antd-mobile';
import { useAuth } from '../../store/useAuth';
import { getDepartmentById, getTeamById } from '../../mock/data';
import styles from './LoginPage.module.css';

export default function LoginPage() {
  const { currentEmployee, switchEmployee, employeeList } = useAuth();
  const navigate = useNavigate();

  const handleSelect = (employeeId: string) => {
    switchEmployee(employeeId);
    Toast.show({ content: '已切换登录用户', icon: 'success' });
  };

  const handleEnter = () => {
    if (currentEmployee) {
      navigate('/mobile/home');
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>移动打卡</h1>
        <p className={styles.subtitle}>选择登录账号</p>
      </div>

      {currentEmployee && (
        <div className={styles.currentBanner}>
          <div className={styles.avatarSm}>{currentEmployee.name[0]}</div>
          <div className={styles.currentInfo}>
            <div className={styles.currentName}>
              {currentEmployee.name}
              <span className={styles.currentTag}>当前用户</span>
            </div>
            <div className={styles.currentDetail}>
              {getDepartmentById(currentEmployee.departmentId)?.name} ·{' '}
              {getTeamById(currentEmployee.teamId)?.name}
            </div>
          </div>
          <Button
            color="primary"
            size="small"
            onClick={handleEnter}
            className={styles.enterBtn}
          >
            进入首页
          </Button>
        </div>
      )}

      <div className={styles.listLabel}>可用账号</div>
      <div className={styles.list}>
        {employeeList.map((emp) => {
          const dept = getDepartmentById(emp.departmentId);
          const team = getTeamById(emp.teamId);
          const isActive = currentEmployee?.id === emp.id;

          return (
            <div
              key={emp.id}
              className={`${styles.card} ${isActive ? styles.cardActive : ''}`}
              onClick={() => handleSelect(emp.id)}
            >
              <div className={`${styles.avatar} ${isActive ? styles.avatarActive : ''}`}>
                {emp.name[0]}
              </div>
              <div className={styles.cardInfo}>
                <div className={styles.cardName}>
                  {emp.name}
                  {isActive && <span className={styles.checkMark}>✓</span>}
                </div>
                <div className={styles.cardMeta}>
                  {dept?.name} · {team?.name}
                </div>
                <div className={styles.cardMeta}>📱 {emp.phone}</div>
              </div>
              <div className={styles.cardRight}>
                <span
                  className={`status-tag ${emp.hasMobilePunch ? 'status-tag--enabled' : 'status-tag--disabled'}`}
                >
                  {emp.hasMobilePunch ? '已开通' : '未开通'}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
