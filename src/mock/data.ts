import type {
  Employee,
  Department,
  Team,
  AttendanceGroup,
  Site,
  PunchRule,
  PunchRecord,
  AttemptLog,
  AttendanceException,
} from './types';

// ========== 部门 ==========
export const departments: Department[] = [
  { id: 'dept-1', name: '技术部' },
  { id: 'dept-2', name: '产品部' },
  { id: 'dept-3', name: '运营部' },
];

// ========== 班组 ==========
export const teams: Team[] = [
  { id: 'team-1', name: '前端组', departmentId: 'dept-1' },
  { id: 'team-2', name: '后端组', departmentId: 'dept-1' },
  { id: 'team-3', name: '产品组', departmentId: 'dept-2' },
  { id: 'team-4', name: '运营组', departmentId: 'dept-3' },
];

// ========== 考勤组 ==========
export const attendanceGroups: AttendanceGroup[] = [
  { id: 'ag-1', name: '总部考勤组' },
  { id: 'ag-2', name: '远程考勤组' },
];

// ========== 员工 ==========
export const employees: Employee[] = [
  {
    id: 'emp-1',
    name: '张三',
    departmentId: 'dept-1',
    teamId: 'team-1',
    attendanceGroupId: 'ag-1',
    phone: '13800001111',
    hasMobilePunch: true,
  },
  {
    id: 'emp-2',
    name: '李四',
    departmentId: 'dept-1',
    teamId: 'team-2',
    attendanceGroupId: 'ag-1',
    phone: '13800002222',
    hasMobilePunch: true,
  },
  {
    id: 'emp-3',
    name: '王五',
    departmentId: 'dept-2',
    teamId: 'team-3',
    attendanceGroupId: 'ag-2',
    phone: '13800003333',
    hasMobilePunch: false,
  },
  {
    id: 'emp-4',
    name: '赵六',
    departmentId: 'dept-3',
    teamId: 'team-4',
    attendanceGroupId: 'ag-1',
    phone: '13800004444',
    hasMobilePunch: true,
  },
  {
    id: 'emp-5',
    name: '钱七',
    departmentId: 'dept-3',
    teamId: 'team-4',
    attendanceGroupId: 'ag-2',
    phone: '13800005555',
    hasMobilePunch: false,
  },
];

// ========== 场地 ==========
export const sites: Site[] = [
  {
    id: 'site-1',
    name: '总部大楼',
    address: '北京市朝阳区建国路100号',
    lat: 39.9042,
    lng: 116.4074,
    radius: 300,
    maxLocationError: 50,
    manager: '张经理',
    effectiveDate: '2026-01-01',
    expirationDate: '2026-12-31',
    status: 'enabled',
  },
  {
    id: 'site-2',
    name: '研发中心',
    address: '北京市海淀区中关村大街1号',
    lat: 39.9836,
    lng: 116.3059,
    radius: 500,
    maxLocationError: 100,
    manager: '李经理',
    effectiveDate: '2026-01-01',
    expirationDate: '2026-12-31',
    status: 'enabled',
  },
  {
    id: 'site-3',
    name: '上海分公司',
    address: '上海市浦东新区陆家嘴环路200号',
    lat: 31.2304,
    lng: 121.4737,
    radius: 200,
    maxLocationError: 30,
    manager: '王经理',
    effectiveDate: '2026-01-01',
    expirationDate: '2026-12-31',
    status: 'disabled',
  },
];

// ========== 移动打卡规则 ==========
export const punchRules: PunchRule[] = [
  {
    id: 'rule-1',
    name: '总部上下班打卡',
    siteIds: ['site-1'],
    attendanceGroupIds: ['ag-1'],
    allowedTimeStart: '07:00',
    allowedTimeEnd: '22:00',
    maxDistance: 300,
  },
  {
    id: 'rule-2',
    name: '研发中心弹性打卡',
    siteIds: ['site-2'],
    attendanceGroupIds: ['ag-1', 'ag-2'],
    allowedTimeStart: '06:00',
    allowedTimeEnd: '23:59',
    maxDistance: 500,
  },
  {
    id: 'rule-3',
    name: '上海分公司打卡',
    siteIds: ['site-3'],
    attendanceGroupIds: ['ag-2'],
    allowedTimeStart: '08:00',
    allowedTimeEnd: '20:00',
    maxDistance: 200,
  },
];

// ========== 成功打卡记录 ==========
export const punchRecords: PunchRecord[] = [
  {
    id: 'rec-1',
    employeeId: 'emp-1',
    siteId: 'site-1',
    time: '2026-06-09 08:55:32',
    type: 'in',
    location: '北京市朝阳区建国路100号',
    deviceInfo: 'iPhone 16 / iOS 26.0',
  },
  {
    id: 'rec-2',
    employeeId: 'emp-1',
    siteId: 'site-1',
    time: '2026-06-09 18:03:15',
    type: 'out',
    location: '北京市朝阳区建国路100号',
    deviceInfo: 'iPhone 16 / iOS 26.0',
  },
  {
    id: 'rec-3',
    employeeId: 'emp-2',
    siteId: 'site-2',
    time: '2026-06-09 09:12:08',
    type: 'in',
    location: '北京市海淀区中关村大街1号',
    deviceInfo: 'Samsung Galaxy S25 / Android 26',
  },
  {
    id: 'rec-4',
    employeeId: 'emp-2',
    siteId: 'site-2',
    time: '2026-06-09 17:45:50',
    type: 'out',
    location: '北京市海淀区中关村大街1号',
    deviceInfo: 'Samsung Galaxy S25 / Android 26',
  },
  {
    id: 'rec-5',
    employeeId: 'emp-4',
    siteId: 'site-1',
    time: '2026-06-09 08:30:22',
    type: 'in',
    location: '北京市朝阳区建国路100号',
    deviceInfo: 'Xiaomi 16 / Android 26',
  },
  {
    id: 'rec-6',
    employeeId: 'emp-4',
    siteId: 'site-1',
    time: '2026-06-09 18:10:41',
    type: 'out',
    location: '北京市朝阳区建国路100号',
    deviceInfo: 'Xiaomi 16 / Android 26',
  },
  {
    id: 'rec-7',
    employeeId: 'emp-1',
    siteId: 'site-1',
    time: '2026-06-08 08:50:12',
    type: 'in',
    location: '北京市朝阳区建国路100号',
    deviceInfo: 'iPhone 16 / iOS 26.0',
  },
  {
    id: 'rec-8',
    employeeId: 'emp-1',
    siteId: 'site-1',
    time: '2026-06-08 17:58:33',
    type: 'out',
    location: '北京市朝阳区建国路100号',
    deviceInfo: 'iPhone 16 / iOS 26.0',
  },
  {
    id: 'rec-9',
    employeeId: 'emp-2',
    siteId: 'site-2',
    time: '2026-06-08 09:05:44',
    type: 'in',
    location: '北京市海淀区中关村大街1号',
    deviceInfo: 'Samsung Galaxy S25 / Android 26',
  },
  {
    id: 'rec-10',
    employeeId: 'emp-2',
    siteId: 'site-2',
    time: '2026-06-08 18:12:09',
    type: 'out',
    location: '北京市海淀区中关村大街1号',
    deviceInfo: 'Samsung Galaxy S25 / Android 26',
  },
];

// ========== 失败打卡日志 ==========
export const attemptLogs: AttemptLog[] = [
  {
    id: 'log-1',
    employeeId: 'emp-1',
    time: '2026-06-09 08:20:15',
    reason: '不在允许的打卡范围内（距离场地 650 米）',
    siteId: 'site-1',
    location: '北京市朝阳区望京街道',
  },
  {
    id: 'log-2',
    employeeId: 'emp-3',
    time: '2026-06-09 08:45:00',
    reason: '未开通移动打卡权限',
  },
  {
    id: 'log-3',
    employeeId: 'emp-2',
    time: '2026-06-09 06:30:22',
    reason: '不在允许的时间范围内（规则允许 07:00-22:00）',
    siteId: 'site-1',
    location: '北京市朝阳区建国路100号',
  },
  {
    id: 'log-4',
    employeeId: 'emp-5',
    time: '2026-06-09 09:00:00',
    reason: '未开通移动打卡权限',
  },
  {
    id: 'log-5',
    employeeId: 'emp-4',
    time: '2026-06-09 12:05:33',
    reason: 'GPS 信号弱，无法获取准确位置',
    location: '未知',
  },
];

// ========== 异常考勤 ==========
export const attendanceExceptions: AttendanceException[] = [
  {
    id: 'ex-1',
    employeeId: 'emp-1',
    date: '2026-06-08',
    type: 'late',
    description: '上班打卡时间 09:15，迟到 15 分钟',
  },
  {
    id: 'ex-2',
    employeeId: 'emp-2',
    date: '2026-06-08',
    type: 'early',
    description: '下班打卡时间 17:30，早退 30 分钟',
  },
  {
    id: 'ex-3',
    employeeId: 'emp-3',
    date: '2026-06-07',
    type: 'missing',
    description: '全天无打卡记录',
  },
  {
    id: 'ex-4',
    employeeId: 'emp-4',
    date: '2026-06-07',
    type: 'overtime',
    description: '下班打卡时间 22:15，加班 4 小时 15 分钟',
  },
];

// ========== 辅助查询函数 ==========
export function getDepartmentById(id: string): Department | undefined {
  return departments.find((d) => d.id === id);
}

export function getTeamById(id: string): Team | undefined {
  return teams.find((t) => t.id === id);
}

export function getAttendanceGroupById(id: string): AttendanceGroup | undefined {
  return attendanceGroups.find((g) => g.id === id);
}

export function getSiteById(id: string): Site | undefined {
  return sites.find((s) => s.id === id);
}

export function getEmployeeById(id: string): Employee | undefined {
  return employees.find((e) => e.id === id);
}

export function getRecordsByEmployeeId(employeeId: string): PunchRecord[] {
  return punchRecords.filter((r) => r.employeeId === employeeId);
}
