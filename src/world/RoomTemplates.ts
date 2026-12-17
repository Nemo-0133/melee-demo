import type { CollisionWorld, ColliderTag } from './CollisionWorld';
import type { PropSystem } from './PropSystem';
import { Enemy } from '../entities/Enemy';
import type { SpawnerVent } from '../ai/AIDirector';
import { FIELD_CARD_POOL, type FieldCardSpawn } from '../data/boons';

export type RoomSizeTier = 'small' | 'medium' | 'large';

export type RoomId =
  | 'small_courtyard'
  | 'small_biolab'
  | 'med_cafeteria'
  | 'med_cryo_vault'
  | 'med_reactor_hall'
  | 'large_rotunda'
  | 'large_biodome'
  | 'large_testing_silo';

export type FloorStyle =
  | 'courtyard_grid'
  | 'lab_clean'
  | 'cafeteria_check'
  | 'cryo_metal'
  | 'reactor_plate'
  | 'rotunda_radial'
  | 'botanical_stone'
  | 'silo_concrete';

export type ThrowableSkin =
  | 'barrel'
  | 'crate'
  | 'microscope'
  | 'jar'
  | 'pot'
  | 'cryocan'
  | 'battery';

export interface WallPosterSpec {
  x: number;
  y: number;
  z: number;
  rotY: number;
  width: number;
  height: number;
  title: string;
  accent: string;
  kind: 'chart' | 'anatomy' | 'blueprint' | 'warning';
}

export interface ResearcherCorpseSpec {
  id: string;
  x: number;
  z: number;
  yaw: number;
  pose: 'sprawled' | 'slumped' | 'face_down';
}

export interface RoomLightingConfig {
  bgHex: number;
  fogHex: number;
  fogDensity: number;
  hemiSky: number;
  hemiGround: number;
  hemiIntensity: number;
  sunColor: number;
  sunIntensity: number;
  sunPos: [number, number, number];
}

export interface RoomVisualMeta {
  id: RoomId;
  sizeTier: RoomSizeTier;
  floorStyle: FloorStyle;
  wallColorA: string;
  wallColorB: string;
  ceilingColor: number;
  lightStripColor: number;
  hasGlassDome: boolean;
  isCircularHall: boolean;
  posters: WallPosterSpec[];
  corpses?: ResearcherCorpseSpec[];
  pointLights: { x: number; y: number; z: number; color: number; intensity: number; distance: number }[];
}

export interface RoomCatalogEntry {
  id: RoomId;
  sizeTier: RoomSizeTier;
  name: string;
  subtitle: string;
  width: number;
  depth: number;
}

export interface BuiltRoomResult {
  id: RoomId;
  name: string;
  sizeTier: RoomSizeTier;
  width: number;
  depth: number;
  wallHeight: number;
  doorWidth: number;
  doorHeight: number;
  doorZ: number;
  playerSpawnX: number;
  playerSpawnZ: number;
  variantIndex: number;
  variantLabel: string;
  vents: SpawnerVent[];
  enemies: Enemy[];
  fieldCardSpawns: FieldCardSpawn[];
  corpses: ResearcherCorpseSpec[];
  lighting: RoomLightingConfig;
  visualMeta: RoomVisualMeta;
}

export const ROOM_CATALOG: readonly RoomCatalogEntry[] = [
  {
    id: 'small_courtyard',
    sizeTier: 'small',
    name: '中庭實驗場',
    subtitle: '38×54m · 穹頂 · 油桶',
    width: 38,
    depth: 54,
  },
  {
    id: 'small_biolab',
    sizeTier: 'small',
    name: '生物實驗室',
    subtitle: '40×50m · 實驗桌 · 顯微鏡',
    width: 40,
    depth: 50,
  },
  {
    id: 'med_cafeteria',
    sizeTier: 'medium',
    name: '機構餐廳',
    subtitle: '46×60m · 長餐桌 · 湯鍋',
    width: 46,
    depth: 60,
  },
  {
    id: 'med_cryo_vault',
    sizeTier: 'medium',
    name: '冷凍封存庫',
    subtitle: '48×62m · 冷凍槽 · 鋼瓶',
    width: 48,
    depth: 62,
  },
  {
    id: 'med_reactor_hall',
    sizeTier: 'medium',
    name: '動力反應廳',
    subtitle: '48×64m · 反應塔 · 電池桶',
    width: 48,
    depth: 64,
  },
  {
    id: 'large_rotunda',
    sizeTier: 'large',
    name: '圓形簡報大廳',
    subtitle: '64×64m · 八角圓廳 · 柱陣',
    width: 64,
    depth: 64,
  },
  {
    id: 'large_biodome',
    sizeTier: 'large',
    name: '生態觀測穹頂',
    subtitle: '66×68m · 生態穹頂 · 高柱',
    width: 66,
    depth: 68,
  },
  {
    id: 'large_testing_silo',
    sizeTier: 'large',
    name: '環形戰術實驗井',
    subtitle: '64×68m · 環形深井 · 雙菁英',
    width: 64,
    depth: 68,
  },
];

export const TOTAL_CAMPAIGN_STAGES = 15; // 三輪 × 每輪五間房 ＝ 15 關後接續 Boss（待開放）
export const ROOMS_PER_ROUND = 5;

export interface StageRoundInfo {
  round: 1 | 2 | 3;
  roomInRound: 1 | 2 | 3 | 4 | 5;
  tier: RoomSizeTier;
  hpScale: number;
  isRoundClimax: boolean;
}

export function getStageRoundInfo(stageIndex: number): StageRoundInfo {
  const clamped = Math.max(1, Math.min(TOTAL_CAMPAIGN_STAGES, stageIndex));
  const round = (Math.floor((clamped - 1) / ROOMS_PER_ROUND) + 1) as 1 | 2 | 3;
  const roomInRound = (((clamped - 1) % ROOMS_PER_ROUND) + 1) as 1 | 2 | 3 | 4 | 5;
  const tier: RoomSizeTier = round === 1 ? 'small' : round === 2 ? 'medium' : 'large';
  // 15 關梯度拔高曲線：
  // Round 1 (1~5 小房): 1.00 -> 1.08 -> 1.17 -> 1.27 -> 1.40 (R1 小關底)
  // Round 2 (6~10 中房): 1.52 -> 1.65 -> 1.78 -> 1.93 -> 2.12 (R2 小關底)
  // Round 3 (11~15 大房): 2.28 -> 2.46 -> 2.66 -> 2.88 -> 3.15 (R3 終極防線)
  const scaleTable = [
    1.0, 1.08, 1.17, 1.27, 1.4,
    1.52, 1.65, 1.78, 1.93, 2.12,
    2.28, 2.46, 2.66, 2.88, 3.15,
  ];
  const hpScale = scaleTable[clamped - 1] ?? 3.15;
  return { round, roomInRound, tier, hpScale, isRoundClimax: roomInRound === ROOMS_PER_ROUND };
}

export function pickNextRunRoomId(stageIndex: number, visited: ReadonlySet<RoomId>): RoomId {
  const { tier } = getStageRoundInfo(stageIndex);
  const pool = ROOM_CATALOG.filter((r) => r.sizeTier === tier);
  const fresh = pool.filter((r) => !visited.has(r.id));
  const candidates = fresh.length > 0 ? fresh : pool;
  return candidates[Math.floor(Math.random() * candidates.length)].id;
}

function makeRng(seed: number): () => number {
  let s = (seed ^ 0x9e3779b9) >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

interface PlacedBox {
  id: string;
  tag: ColliderTag;
  cx: number;
  cz: number;
  w: number;
  d: number;
  h: number;
  surfaceKind?: 'labtable' | 'cafetable' | 'kitchencounter' | 'table';
}

type RouteStyle = 'S_CURVE' | 'REVERSE_S' | 'LEFT_ARC' | 'RIGHT_ARC' | 'SPLIT_LOOP';

const ROUTE_LABELS: Record<RouteStyle, string> = {
  S_CURVE: 'S型繞行通道',
  REVERSE_S: '反S繞行通道',
  LEFT_ARC: '西側迂迴線',
  RIGHT_ARC: '東側迂迴線',
  SPLIT_LOOP: '雙翼分岔路',
};

/**
 * 建築框架內的程序化隨機佈局引擎：
 * - 固定建築外殼大小與風格，但內部牆面、結構柱、主題家具全面隨機打亂重排
 * - 先隨機生成 1 條保證可通行主路線（S型／反S／左右弧線／雙翼分岔）
 * - 每次嘗試擺放新牆壁或大型家具前，即時執行 2D 網格 BFS 連通檢測：
 *   確保 (1) 出生點到出口大門必有一條暢通路徑，且 (2) 全場至少 82% 空地連通不出現死區
 */
class ProceduralRoomPlacer {
  private readonly cols: number;
  private readonly rows: number;
  private readonly cellSize = 2.0;
  private readonly halfW: number;
  private readonly halfD: number;
  private readonly blocked: Uint8Array;
  private readonly protectedMask: Uint8Array;
  private readonly startCell: [number, number];
  private readonly goalCell: [number, number];

  private readonly world: CollisionWorld;
  private readonly W: number;
  private readonly D: number;
  private readonly rng: () => number;

  public readonly placed: PlacedBox[] = [];
  public readonly surfaces: PlacedBox[] = [];
  public readonly routeStyle: RouteStyle;

  constructor(
    world: CollisionWorld,
    W: number,
    D: number,
    rng: () => number,
    circularChamfer: boolean,
  ) {
    this.world = world;
    this.W = W;
    this.D = D;
    this.rng = rng;
    this.halfW = W * 0.5;
    this.halfD = D * 0.5;
    this.cols = Math.ceil(W / this.cellSize);
    this.rows = Math.ceil(D / this.cellSize);
    this.blocked = new Uint8Array(this.cols * this.rows);
    this.protectedMask = new Uint8Array(this.cols * this.rows);

    const styles: RouteStyle[] = ['S_CURVE', 'REVERSE_S', 'LEFT_ARC', 'RIGHT_ARC', 'SPLIT_LOOP'];
    this.routeStyle = styles[Math.floor(rng() * styles.length)];

    // 標記四週外牆邊界
    for (let c = 0; c < this.cols; c++) {
      this.setBlocked(c, 0);
      this.setBlocked(c, this.rows - 1);
    }
    for (let r = 0; r < this.rows; r++) {
      this.setBlocked(0, r);
      this.setBlocked(this.cols - 1, r);
    }

    // 若為圓形／八角大廳，把四角斜切區域標為阻擋
    if (circularChamfer) {
      const steps: [number, number, number, number][] = [
        [this.halfW - 4.2, this.halfD - 4.2, 7.6, 7.6],
        [this.halfW - 9.8, this.halfD - 2.6, 5.2, 4.4],
        [this.halfW - 2.6, this.halfD - 9.8, 4.4, 5.2],
      ];
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          for (const [ox, oz, bw, bd] of steps) {
            this.stampMask(this.blocked, sx * ox, sz * oz, bw + 0.8, bd + 0.8, 1);
          }
        }
      }
    }

    this.startCell = this.worldToCell(0, this.halfD - 4.4);
    this.goalCell = this.worldToCell(0, -this.halfD + 3.6);

    // 保護南側出生點與北側大門進出緩衝區
    this.stampMask(this.protectedMask, 0, this.halfD - 4.4, 7.6, 7.2, 1);
    this.stampMask(this.protectedMask, 0, -this.halfD + 4.2, 8.6, 7.6, 1);

    // 雕刻本次進場的隨機主路線保護帶（寬約 3.4m，確保至少有一條清楚流暢的戰術動線）
    this.carveProtectedSpine();
  }

  private worldToCell(x: number, z: number): [number, number] {
    const c = Math.max(1, Math.min(this.cols - 2, Math.floor((x + this.halfW) / this.cellSize)));
    const r = Math.max(1, Math.min(this.rows - 2, Math.floor((z + this.halfD) / this.cellSize)));
    return [c, r];
  }

  private setBlocked(c: number, r: number): void {
    if (c >= 0 && c < this.cols && r >= 0 && r < this.rows) {
      this.blocked[r * this.cols + c] = 1;
    }
  }

  private stampMask(arr: Uint8Array, cx: number, cz: number, w: number, d: number, val: number): void {
    const c0 = Math.max(0, Math.floor((cx - w * 0.5 + this.halfW) / this.cellSize));
    const c1 = Math.min(this.cols - 1, Math.floor((cx + w * 0.5 + this.halfW) / this.cellSize));
    const r0 = Math.max(0, Math.floor((cz - d * 0.5 + this.halfD) / this.cellSize));
    const r1 = Math.min(this.rows - 1, Math.floor((cz + d * 0.5 + this.halfD) / this.cellSize));
    for (let r = r0; r <= r1; r++) {
      for (let c = c0; c <= c1; c++) {
        arr[r * this.cols + c] = val;
      }
    }
  }

  private carveProtectedSpine(): void {
    const zStart = this.halfD - 5.0;
    const zEnd = -this.halfD + 4.5;
    const ampX = Math.min(this.halfW - 6.8, this.W * 0.25);
    const steps = 26;

    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const z = zStart + (zEnd - zStart) * t;
      const sinWave = Math.sin(t * Math.PI);

      if (this.routeStyle === 'SPLIT_LOOP') {
        const xOff = sinWave * ampX;
        this.stampMask(this.protectedMask, -xOff, z, 3.2, 3.2, 1);
        this.stampMask(this.protectedMask, xOff, z, 3.2, 3.2, 1);
      } else {
        let x = 0;
        if (this.routeStyle === 'S_CURVE') {
          x = Math.sin(t * Math.PI * 2) * ampX * 0.85;
        } else if (this.routeStyle === 'REVERSE_S') {
          x = -Math.sin(t * Math.PI * 2) * ampX * 0.85;
        } else if (this.routeStyle === 'LEFT_ARC') {
          x = -sinWave * ampX;
        } else {
          x = sinWave * ampX;
        }
        this.stampMask(this.protectedMask, x, z, 3.4, 3.4, 1);
      }
    }
  }

  private overlapsProtected(cx: number, cz: number, w: number, d: number): boolean {
    const c0 = Math.max(0, Math.floor((cx - w * 0.5 + this.halfW) / this.cellSize));
    const c1 = Math.min(this.cols - 1, Math.floor((cx + w * 0.5 + this.halfW) / this.cellSize));
    const r0 = Math.max(0, Math.floor((cz - d * 0.5 + this.halfD) / this.cellSize));
    const r1 = Math.min(this.rows - 1, Math.floor((cz + d * 0.5 + this.halfD) / this.cellSize));
    for (let r = r0; r <= r1; r++) {
      for (let c = c0; c <= c1; c++) {
        if (this.protectedMask[r * this.cols + c] === 1) return true;
      }
    }
    return false;
  }

  /** BFS 驗證：確保南側出生點必能連通北側大門，且不會圍出封閉孤島 */
  private isConnectivityValid(tempBlocked: Uint8Array): boolean {
    const total = this.cols * this.rows;
    const startIdx = this.startCell[1] * this.cols + this.startCell[0];
    const goalIdx = this.goalCell[1] * this.cols + this.goalCell[0];
    if (tempBlocked[startIdx] || tempBlocked[goalIdx]) return false;

    let openCount = 0;
    for (let i = 0; i < total; i++) {
      if (tempBlocked[i] === 0) openCount++;
    }
    if (openCount === 0) return false;

    const visited = new Uint8Array(total);
    const queue = new Int32Array(total);
    let head = 0;
    let tail = 0;
    visited[startIdx] = 1;
    queue[tail++] = startIdx;

    let reachedGoal = false;
    while (head < tail) {
      const idx = queue[head++];
      if (idx === goalIdx) reachedGoal = true;
      const c = idx % this.cols;
      const r = (idx - c) / this.cols;

      const neighbors = [
        c > 0 ? idx - 1 : -1,
        c < this.cols - 1 ? idx + 1 : -1,
        r > 0 ? idx - this.cols : -1,
        r < this.rows - 1 ? idx + this.cols : -1,
      ];
      for (const nIdx of neighbors) {
        if (nIdx >= 0 && !visited[nIdx] && tempBlocked[nIdx] === 0) {
          visited[nIdx] = 1;
          queue[tail++] = nIdx;
        }
      }
    }

    if (!reachedGoal) return false;
    return tail >= openCount * 0.8;
  }

  /**
   * 嘗試放置一個房間結構或家具；自動檢查邊界、走廊保護帶、鄰物間距與 BFS 連通性
   */
  public tryPlaceBox(
    id: string,
    tag: ColliderTag,
    cx: number,
    cz: number,
    w: number,
    d: number,
    h: number,
    minClearance = 2.2,
    allowWallHug = false,
    surfaceKind?: PlacedBox['surfaceKind'],
  ): PlacedBox | null {
    const wallMargin = allowWallHug ? 0.65 : 2.2;
    if (
      cx - w * 0.5 < -this.halfW + wallMargin ||
      cx + w * 0.5 > this.halfW - wallMargin ||
      cz - d * 0.5 < -this.halfD + wallMargin ||
      cz + d * 0.5 > this.halfD - wallMargin
    ) {
      return null;
    }

    // 不可覆蓋主通道保護帶與出生／門口緩衝區
    if (this.overlapsProtected(cx, cz, w + 0.5, d + 0.5)) {
      return null;
    }

    // 不可壓入既有外牆斜切（圓形大廳四角）
    const c0 = Math.max(0, Math.floor((cx - w * 0.5 + this.halfW) / this.cellSize));
    const c1 = Math.min(this.cols - 1, Math.floor((cx + w * 0.5 + this.halfW) / this.cellSize));
    const r0 = Math.max(0, Math.floor((cz - d * 0.5 + this.halfD) / this.cellSize));
    const r1 = Math.min(this.rows - 1, Math.floor((cz + d * 0.5 + this.halfD) / this.cellSize));
    for (let r = r0; r <= r1; r++) {
      for (let c = c0; c <= c1; c++) {
        if (this.blocked[r * this.cols + c] === 1) return null;
      }
    }

    // 保持物件間合理通行縫隙（防止卡死玩家或體型寬大的菁英怪）
    for (const other of this.placed) {
      const gapX = Math.abs(cx - other.cx) - (w + other.w) * 0.5;
      const gapZ = Math.abs(cz - other.cz) - (d + other.d) * 0.5;
      if (gapX < minClearance && gapZ < minClearance) {
        return null;
      }
    }

    // 執行 BFS 連通檢查：大型高牆或寬家具絕不封死通道
    const temp = new Uint8Array(this.blocked);
    this.stampMask(temp, cx, cz, w + 0.4, d + 0.4, 1);
    if (!this.isConnectivityValid(temp)) {
      return null;
    }

    // 通過全部檢驗，正式提交進物理世界與紀錄表
    this.blocked.set(temp);
    this.world.addBoxCenter(id, tag, cx, cz, w, d, h);
    const placed: PlacedBox = { id, tag, cx, cz, w, d, h, surfaceKind };
    this.placed.push(placed);
    if (surfaceKind) {
      this.surfaces.push(placed);
    }
    return placed;
  }

  /** 在場地內部隨機散佈指定數量的主題結構（自動旋轉 0°/90° 並避開主路線） */
  public scatterItems(
    count: number,
    idPrefix: string,
    tag: ColliderTag,
    wRange: [number, number],
    dRange: [number, number],
    h: number,
    minClearance: number,
    allowRotate = true,
    surfaceKind?: PlacedBox['surfaceKind'],
  ): PlacedBox[] {
    const created: PlacedBox[] = [];
    const maxAttempts = count * 28;

    for (let a = 0; a < maxAttempts && created.length < count; a++) {
      let w = wRange[0] + this.rng() * (wRange[1] - wRange[0]);
      let d = dRange[0] + this.rng() * (dRange[1] - dRange[0]);
      if (allowRotate && this.rng() < 0.5) {
        const tmp = w;
        w = d;
        d = tmp;
      }
      const cx = (this.rng() * 2 - 1) * (this.halfW - 3.6);
      const cz = (this.rng() * 2 - 1) * (this.halfD - 5.2);
      const box = this.tryPlaceBox(
        `${idPrefix}-${created.length}`,
        tag,
        Math.round(cx * 2) / 2,
        Math.round(cz * 2) / 2,
        Math.round(w * 10) / 10,
        Math.round(d * 10) / 10,
        h,
        minClearance,
        false,
        surfaceKind,
      );
      if (box) created.push(box);
    }
    return created;
  }

  /** 沿東西外牆貼牆擺放書櫃、貨架或廚房取餐檯（消除空洞感且完全不堵主路） */
  public placeWallHuggingRows(
    idPrefix: string,
    tag: ColliderTag,
    thickness: number,
    length: number,
    height: number,
    countPerSide: number,
    surfaceKind?: PlacedBox['surfaceKind'],
  ): PlacedBox[] {
    const created: PlacedBox[] = [];
    const usableD = this.D - 14.0;
    const spacing = usableD / Math.max(1, countPerSide);

    for (const side of [-1, 1]) {
      const x = side * (this.halfW - 0.55 - thickness * 0.5);
      for (let i = 0; i < countPerSide; i++) {
        const jitter = (this.rng() - 0.5) * Math.min(2.2, spacing * 0.3);
        const z = -usableD * 0.5 + spacing * (i + 0.5) + jitter;
        const box = this.tryPlaceBox(
          `${idPrefix}-${created.length}`,
          tag,
          x,
          z,
          thickness,
          length,
          height,
          1.4,
          true,
          surfaceKind,
        );
        if (box) created.push(box);
      }
    }
    return created;
  }
}

function addStandardPerimeter(
  world: CollisionWorld,
  W: number,
  D: number,
  H: number,
  doorW: number,
  doorH: number,
  circularChamfer = false,
): number {
  const t = 1.0;
  const doorZ = -D / 2;
  const northSideW = (W - doorW) * 0.5;

  world.addBoxCenter('wall-north-l', 'wall', -(doorW * 0.5 + northSideW * 0.5), doorZ, northSideW, t, H);
  world.addBoxCenter('wall-north-r', 'wall', doorW * 0.5 + northSideW * 0.5, doorZ, northSideW, t, H);
  world.addBoxCenter('wall-south', 'wall', 0, D / 2, W, t, H);
  world.addBoxCenter('wall-west', 'wall', -W / 2, 0, t, D, H);
  world.addBoxCenter('wall-east', 'wall', W / 2, 0, t, D, H);

  world.addBoxCenter('main-door', 'door', 0, doorZ, doorW, 0.8, doorH, true);
  world.addBoxCenter('alcove-left', 'wall', -4.2, doorZ - 4.0, t, 8.0, H);
  world.addBoxCenter('alcove-right', 'wall', 4.2, doorZ - 4.0, t, 8.0, H);
  world.addBoxCenter('alcove-back', 'wall', 0, doorZ - 8.0, 9.4, t, H);

  if (circularChamfer) {
    const halfW = W * 0.5;
    const halfD = D * 0.5;
    const steps: [number, number, number, number][] = [
      [halfW - 4.2, halfD - 4.2, 7.6, 7.6],
      [halfW - 9.8, halfD - 2.6, 5.2, 4.4],
      [halfW - 2.6, halfD - 9.8, 4.4, 5.2],
    ];
    let cIdx = 0;
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        for (const [ox, oz, bw, bd] of steps) {
          world.addBoxCenter(`chamfer-wall-${cIdx++}`, 'wall', sx * ox, sz * oz, bw, bd, H);
        }
      }
    }
  }

  return doorZ;
}

function resolveSafeSpawn(
  world: CollisionWorld,
  x: number,
  z: number,
  radius: number,
  halfW: number,
  halfD: number,
): { x: number; z: number } | null {
  const r = radius + 0.14;
  const clampX = (v: number) => Math.max(-halfW + 2.0, Math.min(halfW - 2.0, v));
  const clampZ = (v: number) => Math.max(-halfD + 2.5, Math.min(halfD - 2.5, v));

  const first = world.resolveCircle(clampX(x), clampZ(z), 0, r, 0, 0);
  if (!first.hitSolid) return { x: first.x, z: first.z };

  for (let ring = 1; ring <= 5; ring++) {
    const dist = ring * 1.45;
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * Math.PI * 2;
      const cx = clampX(x + Math.cos(a) * dist);
      const cz = clampZ(z + Math.sin(a) * dist);
      const res = world.resolveCircle(cx, cz, 0, r, 0, 0);
      if (!res.hitSolid) return { x: res.x, z: res.z };
    }
  }
  return null;
}

const PROP_DIMS: Record<ThrowableSkin, [number, number, number]> = {
  barrel: [0.85, 0.85, 1.12],
  crate: [1.05, 1.05, 0.85],
  microscope: [0.56, 0.56, 0.68],
  jar: [0.56, 0.56, 0.72],
  pot: [0.68, 0.68, 0.56],
  cryocan: [0.76, 0.76, 1.16],
  battery: [0.92, 0.92, 0.94],
};

/** 在真實桌面／取餐檯面上放置桌上物件（顯微鏡、標本瓶、湯鍋絕不亂掉在地上！） */
function spawnTabletopProps(
  propSystem: PropSystem,
  world: CollisionWorld,
  surfaces: readonly PlacedBox[],
  skins: readonly ThrowableSkin[],
  rng: () => number,
  maxTotal: number,
  startIdx: number,
): number {
  let idx = startIdx;
  if (surfaces.length === 0 || skins.length === 0) return idx;

  for (const s of surfaces) {
    if (idx - startIdx >= maxTotal) break;
    const isLongZ = s.d >= s.w;
    const span = isLongZ ? s.d : s.w;
    // 長桌／廚房長檯可放 1~2 件，短桌放 1 件，並避開固定試管架端
    const slots = span >= 6.5 ? [-0.28, 0.24] : [-0.22];
    for (const frac of slots) {
      if (idx - startIdx >= maxTotal) break;
      if (rng() > 0.82) continue;
      const skin = skins[Math.floor(rng() * skins.length)];
      const [w, d, h] = PROP_DIMS[skin];
      const px = s.cx + (isLongZ ? (rng() - 0.5) * 0.2 : frac * span);
      const pz = s.cz + (isLongZ ? frac * span : (rng() - 0.5) * 0.2);
      const kind = skin === 'pot' || skin === 'jar' ? 'barrel' : 'crate';
      propSystem.spawnProp(world, `${skin}-${idx++}`, kind, px, pz, w, d, h, idx, s.h);
    }
  }
  return idx;
}

/** 在結構柱、隔牆或房間角落旁合理擺放地面重物（油桶、補給箱、液氮鋼瓶、電池桶） */
function spawnFloorPropsNearStructures(
  propSystem: PropSystem,
  world: CollisionWorld,
  placer: ProceduralRoomPlacer,
  W: number,
  D: number,
  skins: readonly ThrowableSkin[],
  rng: () => number,
  targetCount: number,
  startIdx: number,
): number {
  let idx = startIdx;
  const halfW = W * 0.5;
  const halfD = D * 0.5;
  const placedCoords: [number, number][] = [];

  // 優先沿著已生成的牆柱與大型物件邊緣擺放，視覺上像是真正堆放在柱腳／牆邊的物資
  const anchors = [...placer.placed].sort(() => rng() - 0.5);
  for (const anchor of anchors) {
    if (idx - startIdx >= targetCount) break;
    const skin = skins[Math.floor(rng() * skins.length)];
    const [w, d, h] = PROP_DIMS[skin];
    const side = rng() < 0.5 ? 1 : -1;
    const alongX = rng() < 0.5;
    const rawX = anchor.cx + (alongX ? side * (anchor.w * 0.5 + w * 0.65 + 0.2) : (rng() - 0.5) * anchor.w * 0.5);
    const rawZ = anchor.cz + (alongX ? (rng() - 0.5) * anchor.d * 0.5 : side * (anchor.d * 0.5 + d * 0.65 + 0.2));

    // 避開南出生區與北門區
    if (rawZ > halfD - 7.5 || rawZ < -halfD + 6.5) continue;
    if (placedCoords.some(([ox, oz]) => Math.hypot(ox - rawX, oz - rawZ) < 2.2)) continue;

    const safe = resolveSafeSpawn(world, rawX, rawZ, Math.max(w, d) * 0.52, halfW, halfD);
    if (!safe) continue;
    const kind = skin === 'barrel' || skin === 'cryocan' ? 'barrel' : 'crate';
    propSystem.spawnProp(world, `${skin}-${idx++}`, kind, safe.x, safe.z, w, d, h, idx, 0);
    placedCoords.push([safe.x, safe.z]);
  }
  return idx;
}

interface RosterSpec {
  harvesters: number; // 電鋸義肢收割者
  stalkers: number;   // 反曲雙刃獵犬刺客
  crushers: number;   // 液壓長矛破城改造體
  shields: number;    // 鎮暴盾甲體
  elites: number;     // 四臂變異體菁英
}

function spawnProceduralEnemies(
  world: CollisionWorld,
  W: number,
  D: number,
  spec: RosterSpec,
  hpScale: number,
  stageLevel: number,
  rng: () => number,
): Enemy[] {
  const halfW = W * 0.5;
  const halfD = D * 0.5;
  const enemies: Enemy[] = [];
  const used: [number, number][] = [];

  // 15 關梯度增兵（第 1 輪輕鬆起步、每輪第 5 房小關底額外加派精英／混編）
  const info = getStageRoundInfo(stageLevel);
  const extraStep = Math.floor(Math.max(0, stageLevel - 1) / 3);
  const totalHarvesters = spec.harvesters + (extraStep >= 2 ? 1 : 0);
  const totalStalkers = spec.stalkers + Math.min(3, extraStep);
  const totalCrushers = spec.crushers + (extraStep >= 1 ? 1 : 0);
  const totalShields = spec.shields + (stageLevel >= 8 ? 1 : 0);
  const totalElites = spec.elites + (info.isRoundClimax && spec.elites < 2 ? 1 : 0);

  const pickSpot = (zMin: number, zMax: number, rad: number): { x: number; z: number } | null => {
    for (let attempt = 0; attempt < 36; attempt++) {
      const rx = (rng() * 2 - 1) * (halfW - 3.6);
      const rz = zMin + rng() * (zMax - zMin);
      const safe = resolveSafeSpawn(world, rx, rz, rad, halfW, halfD);
      if (!safe) continue;
      if (used.some(([ux, uz]) => Math.hypot(ux - safe.x, uz - safe.z) < 3.4)) continue;
      used.push([safe.x, safe.z]);
      return safe;
    }
    return resolveSafeSpawn(world, 0, (zMin + zMax) * 0.5, rad, halfW, halfD);
  };

  let seq = 0;
  // 1. 鎮暴盾甲體（前中段正面壓制）
  for (let i = 0; i < totalShields; i++) {
    const pt = pickSpot(-halfD * 0.25, halfD * 0.4, 0.56);
    if (!pt) continue;
    const e = new Enemy(`riot-${seq++}`, 'grunt', pt.x, pt.z, Math.PI, 0, 'shield', 'baton', hpScale, stageLevel);
    e.autoRespawn = false;
    enemies.push(e);
  }

  // 2. 反曲雙刃獵犬刺客（偏左右翼埋伏，負責高速包抄）
  for (let i = 0; i < totalStalkers; i++) {
    const pt = pickSpot(-halfD * 0.55, halfD * 0.35, 0.48);
    if (!pt) continue;
    const yaw = Math.PI + (rng() - 0.5) * 1.6;
    const e = new Enemy(`stalker-${seq++}`, 'grunt', pt.x, pt.z, yaw, 0, 'standard', 'claws', hpScale, stageLevel);
    e.autoRespawn = false;
    enemies.push(e);
  }

  // 3. 液壓打樁長矛重錘體（中後段支援突刺）
  for (let i = 0; i < totalCrushers; i++) {
    const pt = pickSpot(-halfD * 0.65, halfD * 0.25, 0.58);
    if (!pt) continue;
    const yaw = Math.PI + (rng() - 0.5) * 1.2;
    const e = new Enemy(`crusher-${seq++}`, 'grunt', pt.x, pt.z, yaw, 0, 'standard', 'lance', hpScale, stageLevel);
    e.autoRespawn = false;
    enemies.push(e);
  }

  // 4. 電鋸義肢收割者（中前段主力）
  for (let i = 0; i < totalHarvesters; i++) {
    const pt = pickSpot(-halfD * 0.6, halfD * 0.44, 0.52);
    if (!pt) continue;
    const yaw = Math.PI + (rng() - 0.5) * 1.4;
    const e = new Enemy(`harv-${seq++}`, 'grunt', pt.x, pt.z, yaw, 0, 'standard', 'saw', hpScale, stageLevel);
    e.autoRespawn = false;
    enemies.push(e);
  }

  // 5. 四臂變異菁英體（坐鎮中北段高柱與隔牆區）
  for (let i = 0; i < totalElites; i++) {
    const pt = pickSpot(-halfD + 5.8, -halfD * 0.16, 0.72);
    if (!pt) continue;
    const e = new Enemy(`elite-${seq++}`, 'elite', pt.x, pt.z, Math.PI, 0, 'standard', 'mutant_blades', hpScale, stageLevel);
    e.autoRespawn = false;
    enemies.push(e);
  }

  return enemies;
}

/**
 * 依據 roomId、關卡階段與隨機種子，在固定建築框架內程序化打亂生成高密度可通行戰場
 */
export function buildCombatRoom(
  roomId: RoomId,
  world: CollisionWorld,
  propSystem: PropSystem,
  stageLevel = 1,
  seed = Date.now(),
): BuiltRoomResult {
  world.clear();
  propSystem.clear(world);

  const rng = makeRng(seed);
  const hpScale = getStageRoundInfo(stageLevel).hpScale;

  const entry = ROOM_CATALOG.find((r) => r.id === roomId) ?? ROOM_CATALOG[0];
  const W = entry.width;
  const D = entry.depth;
  const doorW = 5.4;
  const doorH = 4.8;
  const playerSpawnX = 0;
  const playerSpawnZ = D * 0.5 - 4.4;

  const isCircular =
    roomId === 'large_rotunda' || roomId === 'large_biodome' || roomId === 'large_testing_silo';

  let wallH = 8.5;
  if (roomId === 'small_biolab') wallH = 6.8;
  else if (roomId === 'med_cafeteria') wallH = 7.4;
  else if (roomId === 'med_cryo_vault') wallH = 8.0;
  else if (roomId === 'med_reactor_hall') wallH = 9.0;
  else if (roomId === 'large_rotunda') wallH = 9.5;
  else if (roomId === 'large_biodome') wallH = 10.0;
  else if (roomId === 'large_testing_silo') wallH = 10.5;

  const doorZ = addStandardPerimeter(world, W, D, wallH, doorW, doorH, isCircular);
  const placer = new ProceduralRoomPlacer(world, W, D, rng, isCircular);
  const posters: WallPosterSpec[] = [];
  let propSeq = 0;

  let vents: SpawnerVent[] = [];
  let rosterSpec: RosterSpec = { harvesters: 2, stalkers: 1, crushers: 1, shields: 1, elites: 1 };
  let lighting: RoomLightingConfig;
  let visualMeta: RoomVisualMeta;

  // ============================================================================
  // SMALL 1: 中庭實驗場（玻璃穹頂 + 密集隨機隔牆/結構柱/掩體/桌面）
  // ============================================================================
  if (roomId === 'small_courtyard') {
    placer.placeWallHuggingRows('shelf', 'shelf', 1.5, 4.8, 2.8, 3);
    placer.scatterItems(4, 'innerwall', 'wall', [4.2, 6.4], [0.9, 1.0], 4.6, 2.5, true);
    placer.scatterItems(8, 'pillar', 'pillar', [1.7, 2.0], [1.7, 2.0], wallH, 2.5, false);
    placer.scatterItems(6, 'table', 'table', [2.8, 4.2], [1.3, 1.6], 0.95, 2.0, true, 'table');
    placer.scatterItems(5, 'barricade', 'barricade', [2.8, 4.0], [0.85, 0.95], 1.15, 2.0, true);
    placer.scatterItems(3, 'bench', 'bench', [2.6, 3.6], [0.9, 1.0], 0.55, 1.8, true);

    propSeq = spawnFloorPropsNearStructures(propSystem, world, placer, W, D, ['barrel', 'crate', 'battery'], rng, 11, propSeq);

    vents = [
      { id: 'vent-nw', x: -W * 0.5 + 1.0, y: wallH - 1.1, z: -D * 0.25, inwardX: 1, inwardZ: 0.2, flashTimer: 0 },
      { id: 'vent-ne', x: W * 0.5 - 1.0, y: wallH - 1.1, z: -D * 0.25, inwardX: -1, inwardZ: 0.2, flashTimer: 0 },
      { id: 'vent-sw', x: -W * 0.5 + 1.0, y: wallH - 1.1, z: D * 0.14, inwardX: 1, inwardZ: -0.2, flashTimer: 0 },
      { id: 'vent-se', x: W * 0.5 - 1.0, y: wallH - 1.1, z: D * 0.14, inwardX: -1, inwardZ: -0.2, flashTimer: 0 },
    ];
    rosterSpec = { harvesters: 2, stalkers: 1, crushers: 1, shields: 1, elites: 1 };

    lighting = {
      bgHex: 0x82a6c4, fogHex: 0x82a6c4, fogDensity: 0.0082,
      hemiSky: 0xd9ecff, hemiGround: 0x3b3832, hemiIntensity: 0.92,
      sunColor: 0xfff1d6, sunIntensity: 1.18, sunPos: [22, 38, 16],
    };
    visualMeta = {
      id: roomId, sizeTier: 'small', floorStyle: 'courtyard_grid',
      wallColorA: '#6b7280', wallColorB: '#535966', ceilingColor: 0x1e2530, lightStripColor: 0x93c5fd,
      hasGlassDome: true, isCircularHall: false, posters, pointLights: [],
    };
  }

  // ============================================================================
  // SMALL 2: 生物實驗室（無玻璃頂室內・密集實驗桌/書櫃/玻璃培養箱・顯微鏡只生在桌上！）
  // ============================================================================
  else if (roomId === 'small_biolab') {
    placer.placeWallHuggingRows('bookshelf', 'shelf', 1.35, 5.2, 3.1, 4);
    placer.scatterItems(4, 'innerwall', 'wall', [4.2, 6.2], [0.9, 1.0], 4.4, 2.5, true);
    placer.scatterItems(6, 'pillar', 'pillar', [1.5, 1.7], [1.5, 1.7], wallH, 2.4, false);
    placer.scatterItems(5, 'glassbox', 'barricade', [2.4, 3.6], [2.0, 2.6], 2.45, 2.2, true);
    placer.scatterItems(9, 'labtable', 'table', [3.8, 5.2], [1.45, 1.65], 0.96, 2.0, true, 'labtable');

    // 顯微鏡與標本瓶 100% 擺在實驗桌面上（絕不亂掉在地板！）
    propSeq = spawnTabletopProps(propSystem, world, placer.surfaces, ['microscope', 'microscope', 'jar'], rng, 10, propSeq);
    // 地面只在書櫃／隔牆角落補充少量補給箱
    propSeq = spawnFloorPropsNearStructures(propSystem, world, placer, W, D, ['crate'], rng, 4, propSeq);

    posters.push(
      { x: -12.0, y: 3.4, z: -D / 2 + 0.56, rotY: 0, width: 3.4, height: 1.9, title: '生物樣本室 B-02', accent: '#38bdf8', kind: 'anatomy' },
      { x: 12.0, y: 3.4, z: -D / 2 + 0.56, rotY: 0, width: 3.4, height: 1.9, title: '細胞異變紀錄', accent: '#4ade80', kind: 'chart' },
    );

    vents = [
      { id: 'vent-nw', x: -W * 0.5 + 1.0, y: wallH - 1.0, z: -D * 0.22, inwardX: 1, inwardZ: 0.15, flashTimer: 0 },
      { id: 'vent-ne', x: W * 0.5 - 1.0, y: wallH - 1.0, z: -D * 0.22, inwardX: -1, inwardZ: 0.15, flashTimer: 0 },
      { id: 'vent-sw', x: -W * 0.5 + 1.0, y: wallH - 1.0, z: D * 0.22, inwardX: 1, inwardZ: -0.2, flashTimer: 0 },
      { id: 'vent-se', x: W * 0.5 - 1.0, y: wallH - 1.0, z: D * 0.22, inwardX: -1, inwardZ: -0.2, flashTimer: 0 },
    ];
    rosterSpec = { harvesters: 2, stalkers: 1, crushers: 1, shields: 1, elites: 1 };

    lighting = {
      bgHex: 0x18222e, fogHex: 0x1a2533, fogDensity: 0.0105,
      hemiSky: 0xdbeafe, hemiGround: 0x2c3642, hemiIntensity: 1.08,
      sunColor: 0xe0f2fe, sunIntensity: 0.88, sunPos: [6, 18, 4],
    };
    visualMeta = {
      id: roomId, sizeTier: 'small', floorStyle: 'lab_clean',
      wallColorA: '#cbd5e1', wallColorB: '#94a3b8', ceilingColor: 0x263140, lightStripColor: 0x7dd3fc,
      hasGlassDome: false, isCircularHall: false, posters,
      pointLights: [
        { x: -8, y: 5.6, z: -6, color: 0xbae6fd, intensity: 1.9, distance: 28 },
        { x: 8, y: 5.6, z: 6, color: 0xbae6fd, intensity: 1.9, distance: 28 },
      ],
    };
  }

  // ============================================================================
  // MEDIUM 1: 機構餐廳（鎖地長條美式餐桌陣・廚房取餐檯・湯鍋只生在餐桌／取餐檯上！）
  // ============================================================================
  else if (roomId === 'med_cafeteria') {
    placer.placeWallHuggingRows('kitchencounter', 'barricade', 2.2, 8.6, 1.12, 3, 'kitchencounter');
    placer.scatterItems(4, 'innerwall', 'wall', [4.8, 7.2], [0.9, 1.0], 4.5, 2.6, true);
    placer.scatterItems(8, 'pillar', 'pillar', [1.6, 1.8], [1.6, 1.8], wallH, 2.5, false);
    placer.scatterItems(10, 'cafetable', 'table', [2.6, 2.7], [6.4, 7.8], 0.92, 2.1, true, 'cafetable');

    // 不鏽鋼湯鍋 100% 放在廚房取餐檯與長條餐桌面上！
    propSeq = spawnTabletopProps(propSystem, world, placer.surfaces, ['pot'], rng, 11, propSeq);
    propSeq = spawnFloorPropsNearStructures(propSystem, world, placer, W, D, ['crate'], rng, 5, propSeq);

    posters.push(
      { x: -13.0, y: 3.8, z: -D / 2 + 0.56, rotY: 0, width: 3.8, height: 1.9, title: 'C區 配給餐廳公告', accent: '#f59e0b', kind: 'chart' },
      { x: 13.0, y: 3.8, z: -D / 2 + 0.56, rotY: 0, width: 3.8, height: 1.9, title: '異常收容緊急守則', accent: '#ef4444', kind: 'warning' },
    );

    vents = [
      { id: 'vent-nw', x: -W * 0.5 + 1.0, y: wallH - 1.0, z: -D * 0.3, inwardX: 1, inwardZ: 0.2, flashTimer: 0 },
      { id: 'vent-ne', x: W * 0.5 - 1.0, y: wallH - 1.0, z: -D * 0.3, inwardX: -1, inwardZ: 0.2, flashTimer: 0 },
      { id: 'vent-sw', x: -W * 0.5 + 1.0, y: wallH - 1.0, z: D * 0.2, inwardX: 1, inwardZ: -0.2, flashTimer: 0 },
      { id: 'vent-se', x: W * 0.5 - 1.0, y: wallH - 1.0, z: D * 0.2, inwardX: -1, inwardZ: -0.2, flashTimer: 0 },
    ];
    rosterSpec = { harvesters: 2, stalkers: 2, crushers: 2, shields: 2, elites: 1 };

    lighting = {
      bgHex: 0x26201c, fogHex: 0x26201c, fogDensity: 0.0088,
      hemiSky: 0xffeacc, hemiGround: 0x453528, hemiIntensity: 1.08,
      sunColor: 0xffedd5, sunIntensity: 0.92, sunPos: [10, 20, 6],
    };
    visualMeta = {
      id: roomId, sizeTier: 'medium', floorStyle: 'cafeteria_check',
      wallColorA: '#d6ccb8', wallColorB: '#a89b84', ceilingColor: 0x2c2520, lightStripColor: 0xfde68a,
      hasGlassDome: false, isCircularHall: false, posters,
      pointLights: [
        { x: 0, y: 6.2, z: 12, color: 0xffd29d, intensity: 1.9, distance: 34 },
        { x: 0, y: 6.2, z: -12, color: 0xffd29d, intensity: 1.9, distance: 34 },
      ],
    };
  }

  // ============================================================================
  // MEDIUM 2: 冷凍封存庫（液氮封存槽＋密集冷凍隔牆迷宮＋高壓液氮鋼瓶）
  // ============================================================================
  else if (roomId === 'med_cryo_vault') {
    placer.placeWallHuggingRows('shelf', 'shelf', 1.6, 5.5, 3.0, 3);
    placer.scatterItems(7, 'innerwall', 'wall', [5.2, 8.2], [1.0, 1.1], wallH, 2.7, true);
    placer.scatterItems(11, 'cryopod', 'pillar', [2.1, 2.3], [2.1, 2.3], 5.2, 2.4, false);
    placer.scatterItems(6, 'barricade', 'barricade', [3.2, 4.8], [0.9, 1.0], 1.15, 2.0, true);

    propSeq = spawnFloorPropsNearStructures(propSystem, world, placer, W, D, ['cryocan', 'cryocan', 'crate'], rng, 12, propSeq);

    posters.push(
      { x: -14.0, y: 3.8, z: -D / 2 + 0.56, rotY: 0, width: 3.8, height: 1.9, title: '低溫封存庫 -196°C', accent: '#38bdf8', kind: 'warning' },
      { x: 14.0, y: 3.8, z: -D / 2 + 0.56, rotY: 0, width: 3.8, height: 1.9, title: '休眠艙管線配置', accent: '#7dd3fc', kind: 'blueprint' },
    );

    vents = [
      { id: 'vent-nw', x: -W * 0.5 + 1.0, y: wallH - 1.0, z: -D * 0.3, inwardX: 1, inwardZ: 0.2, flashTimer: 0 },
      { id: 'vent-ne', x: W * 0.5 - 1.0, y: wallH - 1.0, z: -D * 0.3, inwardX: -1, inwardZ: 0.2, flashTimer: 0 },
      { id: 'vent-sw', x: -W * 0.5 + 1.0, y: wallH - 1.0, z: D * 0.22, inwardX: 1, inwardZ: -0.2, flashTimer: 0 },
      { id: 'vent-se', x: W * 0.5 - 1.0, y: wallH - 1.0, z: D * 0.22, inwardX: -1, inwardZ: -0.2, flashTimer: 0 },
    ];
    rosterSpec = { harvesters: 2, stalkers: 2, crushers: 2, shields: 2, elites: 1 };

    lighting = {
      bgHex: 0x0d1b2a, fogHex: 0x0f2236, fogDensity: 0.011,
      hemiSky: 0x7dd3fc, hemiGround: 0x1e293b, hemiIntensity: 0.98,
      sunColor: 0xbae6fd, sunIntensity: 0.88, sunPos: [0, 22, 0],
    };
    visualMeta = {
      id: roomId, sizeTier: 'medium', floorStyle: 'cryo_metal',
      wallColorA: '#475569', wallColorB: '#334155', ceilingColor: 0x111a28, lightStripColor: 0x38bdf8,
      hasGlassDome: false, isCircularHall: false, posters,
      pointLights: [
        { x: 0, y: 6.5, z: -12, color: 0x38bdf8, intensity: 2.3, distance: 36 },
        { x: 0, y: 6.5, z: 12, color: 0x7dd3fc, intensity: 2.0, distance: 36 },
      ],
    };
  }

  // ============================================================================
  // MEDIUM 3: 動力反應廳（反應高塔＋隨機重鋼隔間＋密集防爆掩體與電池桶）
  // ============================================================================
  else if (roomId === 'med_reactor_hall') {
    placer.scatterItems(3, 'reactor', 'pillar', [3.6, 4.4], [3.6, 4.4], wallH, 3.0, false);
    placer.scatterItems(6, 'innerwall', 'wall', [5.0, 7.6], [1.0, 1.1], 5.2, 2.6, true);
    placer.scatterItems(8, 'pillar', 'pillar', [1.8, 2.2], [1.8, 2.2], wallH, 2.5, false);
    placer.scatterItems(7, 'barricade', 'barricade', [3.2, 4.8], [0.95, 1.05], 1.2, 2.1, true);
    placer.scatterItems(4, 'table', 'table', [3.0, 4.2], [1.4, 1.6], 0.95, 2.0, true, 'table');

    propSeq = spawnFloorPropsNearStructures(propSystem, world, placer, W, D, ['battery', 'battery', 'barrel'], rng, 12, propSeq);

    posters.push(
      { x: -13.5, y: 4.2, z: -D / 2 + 0.56, rotY: 0, width: 4.0, height: 2.0, title: '高壓動力室 // 禁止靠近', accent: '#f97316', kind: 'warning' },
      { x: 13.5, y: 4.2, z: -D / 2 + 0.56, rotY: 0, width: 4.0, height: 2.0, title: '冷卻管路圖', accent: '#facc15', kind: 'blueprint' },
    );

    vents = [
      { id: 'vent-nw', x: -W * 0.5 + 1.0, y: wallH - 1.2, z: -D * 0.3, inwardX: 1, inwardZ: 0.2, flashTimer: 0 },
      { id: 'vent-ne', x: W * 0.5 - 1.0, y: wallH - 1.2, z: -D * 0.3, inwardX: -1, inwardZ: 0.2, flashTimer: 0 },
      { id: 'vent-sw', x: -W * 0.5 + 1.0, y: wallH - 1.2, z: D * 0.24, inwardX: 1, inwardZ: -0.2, flashTimer: 0 },
      { id: 'vent-se', x: W * 0.5 - 1.0, y: wallH - 1.2, z: D * 0.24, inwardX: -1, inwardZ: -0.2, flashTimer: 0 },
    ];
    rosterSpec = { harvesters: 2, stalkers: 2, crushers: 2, shields: 2, elites: 1 };

    lighting = {
      bgHex: 0x1c1614, fogHex: 0x201815, fogDensity: 0.0095,
      hemiSky: 0xfed7aa, hemiGround: 0x292524, hemiIntensity: 0.95,
      sunColor: 0xfb923c, sunIntensity: 0.94, sunPos: [14, 24, 8],
    };
    visualMeta = {
      id: roomId, sizeTier: 'medium', floorStyle: 'reactor_plate',
      wallColorA: '#52525b', wallColorB: '#3f3f46', ceilingColor: 0x18181b, lightStripColor: 0xf97316,
      hasGlassDome: false, isCircularHall: false, posters,
      pointLights: [
        { x: 0, y: 5.5, z: -2, color: 0xf97316, intensity: 2.6, distance: 34 },
        { x: 0, y: 6.5, z: 16, color: 0xfdba74, intensity: 1.6, distance: 28 },
      ],
    };
  }

  // ============================================================================
  // LARGE 1: 圓形簡報大廳（八角圓廳＋大量隨機隔牆掛滿簡報＋柱陣＋桌上顯微鏡＋放射地磚）
  // ============================================================================
  else if (roomId === 'large_rotunda') {
    const posterPool: [string, string, WallPosterSpec['kind']][] = [
      ['設施總體配置圖', '#38bdf8', 'blueprint'],
      ['變異體解剖報告', '#ef4444', 'anatomy'],
      ['季度實驗數據統計', '#facc15', 'chart'],
      ['收容失效撤離指引', '#f97316', 'warning'],
      ['四臂變體組織切片', '#4ade80', 'anatomy'],
      ['各區閘門連通藍圖', '#7dd3fc', 'blueprint'],
    ];

    const innerWalls = placer.scatterItems(11, 'innerwall', 'wall', [6.2, 9.4], [1.0, 1.1], 5.2, 2.8, true);
    innerWalls.forEach((iw, idx) => {
      const [title, accent, kind] = posterPool[idx % posterPool.length];
      if (iw.w > iw.d) {
        posters.push(
          { x: iw.cx, y: 2.85, z: iw.cz + iw.d * 0.5 + 0.04, rotY: 0, width: Math.min(4.8, iw.w - 1.4), height: 2.2, title, accent, kind },
          { x: iw.cx, y: 2.85, z: iw.cz - iw.d * 0.5 - 0.04, rotY: Math.PI, width: Math.min(4.8, iw.w - 1.4), height: 2.2, title, accent, kind },
        );
      } else {
        posters.push(
          { x: iw.cx + iw.w * 0.5 + 0.04, y: 2.85, z: iw.cz, rotY: Math.PI * 0.5, width: Math.min(4.8, iw.d - 1.4), height: 2.2, title, accent, kind },
          { x: iw.cx - iw.w * 0.5 - 0.04, y: 2.85, z: iw.cz, rotY: -Math.PI * 0.5, width: Math.min(4.8, iw.d - 1.4), height: 2.2, title, accent, kind },
        );
      }
    });

    placer.scatterItems(12, 'pillar', 'pillar', [1.9, 2.2], [1.9, 2.2], wallH, 2.6, false);
    placer.scatterItems(9, 'labtable', 'table', [3.6, 4.8], [1.45, 1.6], 0.96, 2.2, true, 'labtable');
    placer.scatterItems(6, 'glassbox', 'barricade', [2.5, 3.2], [2.2, 2.8], 2.5, 2.3, true);
    placer.scatterItems(6, 'barricade', 'barricade', [3.2, 4.4], [0.9, 1.0], 1.15, 2.1, true);

    posters.push(
      { x: -13.5, y: 4.5, z: -D / 2 + 0.56, rotY: 0, width: 5.2, height: 2.4, title: '研究總署簡報 // 01', accent: '#38bdf8', kind: 'chart' },
      { x: 13.5, y: 4.5, z: -D / 2 + 0.56, rotY: 0, width: 5.2, height: 2.4, title: '變異演化分支圖', accent: '#4ade80', kind: 'anatomy' },
      { x: -W / 2 + 0.56, y: 4.5, z: -4.0, rotY: Math.PI * 0.5, width: 5.4, height: 2.4, title: '全區樓層結構圖', accent: '#facc15', kind: 'blueprint' },
      { x: W / 2 - 0.56, y: 4.5, z: -4.0, rotY: -Math.PI * 0.5, width: 5.4, height: 2.4, title: '緊急封鎖程序', accent: '#ef4444', kind: 'warning' },
    );

    propSeq = spawnTabletopProps(propSystem, world, placer.surfaces, ['microscope', 'jar'], rng, 9, propSeq);
    propSeq = spawnFloorPropsNearStructures(propSystem, world, placer, W, D, ['crate', 'barrel', 'battery'], rng, 8, propSeq);

    vents = [
      { id: 'vent-nw', x: -24.5, y: 8.2, z: -16.0, inwardX: 0.85, inwardZ: 0.45, flashTimer: 0 },
      { id: 'vent-ne', x: 24.5, y: 8.2, z: -16.0, inwardX: -0.85, inwardZ: 0.45, flashTimer: 0 },
      { id: 'vent-sw', x: -24.5, y: 8.2, z: 16.0, inwardX: 0.85, inwardZ: -0.45, flashTimer: 0 },
      { id: 'vent-se', x: 24.5, y: 8.2, z: 16.0, inwardX: -0.85, inwardZ: -0.45, flashTimer: 0 },
    ];
    rosterSpec = { harvesters: 3, stalkers: 3, crushers: 2, shields: 2, elites: 2 };

    lighting = {
      bgHex: 0x19202b, fogHex: 0x1c2430, fogDensity: 0.0082,
      hemiSky: 0xe2e8f0, hemiGround: 0x334155, hemiIntensity: 1.08,
      sunColor: 0xfef3c7, sunIntensity: 0.96, sunPos: [10, 28, 10],
    };
    visualMeta = {
      id: roomId, sizeTier: 'large', floorStyle: 'rotunda_radial',
      wallColorA: '#94a3b8', wallColorB: '#64748b', ceilingColor: 0x1e293b, lightStripColor: 0xfde047,
      hasGlassDome: false, isCircularHall: true, posters,
      pointLights: [
        { x: 0, y: 8.0, z: 0, color: 0xfef08a, intensity: 2.3, distance: 46 },
        { x: -18, y: 6.5, z: 0, color: 0x93c5fd, intensity: 1.7, distance: 34 },
        { x: 18, y: 6.5, z: 0, color: 0x93c5fd, intensity: 1.7, distance: 34 },
      ],
    };
  }

  // ============================================================================
  // LARGE 2: 生態觀測穹頂（巨型玻璃穹頂＋密集溫室花圃/觀測箱/實驗桌/高柱陣）
  // ============================================================================
  else if (roomId === 'large_biodome') {
    placer.scatterItems(10, 'pillar', 'pillar', [2.0, 2.3], [2.0, 2.3], wallH, 2.8, false);
    placer.scatterItems(6, 'innerwall', 'wall', [5.8, 8.6], [1.0, 1.1], 5.0, 2.8, true);
    placer.scatterItems(10, 'planter', 'barricade', [2.6, 3.0], [7.2, 10.5], 1.35, 2.4, true);
    placer.scatterItems(8, 'glassbox', 'barricade', [2.8, 3.4], [2.8, 3.4], 2.75, 2.4, false);
    placer.scatterItems(6, 'labtable', 'table', [3.6, 4.6], [1.5, 1.6], 0.96, 2.2, true, 'labtable');

    propSeq = spawnTabletopProps(propSystem, world, placer.surfaces, ['jar', 'microscope'], rng, 8, propSeq);
    propSeq = spawnFloorPropsNearStructures(propSystem, world, placer, W, D, ['crate', 'barrel'], rng, 8, propSeq);

    posters.push(
      { x: -14.0, y: 4.4, z: -D / 2 + 0.56, rotY: 0, width: 4.8, height: 2.2, title: '溫室生態穹頂 // G區', accent: '#4ade80', kind: 'anatomy' },
      { x: 14.0, y: 4.4, z: -D / 2 + 0.56, rotY: 0, width: 4.8, height: 2.2, title: '孢子濃度監測', accent: '#22d3ee', kind: 'chart' },
    );

    vents = [
      { id: 'vent-nw', x: -26.0, y: 8.6, z: -18.0, inwardX: 0.9, inwardZ: 0.35, flashTimer: 0 },
      { id: 'vent-ne', x: 26.0, y: 8.6, z: -18.0, inwardX: -0.9, inwardZ: 0.35, flashTimer: 0 },
      { id: 'vent-sw', x: -26.0, y: 8.6, z: 18.0, inwardX: 0.9, inwardZ: -0.35, flashTimer: 0 },
      { id: 'vent-se', x: 26.0, y: 8.6, z: 18.0, inwardX: -0.9, inwardZ: -0.35, flashTimer: 0 },
    ];
    rosterSpec = { harvesters: 3, stalkers: 3, crushers: 2, shields: 2, elites: 2 };

    lighting = {
      bgHex: 0x76b0a6, fogHex: 0x76b0a6, fogDensity: 0.0068,
      hemiSky: 0xd1fae5, hemiGround: 0x2f3e32, hemiIntensity: 1.0,
      sunColor: 0xfef9c3, sunIntensity: 1.2, sunPos: [25, 42, 18],
    };
    visualMeta = {
      id: roomId, sizeTier: 'large', floorStyle: 'botanical_stone',
      wallColorA: '#64748b', wallColorB: '#475569', ceilingColor: 0x1e293b, lightStripColor: 0x4ade80,
      hasGlassDome: true, isCircularHall: true, posters, pointLights: [],
    };
  }

  // ============================================================================
  // LARGE 3: 環形戰術實驗井（高密度隨機戰術隔牆＋反應塔＋雙環防爆柱與掩體）
  // ============================================================================
  else {
    placer.scatterItems(3, 'reactor', 'pillar', [3.8, 4.4], [3.8, 4.4], wallH, 3.2, false);
    placer.scatterItems(11, 'innerwall', 'wall', [5.8, 8.8], [1.0, 1.15], 5.6, 2.7, true);
    placer.scatterItems(10, 'pillar', 'pillar', [2.0, 2.2], [2.0, 2.2], wallH, 2.6, false);
    placer.scatterItems(10, 'barricade', 'barricade', [3.6, 5.2], [0.95, 1.05], 1.2, 2.2, true);
    placer.scatterItems(4, 'cryopod', 'pillar', [2.1, 2.2], [2.1, 2.2], 5.2, 2.5, false);

    propSeq = spawnFloorPropsNearStructures(propSystem, world, placer, W, D, ['barrel', 'battery', 'cryocan', 'crate'], rng, 15, propSeq);

    posters.push(
      { x: -14.0, y: 4.8, z: -D / 2 + 0.56, rotY: 0, width: 5.0, height: 2.3, title: '實戰測試井 // 封閉區域', accent: '#ef4444', kind: 'warning' },
      { x: 14.0, y: 4.8, z: -D / 2 + 0.56, rotY: 0, width: 5.0, height: 2.3, title: '高危個體圍捕紀錄', accent: '#f59e0b', kind: 'blueprint' },
    );

    vents = [
      { id: 'vent-nw', x: -24.5, y: 9.0, z: -18.0, inwardX: 0.85, inwardZ: 0.4, flashTimer: 0 },
      { id: 'vent-ne', x: 24.5, y: 9.0, z: -18.0, inwardX: -0.85, inwardZ: 0.4, flashTimer: 0 },
      { id: 'vent-sw', x: -24.5, y: 9.0, z: 18.0, inwardX: 0.85, inwardZ: -0.4, flashTimer: 0 },
      { id: 'vent-se', x: 24.5, y: 9.0, z: 18.0, inwardX: -0.85, inwardZ: -0.4, flashTimer: 0 },
    ];
    rosterSpec = { harvesters: 3, stalkers: 3, crushers: 2, shields: 2, elites: 2 };

    lighting = {
      bgHex: 0x161920, fogHex: 0x181c24, fogDensity: 0.0082,
      hemiSky: 0xcbd5e1, hemiGround: 0x1f2937, hemiIntensity: 0.96,
      sunColor: 0xfef08a, sunIntensity: 0.9, sunPos: [0, 32, 0],
    };
    visualMeta = {
      id: roomId, sizeTier: 'large', floorStyle: 'silo_concrete',
      wallColorA: '#4b5563', wallColorB: '#374151', ceilingColor: 0x111827, lightStripColor: 0xef4444,
      hasGlassDome: false, isCircularHall: true, posters,
      pointLights: [
        { x: 0, y: 8.5, z: 0, color: 0xfca5a5, intensity: 2.1, distance: 46 },
        { x: 0, y: 7.5, z: -18, color: 0xfde68a, intensity: 1.9, distance: 36 },
      ],
    };
  }

  const enemies = spawnProceduralEnemies(world, W, D, rosterSpec, hpScale, stageLevel, rng);

  // 生成 2 張「必須靠蹬牆跳／二段連蹬才能摸到」的高空場地一次性強力卡（貼於高柱或隔牆上側 y = 3.3~4.1m）
  const fieldCardSpawns: FieldCardSpawn[] = [];
  const tallAnchors = placer.placed
    .filter((b) => (b.tag === 'pillar' || b.id.startsWith('innerwall-')) && b.h >= 4.0)
    .sort(() => rng() - 0.5);
  const cardPoolShuffled = [...FIELD_CARD_POOL].sort(() => rng() - 0.5);

  for (let ci = 0; ci < Math.min(2, tallAnchors.length); ci++) {
    const a = tallAnchors[ci];
    const side = ci % 2 === 0 ? 1 : -1;
    // 懸浮在牆柱旁 1.35m、高 3.55m（平地起跳眼高最高約 2.9m，一定要蹬牆才能拿到！）
    const cx = a.cx + (a.w <= a.d ? side * (a.w * 0.5 + 1.15) : 0);
    const cz = a.cz + (a.d < a.w ? side * (a.d * 0.5 + 1.15) : 0);
    fieldCardSpawns.push({
      id: `fcard-${stageLevel}-${ci}`,
      cardId: cardPoolShuffled[ci % cardPoolShuffled.length],
      x: Math.max(-W * 0.5 + 2.2, Math.min(W * 0.5 - 2.2, cx)),
      y: 3.45 + (ci % 2) * 0.35,
      z: Math.max(-D * 0.5 + 3.2, Math.min(D * 0.5 - 5.5, cz)),
      collected: false,
    });
  }
  // 若該房極少高柱，保底沿東西外牆高處放置
  while (fieldCardSpawns.length < 2) {
    const idx = fieldCardSpawns.length;
    const side = idx === 0 ? -1 : 1;
    fieldCardSpawns.push({
      id: `fcard-${stageLevel}-${idx}`,
      cardId: cardPoolShuffled[idx % cardPoolShuffled.length],
      x: side * (W * 0.5 - 1.85),
      y: 3.55,
      z: idx === 0 ? -D * 0.12 : D * 0.1,
      collected: false,
    });
  }

  // 在房間地面自然擺放 4~6 具遇難研究員屍體（供未驚動生物遊蕩發現與俯身啃食互動！）
  const corpses: ResearcherCorpseSpec[] = [];
  const corpseCount = entry.sizeTier === 'large' ? 6 : entry.sizeTier === 'medium' ? 5 : 4;
  const poses: ResearcherCorpseSpec['pose'][] = ['sprawled', 'slumped', 'face_down'];
  for (let k = 0; k < corpseCount * 6 && corpses.length < corpseCount; k++) {
    const rx = (rng() * 2 - 1) * (W * 0.5 - 3.8);
    const rz = -D * 0.5 + 5.5 + rng() * (D - 13.5);
    const safe = resolveSafeSpawn(world, rx, rz, 0.95, W * 0.5, D * 0.5);
    if (!safe) continue;
    if (corpses.some((c) => Math.hypot(c.x - safe.x, c.z - safe.z) < 5.5)) continue;
    corpses.push({
      id: `researcher-${stageLevel}-${corpses.length}`,
      x: safe.x,
      z: safe.z,
      yaw: rng() * Math.PI * 2,
      pose: poses[corpses.length % poses.length],
    });
  }
  visualMeta.corpses = corpses;

  // 讓房間內開局就有 2 名未驚動普通改造體正在屍體旁俯身啃食（真實生態感，非呆站靶子！）
  let feedersAssigned = 0;
  for (const e of enemies) {
    if (e.archetype !== 'grunt' || feedersAssigned >= Math.min(2, corpses.length)) continue;
    const corpse = corpses[feedersAssigned];
    const angle = rng() * Math.PI * 2;
    const fx = corpse.x + Math.cos(angle) * 1.05;
    const fz = corpse.z + Math.sin(angle) * 1.05;
    const safe = resolveSafeSpawn(world, fx, fz, e.radius + 0.1, W * 0.5, D * 0.5);
    if (safe) {
      e.x = safe.x;
      e.z = safe.z;
      e.facingYaw = Math.atan2(-(corpse.x - safe.x), -(corpse.z - safe.z));
      e.assignCorpseFeeding(corpse.x, corpse.z);
      feedersAssigned++;
    }
  }

  return {
    id: roomId,
    name: entry.name,
    sizeTier: entry.sizeTier,
    width: W,
    depth: D,
    wallHeight: wallH,
    doorWidth: doorW,
    doorHeight: doorH,
    doorZ,
    playerSpawnX,
    playerSpawnZ,
    variantIndex: Math.floor(rng() * 1000),
    variantLabel: ROUTE_LABELS[placer.routeStyle],
    vents,
    enemies,
    fieldCardSpawns,
    corpses,
    lighting,
    visualMeta,
  };
}
