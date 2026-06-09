// ========== 员工 ==========
export interface Employee {
  id: string;
  name: string;
  departmentId: string;
  teamId: string;
  attendanceGroupId: string;
  phone: string;
  hasMobilePunch: boolean;
}

// ========== 部门 ==========
export interface Department {
  id: string;
  name: string;
}

// ========== 班组 ==========
export interface Team {
  id: string;
  name: string;
  departmentId: string;
}

// ========== 考勤组 ==========
export interface AttendanceGroup {
  id: string;
  name: string;
}

// ========== 场地 ==========
export type SiteStatus = 'enabled' | 'disabled';

export interface Site {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  radius: number;
  maxLocationError: number;
  manager: string;
  effectiveDate: string;
  expirationDate: string;
  status: SiteStatus;
}

// ========== 移动打卡规则 ==========
export interface PunchRule {
  id: string;
  name: string;
  siteIds: string[];
  attendanceGroupIds: string[];
  allowedTimeStart: string;
  allowedTimeEnd: string;
  maxDistance: number;
}

// ========== 成功打卡记录 ==========
export interface PunchRecord {
  id: string;
  employeeId: string;
  siteId: string;
  time: string;
  type: 'in' | 'out';
  location: string;
  deviceInfo: string;
}

// ========== 失败打卡日志 ==========
export interface AttemptLog {
  id: string;
  employeeId: string;
  time: string;
  reason: string;
  siteId?: string;
  location?: string;
}

// ========== 异常考勤 ==========
export interface AttendanceException {
  id: string;
  employeeId: string;
  date: string;
  type: 'late' | 'early' | 'missing' | 'overtime';
  description: string;
}
