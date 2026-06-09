import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Toast, SpinLoading, Mask } from 'antd-mobile';
import { useAuth } from '../../store/useAuth';
import { haversineDistance } from '../../lib/mobile-punch/distance';
import {
  matchRulesForEmployee,
  getAvailableSites,
} from '../../lib/mobile-punch/ruleEngine';
import {
  addRecord,
  generateRecordId,
} from '../../lib/mobile-punch/punchStorage';
import type { Site } from '../../mock/types';
import styles from './PunchPage.module.css';

// ========== 类型 ==========

type LocationState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; lat: number; lng: number; accuracy: number; timestamp: string }
  | { status: 'error'; message: string };

type SelfieState =
  | { status: 'idle' }
  | { status: 'streaming'; stream: MediaStream }
  | { status: 'captured'; photoDataUrl: string };

type DemoPreset = 'inside' | 'boundary' | 'outside' | 'lowAccuracy' | 'fail' | null;

interface SiteDistance {
  site: Site;
  distance: number;
}

// ========== 工具函数 ==========

function getServerTimeString(): string {
  return new Date().toISOString().replace('T', ' ').slice(0, 19);
}

function getLocationTimeString(): string {
  return new Date().toISOString().replace('T', ' ').slice(0, 19);
}

/** 根据演示预设生成模拟位置 */
function getDemoLocation(
  preset: DemoPreset,
  sites: Site[],
): { lat: number; lng: number; accuracy: number } | null {
  if (!preset || sites.length === 0) return null;

  const site = sites[0];

  switch (preset) {
    case 'inside':
      return { lat: site.lat, lng: site.lng, accuracy: 10 };
    case 'boundary': {
      // 场地半径 - 5 米处
      const offsetLat = ((site.radius - 5) / 111320);
      return { lat: site.lat + offsetLat, lng: site.lng, accuracy: 15 };
    }
    case 'outside': {
      // 场地半径 + 100 米处
      const offsetLat = ((site.radius + 100) / 111320);
      return { lat: site.lat + offsetLat, lng: site.lng, accuracy: 20 };
    }
    case 'lowAccuracy':
      return { lat: site.lat, lng: site.lng, accuracy: site.maxLocationError + 10 };
    case 'fail':
    default:
      return null;
  }
}

/** 找到最佳匹配场地（距离最近且通过校验的） */
function findBestSite(
  lat: number,
  lng: number,
  accuracy: number,
  availableSites: Site[],
): { site: Site; distance: number; valid: boolean; failReason?: string } | null {
  if (availableSites.length === 0) return null;

  const distances: SiteDistance[] = availableSites.map((site) => ({
    site,
    distance: haversineDistance(lat, lng, site.lat, site.lng),
  }));

  distances.sort((a, b) => a.distance - b.distance);

  const best = distances[0];

  // 校验定位精度
  if (accuracy > best.site.maxLocationError) {
    return {
      site: best.site,
      distance: best.distance,
      valid: false,
      failReason: `定位精度不足（当前 ${accuracy} 米，要求 ≤ ${best.site.maxLocationError} 米）`,
    };
  }

  // 校验距离 + 精度 <= 半径
  if (best.distance + accuracy > best.site.radius) {
    return {
      site: best.site,
      distance: best.distance,
      valid: false,
      failReason: `不在允许打卡区域内（距场地 ${best.distance} 米 + 精度 ${accuracy} 米 > 允许半径 ${best.site.radius} 米）`,
    };
  }

  return { site: best.site, distance: best.distance, valid: true };
}

// ========== 组件 ==========

export default function PunchPage() {
  const { currentEmployee } = useAuth();
  const navigate = useNavigate();

  // 时钟
  const [time, setTime] = useState('');
  useEffect(() => {
    const update = () => {
      const now = new Date();
      setTime(
        `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`,
      );
    };
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, []);

  // 定位
  const [location, setLocation] = useState<LocationState>({ status: 'idle' });

  // 自拍
  const [selfie, setSelfie] = useState<SelfieState>({ status: 'idle' });
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // 演示模式（开发环境自动设为场地内）
  const isDev = import.meta.env.DEV;
  const [demoPreset, setDemoPreset] = useState<DemoPreset>(isDev ? 'inside' : null);

  // 提交中
  const [submitting, setSubmitting] = useState(false);

  // ========== 规则匹配（计算属性，非 effect） ==========

  const { matchedRules, availableSites } = useMemo(() => {
    if (!currentEmployee) return { matchedRules: [], availableSites: [] };
    const rules = matchRulesForEmployee(currentEmployee);
    return {
      matchedRules: rules,
      availableSites: getAvailableSites(rules),
    };
    // currentEmployee 在 AuthProvider 中通过 useState 管理，切换员工时引用会变化
  }, [currentEmployee]);

  // ========== 释放摄像头 ==========

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
    };
  }, []);

  // ========== 定位 ==========

  const requestLocation = useCallback(() => {
    setLocation({ status: 'loading' });

    if (!navigator.geolocation) {
      setLocation({ status: 'error', message: '当前浏览器不支持地理定位' });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation({
          status: 'success',
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
          timestamp: getLocationTimeString(),
        });
      },
      (err) => {
        let message: string;
        switch (err.code) {
          case err.PERMISSION_DENIED:
            message = '定位权限被拒绝，请在系统设置中允许定位';
            break;
          case err.POSITION_UNAVAILABLE:
            message = '无法获取位置信息';
            break;
          case err.TIMEOUT:
            message = '获取定位超时，请重试';
            break;
          default:
            message = `定位失败：${err.message}`;
        }
        setLocation({ status: 'error', message });
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 },
    );
  }, []);

  // ========== 演示模式定位覆盖 ==========

  const effectiveLocation = useMemo(() => {
    if (demoPreset && demoPreset !== 'fail') {
      const demo = getDemoLocation(demoPreset, availableSites);
      if (demo) {
        return {
          status: 'success' as const,
          ...demo,
          timestamp: getLocationTimeString(),
        };
      }
    }
    if (demoPreset === 'fail') {
      return { status: 'error' as const, message: '模拟定位失败' };
    }
    return location;
  }, [demoPreset, availableSites, location]);

  // ========== 场地匹配与校验 ==========

  const siteMatch = useMemo(() => {
    if (effectiveLocation.status !== 'success' || availableSites.length === 0) {
      return null;
    }
    return findBestSite(
      effectiveLocation.lat,
      effectiveLocation.lng,
      effectiveLocation.accuracy,
      availableSites,
    );
  }, [effectiveLocation, availableSites]);

  // ========== 自拍 ==========

  const startSelfie = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 720 }, height: { ideal: 1280 } },
        audio: false,
      });
      streamRef.current = stream;
      setSelfie({ status: 'streaming', stream });

      // 等待 video 元素就绪后播放
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      });
    } catch {
      Toast.show({ content: '无法打开摄像头，请检查权限设置', icon: 'fail' });
    }
  }, []);

  const capturePhoto = useCallback(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(video, 0, 0);

    const photoDataUrl = canvas.toDataURL('image/jpeg', 0.85);

    // 释放摄像头
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }

    setSelfie({ status: 'captured', photoDataUrl });
  }, []);

  const retakeSelfie = useCallback(() => {
    setSelfie({ status: 'idle' });
  }, []);

  // ========== 错误提示 ==========

  const blockReason = useMemo((): string | null => {
    if (!currentEmployee) return null;
    if (!currentEmployee.hasMobilePunch) return '当前员工未开通移动打卡权限';
    if (matchedRules.length === 0) return '暂无匹配的打卡规则或可用场地';
    if (effectiveLocation.status === 'idle') return '尚未获取定位，请先完成定位';
    if (effectiveLocation.status === 'loading') return null; // 加载中不算错误
    if (effectiveLocation.status === 'error') return effectiveLocation.message;
    if (!siteMatch) return '暂无匹配的打卡场地';
    if (!siteMatch.valid) return siteMatch.failReason ?? '不满足打卡条件';
    return null; // 可以打卡
  }, [currentEmployee, matchedRules, effectiveLocation, siteMatch]);

  const canPunch = blockReason === null && effectiveLocation.status !== 'loading';

  // ========== 打卡提交 ==========

  const handlePunch = useCallback(
    (type: 'in' | 'out') => {
      if (!currentEmployee) return;
      if (effectiveLocation.status !== 'success') return;
      if (!siteMatch?.valid) return;

      // 再次完整校验
      if (!currentEmployee.hasMobilePunch) {
        Toast.show({ content: '当前员工未开通移动打卡权限', icon: 'fail' });
        return;
      }
      if (effectiveLocation.accuracy > siteMatch.site.maxLocationError) {
        Toast.show({ content: '定位精度不足', icon: 'fail' });
        return;
      }
      if (siteMatch.distance + effectiveLocation.accuracy > siteMatch.site.radius) {
        Toast.show({ content: '不在允许打卡区域', icon: 'fail' });
        return;
      }

      setSubmitting(true);
      try {
        const record = {
          id: generateRecordId(),
          employeeId: currentEmployee.id,
          employeeName: currentEmployee.name,
          type,
          serverTime: getServerTimeString(),
          locationTime: effectiveLocation.timestamp,
          lat: effectiveLocation.lat,
          lng: effectiveLocation.lng,
          siteId: siteMatch.site.id,
          siteName: siteMatch.site.name,
          distance: siteMatch.distance,
          accuracy: effectiveLocation.accuracy,
          selfie: selfie.status === 'captured' ? selfie.photoDataUrl : '',
        };

        addRecord(record);
        navigate(`/mobile/punch/success?id=${record.id}`, { replace: true });
      } finally {
        setSubmitting(false);
      }
    },
    [currentEmployee, effectiveLocation, siteMatch, selfie, navigate],
  );

  // ========== 无权限 ==========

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

  if (matchedRules.length === 0) {
    return (
      <div className="mobile-page">
        <div className="empty-placeholder" style={{ paddingTop: 120 }}>
          <p style={{ fontSize: 16, color: '#ff4d4f', marginBottom: 8 }}>
            ⚠️ 暂无匹配的打卡规则
          </p>
          <p style={{ fontSize: 13, color: '#999' }}>
            当前没有生效中的打卡规则适用于您
          </p>
        </div>
      </div>
    );
  }

  // ========== 正常打卡页 ==========

  return (
    <div className="mobile-page">
      <div className={styles.container}>
        {/* 时钟 */}
        <div className={styles.clockSection}>
          <div className={styles.clock}>{time}</div>
          <div className={styles.date}>{new Date().toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' })}</div>
        </div>

        {/* 定位状态 */}
        <div className={styles.notes} style={{ marginBottom: 12 }}>
          <div className={styles.notesTitle}>📍 定位状态</div>
          {effectiveLocation.status === 'loading' && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 0' }}>
              <SpinLoading style={{ '--size': '18px' }} />
              <span style={{ fontSize: 13, color: '#666' }}>正在获取定位...</span>
            </div>
          )}
          {effectiveLocation.status === 'idle' && (
            <div style={{ padding: '8px 0' }}>
              <p style={{ fontSize: 13, color: '#999', margin: '0 0 8px' }}>尚未获取定位</p>
              <Button size="small" color="primary" onClick={requestLocation}>
                获取定位
              </Button>
            </div>
          )}
          {effectiveLocation.status === 'success' && (
            <div style={{ fontSize: 12, color: '#666', lineHeight: 1.8 }}>
              <div>经度：{effectiveLocation.lng.toFixed(6)}</div>
              <div>纬度：{effectiveLocation.lat.toFixed(6)}</div>
              <div>定位精度：{effectiveLocation.accuracy} 米</div>
              <div>定位时间：{effectiveLocation.timestamp}</div>
              <Button size="small" style={{ marginTop: 6 }} onClick={requestLocation}>
                重新定位
              </Button>
            </div>
          )}
          {effectiveLocation.status === 'error' && (
            <div style={{ padding: '8px 0' }}>
              <p style={{ fontSize: 13, color: '#ff4d4f', margin: '0 0 8px' }}>
                ⚠️ {effectiveLocation.message}
              </p>
              <Button size="small" color="primary" onClick={requestLocation}>
                重新定位
              </Button>
            </div>
          )}
        </div>

        {/* 场地匹配 */}
        {effectiveLocation.status === 'success' && siteMatch && (
          <div className={styles.notes} style={{ marginBottom: 12 }}>
            <div className={styles.notesTitle}>🏢 匹配场地</div>
            <div style={{ fontSize: 12, color: '#666', lineHeight: 1.8 }}>
              <div>场地：{siteMatch.site.name}</div>
              <div>地址：{siteMatch.site.address}</div>
              <div>距场地中心：{siteMatch.distance} 米</div>
              <div>允许半径：{siteMatch.site.radius} 米</div>
              <div>定位精度：{effectiveLocation.accuracy} 米</div>
              {!siteMatch.valid && (
                <div style={{ color: '#ff4d4f', marginTop: 4, fontWeight: 500 }}>
                  ❌ {siteMatch.failReason}
                </div>
              )}
              {siteMatch.valid && (
                <div style={{ color: '#52c41a', marginTop: 4, fontWeight: 500 }}>
                  ✅ 满足打卡条件
                </div>
              )}
            </div>
          </div>
        )}

        {effectiveLocation.status === 'success' && !siteMatch && (
          <div className={styles.notes} style={{ marginBottom: 12 }}>
            <div className={styles.notesTitle}>🏢 匹配场地</div>
            <div style={{ fontSize: 13, color: '#ff4d4f', padding: '8px 0' }}>
              暂无匹配的打卡场地
            </div>
          </div>
        )}

        {/* 实时自拍 */}
        <div className={styles.notes} style={{ marginBottom: 12 }}>
          <div className={styles.notesTitle}>📷 实时自拍（可选）</div>

          {selfie.status === 'idle' && (
            <div style={{ padding: '8px 0', textAlign: 'center' }}>
              <p style={{ fontSize: 13, color: '#999', margin: '0 0 8px' }}>
                可选，完成自拍后将随打卡记录一同保存
              </p>
              <Button size="small" color="primary" onClick={startSelfie}>
                开始拍照
              </Button>
            </div>
          )}

          {selfie.status === 'streaming' && (
            <div style={{ padding: '8px 0', textAlign: 'center' }}>
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                style={{
                  width: '100%',
                  maxWidth: 280,
                  borderRadius: 8,
                  background: '#000',
                  display: 'block',
                  margin: '0 auto',
                }}
              />
              <Button
                size="small"
                color="primary"
                style={{ marginTop: 8 }}
                onClick={capturePhoto}
              >
                拍照
              </Button>
            </div>
          )}

          {selfie.status === 'captured' && (
            <div style={{ padding: '8px 0', textAlign: 'center' }}>
              <img
                src={selfie.photoDataUrl}
                alt="自拍预览"
                style={{
                  width: '100%',
                  maxWidth: 200,
                  borderRadius: 8,
                  display: 'block',
                  margin: '0 auto',
                }}
              />
              <Button
                size="small"
                style={{ marginTop: 8 }}
                onClick={retakeSelfie}
              >
                重新拍摄
              </Button>
            </div>
          )}
        </div>

        {/* 错误提示 */}
        {blockReason && (
          <div
            style={{
              padding: 10,
              marginBottom: 12,
              background: '#fff2f0',
              border: '1px solid #ffccc7',
              borderRadius: 8,
              fontSize: 13,
              color: '#ff4d4f',
              textAlign: 'center',
            }}
          >
            ⚠️ {blockReason}
          </div>
        )}

        {/* 签到/签退按钮 */}
        <div style={{ display: 'flex', gap: 16, justifyContent: 'center', paddingBottom: 16 }}>
          <Button
            color="primary"
            size="large"
            disabled={!canPunch}
            loading={submitting}
            onClick={() => handlePunch('in')}
            style={{ flex: 1, maxWidth: 160 }}
          >
            签到
          </Button>
          <Button
            color="danger"
            size="large"
            disabled={!canPunch}
            loading={submitting}
            onClick={() => handlePunch('out')}
            style={{ flex: 1, maxWidth: 160 }}
          >
            签退
          </Button>
        </div>

        {/* 使用说明 */}
        <div className={styles.notes}>
          <div className={styles.notesTitle}>使用说明</div>
          <ul className={styles.notesList}>
            <li>请确保在允许的场地范围内打卡</li>
            <li>打卡需开启手机 GPS 定位功能</li>
            <li>支持实时自拍，不支持相册上传</li>
            <li>如有问题请联系 HR 部门</li>
          </ul>
        </div>

        {/* 演示模式（仅开发环境） */}
        {isDev && (
          <div
            style={{
              marginTop: 16,
              padding: 12,
              background: '#fffbe6',
              border: '1px solid #ffe58f',
              borderRadius: 8,
            }}
          >
            <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 8, color: '#ad6800' }}>
              🧪 演示模式（仅开发环境可见）
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              <Button
                size="small"
                color={demoPreset === 'inside' ? 'primary' : 'default'}
                onClick={() => setDemoPreset('inside')}
              >
                场地内
              </Button>
              <Button
                size="small"
                color={demoPreset === 'boundary' ? 'primary' : 'default'}
                onClick={() => setDemoPreset('boundary')}
              >
                边界附近
              </Button>
              <Button
                size="small"
                color={demoPreset === 'outside' ? 'primary' : 'default'}
                onClick={() => setDemoPreset('outside')}
              >
                场地外
              </Button>
              <Button
                size="small"
                color={demoPreset === 'lowAccuracy' ? 'primary' : 'default'}
                onClick={() => setDemoPreset('lowAccuracy')}
              >
                精度不足
              </Button>
              <Button
                size="small"
                color={demoPreset === 'fail' ? 'primary' : 'default'}
                onClick={() => setDemoPreset('fail')}
              >
                定位失败
              </Button>
              {demoPreset && (
                <Button size="small" onClick={() => setDemoPreset(null)}>
                  重置
                </Button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* 隐藏 canvas 用于拍照 */}
      <canvas ref={canvasRef} style={{ display: 'none' }} />

      {/* 提交中的遮罩 */}
      <Mask visible={submitting} opacity={0.3}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
          <SpinLoading style={{ '--size': '36px' }} />
        </div>
      </Mask>
    </div>
  );
}
