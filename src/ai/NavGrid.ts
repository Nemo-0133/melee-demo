import type { CollisionWorld } from '../world/CollisionWorld';

export interface GridPoint {
  x: number;
  z: number;
}

const DIRS: readonly [number, number, number][] = [
  [1, 0, 1],
  [-1, 0, 1],
  [0, 1, 1],
  [0, -1, 1],
  [1, 1, 1.414],
  [-1, 1, 1.414],
  [1, -1, 1.414],
  [-1, -1, 1.414],
];

export class NavGrid {
  private readonly cellSize: number;
  private cols = 0;
  private rows = 0;
  private minX = 0;
  private minZ = 0;
  private blocked = new Uint8Array(0);
  private worldRef: CollisionWorld | null = null;

  // 複用型別陣列避免頻繁 GC
  private gScore = new Float32Array(0);
  private fScore = new Float32Array(0);
  private cameFrom = new Int32Array(0);
  private state = new Uint8Array(0); // 0=unvisited, 1=open, 2=closed

  constructor(cellSize = 1.25) {
    this.cellSize = cellSize;
  }

  public rebuild(
    world: CollisionWorld,
    roomWidth: number,
    roomDepth: number,
    agentRadius = 0.56,
  ): void {
    this.worldRef = world;
    this.minX = -roomWidth * 0.5;
    this.minZ = -roomDepth * 0.5;
    this.cols = Math.ceil(roomWidth / this.cellSize);
    this.rows = Math.ceil(roomDepth / this.cellSize);

    const total = this.cols * this.rows;
    if (this.blocked.length !== total) {
      this.blocked = new Uint8Array(total);
      this.gScore = new Float32Array(total);
      this.fScore = new Float32Array(total);
      this.cameFrom = new Int32Array(total);
      this.state = new Uint8Array(total);
    } else {
      this.blocked.fill(0);
    }

    const colliders = world.getColliders();
    for (let r = 0; r < this.rows; r++) {
      const wz = this.minZ + (r + 0.5) * this.cellSize;
      for (let c = 0; c < this.cols; c++) {
        const wx = this.minX + (c + 0.5) * this.cellSize;
        let isBlocked = false;

        for (const box of colliders) {
          if (!box.solid || box.height < 0.35) continue;
          if (
            wx >= box.minX - agentRadius &&
            wx <= box.maxX + agentRadius &&
            wz >= box.minZ - agentRadius &&
            wz <= box.maxZ + agentRadius
          ) {
            isBlocked = true;
            break;
          }
        }

        this.blocked[r * this.cols + c] = isBlocked ? 1 : 0;
      }
    }
  }

  /** 將可能落在障礙物或牆外的戰術座標吸附到最近的可通行格中心 */
  public snapToWalkable(x: number, z: number): GridPoint {
    const startC = this.toCol(x);
    const startR = this.toRow(z);
    const idx = this.findNearestWalkableIndex(startC, startR);
    if (idx === -1) return { x, z };
    return this.indexToWorld(idx);
  }

  /** 檢查兩點之間是否沒有高於 maxPassHeight 的實體阻擋 */
  public hasClearLine(
    x1: number,
    z1: number,
    x2: number,
    z2: number,
    maxPassHeight = 0.45,
  ): boolean {
    if (!this.worldRef) return true;
    const dx = x2 - x1;
    const dz = z2 - z1;
    const dist = Math.hypot(dx, dz);
    if (dist < 0.2) return true;

    const steps = Math.max(2, Math.ceil(dist / 0.35));
    const colliders = this.worldRef.getColliders();

    for (let i = 1; i < steps; i++) {
      const t = i / steps;
      const px = x1 + dx * t;
      const pz = z1 + dz * t;
      for (const box of colliders) {
        if (!box.solid || box.height <= maxPassHeight) continue;
        if (
          px >= box.minX - 0.14 &&
          px <= box.maxX + 0.14 &&
          pz >= box.minZ - 0.14 &&
          pz <= box.maxZ + 0.14
        ) {
          return false;
        }
      }
    }

    return true;
  }

  /** 8 方向 A* 尋路（禁止斜向切障礙角），回傳平滑後的世界座標路徑點 */
  public findPath(startX: number, startZ: number, goalX: number, goalZ: number): GridPoint[] {
    if (this.cols === 0 || this.rows === 0) return [{ x: goalX, z: goalZ }];

    // 若起終點直接無阻擋，直接走直線省去折線繞路
    if (this.hasClearLine(startX, startZ, goalX, goalZ, 0.35)) {
      return [{ x: goalX, z: goalZ }];
    }

    const startIdx = this.findNearestWalkableIndex(this.toCol(startX), this.toRow(startZ));
    const goalIdx = this.findNearestWalkableIndex(this.toCol(goalX), this.toRow(goalZ));
    if (startIdx === -1 || goalIdx === -1) return [{ x: goalX, z: goalZ }];
    if (startIdx === goalIdx) return [this.indexToWorld(goalIdx)];

    this.state.fill(0);
    this.gScore.fill(Infinity);
    this.cameFrom.fill(-1);

    const goalC = goalIdx % this.cols;
    const goalR = (goalIdx - goalC) / this.cols;

    this.gScore[startIdx] = 0;
    this.fScore[startIdx] = this.heuristic(startIdx % this.cols, Math.floor(startIdx / this.cols), goalC, goalR);
    this.state[startIdx] = 1;

    const openList: number[] = [startIdx];
    let iterations = 0;
    const maxIterations = 650;

    while (openList.length > 0 && iterations++ < maxIterations) {
      let bestPos = 0;
      let current = openList[0];
      let bestF = this.fScore[current];

      for (let i = 1; i < openList.length; i++) {
        const cand = openList[i];
        const f = this.fScore[cand];
        if (f < bestF) {
          bestF = f;
          current = cand;
          bestPos = i;
        }
      }

      if (current === goalIdx) {
        return this.reconstructPath(goalIdx, startIdx);
      }

      openList[bestPos] = openList[openList.length - 1];
      openList.pop();
      this.state[current] = 2;

      const cc = current % this.cols;
      const cr = (current - cc) / this.cols;
      const curG = this.gScore[current];

      for (const [dc, dr, cost] of DIRS) {
        const nc = cc + dc;
        const nr = cr + dr;
        if (nc < 0 || nc >= this.cols || nr < 0 || nr >= this.rows) continue;

        const nIdx = nr * this.cols + nc;
        if (this.blocked[nIdx] === 1 || this.state[nIdx] === 2) continue;

        // 禁止斜向擦過障礙轉角，確保實體碰撞不會卡角
        if (dc !== 0 && dr !== 0) {
          if (
            this.blocked[cr * this.cols + nc] === 1 ||
            this.blocked[nr * this.cols + cc] === 1
          ) {
            continue;
          }
        }

        const tentativeG = curG + cost;
        if (tentativeG < this.gScore[nIdx]) {
          this.cameFrom[nIdx] = current;
          this.gScore[nIdx] = tentativeG;
          this.fScore[nIdx] = tentativeG + this.heuristic(nc, nr, goalC, goalR);
          if (this.state[nIdx] !== 1) {
            this.state[nIdx] = 1;
            openList.push(nIdx);
          }
        }
      }
    }

    return [this.indexToWorld(goalIdx)];
  }

  private reconstructPath(goalIdx: number, startIdx: number): GridPoint[] {
    const raw: GridPoint[] = [];
    let cur = goalIdx;
    while (cur !== -1 && cur !== startIdx) {
      raw.push(this.indexToWorld(cur));
      cur = this.cameFrom[cur];
    }
    raw.reverse();
    if (raw.length <= 2) return raw;

    // 簡易路徑拉直（去除多餘共線中間點，讓移動更自然不呈鋸齒）
    const smoothed: GridPoint[] = [];
    let anchorX = this.indexToWorld(startIdx).x;
    let anchorZ = this.indexToWorld(startIdx).z;
    let i = 0;

    while (i < raw.length) {
      let farthest = i;
      for (let j = raw.length - 1; j > i; j--) {
        if (this.hasClearLine(anchorX, anchorZ, raw[j].x, raw[j].z, 0.35)) {
          farthest = j;
          break;
        }
      }
      smoothed.push(raw[farthest]);
      anchorX = raw[farthest].x;
      anchorZ = raw[farthest].z;
      i = farthest + 1;
    }

    return smoothed;
  }

  private findNearestWalkableIndex(c: number, r: number): number {
    const clampedC = Math.max(0, Math.min(this.cols - 1, c));
    const clampedR = Math.max(0, Math.min(this.rows - 1, r));
    const direct = clampedR * this.cols + clampedC;
    if (this.blocked[direct] === 0) return direct;

    for (let rad = 1; rad <= 6; rad++) {
      for (let dr = -rad; dr <= rad; dr++) {
        for (let dc = -rad; dc <= rad; dc++) {
          if (Math.abs(dr) !== rad && Math.abs(dc) !== rad) continue;
          const nc = clampedC + dc;
          const nr = clampedR + dr;
          if (nc < 0 || nc >= this.cols || nr < 0 || nr >= this.rows) continue;
          const idx = nr * this.cols + nc;
          if (this.blocked[idx] === 0) return idx;
        }
      }
    }
    return -1;
  }

  private toCol(x: number): number {
    return Math.floor((x - this.minX) / this.cellSize);
  }

  private toRow(z: number): number {
    return Math.floor((z - this.minZ) / this.cellSize);
  }

  private indexToWorld(idx: number): GridPoint {
    const c = idx % this.cols;
    const r = (idx - c) / this.cols;
    return {
      x: this.minX + (c + 0.5) * this.cellSize,
      z: this.minZ + (r + 0.5) * this.cellSize,
    };
  }

  private heuristic(c1: number, r1: number, c2: number, r2: number): number {
    const dx = Math.abs(c1 - c2);
    const dz = Math.abs(r1 - r2);
    return Math.max(dx, dz) + 0.414 * Math.min(dx, dz);
  }
}