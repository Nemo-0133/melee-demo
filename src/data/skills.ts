export type SkillNodeId =
  | 'bolt_amp'
  | 'bolt_swarm'
  | 'bolt_venom'
  | 'bolt_frost'
  | 'bolt_gemini'
  | 'volt_battery'
  | 'volt_chain'
  | 'volt_lock'
  | 'volt_overload';

export type SkillBranch = 'bolts' | 'lightning';

export interface SkillNodeDef {
  id: SkillNodeId;
  branch: SkillBranch;
  name: string;
  tier: 1 | 2 | 3;
  col: 0 | 1 | 2;
  parentId: SkillNodeId | null;
  maxLevel: number;
  baseCost: number;
  stepCost: number;
  shortTag: string;
  descByLevel: readonly string[];
}

export type SkillLevels = Record<SkillNodeId, number>;

export interface ComputedSpellStats {
  // 蜉蝣遺物（Snap Bolts）
  boltMaxSlots: number; // 5 -> 8 -> 10
  boltDamageMult: number;
  boltSpeedMult: number;
  boltFireCooldown: number;
  boltReloadCooldown: number;
  poisonDpsPerStack: number;
  poisonDuration: number;
  poisonSpreadOnDeath: boolean;
  slowFactor: number; // 0, 0.35, 0.55
  slowDuration: number;
  geminiStarTier: number; // 0 = 無, 1 = 雙數槽進化雙子星芒, 2 = 全部進化＋撞錘雙分裂

  // 雷霆擊（Chain Lightning）
  voltMaxEnergy: number;
  voltRegenPerSec: number;
  voltTapCost: number;
  voltTapDamage: number;
  voltTapMaxTargets: number;
  voltTapChainRadius: number;
  voltTapStun: number;
  voltBeamDrainPerSec: number;
  voltBeamDps: number;
  voltBeamExtraTargets: number;
  voltShockVulnDuration: number;
  voltConductorRadius: number;
  voltConductorBonusDmg: number;
  voltVisualTier: 0 | 1 | 2; // 控制手臂纏電與粒子華麗度層級
}

export const SKILL_TREE_NODES: readonly SkillNodeDef[] = [
  // ================= 蜉蝣遺物分支 =================
  {
    id: 'bolt_amp',
    branch: 'bolts',
    name: '遺物增幅',
    tier: 1,
    col: 1,
    parentId: null,
    maxLevel: 3,
    baseCost: 35,
    stepCost: 30,
    shortTag: '核心威力',
    descByLevel: [
      '基礎形態',
      '傷害 +35% · 彈速 +12%',
      '傷害 +75% · 彈速 +24%',
      '傷害 +120% · 高速連發',
    ],
  },
  {
    id: 'bolt_swarm',
    branch: 'bolts',
    name: '群影擴容',
    tier: 2,
    col: 0,
    parentId: 'bolt_amp',
    maxLevel: 2,
    baseCost: 45,
    stepCost: 45,
    shortTag: '5→8→10發',
    descByLevel: [
      '上限 5 枚',
      '上限 8 枚 · 冷卻 -20%',
      '上限 10 枚 · 冷卻 -38%',
    ],
  },
  {
    id: 'bolt_venom',
    branch: 'bolts',
    name: '劇毒侵蝕',
    tier: 2,
    col: 1,
    parentId: 'bolt_amp',
    maxLevel: 2,
    baseCost: 45,
    stepCost: 45,
    shortTag: '疊毒擴散',
    descByLevel: [
      '未啟用',
      '疊毒 5 層 · 7/s',
      '疊毒 13/s · 死亡擴散',
    ],
  },
  {
    id: 'bolt_frost',
    branch: 'bolts',
    name: '凝滯緩速',
    tier: 2,
    col: 2,
    parentId: 'bolt_amp',
    maxLevel: 2,
    baseCost: 40,
    stepCost: 40,
    shortTag: '冰霧減速',
    descByLevel: [
      '未啟用',
      '緩速 35% · 3.5s',
      '緩速 55% · 4.8s',
    ],
  },
  {
    id: 'bolt_gemini',
    branch: 'bolts',
    name: '雙子星芒',
    tier: 3,
    col: 1,
    parentId: 'bolt_amp',
    maxLevel: 2,
    baseCost: 70,
    stepCost: 65,
    shortTag: '四芒星破甲',
    descByLevel: [
      '未啟用',
      '破盾穿透 · 傷害 +45%',
      '全雙星 · 撞錘雙分裂',
    ],
  },

  // ================= 雷霆擊分支 =================
  {
    id: 'volt_battery',
    branch: 'lightning',
    name: '高壓電容',
    tier: 1,
    col: 1,
    parentId: null,
    maxLevel: 3,
    baseCost: 35,
    stepCost: 30,
    shortTag: '能量條擴容',
    descByLevel: [
      '上限 100 · 回充 24/s',
      '上限 120 · 回充 +25%',
      '上限 140 · 回充 +55%',
      '上限 165 · 回充 +90%',
    ],
  },
  {
    id: 'volt_chain',
    branch: 'lightning',
    name: '連鎖躍弧',
    tier: 2,
    col: 0,
    parentId: 'volt_battery',
    maxLevel: 2,
    baseCost: 45,
    stepCost: 45,
    shortTag: '點按多跳',
    descByLevel: [
      '2 目標跳電',
      '4 目標 · 傷害 +45%',
      '6 目標 · 傷害 +95%',
    ],
  },
  {
    id: 'volt_lock',
    branch: 'lightning',
    name: '脈衝硬控',
    tier: 2,
    col: 1,
    parentId: 'volt_battery',
    maxLevel: 2,
    baseCost: 50,
    stepCost: 45,
    shortTag: '長按Q鎖定',
    descByLevel: [
      '單體硬控 · 38/s',
      '雙目標硬控 · 30/s',
      '三目標 · 23/s · 傷 +65%',
    ],
  },
  {
    id: 'volt_overload',
    branch: 'lightning',
    name: '磁暴雷域',
    tier: 2,
    col: 2,
    parentId: 'volt_battery',
    maxLevel: 2,
    baseCost: 55,
    stepCost: 50,
    shortTag: '易傷與導爆',
    descByLevel: [
      '基礎導電',
      '感電易傷 +25% · 4s',
      '易傷 6s · 導爆 20m ×2',
    ],
  },
];

export function createInitialSkillLevels(): SkillLevels {
  return {
    bolt_amp: 0,
    bolt_swarm: 0,
    bolt_venom: 0,
    bolt_frost: 0,
    bolt_gemini: 0,
    volt_battery: 0,
    volt_chain: 0,
    volt_lock: 0,
    volt_overload: 0,
  };
}

export function isSkillNodeUnlocked(node: SkillNodeDef, levels: SkillLevels): boolean {
  if (!node.parentId) return true;
  return levels[node.parentId] > 0;
}

export function getSkillUpgradeCost(node: SkillNodeDef, currentLv: number): number {
  return node.baseCost + currentLv * node.stepCost;
}

export function computeSpellStats(levels: SkillLevels, barSpellLv = 0): ComputedSpellStats {
  const barMult = 1 + barSpellLv * 0.2;

  const amp = levels.bolt_amp;
  const swarm = levels.bolt_swarm;
  const venom = levels.bolt_venom;
  const frost = levels.bolt_frost;
  const gemini = levels.bolt_gemini;

  const batt = levels.volt_battery;
  const chain = levels.volt_chain;
  const lock = levels.volt_lock;
  const over = levels.volt_overload;

  const boltAmpMult = amp === 0 ? 1.0 : amp === 1 ? 1.35 : amp === 2 ? 1.75 : 2.2;
  const boltMaxSlots = swarm === 0 ? 5 : swarm === 1 ? 8 : 10;

  const voltTotal = batt + chain + lock + over;
  const voltVisualTier: 0 | 1 | 2 = voltTotal >= 5 ? 2 : voltTotal >= 2 ? 1 : 0;

  return {
    // 蜉蝣遺物
    boltMaxSlots,
    boltDamageMult: boltAmpMult * barMult,
    boltSpeedMult: 1 + amp * 0.12,
    boltFireCooldown: amp >= 3 ? 0.085 : amp >= 2 ? 0.105 : 0.135,
    boltReloadCooldown: swarm === 2 ? 0.8 : swarm === 1 ? 1.05 : 1.3,
    poisonDpsPerStack: venom === 0 ? 0 : venom === 1 ? 7 : 13,
    poisonDuration: venom === 2 ? 6.0 : 4.8,
    poisonSpreadOnDeath: venom >= 2,
    slowFactor: frost === 0 ? 0 : frost === 1 ? 0.35 : 0.55,
    slowDuration: frost === 2 ? 4.8 : 3.5,
    geminiStarTier: gemini,

    // 雷霆擊（初期大幅壓低點按傷害與目標數，改由能量條與技能樹成長）
    voltMaxEnergy: 100 + batt * 22,
    voltRegenPerSec: 24 * (1 + batt * 0.28),
    voltTapCost: 26,
    voltTapDamage: Math.round((10 + chain * 5.5) * barMult),
    voltTapMaxTargets: 2 + chain * 2,
    voltTapChainRadius: 7.5 + chain * 2.2,
    voltTapStun: 0.9 + chain * 0.35,
    voltBeamDrainPerSec: lock === 2 ? 23 : lock === 1 ? 30 : 38,
    voltBeamDps: Math.round((14 + lock * 5.5) * barMult),
    voltBeamExtraTargets: lock,
    voltShockVulnDuration: over === 2 ? 6.0 : over === 1 ? 4.0 : 0,
    voltConductorRadius: over >= 2 ? 20.5 : 15.5,
    voltConductorBonusDmg: Math.round((20 + over * 14) * barMult),
    voltVisualTier,
  };
}
