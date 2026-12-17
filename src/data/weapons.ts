export type WeaponId = 'warhammer' | 'axe';
export type SpellId = 'snap_bolts' | 'chain_lightning';
export type AttackKind = 'light' | 'heavy';
export type ExecutionType = 'WALL' | 'TABLE' | 'BACK' | 'HEAD' | 'LEG' | 'FRONT';

export type SwingPattern =
  | 'SWEEP_R2L'
  | 'DIAG_DOWN_L2R'
  | 'FLIP_UPPERCUT'
  | 'DIAG_DOWN_R2L'
  | 'OVERHEAD_SLAM';

export type BoltShape = 'needle' | 'prism' | 'ring_dart' | 'spear' | 'star_lance' | 'gemini_star';

export interface FloatingBoltSlotSpec {
  slotIndex: number;
  shape: BoltShape;
  color: number;
  trailColor: number;
  /** 相機空間獨立懸停基準座標 */
  offsetX: number;
  offsetY: number;
  offsetZ: number;
  bobPhase: number;
  damageMult: number;
  speedMult: number;
}

export interface PatternSpec {
  id: SwingPattern;
  label: string;
  damageMult: number;
  staggerMult: number;
  knockUp: number;
  /** 橫向掃描半角 (rad) */
  maxSweepRad: number;
  /** 牆柱撞擊探測係數：水平橫掃最寬易彈刀，上挑與垂直重劈較窄適合貼牆作戰 */
  wallReachFactor: number;
  /** 揮擊氣流 3D 傾角 (rad) */
  slashTiltZ: number;
  slashDir: 1 | -1;
}

export interface AttackSpec {
  damage: number;
  staggerPower: number;
  guardBreak: boolean;
  ignoreRecoil: boolean;
  range: number;
  arcCos: number;
  windup: number;
  active: number;
  recovery: number;
  recoilDuration: number;
  knockback: number;
  hitstop: number;
  shake: number;
  fovPunch: number;
  /** 長按左鍵蓄力參數 */
  chargeMinHold: number;
  chargeMaxTime: number;
  chargeDamageMult: number;
  chargeStaggerMult: number;
  chargeKnockbackMult: number;
  /** 右鍵範圍衝擊波參數（aoeRadius > 0 時啟用） */
  aoeRadius: number;
  aoeDamage: number;
  aoeStagger: number;
  aoeKnockback: number;
  aoeKnockUp: number;
  aoeCooldown: number;
}

export interface WeaponSpec {
  id: WeaponId;
  name: string;
  twoHanded: boolean;
  lightCombo: readonly SwingPattern[];
  light: AttackSpec;
  heavy: AttackSpec;
}

export interface ExecutionSpec {
  type: ExecutionType;
  label: string;
  goldBonus: number;
  healAmount: number;
  duration: number;
  beat1At: number; // 0~1 第一段打擊（斷腿／左劈下跪／砸腳／推撞牆）時間點
  beat2At: number; // 0~1 第二段終結（頭入胸／上挑飛頭／砸碎頭／全壘打擊飛）時間點
  idealDist: number; // 演出時玩家與敵人拉齊的理想距離
  hitstop: number;
  shake: number;
  fovPunch: number;
  lungeDistance: number;
  camPitchOffset: number;
  camRollOffset: number;
}

export const SWING_PATTERNS: Record<SwingPattern, PatternSpec> = {
  SWEEP_R2L: {
    id: 'SWEEP_R2L',
    label: '橫掃',
    damageMult: 1.0,
    staggerMult: 1.0,
    knockUp: 0,
    maxSweepRad: 1.35,
    wallReachFactor: 1.04,
    slashTiltZ: 0.08,
    slashDir: 1,
  },
  DIAG_DOWN_L2R: {
    id: 'DIAG_DOWN_L2R',
    label: '左斜劈',
    damageMult: 1.08,
    staggerMult: 1.05,
    knockUp: 0,
    maxSweepRad: 0.94,
    wallReachFactor: 0.88,
    slashTiltZ: -0.78,
    slashDir: -1,
  },
  FLIP_UPPERCUT: {
    id: 'FLIP_UPPERCUT',
    label: '反手上挑',
    damageMult: 0.96,
    staggerMult: 1.4,
    knockUp: 6.4,
    maxSweepRad: 0.56,
    wallReachFactor: 0.72,
    slashTiltZ: 0.68,
    slashDir: 1,
  },
  DIAG_DOWN_R2L: {
    id: 'DIAG_DOWN_R2L',
    label: '右斜劈',
    damageMult: 1.12,
    staggerMult: 1.1,
    knockUp: 0,
    maxSweepRad: 0.94,
    wallReachFactor: 0.88,
    slashTiltZ: 0.78,
    slashDir: 1,
  },
  OVERHEAD_SLAM: {
    id: 'OVERHEAD_SLAM',
    label: '震地重砸',
    damageMult: 1.0,
    staggerMult: 1.0,
    knockUp: 4.8,
    maxSweepRad: 0.28,
    wallReachFactor: 0.55,
    slashTiltZ: 0,
    slashDir: 1,
  },
};

export const FLOATING_BOLT_SLOTS: readonly FloatingBoltSlotSpec[] = [
  // 內環 5 枚（初始即可喚出）
  {
    slotIndex: 0,
    shape: 'needle',
    color: 0x38bdf8,
    trailColor: 0x38bdf8,
    offsetX: -0.22,
    offsetY: 0.02,
    offsetZ: -0.08,
    bobPhase: 0.0,
    damageMult: 1.0,
    speedMult: 1.08,
  },
  {
    slotIndex: 1,
    shape: 'prism',
    color: 0x0ea5e9,
    trailColor: 0x38bdf8,
    offsetX: -0.14,
    offsetY: 0.17,
    offsetZ: -0.04,
    bobPhase: 1.3,
    damageMult: 1.1,
    speedMult: 0.98,
  },
  {
    slotIndex: 2,
    shape: 'gemini_star',
    color: 0x818cf8,
    trailColor: 0x60a5fa,
    offsetX: 0.01,
    offsetY: 0.25,
    offsetZ: -0.06,
    bobPhase: 2.5,
    damageMult: 1.18,
    speedMult: 1.05,
  },
  {
    slotIndex: 3,
    shape: 'ring_dart',
    color: 0x60a5fa,
    trailColor: 0x60a5fa,
    offsetX: 0.14,
    offsetY: 0.19,
    offsetZ: -0.1,
    bobPhase: 3.8,
    damageMult: 1.0,
    speedMult: 1.12,
  },
  {
    slotIndex: 4,
    shape: 'star_lance',
    color: 0x93c5fd,
    trailColor: 0x93c5fd,
    offsetX: 0.21,
    offsetY: 0.05,
    offsetZ: -0.05,
    bobPhase: 5.1,
    damageMult: 1.14,
    speedMult: 1.02,
  },
  // 外環擴容 5 枚（技能樹「群影擴容」Lv.1 開放至 8 枚、Lv.2 開放全 10 枚）
  {
    slotIndex: 5,
    shape: 'spear',
    color: 0x22d3ee,
    trailColor: 0x22d3ee,
    offsetX: -0.31,
    offsetY: 0.15,
    offsetZ: -0.12,
    bobPhase: 0.7,
    damageMult: 1.08,
    speedMult: 1.06,
  },
  {
    slotIndex: 6,
    shape: 'gemini_star',
    color: 0xa78bfa,
    trailColor: 0x818cf8,
    offsetX: -0.18,
    offsetY: 0.31,
    offsetZ: -0.09,
    bobPhase: 1.9,
    damageMult: 1.2,
    speedMult: 1.04,
  },
  {
    slotIndex: 7,
    shape: 'ring_dart',
    color: 0x38bdf8,
    trailColor: 0x7dd3fc,
    offsetX: 0.19,
    offsetY: 0.31,
    offsetZ: -0.09,
    bobPhase: 3.1,
    damageMult: 1.08,
    speedMult: 1.1,
  },
  {
    slotIndex: 8,
    shape: 'prism',
    color: 0xc084fc,
    trailColor: 0xa78bfa,
    offsetX: 0.31,
    offsetY: 0.16,
    offsetZ: -0.12,
    bobPhase: 4.3,
    damageMult: 1.12,
    speedMult: 1.0,
  },
  {
    slotIndex: 9,
    shape: 'gemini_star',
    color: 0xf472b6,
    trailColor: 0xc084fc,
    offsetX: 0.01,
    offsetY: 0.38,
    offsetZ: -0.11,
    bobPhase: 5.6,
    damageMult: 1.25,
    speedMult: 1.08,
  },
];

export const WEAPONS: Record<WeaponId, WeaponSpec> = {
  warhammer: {
    id: 'warhammer',
    name: '雙手重錘',
    twoHanded: true,
    lightCombo: ['SWEEP_R2L', 'DIAG_DOWN_L2R', 'FLIP_UPPERCUT', 'DIAG_DOWN_R2L'],
    // 左鍵：點按俐落快速橫掃（active 縮至 0.13s 爆發揮擊）；長按進蓄力，滿蓄 1.85x 傷害與破防擊飛
    light: {
      damage: 48,
      staggerPower: 74,
      guardBreak: false,
      ignoreRecoil: false,
      range: 2.15,
      arcCos: 0.05,
      windup: 0.24,
      active: 0.13,
      recovery: 0.42,
      recoilDuration: 0.28,
      knockback: 12.5,
      hitstop: 0.115,
      shake: 0.36,
      fovPunch: 5.6,
      chargeMinHold: 0.16,
      chargeMaxTime: 0.75,
      chargeDamageMult: 1.85,
      chargeStaggerMult: 1.75,
      chargeKnockbackMult: 1.45,
      aoeRadius: 0,
      aoeDamage: 0,
      aoeStagger: 0,
      aoeKnockback: 0,
      aoeKnockUp: 0,
      aoeCooldown: 0,
    },
    // 右鍵：大範圍震地衝擊波重砸（前方 4.8m 半徑範圍震飛＋破防，適合解圍與反制包圍圈）
    heavy: {
      damage: 86,
      staggerPower: 130,
      guardBreak: true,
      ignoreRecoil: true,
      range: 2.4,
      arcCos: 0.45,
      windup: 0.44,
      active: 0.14,
      recovery: 0.62,
      recoilDuration: 0.26,
      knockback: 15.5,
      hitstop: 0.14,
      shake: 0.54,
      fovPunch: 9.0,
      chargeMinHold: 0,
      chargeMaxTime: 0,
      chargeDamageMult: 1,
      chargeStaggerMult: 1,
      chargeKnockbackMult: 1,
      aoeRadius: 4.8,
      aoeDamage: 68,
      aoeStagger: 105,
      aoeKnockback: 14.0,
      aoeKnockUp: 4.8,
      aoeCooldown: 2.2,
    },
  },
  axe: {
    id: 'axe',
    name: '手斧',
    twoHanded: false,
    lightCombo: ['DIAG_DOWN_R2L', 'DIAG_DOWN_L2R', 'FLIP_UPPERCUT'],
    light: {
      damage: 25,
      staggerPower: 30,
      guardBreak: false,
      ignoreRecoil: false,
      range: 1.72,
      arcCos: 0.3,
      windup: 0.07,
      active: 0.08,
      recovery: 0.15,
      recoilDuration: 0.12,
      knockback: 4.8,
      hitstop: 0.048,
      shake: 0.14,
      fovPunch: 2.2,
      chargeMinHold: 0.16,
      chargeMaxTime: 0.48,
      chargeDamageMult: 1.6,
      chargeStaggerMult: 1.55,
      chargeKnockbackMult: 1.35,
      aoeRadius: 0,
      aoeDamage: 0,
      aoeStagger: 0,
      aoeKnockback: 0,
      aoeKnockUp: 0,
      aoeCooldown: 0,
    },
    // 單手斧右鍵：3.5m 範圍破防斬擊震波
    heavy: {
      damage: 54,
      staggerPower: 70,
      guardBreak: true,
      ignoreRecoil: true,
      range: 1.95,
      arcCos: 0.42,
      windup: 0.22,
      active: 0.1,
      recovery: 0.3,
      recoilDuration: 0.16,
      knockback: 9.0,
      hitstop: 0.085,
      shake: 0.28,
      fovPunch: 4.6,
      chargeMinHold: 0,
      chargeMaxTime: 0,
      chargeDamageMult: 1,
      chargeStaggerMult: 1,
      chargeKnockbackMult: 1,
      aoeRadius: 3.5,
      aoeDamage: 46,
      aoeStagger: 65,
      aoeKnockback: 9.5,
      aoeKnockUp: 2.6,
      aoeCooldown: 1.8,
    },
  },
};

export const THROW_CONFIG = {
  outboundSpeed: 28,
  returnSpeed: 35,
  maxRange: 17.5,
  hoverDuration: 1.05,
  outboundDamage: 34,
  returnDamage: 44,
  stagger: 60,
  knockback: 8.5,
  returnPull: 6.5,
  enemyHitRadius: 1.05,
  magicHitRadius: 1.6,
  ricochetSearchRadius: 28,
  ricochetDamageMult: 2.0,
  ricochetStagger: 48,
  conductorRadius: 16.5,
  conductorDamage: 24,
  conductorStun: 3.2,
} as const;

export const SPELL_CONFIG = {
  snap_bolts: {
    id: 'snap_bolts' as SpellId,
    name: '蜉蝣遺物',
    maxCharges: 10,
    snapDuration: 0.22,
    fireCooldown: 0.135,
    reloadCooldown: 1.3,
    boltSpeed: 44,
    boltDamage: 20,
    boltStagger: 18,
  },
  chain_lightning: {
    id: 'chain_lightning' as SpellId,
    name: '雷霆擊',
    castRange: 18,
    beamRange: 16.5,
    holdThreshold: 0.18,
    regenDelay: 0.42,
  },
} as const;

export const EXECUTION_SPECS: Record<ExecutionType, ExecutionSpec> = {
  WALL: {
    type: 'WALL',
    label: '撞牆碎顱',
    goldBonus: 50,
    healAmount: 20,
    duration: 0.94,
    beat1At: 0.32,
    beat2At: 0.68,
    idealDist: 1.22,
    hitstop: 0.16,
    shake: 0.64,
    fovPunch: 14,
    lungeDistance: 1.3,
    camPitchOffset: 0.04,
    camRollOffset: 0.16,
  },
  TABLE: {
    type: 'TABLE',
    label: '壓桌碎首',
    goldBonus: 45,
    healAmount: 18,
    duration: 1.06,
    beat1At: 0.26,
    beat2At: 0.70,
    idealDist: 1.22,
    hitstop: 0.16,
    shake: 0.58,
    fovPunch: 13,
    lungeDistance: 1.2,
    camPitchOffset: -0.24,
    camRollOffset: -0.12,
  },
  BACK: {
    type: 'BACK',
    label: '背砸擊飛',
    goldBonus: 45,
    healAmount: 18,
    duration: 1.12,
    beat1At: 0.25,
    beat2At: 0.70,
    idealDist: 1.30,
    hitstop: 0.165,
    shake: 0.62,
    fovPunch: 15,
    lungeDistance: 1.25,
    camPitchOffset: 0.06,
    camRollOffset: 0.18,
  },
  HEAD: {
    type: 'HEAD',
    label: '左劈碎首',
    goldBonus: 45,
    healAmount: 18,
    duration: 1.10,
    beat1At: 0.25,
    beat2At: 0.70,
    idealDist: 1.36,
    hitstop: 0.165,
    shake: 0.62,
    fovPunch: 14,
    lungeDistance: 1.2,
    camPitchOffset: -0.22,
    camRollOffset: -0.14,
  },
  LEG: {
    type: 'LEG',
    label: '碎踵飛顱',
    goldBonus: 40,
    healAmount: 18,
    duration: 1.04,
    beat1At: 0.25,
    beat2At: 0.68,
    idealDist: 1.22,
    hitstop: 0.155,
    shake: 0.56,
    fovPunch: 14,
    lungeDistance: 1.25,
    camPitchOffset: 0.18,
    camRollOffset: 0.1,
  },
  FRONT: {
    type: 'FRONT',
    label: '斷腿壓顱',
    goldBonus: 40,
    healAmount: 18,
    duration: 1.20,
    beat1At: 0.25,
    beat2At: 0.70,
    idealDist: 1.28,
    hitstop: 0.17,
    shake: 0.66,
    fovPunch: 15,
    lungeDistance: 1.2,
    camPitchOffset: -0.26,
    camRollOffset: 0.08,
  },
};
