export type BoonId =
  | 'regen_aegis'
  | 'chain_arc_weapon'
  | 'wall_quake_surge'
  | 'execution_detonate'
  | 'ricochet_storm'
  | 'vampiric_frenzy'
  | 'counter_overdrive'
  | 'frost_shatter_nova'
  | 'refuse_boon';

export interface BoonDef {
  id: BoonId;
  name: string;
  tag: string;
  desc: string;
  accent: string;
  iconSvg: string;
  isRefuseOption?: boolean;
}

export type FieldCardId =
  | 'embrace_barrage'
  | 'reaper_scythe'
  | 'singularity_orb'
  | 'orbital_rail_lance'
  | 'zero_g_rupture';

export interface FieldCardDef {
  id: FieldCardId;
  name: string;
  shortLabel: string;
  desc: string;
  color: number;
  hexStr: string;
  duration: number; // 0 = 一次性施放, >0 = 限時武器變身秒數
}

export interface FieldCardSpawn {
  id: string;
  cardId: FieldCardId;
  x: number;
  y: number;
  z: number;
  collected: boolean;
}

/**
 * 房間清場機制詞條（簡潔直覺命名＋專屬幾何圖騰 SVG）：
 * 每次清場抽 3 張機制詞條 ＋ 第 4 張固定「空無一物」
 */
export const MECHANISM_BOONS: readonly BoonDef[] = [
  {
    id: 'regen_aegis',
    name: '護盾',
    tag: '再生',
    desc: '+45 護盾 · 回充 12/s',
    accent: '#38bdf8',
    iconSvg: `<svg viewBox="0 0 80 80" fill="none" stroke="currentColor" stroke-width="2.2">
      <polygon points="40,7 68,20 64,52 40,73 16,52 12,20" fill="currentColor" fill-opacity="0.12"/>
      <polygon points="40,16 58,25 55,48 40,62 25,48 22,25" stroke-dasharray="4 3"/>
      <polygon points="40,26 49,40 40,54 31,40" fill="currentColor" fill-opacity="0.35"/>
      <line x1="40" y1="7" x2="40" y2="26"/>
    </svg>`,
  },
  {
    id: 'chain_arc_weapon',
    name: '連鎖',
    tag: '電弧',
    desc: '近戰跳電 2 目標 · 麻痺',
    accent: '#facc15',
    iconSvg: `<svg viewBox="0 0 80 80" fill="none" stroke="currentColor" stroke-width="2.2">
      <circle cx="40" cy="40" r="30" stroke-dasharray="10 6" opacity="0.55"/>
      <polyline points="45,12 28,39 42,39 32,68" stroke-width="3" stroke-linejoin="miter"/>
      <polyline points="28,39 14,47" stroke-width="1.8"/>
      <polyline points="42,39 62,31" stroke-width="1.8"/>
      <circle cx="14" cy="47" r="3.5" fill="currentColor"/>
      <circle cx="62" cy="31" r="3.5" fill="currentColor"/>
    </svg>`,
  },
  {
    id: 'wall_quake_surge',
    name: '撼地',
    tag: '跑酷',
    desc: '範圍 +45% · 聚怪 · 重置震地',
    accent: '#f97316',
    iconSvg: `<svg viewBox="0 0 80 80" fill="none" stroke="currentColor" stroke-width="2.2">
      <ellipse cx="40" cy="58" rx="30" ry="10" opacity="0.55"/>
      <ellipse cx="40" cy="58" rx="18" ry="6" fill="currentColor" fill-opacity="0.18"/>
      <polyline points="26,20 40,36 54,20" stroke-width="2.8"/>
      <polyline points="30,33 40,47 50,33" stroke-width="2.4"/>
      <line x1="40" y1="10" x2="40" y2="56" stroke-width="2.6"/>
    </svg>`,
  },
  {
    id: 'execution_detonate',
    name: '血爆',
    tag: '處決',
    desc: '7.5m 震波 · 回滿電能',
    accent: '#ef4444',
    iconSvg: `<svg viewBox="0 0 80 80" fill="none" stroke="currentColor" stroke-width="2.2">
      <polygon points="40,8 46,29 68,20 52,37 72,46 50,48 56,70 40,54 24,70 30,48 8,46 28,37 12,20 34,29" fill="currentColor" fill-opacity="0.18"/>
      <circle cx="40" cy="41" r="9" fill="currentColor" fill-opacity="0.45"/>
    </svg>`,
  },
  {
    id: 'ricochet_storm',
    name: '磁錘',
    tag: '投擲',
    desc: '懸停吸怪 · 折射 +1 彈',
    accent: '#a855f7',
    iconSvg: `<svg viewBox="0 0 80 80" fill="none" stroke="currentColor" stroke-width="2.2">
      <circle cx="40" cy="40" r="26" stroke-dasharray="14 6"/>
      <circle cx="40" cy="40" r="14" stroke-dasharray="6 5" opacity="0.7"/>
      <rect x="33" y="33" width="14" height="14" transform="rotate(45 40 40)" fill="currentColor" fill-opacity="0.35"/>
      <polyline points="14,16 32,32" stroke-width="2"/>
      <polyline points="66,64 48,48" stroke-width="2"/>
    </svg>`,
  },
  {
    id: 'vampiric_frenzy',
    name: '嗜血',
    tag: '攻速',
    desc: '命中 +4 HP · 攻移速 +18%',
    accent: '#f43f5e',
    iconSvg: `<svg viewBox="0 0 80 80" fill="none" stroke="currentColor" stroke-width="2.2">
      <path d="M40,12 C54,30 60,42 60,51 A20,20 0 0,1 20,51 C20,42 26,30 40,12 Z" fill="currentColor" fill-opacity="0.16"/>
      <polyline points="18,22 62,62" stroke-width="2.6"/>
      <polyline points="62,22 18,62" stroke-width="2.6"/>
      <circle cx="40" cy="48" r="5" fill="currentColor"/>
    </svg>`,
  },
  {
    id: 'counter_overdrive',
    name: '反擊',
    tag: '破招',
    desc: '破招震碎 6m 盾牌 · 群暈',
    accent: '#fde047',
    iconSvg: `<svg viewBox="0 0 80 80" fill="none" stroke="currentColor" stroke-width="2.2">
      <polygon points="40,10 64,40 40,70 16,40" fill="currentColor" fill-opacity="0.14"/>
      <polyline points="20,40 34,40 40,26 46,54 52,40 66,40" stroke-width="2.6"/>
      <line x1="12" y1="18" x2="24" y2="26"/>
      <line x1="68" y1="18" x2="56" y2="26"/>
      <line x1="12" y1="62" x2="24" y2="54"/>
      <line x1="68" y1="62" x2="56" y2="54"/>
    </svg>`,
  },
  {
    id: 'frost_shatter_nova',
    name: '引爆',
    tag: '異常',
    desc: '重擊異常目標 · 5.5m 爆傷 45',
    accent: '#2dd4bf',
    iconSvg: `<svg viewBox="0 0 80 80" fill="none" stroke="currentColor" stroke-width="2.2">
      <polygon points="40,10 66,25 66,55 40,70 14,55 14,25" fill="currentColor" fill-opacity="0.12"/>
      <line x1="40" y1="10" x2="40" y2="70"/>
      <line x1="14" y1="25" x2="66" y2="55"/>
      <line x1="66" y1="25" x2="14" y2="55"/>
      <polygon points="40,28 50,40 40,52 30,40" fill="currentColor" fill-opacity="0.4"/>
    </svg>`,
  },
];

export const REFUSE_BOON_DEF: BoonDef = {
  id: 'refuse_boon',
  name: '空無一物',
  tag: '棄選收益',
  desc: '+110G · +30 HP · 掉金 +30%',
  accent: '#eab308',
  isRefuseOption: true,
  iconSvg: `<svg viewBox="0 0 80 80" fill="none" stroke="currentColor" stroke-width="2.2">
    <circle cx="40" cy="40" r="24" stroke-dasharray="5 5" opacity="0.8"/>
    <line x1="18" y1="62" x2="62" y2="18" stroke-width="2.8"/>
    <polygon points="40,29 51,40 40,51 29,40" fill="currentColor" fill-opacity="0.16"/>
  </svg>`,
};

/**
 * 必須靠蹬牆跳在高處搶奪的場地一次性強力卡：
 */
export const FIELD_CARDS: Record<FieldCardId, FieldCardDef> = {
  embrace_barrage: {
    id: 'embrace_barrage',
    name: '爆裂彈幕',
    shortLabel: '爆裂彈幕 [G]',
    desc: '雙手環抱凝聚 7 枚高爆彈向前齊射引爆',
    color: 0xf97316,
    hexStr: '#f97316',
    duration: 0,
  },
  reaper_scythe: {
    id: 'reaper_scythe',
    name: '死神鐮刀',
    shortLabel: '死神鐮刀',
    desc: '14 秒內武器化為巨鐮，每次揮擊射出旋轉穿透鐮刃',
    color: 0xef4444,
    hexStr: '#ef4444',
    duration: 14.0,
  },
  singularity_orb: {
    id: 'singularity_orb',
    name: '奇點黑洞',
    shortLabel: '奇點黑洞 [G]',
    desc: '手搓黑洞拋出，3.8 秒內強吸壓扁敵群後坍縮引爆',
    color: 0xa855f7,
    hexStr: '#a855f7',
    duration: 0,
  },
  orbital_rail_lance: {
    id: 'orbital_rail_lance',
    name: '軌道雷槍',
    shortLabel: '軌道雷槍 [G]',
    desc: '貫穿全場的高壓電磁光束，無視隔板並重度麻痺',
    color: 0x38bdf8,
    hexStr: '#38bdf8',
    duration: 0,
  },
  zero_g_rupture: {
    id: 'zero_g_rupture',
    name: '反重力場',
    shortLabel: '反重力場 [G]',
    desc: '將 14m 內敵群吊起浮空後集體砸地破防',
    color: 0x2dd4bf,
    hexStr: '#2dd4bf',
    duration: 0,
  },
};

export const FIELD_CARD_POOL: readonly FieldCardId[] = [
  'embrace_barrage',
  'reaper_scythe',
  'singularity_orb',
  'orbital_rail_lance',
  'zero_g_rupture',
];

export function rollRoomClearBoons(ownedCounts: Readonly<Record<string, number>>): BoonDef[] {
  const pool = [...MECHANISM_BOONS].sort((a, b) => {
    const ca = ownedCounts[a.id] ?? 0;
    const cb = ownedCounts[b.id] ?? 0;
    if (ca !== cb) return ca - cb + (Math.random() - 0.5) * 0.6;
    return Math.random() - 0.5;
  });
  return [...pool.slice(0, 3), REFUSE_BOON_DEF];
}
