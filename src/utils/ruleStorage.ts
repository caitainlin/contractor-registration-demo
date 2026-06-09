import type { PunchRule } from '../mock/types';

const STORAGE_KEY = 'mobile-punch-rules';

/** 种子数据 —— 首次使用 localStorage 无数据时初始化 */
const SEED_RULES: PunchRule[] = [
  {
    id: 'rule-1',
    name: '总部上下班打卡规则',
    departmentIds: [],
    teamIds: ['team-1'],
    employeeIds: [],
    attendanceGroupIds: ['ag-1'],
    siteIds: ['site-1'],
    effectiveDate: '2026-01-01',
    expirationDate: '2026-12-31',
    forceRealTimeSelfie: true,
    allowOfflineUpload: false,
    status: 'enabled',
  },
  {
    id: 'rule-2',
    name: '研发中心弹性打卡规则',
    departmentIds: [],
    teamIds: ['team-1'],
    employeeIds: [],
    attendanceGroupIds: ['ag-1', 'ag-2'],
    siteIds: ['site-1', 'site-2'],
    effectiveDate: '2026-03-01',
    expirationDate: '2026-12-31',
    forceRealTimeSelfie: true,
    allowOfflineUpload: false,
    status: 'enabled',
  },
  {
    id: 'rule-3',
    name: '运营部考勤规则',
    departmentIds: ['dept-3'],
    teamIds: [],
    employeeIds: ['emp-5'],
    attendanceGroupIds: ['ag-2'],
    siteIds: ['site-2'],
    effectiveDate: '2026-06-01',
    expirationDate: '2026-09-30',
    forceRealTimeSelfie: true,
    allowOfflineUpload: false,
    status: 'disabled',
  },
];

function readRules(): PunchRule[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw) as PunchRule[];
    }
  } catch {
    // 数据损坏时回退到种子数据
  }
  // 首次加载：写入种子数据
  localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_RULES));
  return [...SEED_RULES];
}

function writeRules(rules: PunchRule[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(rules));
}

export function getRules(): PunchRule[] {
  return readRules();
}

export function getRuleById(id: string): PunchRule | undefined {
  return readRules().find((r) => r.id === id);
}

export function addRule(rule: PunchRule): void {
  const rules = readRules();
  rules.push(rule);
  writeRules(rules);
}

export function updateRule(id: string, data: Partial<PunchRule>): void {
  const rules = readRules();
  const index = rules.findIndex((r) => r.id === id);
  if (index !== -1) {
    rules[index] = { ...rules[index], ...data };
    writeRules(rules);
  }
}

export function toggleRuleStatus(id: string): PunchRule | undefined {
  const rules = readRules();
  const index = rules.findIndex((r) => r.id === id);
  if (index !== -1) {
    rules[index] = {
      ...rules[index],
      status: rules[index].status === 'enabled' ? 'disabled' : 'enabled',
    };
    writeRules(rules);
    return rules[index];
  }
  return undefined;
}

/** 生成简短的唯一 ID */
export function generateRuleId(): string {
  return `rule-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}
