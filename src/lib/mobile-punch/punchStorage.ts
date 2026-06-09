export interface StoredPunchRecord {
  /** 记录编号 */
  id: string;
  /** 员工 ID */
  employeeId: string;
  /** 员工姓名 */
  employeeName: string;
  /** 签到或签退 */
  type: 'in' | 'out';
  /** 模拟服务端时间 */
  serverTime: string;
  /** 定位采集时间 */
  locationTime: string;
  /** 纬度 */
  lat: number;
  /** 经度 */
  lng: number;
  /** 匹配场地 ID */
  siteId: string;
  /** 匹配场地名称 */
  siteName: string;
  /** 距场地中心距离（米） */
  distance: number;
  /** 定位精度（米） */
  accuracy: number;
  /** 自拍图片 base64 */
  selfie: string;
}

const STORAGE_KEY = 'mobile-punch-records';

function readRecords(): StoredPunchRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw) as StoredPunchRecord[];
    }
  } catch {
    // 数据损坏时返回空数组
  }
  return [];
}

function writeRecords(records: StoredPunchRecord[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
}

export function getRecords(): StoredPunchRecord[] {
  return readRecords();
}

export function getRecordById(id: string): StoredPunchRecord | undefined {
  return readRecords().find((r) => r.id === id);
}

export function getRecordsByEmployeeId(employeeId: string): StoredPunchRecord[] {
  return readRecords()
    .filter((r) => r.employeeId === employeeId)
    .sort((a, b) => new Date(b.serverTime).getTime() - new Date(a.serverTime).getTime());
}

export function addRecord(record: StoredPunchRecord): void {
  const records = readRecords();
  records.push(record);
  writeRecords(records);
}

/** 生成唯一记录编号 */
export function generateRecordId(): string {
  return `rec-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}
