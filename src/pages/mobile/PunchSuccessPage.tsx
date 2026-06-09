import { useSearchParams, useNavigate } from 'react-router-dom';
import { Button, Tag, Result } from 'antd-mobile';
import { getRecordById } from '../../lib/mobile-punch/punchStorage';

export default function PunchSuccessPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const recordId = searchParams.get('id');

  const record = recordId ? getRecordById(recordId) : undefined;

  if (!record) {
    return (
      <div style={{ padding: 24, textAlign: 'center' }}>
        <Result
          status="warning"
          title="未找到记录"
          description="该打卡记录不存在或已被清除"
        />
        <Button
          color="primary"
          onClick={() => navigate('/mobile/home')}
          style={{ marginTop: 16 }}
        >
          返回首页
        </Button>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: '#f5f5f5', paddingBottom: 40 }}>
      {/* 顶部 */}
      <div
        style={{
          background: 'linear-gradient(135deg, #52c41a, #73d13d)',
          padding: '40px 16px 32px',
          textAlign: 'center',
          color: '#fff',
        }}
      >
        <div style={{ fontSize: 48, marginBottom: 8 }}>✅</div>
        <div style={{ fontSize: 22, fontWeight: 600 }}>打卡成功</div>
        <div style={{ fontSize: 14, opacity: 0.85, marginTop: 4 }}>
          {record.type === 'in' ? '签到' : '签退'}记录已保存
        </div>
      </div>

      {/* 信息卡片 */}
      <div
        style={{
          margin: '16px',
          padding: 16,
          background: '#fff',
          borderRadius: 12,
        }}
      >
        <div style={{ fontSize: 13, color: '#999', marginBottom: 12 }}>记录详情</div>

        <InfoRow label="记录编号" value={record.id} />
        <InfoRow label="员工" value={record.employeeName} />
        <InfoRow
          label="打卡类型"
          value={
            <Tag color={record.type === 'in' ? 'primary' : 'success'} fill="outline">
              {record.type === 'in' ? '签到' : '签退'}
            </Tag>
          }
        />
        <InfoRow label="打卡时间" value={record.serverTime} />
        <InfoRow label="定位时间" value={record.locationTime} />
        <InfoRow label="场地" value={record.siteName} />
        <InfoRow label="距场地中心" value={`${record.distance} 米`} />
        <InfoRow label="定位精度" value={`${record.accuracy} 米`} />
        <InfoRow label="坐标" value={`${record.lat.toFixed(6)}, ${record.lng.toFixed(6)}`} />

        {/* 自拍缩略图 */}
        {record.selfie && (
          <div style={{ marginTop: 12 }}>
            <div style={{ fontSize: 13, color: '#999', marginBottom: 6 }}>自拍照片</div>
            <img
              src={record.selfie}
              alt="自拍"
              style={{
                width: '100%',
                maxWidth: 200,
                borderRadius: 8,
                border: '1px solid #eee',
              }}
            />
          </div>
        )}
      </div>

      {/* 操作按钮 */}
      <div style={{ margin: '0 16px', display: 'flex', flexDirection: 'column', gap: 10 }}>
        <Button
          block
          color="primary"
          size="large"
          onClick={() => navigate('/mobile/home')}
        >
          返回首页
        </Button>
        <Button
          block
          size="large"
          onClick={() => navigate('/mobile/records')}
        >
          查看记录
        </Button>
      </div>
    </div>
  );
}

/** 信息行 */
function InfoRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '8px 0',
        borderBottom: '1px solid #f5f5f5',
        fontSize: 14,
      }}
    >
      <span style={{ color: '#999', flexShrink: 0 }}>{label}</span>
      <span style={{ color: '#333', textAlign: 'right', marginLeft: 12, wordBreak: 'break-all' }}>
        {value}
      </span>
    </div>
  );
}
