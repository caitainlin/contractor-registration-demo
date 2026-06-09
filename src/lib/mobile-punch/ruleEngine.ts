import type { Employee, PunchRule, Site } from '../../mock/types';
import { getRules } from '../../utils/ruleStorage';
import { getSites } from '../../utils/siteStorage';

export interface MatchedRule {
  rule: PunchRule;
  sites: Site[];
}

/**
 * 根据员工匹配所有生效中的打卡规则及其可用场地。
 *
 * 匹配条件（全部满足）：
 * 1. 规则状态为 enabled
 * 2. 当前日期在规则有效期内
 * 3. 员工属于规则的适用对象（部门/班组/具体员工）
 * 4. 员工属于规则的关联考勤组
 */
export function matchRulesForEmployee(employee: Employee): MatchedRule[] {
  const allRules = getRules();
  const allSites = getSites();
  const today = new Date().toISOString().slice(0, 10); // YYYY-MM-DD

  const results: MatchedRule[] = [];

  for (const rule of allRules) {
    // 1. 规则已启用
    if (rule.status !== 'enabled') continue;

    // 2. 当前日期在有效期内
    if (rule.effectiveDate && rule.effectiveDate > today) continue;
    if (rule.expirationDate && rule.expirationDate < today) continue;

    // 3. 员工匹配适用对象
    const matchesDept = rule.departmentIds.includes(employee.departmentId);
    const matchesTeam = rule.teamIds.includes(employee.teamId);
    const matchesEmp = rule.employeeIds.includes(employee.id);

    if (!matchesDept && !matchesTeam && !matchesEmp) continue;

    // 4. 员工匹配考勤组
    if (!rule.attendanceGroupIds.includes(employee.attendanceGroupId)) continue;

    // 查找关联的已启用场地
    const enabledSites = rule.siteIds
      .map((siteId) => allSites.find((s) => s.id === siteId))
      .filter((s): s is Site => s !== undefined && s.status === 'enabled');

    if (enabledSites.length > 0) {
      results.push({ rule, sites: enabledSites });
    }
  }

  return results;
}

/**
 * 从匹配结果中提取所有可用场地的去重列表。
 */
export function getAvailableSites(matchedRules: MatchedRule[]): Site[] {
  const seen = new Set<string>();
  const sites: Site[] = [];

  for (const mr of matchedRules) {
    for (const site of mr.sites) {
      if (!seen.has(site.id)) {
        seen.add(site.id);
        sites.push(site);
      }
    }
  }

  return sites;
}
