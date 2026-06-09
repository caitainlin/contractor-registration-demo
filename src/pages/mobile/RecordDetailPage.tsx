import { useParams, useNavigate } from 'react-router-dom';
import { Button, Tag, Result, NavBar } from 'antd-mobile';
import { getRecordById } from '../../lib/mobile-punch/punchStorage';

export default function RecordDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const record = id ? getRecordById(id) : undefined;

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
          onClick={() => navigate('/mobile/records')}
          style={{ marginTop: 16 }}
        >
          返回记录列表
        </Button>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: '#f5f5f5', paddingBottom: 40 }}>
      <NavBar onBack={() => navigate('/mobile/records')} style={{ background: '#fff' }}>
        记录详情
      </NavBar>

      <div
        style={{
          margin: '16px',
          padding: 16,
          background: '#fff',
          borderRadius: 12,
        }}
      >
        <div style={{ fontSize: 13, color: '#999', marginBottom: 12 }}>完整信息</div>

        <Row label="记录编号" value={record.id} />
        <Row label="员工" value={record.employeeName} />
        <Row
          label="打卡类型"
          value={
            <Tag color={record.type === 'in' ? 'primary' : 'success'} fill="outline">
              {record.type === 'in' ? '签到' : '签退'}
            </Tag>
          }
        />
        <Row label="打卡时间" value={record.serverTime} />
        <Row label="定位时间" value={record.locationTime} />
        <Row label="场地" value={record.siteName} />
        <Row label="距场地中心" value={`${record.distance} 米`} />
        <Row label="定位精度" value={`${record.accuracy} 米`} />
        <Row
          label="经纬度"
          value={`${record.lat.toFixed(6)}, ${record.lng.toFixed(6)}`}
        />

        {record.selfie && (
          <div style={{ marginTop: 12 }}>
            <div style={{ fontSize: 13, color: '#999', marginBottom: 6 }}>自拍照片</div>
            <img
              src={record.selfie}
              alt="自拍"
              style={{
                width: '100%',
                maxWidth: '100%',
                borderRadius: 8,
                border: '1px solid #eee',
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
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
