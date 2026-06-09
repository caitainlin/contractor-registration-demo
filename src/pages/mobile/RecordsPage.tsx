import { useNavigate } from 'react-router-dom';
import { List, Tag, Button } from 'antd-mobile';
import { useAuth } from '../../store/useAuth';
import { getRecordsByEmployeeId } from '../../lib/mobile-punch/punchStorage';
import styles from './RecordsPage.module.css';

export default function RecordsPage() {
  const { currentEmployee } = useAuth();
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

  const records = getRecordsByEmployeeId(currentEmployee.id);

  return (
    <div className="mobile-page">
      <div className="page-title">
        <span className={styles.titleText}>打卡记录</span>
        <span className={styles.titleCount}>{records.length} 条</span>
      </div>

      {records.length === 0 ? (
        <div className="empty-placeholder">
          <p>暂无打卡记录</p>
        </div>
      ) : (
        <List className={styles.list}>
          {records.map((rec) => (
            <List.Item
              key={rec.id}
              prefix={
                <Tag color={rec.type === 'in' ? 'primary' : 'success'} fill="outline">
                  {rec.type === 'in' ? '签到' : '签退'}
                </Tag>
              }
              description={
                <div className={styles.itemDesc}>
                  <div>{rec.siteName}</div>
                  <div>
                    距离 {rec.distance} 米 · 精度 {rec.accuracy} 米
                  </div>
                </div>
              }
              onClick={() => navigate(`/mobile/records/${rec.id}`)}
              clickable
            >
              <span className={styles.itemTime}>{rec.serverTime}</span>
            </List.Item>
          ))}
        </List>
      )}
    </div>
  );
}
