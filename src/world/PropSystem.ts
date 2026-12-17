import type { CollisionWorld } from './CollisionWorld';
import type { Enemy } from '../entities/Enemy';

export type PropKind = 'crate' | 'barrel';
export type PropState = 'GROUND' | 'HELD' | 'THROWN' | 'BROKEN';

export interface PropItem {
  id: string;
  kind: PropKind;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  width: number;
  depth: number;
  height: number;
  colorVariant: number;
  state: PropState;
  spinAngle: number;
  colliderId: string | null;
}

export interface PropImpact {
  prop: PropItem;
  enemy: Enemy | null;
  x: number;
  y: number;
  z: number;
}

export class PropSystem {
  public readonly props: PropItem[] = [];
  public heldProp: PropItem | null = null;
  private dropColliderSeq = 0;

  public clear(world?: CollisionWorld): void {
    if (world) {
      for (const p of this.props) {
        if (p.colliderId) {
          world.setBoxSolid(p.colliderId, false);
        }
      }
    }
    this.props.length = 0;
    this.heldProp = null;
  }

  /**
   * 生成可互動投擲物：
   * - baseY === 0：地面大型物件（油桶、補給箱、液氮鋼瓶、電池桶），註冊實體碰撞盒
   * - baseY > 0 ：桌面／檯面物件（顯微鏡、標本瓶、湯鍋），直接平放於桌面高度，不額外阻塞地板尋路
   */
  public spawnProp(
    world: CollisionWorld,
    id: string,
    kind: PropKind,
    x: number,
    z: number,
    width: number,
    depth: number,
    height: number,
    colorVariant = 0,
    baseY = 0,
  ): PropItem {
    let colliderId: string | null = null;
    if (baseY <= 0.01) {
      colliderId = `prop-col-${id}`;
      world.addBoxCenter(colliderId, kind, x, z, width, depth, height, true);
    }

    const item: PropItem = {
      id,
      kind,
      x,
      y: baseY,
      z,
      vx: 0,
      vy: 0,
      vz: 0,
      width,
      depth,
      height,
      colorVariant,
      state: 'GROUND',
      spinAngle: 0,
      colliderId,
    };
    this.props.push(item);
    return item;
  }

  public findGrabbable(
    eyeX: number,
    eyeY: number,
    eyeZ: number,
    fx: number,
    fy: number,
    fz: number,
  ): PropItem | null {
    if (this.heldProp) return null;

    let best: PropItem | null = null;
    let bestScore = Infinity;

    for (const p of this.props) {
      if (p.state !== 'GROUND') continue;
      const dx = p.x - eyeX;
      const dy = p.y + p.height * 0.5 - eyeY;
      const dz = p.z - eyeZ;
      const dist = Math.hypot(dx, dy, dz);
      if (dist > 3.6 || dist < 0.15) continue;

      const dot = (dx * fx + dy * fy + dz * fz) / dist;
      if (dot < 0.72) continue;

      const score = dist * (1.4 - dot);
      if (score < bestScore) {
        bestScore = score;
        best = p;
      }
    }
    return best;
  }

  public grab(prop: PropItem, world: CollisionWorld): void {
    if (this.heldProp || prop.state !== 'GROUND') return;
    this.heldProp = prop;
    prop.state = 'HELD';
    prop.vx = 0;
    prop.vy = 0;
    prop.vz = 0;
    if (prop.colliderId) {
      world.setBoxSolid(prop.colliderId, false);
      prop.colliderId = null;
    }
  }

  public drop(
    world: CollisionWorld,
    playerX: number,
    playerZ: number,
    flatFx: number,
    flatFz: number,
  ): void {
    if (!this.heldProp) return;
    const prop = this.heldProp;
    this.heldProp = null;

    const len = Math.hypot(flatFx, flatFz) || 1;
    const rawX = playerX + (flatFx / len) * 1.45;
    const rawZ = playerZ + (flatFz / len) * 1.45;
    const rad = Math.max(prop.width, prop.depth) * 0.45;

    // 探測落點地面或桌面高度
    const res = world.resolveCircle(rawX, rawZ, 1.15, rad, 0, 0);
    prop.x = res.x;
    prop.z = res.z;
    prop.y = res.groundY;
    prop.vx = 0;
    prop.vy = 0;
    prop.vz = 0;
    prop.spinAngle = 0;
    prop.state = 'GROUND';

    if (prop.y <= 0.05) {
      const colId = `prop-drop-${++this.dropColliderSeq}`;
      world.addBoxCenter(colId, prop.kind, prop.x, prop.z, prop.width, prop.depth, prop.height, true);
      prop.colliderId = colId;
    }
  }

  public throwHeld(
    eyeX: number,
    eyeY: number,
    eyeZ: number,
    fx: number,
    fy: number,
    fz: number,
  ): void {
    if (!this.heldProp) return;
    const prop = this.heldProp;
    this.heldProp = null;

    prop.state = 'THROWN';
    prop.x = eyeX + fx * 0.9;
    prop.y = Math.max(0.4, eyeY - 0.12 + fy * 0.6);
    prop.z = eyeZ + fz * 0.9;

    const speed = 22.5;
    prop.vx = fx * speed;
    prop.vy = fy * speed + 3.2;
    prop.vz = fz * speed;
  }

  public update(
    dt: number,
    world: CollisionWorld,
    enemies: readonly Enemy[],
    eyeX: number,
    eyeY: number,
    eyeZ: number,
    fx: number,
    fy: number,
    fz: number,
    onImpact: (impact: PropImpact) => void,
  ): boolean {
    let navDirty = false;

    if (this.heldProp) {
      const p = this.heldProp;
      p.x = eyeX + fx * 1.15;
      p.y = eyeY - 0.36 + fy * 0.75;
      p.z = eyeZ + fz * 1.15;
      p.spinAngle += dt * 1.8;
    }

    for (const p of this.props) {
      if (p.state !== 'THROWN') continue;

      p.vy -= 21.0 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      p.spinAngle += dt * 11.0;

      // 1. 命中敵人判定
      let hitEnemy: Enemy | null = null;
      const pRad = Math.max(p.width, p.depth) * 0.5;
      for (const e of enemies) {
        if (!e.isAlive) continue;
        const dist = Math.hypot(p.x - e.x, p.z - e.z);
        if (dist <= e.radius + pRad + 0.15 && p.y <= e.y + e.height + 0.25 && p.y + p.height >= e.y) {
          hitEnemy = e;
          break;
        }
      }

      if (hitEnemy) {
        p.state = 'BROKEN';
        navDirty = true;
        onImpact({ prop: p, enemy: hitEnemy, x: p.x, y: p.y + p.height * 0.5, z: p.z });
        continue;
      }

      // 2. 命中牆體或地板判定
      if (p.y <= 0.05 || world.intersectsSolidPoint(p.x, p.y + p.height * 0.4, p.z, pRad * 0.75)) {
        p.state = 'BROKEN';
        navDirty = true;
        onImpact({ prop: p, enemy: null, x: p.x, y: Math.max(0.2, p.y + 0.2), z: p.z });
      }
    }

    return navDirty;
  }
}
