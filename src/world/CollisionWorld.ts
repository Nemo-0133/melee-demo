export type ColliderTag =
  | 'wall'
  | 'table'
  | 'pillar'
  | 'crate'
  | 'barrel'
  | 'barricade'
  | 'shelf'
  | 'bench'
  | 'door'
  | 'exit';

export interface ColliderBox {
  id: string;
  tag: ColliderTag;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  height: number;
  solid: boolean;
}

export interface ResolveResult {
  x: number;
  z: number;
  vx: number;
  vz: number;
  groundY: number;
  hitSolid: boolean;
}

export interface WallProbeResult {
  nx: number;
  nz: number;
  tag: ColliderTag;
}

export interface HardHitResult {
  x: number;
  y: number;
  z: number;
  dist: number;
  tag: ColliderTag;
}

export class CollisionWorld {
  private readonly colliders: ColliderBox[] = [];

  public clear(): void {
    this.colliders.length = 0;
  }

  public addBox(box: ColliderBox): void {
    this.colliders.push(box);
  }

  public addBoxCenter(
    id: string,
    tag: ColliderTag,
    cx: number,
    cz: number,
    width: number,
    depth: number,
    height: number,
    solid = true,
  ): void {
    this.colliders.push({
      id,
      tag,
      minX: cx - width * 0.5,
      maxX: cx + width * 0.5,
      minZ: cz - depth * 0.5,
      maxZ: cz + depth * 0.5,
      height,
      solid,
    });
  }

  public removeBox(id: string): void {
    const idx = this.colliders.findIndex((b) => b.id === id);
    if (idx !== -1) {
      this.colliders.splice(idx, 1);
    }
  }

  public updateBoxCenter(
    id: string,
    cx: number,
    cz: number,
    width: number,
    depth: number,
    height: number,
    solid: boolean,
  ): void {
    const box = this.colliders.find((b) => b.id === id);
    if (!box) return;
    box.minX = cx - width * 0.5;
    box.maxX = cx + width * 0.5;
    box.minZ = cz - depth * 0.5;
    box.maxZ = cz + depth * 0.5;
    box.height = height;
    box.solid = solid;
  }

  public setBoxSolid(id: string, solid: boolean): void {
    const target = this.colliders.find((b) => b.id === id);
    if (target) {
      target.solid = solid;
    }
  }

  public getColliders(): readonly ColliderBox[] {
    return this.colliders;
  }

  public intersectsSolidPoint(x: number, y: number, z: number, radius: number): boolean {
    for (const box of this.colliders) {
      if (!box.solid) continue;
      if (y - radius > box.height || y + radius < 0) continue;
      const qx = Math.max(box.minX, Math.min(x, box.maxX));
      const qz = Math.max(box.minZ, Math.min(z, box.maxZ));
      const dx = x - qx;
      const dz = z - qz;
      if (dx * dx + dz * dz <= radius * radius) {
        return true;
      }
    }
    return false;
  }

  /**
   * 偵測揮擊路徑是否先撞擊到硬結構（牆壁、柱子、高貨架、關閉大門）
   * 矮桌與矮掩體不觸發彈刀，讓玩家可越過低掩體揮擊
   */
  public raycastHardStructure(
    ox: number,
    oy: number,
    oz: number,
    dx: number,
    dy: number,
    dz: number,
    maxDist: number,
    headRadius = 0.14,
  ): HardHitResult | null {
    const len = Math.hypot(dx, dy, dz);
    if (len < 1e-6 || maxDist <= 0.1) return null;
    const ux = dx / len;
    const uy = dy / len;
    const uz = dz / len;

    const step = 0.12;
    const steps = Math.ceil(maxDist / step);

    for (let i = 2; i <= steps; i++) {
      const dist = Math.min(maxDist, i * step);
      const px = ox + ux * dist;
      const py = oy + uy * dist;
      const pz = oz + uz * dist;

      for (const box of this.colliders) {
        if (!box.solid) continue;
        if (
          box.tag !== 'wall' &&
          box.tag !== 'pillar' &&
          box.tag !== 'shelf' &&
          box.tag !== 'door'
        ) {
          continue;
        }
        if (py - headRadius > box.height || py + headRadius < 0) continue;

        const qx = Math.max(box.minX, Math.min(px, box.maxX));
        const qz = Math.max(box.minZ, Math.min(pz, box.maxZ));
        const ex = px - qx;
        const ez = pz - qz;
        if (ex * ex + ez * ez <= headRadius * headRadius) {
          return { x: px, y: py, z: pz, dist, tag: box.tag };
        }
      }
    }

    return null;
  }

  public resolveCircle(
    x: number,
    z: number,
    feetY: number,
    radius: number,
    vx: number,
    vz: number,
  ): ResolveResult {
    let cx = x;
    let cz = z;
    let nvx = vx;
    let nvz = vz;
    let hitSolid = false;

    const stepUpTolerance = 0.22;

    for (let iter = 0; iter < 2; iter++) {
      for (const box of this.colliders) {
        if (!box.solid) continue;
        if (feetY >= box.height - stepUpTolerance) continue;

        const qx = Math.max(box.minX, Math.min(cx, box.maxX));
        const qz = Math.max(box.minZ, Math.min(cz, box.maxZ));

        const dx = cx - qx;
        const dz = cz - qz;
        const distSq = dx * dx + dz * dz;

        if (distSq >= radius * radius) continue;

        hitSolid = true;
        let nx = 0;
        let nz = 0;
        let push = 0;

        if (distSq > 1e-8) {
          const dist = Math.sqrt(distSq);
          nx = dx / dist;
          nz = dz / dist;
          push = radius - dist;
        } else {
          const leftPen = Math.abs(cx - box.minX);
          const rightPen = Math.abs(box.maxX - cx);
          const topPen = Math.abs(cz - box.minZ);
          const bottomPen = Math.abs(box.maxZ - cz);
          const minPen = Math.min(leftPen, rightPen, topPen, bottomPen);

          if (minPen === leftPen) {
            nx = -1;
            push = leftPen + radius;
          } else if (minPen === rightPen) {
            nx = 1;
            push = rightPen + radius;
          } else if (minPen === topPen) {
            nz = -1;
            push = topPen + radius;
          } else {
            nz = 1;
            push = bottomPen + radius;
          }
        }

        cx += nx * push;
        cz += nz * push;

        const vn = nvx * nx + nvz * nz;
        if (vn < 0) {
          nvx -= vn * nx;
          nvz -= vn * nz;
        }
      }
    }

    let groundY = 0;
    const footRadiusSq = (radius * 0.88) * (radius * 0.88);
    for (const box of this.colliders) {
      if (!box.solid) continue;
      if (box.height > feetY + stepUpTolerance) continue;

      const qx = Math.max(box.minX, Math.min(cx, box.maxX));
      const qz = Math.max(box.minZ, Math.min(cz, box.maxZ));
      const dx = cx - qx;
      const dz = cz - qz;
      if (dx * dx + dz * dz <= footRadiusSq) {
        if (box.height > groundY) {
          groundY = box.height;
        }
      }
    }

    return { x: cx, z: cz, vx: nvx, vz: nvz, groundY, hitSolid };
  }

  public findWallNormal(
    x: number,
    z: number,
    feetY: number,
    queryRadius: number,
  ): WallProbeResult | null {
    let bestDistSq = queryRadius * queryRadius;
    let best: WallProbeResult | null = null;

    for (const box of this.colliders) {
      if (!box.solid) continue;
      if (box.height < 2.2) continue;
      if (feetY >= box.height - 0.3) continue;

      const qx = Math.max(box.minX, Math.min(x, box.maxX));
      const qz = Math.max(box.minZ, Math.min(z, box.maxZ));
      const dx = x - qx;
      const dz = z - qz;
      const distSq = dx * dx + dz * dz;

      if (distSq > 1e-8 && distSq <= bestDistSq) {
        bestDistSq = distSq;
        const dist = Math.sqrt(distSq);
        best = {
          nx: dx / dist,
          nz: dz / dist,
          tag: box.tag,
        };
      }
    }

    return best;
  }

  public getNearbyTags(x: number, z: number, queryRadius: number): ColliderTag[] {
    const found = new Set<ColliderTag>();
    const rSq = queryRadius * queryRadius;

    for (const box of this.colliders) {
      if (!box.solid) continue;
      const qx = Math.max(box.minX, Math.min(x, box.maxX));
      const qz = Math.max(box.minZ, Math.min(z, box.maxZ));
      const dx = x - qx;
      const dz = z - qz;
      if (dx * dx + dz * dz <= rSq) {
        found.add(box.tag);
      }
    }

    return Array.from(found);
  }
}