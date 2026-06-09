import type { Site } from '../mock/types';

const STORAGE_KEY = 'mobile-punch-sites';

/** 种子数据 —— 首次使用 localStorage 无数据时初始化 */
const SEED_SITES: Site[] = [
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

function readSites(): Site[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw) as Site[];
    }
  } catch {
    // 数据损坏时回退到种子数据
  }
  // 首次加载：写入种子数据
  localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_SITES));
  return [...SEED_SITES];
}

function writeSites(sites: Site[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(sites));
}

export function getSites(): Site[] {
  return readSites();
}

export function getSiteById(id: string): Site | undefined {
  return readSites().find((s) => s.id === id);
}

export function addSite(site: Site): void {
  const sites = readSites();
  sites.push(site);
  writeSites(sites);
}

export function updateSite(id: string, data: Partial<Site>): void {
  const sites = readSites();
  const index = sites.findIndex((s) => s.id === id);
  if (index !== -1) {
    sites[index] = { ...sites[index], ...data };
    writeSites(sites);
  }
}

export function toggleSiteStatus(id: string): Site | undefined {
  const sites = readSites();
  const index = sites.findIndex((s) => s.id === id);
  if (index !== -1) {
    sites[index] = {
      ...sites[index],
      status: sites[index].status === 'enabled' ? 'disabled' : 'enabled',
    };
    writeSites(sites);
    return sites[index];
  }
  return undefined;
}

/** 生成简短的唯一 ID */
export function generateSiteId(): string {
  return `site-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}
