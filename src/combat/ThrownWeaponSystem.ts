import type { CollisionWorld } from '../world/CollisionWorld';
import type { Enemy } from '../entities/Enemy';
import { THROW_CONFIG, type WeaponId } from '../data/weapons';

export type ThrownState = 'IDLE' | 'OUTBOUND' | 'HOVER' | 'RETURNING';

function pointToSegmentDistSq(
  px: number,
  pz: number,
  ax: number,
  az: number,
  bx: number,
  bz: number,
): number {
  const abx = bx - ax;
  const abz = bz - az;
  const lenSq = abx * abx + abz * abz;
  if (lenSq < 1e-6) {
    const dx = px - ax;
    const dz = pz - az;
    return dx * dx + dz * dz;
  }
  const t = Math.max(0, Math.min(1, ((px - ax) * abx + (pz - az) * abz) / lenSq));
  const cx = ax + t * abx;
  const cz = az + t * abz;
  const dx = px - cx;
  const dz = pz - cz;
  return dx * dx + dz * dz;
}

export class ThrownWeaponSystem {
  public state: ThrownState = 'IDLE';
  public weaponId: WeaponId = 'warhammer';

  public x = 0;
  public y = 0;
  public z = 0;
  public vx = 0;
  public vy = 0;
  public vz = 0;

  public spinAngle = 0;
  public hoverTimer = 0;
  public overloadFlash = 0;

  private travelDist = 0;
  private readonly hitEnemyIds = new Set<string>();

  public get isActive(): boolean {
    return this.state !== 'IDLE';
  }

  public throwWeapon(
    weaponId: WeaponId,
    startX: number,
    startY: number,
    startZ: number,
    fx: number,
    fy: number,
    fz: number,
  ): boolean {
    if (this.state !== 'IDLE') return false;
    this.weaponId = weaponId;
    this.state = 'OUTBOUND';
    this.x = startX + fx * 0.9;
    this.y = Math.max(0.85, startY - 0.1 + fy * 0.5);
    this.z = startZ + fz * 0.9;
    this.vx = fx * THROW_CONFIG.outboundSpeed;
    this.vy = fy * THROW_CONFIG.outboundSpeed;
    this.vz = fz * THROW_CONFIG.outboundSpeed;
    this.travelDist = 0;
    this.hoverTimer = THROW_CONFIG.hoverDuration;
    this.spinAngle = 0;
    this.overloadFlash = 0;
    this.hitEnemyIds.clear();
    return true;
  }

  public recall(): void {
    if (this.state === 'OUTBOUND' || this.state === 'HOVER') {
      this.state = 'RETURNING';
      this.hitEnemyIds.clear();
    }
  }

  public onSpellComboHit(extendHover = 0.28): void {
    this.overloadFlash = 1.0;
    if (this.state === 'HOVER') {
      this.hoverTimer = Math.min(1.5, this.hoverTimer + extendHover);
    }
  }

  public checkBoltIntersection(bx: number, by: number, bz: number): boolean {
    if (!this.isActive) return false;
    const dist = Math.hypot(bx - this.x, by - this.y, bz - this.z);
    return dist <= THROW_CONFIG.magicHitRadius;
  }

  public isTargetedByRay(
    ox: number,
    oy: number,
    oz: number,
    fx: number,
    fy: number,
    fz: number,
    maxDist: number,
  ): boolean {
    if (!this.isActive) return false;
    const dx = this.x - ox;
    const dy = this.y - oy;
    const dz = this.z - oz;
    const proj = dx * fx + dy * fy + dz * fz;
    if (proj < 0.5 || proj > maxDist) return false;

    const closestX = ox + fx * proj;
    const closestY = oy + fy * proj;
    const closestZ = oz + fz * proj;
    const perpDist = Math.hypot(this.x - closestX, this.y - closestY, this.z - closestZ);
    return perpDist <= THROW_CONFIG.magicHitRadius * 1.25;
  }

  public update(
    dt: number,
    world: CollisionWorld,
    enemies: readonly Enemy[],
    handX: number,
    handY: number,
    handZ: number,
    onHitEnemy: (enemy: Enemy, dirX: number, dirZ: number, isReturning: boolean) => void,
    onWallBounce: () => void,
  ): void {
    if (this.overloadFlash > 0) {
      this.overloadFlash = Math.max(0, this.overloadFlash - dt * 2.8);
    }

    if (this.state === 'IDLE') return;

    this.spinAngle += dt * 19.0;

    if (this.state === 'OUTBOUND') {
      const prevX = this.x;
      const prevZ = this.z;
      const stepX = this.vx * dt;
      const stepY = this.vy * dt;
      const stepZ = this.vz * dt;
      this.x += stepX;
      this.y = Math.max(0.85, this.y + stepY);
      this.z += stepZ;
      this.travelDist += Math.hypot(stepX, stepY, stepZ);

      this.checkSegmentCollisions(prevX, prevZ, enemies, false, onHitEnemy);

      if (world.intersectsSolidPoint(this.x, this.y, this.z, 0.42)) {
        const speed = Math.hypot(this.vx, this.vz) || 1;
        this.x -= (this.vx / speed) * 0.65;
        this.z -= (this.vz / speed) * 0.65;
        this.state = 'HOVER';
        this.hoverTimer = THROW_CONFIG.hoverDuration;
        onWallBounce();
      } else if (this.travelDist >= THROW_CONFIG.maxRange) {
        this.state = 'HOVER';
        this.hoverTimer = THROW_CONFIG.hoverDuration;
      }
    } else if (this.state === 'HOVER') {
      this.hoverTimer -= dt;
      if (this.hoverTimer <= 0) {
        this.state = 'RETURNING';
        this.hitEnemyIds.clear();
      }
    } else if (this.state === 'RETURNING') {
      const prevX = this.x;
      const prevZ = this.z;

      const dx = handX - this.x;
      const dy = handY - this.y;
      const dz = handZ - this.z;
      const dist = Math.hypot(dx, dy, dz);

      const moveDist = THROW_CONFIG.returnSpeed * dt;
      if (dist <= Math.max(1.2, moveDist)) {
        // 抵達手邊前先掃完最後一段線段，確保貼臉敵人也會吃到回程傷害
        this.x = handX;
        this.y = handY;
        this.z = handZ;
        this.checkSegmentCollisions(prevX, prevZ, enemies, true, onHitEnemy);
        this.state = 'IDLE';
        return;
      }

      const nx = dx / dist;
      const ny = dy / dist;
      const nz = dz / dist;
      this.vx = nx * THROW_CONFIG.returnSpeed;
      this.vy = ny * THROW_CONFIG.returnSpeed;
      this.vz = nz * THROW_CONFIG.returnSpeed;

      this.x += this.vx * dt;
      this.y = Math.max(0.85, this.y + this.vy * dt);
      this.z += this.vz * dt;

      this.checkSegmentCollisions(prevX, prevZ, enemies, true, onHitEnemy);
    }
  }

  private checkSegmentCollisions(
    prevX: number,
    prevZ: number,
    enemies: readonly Enemy[],
    isReturning: boolean,
    onHitEnemy: (enemy: Enemy, dirX: number, dirZ: number, isReturning: boolean) => void,
  ): void {
    const flatSpeed = Math.hypot(this.vx, this.vz) || 1;
    const dirX = this.vx / flatSpeed;
    const dirZ = this.vz / flatSpeed;

    for (const enemy of enemies) {
      if (!enemy.isAlive || this.hitEnemyIds.has(enemy.id)) continue;
      const hitR = enemy.radius + THROW_CONFIG.enemyHitRadius;
      const dSq = pointToSegmentDistSq(enemy.x, enemy.z, prevX, prevZ, this.x, this.z);
      if (
        dSq <= hitR * hitR &&
        this.y >= enemy.y - 0.35 &&
        this.y <= enemy.y + enemy.height + 0.75
      ) {
        this.hitEnemyIds.add(enemy.id);
        onHitEnemy(enemy, dirX, dirZ, isReturning);
      }
    }
  }
}