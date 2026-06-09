import { useNavigate } from 'react-router-dom';
import { List, Tag, Button } from 'antd-mobile';
import { useAuth } from '../../store/useAuth';
import { getRecordsByEmployeeId, getSiteById } from '../../mock/data';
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

  const records = getRecordsByEmployeeId(currentEmployee.id).sort(
    (a, b) => new Date(b.time).getTime() - new Date(a.time).getTime()
  );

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
          {records.map((rec) => {
            const site = getSiteById(rec.siteId);
            return (
              <List.Item
                key={rec.id}
                prefix={
                  <Tag color={rec.type === 'in' ? 'primary' : 'success'} fill="outline">
                    {rec.type === 'in' ? '上班' : '下班'}
                  </Tag>
                }
                description={
                  <div className={styles.itemDesc}>
                    <div>{site?.name ?? rec.siteId}</div>
                    <div>{rec.location}</div>
                    <div className={styles.device}>{rec.deviceInfo}</div>
                  </div>
                }
              >
                <span className={styles.itemTime}>{rec.time}</span>
              </List.Item>
            );
          })}
        </List>
      )}
    </div>
  );
}
