import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Toast } from 'antd-mobile';
import { useAuth } from '../../store/useAuth';
import styles from './PunchPage.module.css';

function getTimeString(): string {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const ss = String(now.getSeconds()).padStart(2, '0');
  return `${hh}:${mm}:${ss}`;
}

function getDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const weekDays = ['日', '一', '二', '三', '四', '五', '六'];
  const w = weekDays[now.getDay()];
  return `${y}年${m}月${d}日 星期${w}`;
}

export default function PunchPage() {
  const { currentEmployee } = useAuth();
  const navigate = useNavigate();
  const [time, setTime] = useState(getTimeString());

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(getTimeString());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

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

  if (!currentEmployee.hasMobilePunch) {
    return (
      <div className="mobile-page">
        <div className="empty-placeholder" style={{ paddingTop: 120 }}>
          <p style={{ fontSize: 16, color: '#ff4d4f', marginBottom: 8 }}>
            ⚠️ 未开通移动打卡权限
          </p>
          <p style={{ fontSize: 13, color: '#999' }}>
            请联系管理员开通权限
          </p>
        </div>
      </div>
    );
  }

  const handlePunch = () => {
    Toast.show({
      content: '模拟打卡（功能开发中）',
      icon: 'info',
    });
  };

  return (
    <div className="mobile-page">
      <div className={styles.container}>
        {/* 时钟区域 */}
        <div className={styles.clockSection}>
          <div className={styles.clock}>{time}</div>
          <div className={styles.date}>{getDateString()}</div>
        </div>

        {/* 定位提示 */}
        <div className={styles.locationHint}>
          <div className={styles.locationIcon}>📍</div>
          <div className={styles.locationText}>
            <div className={styles.locationTitle}>模拟定位未开启</div>
            <div className={styles.locationDesc}>
              真实定位功能开发中，当前为模拟演示
            </div>
          </div>
        </div>

        {/* 打卡按钮 */}
        <div className={styles.punchArea}>
          <button className={styles.punchBtn} onClick={handlePunch} type="button">
            <span className={styles.punchLabel}>打 卡</span>
          </button>
        </div>

        {/* 注意事项 */}
        <div className={styles.notes}>
          <div className={styles.notesTitle}>使用说明</div>
          <ul className={styles.notesList}>
            <li>请确保在允许的场地范围内打卡</li>
            <li>打卡需开启手机 GPS 定位功能</li>
            <li>如有问题请联系 HR 部门</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
