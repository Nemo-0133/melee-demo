import type { InputManager } from '../core/InputManager';
import type { CollisionWorld } from '../world/CollisionWorld';

export type MoveState = 'IDLE' | 'WALK' | 'SPRINT' | 'SLIDE' | 'AIR';

export interface RenderPose {
  x: number;
  y: number;
  z: number;
  yaw: number;
  pitch: number;
  roll: number;
  fov: number;
}

export const PLAYER_CONFIG = {
  radius: 0.44,
  walkSpeed: 6.8,
  sprintSpeed: 10.8,
  acceleration: 48.0,
  airAcceleration: 16.0,
  groundFriction: 15.0,

  jumpVelocity: 7.6,
  wallJumpUpVelocity: 8.4,
  wallJumpPush: 9.8,
  wallJumpForwardBoost: 5.5,
  gravity: 21.5,
  coyoteTime: 0.1,

  slideStartSpeed: 16.6,
  slideMinSpeed: 5.2,
  slideDuration: 0.48,
  slideCooldown: 0.5,
  slideSteerWeight: 3.4,

  standEyeHeight: 1.75,
  slideEyeHeight: 0.85,
  eyeLerpRate: 15.0,

  baseFov: 90,
  sprintFov: 97,
  slideFov: 105,
  fovLerpRate: 11.0,

  mouseSensitivity: 0.0021,
} as const;

export class Player {
  public x = 0;
  public y = 0;
  public z = 22.5;

  public vx = 0;
  public vy = 0;
  public vz = 0;

  public yaw = 0;
  public pitch = 0;
  public roll = 0;

  public eyeHeight: number = PLAYER_CONFIG.standEyeHeight;
  public fov: number = PLAYER_CONFIG.baseFov;
  public state: MoveState = 'IDLE';

  public isGrounded = true;
  public wallJumpsLeft = 2;
  public readonly maxWallJumps = 2;
  private wallJumpCooldown = 0;
  public slideTimer = 0;
  public slideCooldown = 0;

  // 蹬牆跳特攻回報狀態：蹬牆起跳後進入充能滯空態，可發動「撼地擊／空降旋斬」高速砸地！
  public wallJumpEmpowered = false;
  public wallJumpChainCount = 0;
  public isAerialDiving = false;
  public divePeakY = 0;
  private pendingDiveLanding: { peakY: number; chain: number } | null = null;

  // 插值用上一物理幀狀態
  private prevX = 0;
  private prevY = 0;
  private prevZ = 22.5;
  private prevEyeHeight: number = PLAYER_CONFIG.standEyeHeight;
  private prevRoll = 0;
  private prevFov: number = PLAYER_CONFIG.baseFov;

  private coyoteTimer = 0;
  private slideDirX = 0;
  private slideDirZ = -1;
  private bobTimer = 0;
  private rollImpulse = 0;

  public get speed(): number {
    return Math.hypot(this.vx, this.vz);
  }

  /** 在每幀渲染前直接呼叫，與 60Hz 物理步長解耦，達成零延遲俐落轉頭 */
  public applyLook(dx: number, dy: number): void {
    if (dx === 0 && dy === 0) return;
    this.yaw -= dx * PLAYER_CONFIG.mouseSensitivity;
    this.pitch -= dy * PLAYER_CONFIG.mouseSensitivity;
    this.pitch = Math.max(-1.42, Math.min(1.42, this.pitch));
  }


  /** 蹬牆滯空發動下砸特攻（重錘撼地擊／手斧空降旋斬）：急墜並略微向前衝刺 */
  public triggerAerialDive(fx: number, fz: number): boolean {
    if (this.isGrounded || !this.wallJumpEmpowered || this.isAerialDiving) return false;
    this.isAerialDiving = true;
    this.divePeakY = Math.max(this.y, 1.8);
    const len = Math.hypot(fx, fz) || 1;
    this.vx = (fx / len) * 11.5;
    this.vz = (fz / len) * 11.5;
    this.vy = -25.5;
    return true;
  }

  public consumeDiveLanding(): { peakY: number; chain: number } | null {
    const out = this.pendingDiveLanding;
    this.pendingDiveLanding = null;
    return out;
  }

  public getRenderPose(alpha: number): RenderPose {
    const t = Math.max(0, Math.min(1, alpha));
    const x = this.prevX + (this.x - this.prevX) * t;
    const y = this.prevY + (this.y - this.prevY) * t;
    const z = this.prevZ + (this.z - this.prevZ) * t;
    const eye = this.prevEyeHeight + (this.eyeHeight - this.prevEyeHeight) * t;
    const roll = this.prevRoll + (this.roll - this.prevRoll) * t;
    const fov = this.prevFov + (this.fov - this.prevFov) * t;

    return {
      x,
      y: y + eye,
      z,
      yaw: this.yaw,
      pitch: this.pitch,
      roll,
      fov,
    };
  }

  public update(dt: number, input: InputManager, world: CollisionWorld): void {
    // 記錄本幀開始前的狀態供渲染插值
    this.prevX = this.x;
    this.prevY = this.y;
    this.prevZ = this.z;
    this.prevEyeHeight = this.eyeHeight;
    this.prevRoll = this.roll;
    this.prevFov = this.fov;

    if (this.slideCooldown > 0) {
      this.slideCooldown = Math.max(0, this.slideCooldown - dt);
    }
    if (this.wallJumpCooldown > 0) {
      this.wallJumpCooldown = Math.max(0, this.wallJumpCooldown - dt);
    }

    if (this.isGrounded) {
      this.coyoteTimer = PLAYER_CONFIG.coyoteTime;
      this.wallJumpsLeft = this.maxWallJumps;
    } else if (this.coyoteTimer > 0) {
      this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
    }

    // 1. 世界座標期望移動方向
    const forwardInput = (input.isDown('KeyW') ? 1 : 0) - (input.isDown('KeyS') ? 1 : 0);
    const strafeInput = (input.isDown('KeyD') ? 1 : 0) - (input.isDown('KeyA') ? 1 : 0);
    const wantsSprint = input.isDown('ShiftLeft') || input.isDown('ShiftRight');

    const fx = -Math.sin(this.yaw);
    const fz = -Math.cos(this.yaw);
    const rx = Math.cos(this.yaw);
    const rz = -Math.sin(this.yaw);

    let wishX = fx * forwardInput + rx * strafeInput;
    let wishZ = fz * forwardInput + rz * strafeInput;
    const wishLen = Math.hypot(wishX, wishZ);
    if (wishLen > 0) {
      wishX /= wishLen;
      wishZ /= wishLen;
    }

    // 2. 跳躍與空中蹬牆跳（至多 2 次，附 0.18s 防連點冷卻，落地重置）
    if (input.hasBuffer('jump')) {
      if (this.coyoteTimer > 0) {
        input.consumeBuffer('jump');
        if (this.state === 'SLIDE') {
          this.slideTimer = 0;
          this.slideCooldown = PLAYER_CONFIG.slideCooldown;
        }
        this.vy = PLAYER_CONFIG.jumpVelocity;
        this.isGrounded = false;
        this.coyoteTimer = 0;
        this.state = 'AIR';
      } else if (this.wallJumpsLeft > 0 && this.wallJumpCooldown <= 0) {
        const wall = world.findWallNormal(
          this.x,
          this.z,
          this.y,
          PLAYER_CONFIG.radius + 0.42,
        );
        if (wall) {
          input.consumeBuffer('jump');
          this.performWallJump(wall.nx, wall.nz, fx, fz, rx, rz);
        }
      }
    }

    // 3. 水平狀態機更新
    if (!this.isGrounded) {
      this.state = 'AIR';
      this.updateAirState(dt, wishX, wishZ, wishLen, wantsSprint);
    } else if (this.state === 'SLIDE') {
      this.updateSlideState(dt, wishX, wishZ, wishLen, wantsSprint);
    } else {
      const canTriggerSlide =
        this.slideCooldown <= 0 && wishLen > 0 && (wantsSprint || this.speed > 3.5);

      if (canTriggerSlide && input.consumeBuffer('slide')) {
        this.enterSlide(wishX, wishZ);
      } else {
        this.updateGroundState(dt, wishX, wishZ, wishLen, wantsSprint);
      }
    }

    // 4. 垂直重力與 2.5D 碰撞解算
    this.vy -= PLAYER_CONFIG.gravity * dt;
    const nextX = this.x + this.vx * dt;
    const nextZ = this.z + this.vz * dt;
    const nextY = this.y + this.vy * dt;

    const resolved = world.resolveCircle(
      nextX,
      nextZ,
      Math.max(this.y, nextY),
      PLAYER_CONFIG.radius,
      this.vx,
      this.vz,
    );

    this.x = resolved.x;
    this.z = resolved.z;
    this.vx = resolved.vx;
    this.vz = resolved.vz;

    if (nextY <= resolved.groundY && this.vy <= 0) {
      this.y = resolved.groundY;
      this.vy = 0;
      if (!this.isGrounded) {
        this.isGrounded = true;
        this.wallJumpsLeft = this.maxWallJumps;
        if (this.isAerialDiving) {
          this.pendingDiveLanding = {
            peakY: this.divePeakY,
            chain: Math.max(1, this.wallJumpChainCount),
          };
          this.isAerialDiving = false;
        }
        this.wallJumpEmpowered = false;
        this.wallJumpChainCount = 0;
        if (this.state === 'AIR') {
          this.state = wishLen > 0 ? (wantsSprint ? 'SPRINT' : 'WALK') : 'IDLE';
        }
      }
    } else {
      this.y = nextY;
      this.isGrounded = false;
    }

    if (this.state === 'SLIDE' && this.speed < 2.4) {
      this.exitSlide(wishLen, wantsSprint);
    }

    // 5. 攝影機回饋更新
    this.updateCameraFeel(dt, strafeInput);
  }

  private performWallJump(
    nx: number,
    nz: number,
    fx: number,
    fz: number,
    rx: number,
    rz: number,
  ): void {
    this.wallJumpsLeft = Math.max(0, this.wallJumpsLeft - 1);
    this.wallJumpCooldown = 0.18;
    this.wallJumpEmpowered = true;
    this.wallJumpChainCount = Math.min(2, this.wallJumpChainCount + 1);
    this.isAerialDiving = false;
    // 二段連蹬略增高度，方便直接摸到高台／牆邊懸空的場地強力卡！
    this.vy = PLAYER_CONFIG.wallJumpUpVelocity + (this.wallJumpChainCount >= 2 ? 1.15 : 0.45);
    this.isGrounded = false;
    this.state = 'AIR';

    // 沿視線方向取得不撞入牆體的切線推進量
    const forwardDotN = fx * nx + fz * nz;
    let tx = fx - Math.min(0, forwardDotN) * nx;
    let tz = fz - Math.min(0, forwardDotN) * nz;
    const tLen = Math.hypot(tx, tz);
    if (tLen > 0.01) {
      tx /= tLen;
      tz /= tLen;
    }

    this.vx = nx * PLAYER_CONFIG.wallJumpPush + tx * PLAYER_CONFIG.wallJumpForwardBoost;
    this.vz = nz * PLAYER_CONFIG.wallJumpPush + tz * PLAYER_CONFIG.wallJumpForwardBoost;

    // 依據牆體位於玩家左側或右側給予短暫的蹬牆側傾衝擊
    const rightDotN = rx * nx + rz * nz;
    this.rollImpulse = rightDotN >= 0 ? -0.11 : 0.11;
  }

  private enterSlide(dirX: number, dirZ: number): void {
    this.state = 'SLIDE';
    this.slideTimer = PLAYER_CONFIG.slideDuration;
    this.slideDirX = dirX;
    this.slideDirZ = dirZ;
    this.vx = dirX * PLAYER_CONFIG.slideStartSpeed;
    this.vz = dirZ * PLAYER_CONFIG.slideStartSpeed;
  }

  private exitSlide(wishLen: number, wantsSprint: boolean): void {
    this.slideCooldown = PLAYER_CONFIG.slideCooldown;
    this.slideTimer = 0;
    if (wishLen === 0) {
      this.state = 'IDLE';
    } else {
      this.state = wantsSprint ? 'SPRINT' : 'WALK';
    }
  }

  private updateSlideState(
    dt: number,
    wishX: number,
    wishZ: number,
    wishLen: number,
    wantsSprint: boolean,
  ): void {
    this.slideTimer -= dt;

    if (wishLen > 0) {
      this.slideDirX += wishX * PLAYER_CONFIG.slideSteerWeight * dt;
      this.slideDirZ += wishZ * PLAYER_CONFIG.slideSteerWeight * dt;
      const len = Math.hypot(this.slideDirX, this.slideDirZ);
      if (len > 0) {
        this.slideDirX /= len;
        this.slideDirZ /= len;
      }
    }

    const progress = 1 - Math.max(0, this.slideTimer) / PLAYER_CONFIG.slideDuration;
    const targetSpeed =
      PLAYER_CONFIG.slideStartSpeed +
      (PLAYER_CONFIG.slideMinSpeed - PLAYER_CONFIG.slideStartSpeed) * progress;

    this.vx = this.slideDirX * targetSpeed;
    this.vz = this.slideDirZ * targetSpeed;

    if (this.slideTimer <= 0) {
      this.exitSlide(wishLen, wantsSprint);
    }
  }

  private updateAirState(
    dt: number,
    wishX: number,
    wishZ: number,
    wishLen: number,
    wantsSprint: boolean,
  ): void {
    if (wishLen <= 0) return;
    const maxAirSpeed = Math.max(
      this.speed,
      wantsSprint ? PLAYER_CONFIG.sprintSpeed : PLAYER_CONFIG.walkSpeed,
    );
    this.vx += wishX * PLAYER_CONFIG.airAcceleration * dt;
    this.vz += wishZ * PLAYER_CONFIG.airAcceleration * dt;
    const nextSpeed = Math.hypot(this.vx, this.vz);
    if (nextSpeed > maxAirSpeed) {
      const scale = maxAirSpeed / nextSpeed;
      this.vx *= scale;
      this.vz *= scale;
    }
  }

  private updateGroundState(
    dt: number,
    wishX: number,
    wishZ: number,
    wishLen: number,
    wantsSprint: boolean,
  ): void {
    if (wishLen > 0) {
      this.state = wantsSprint ? 'SPRINT' : 'WALK';
      const maxSpeed = wantsSprint ? PLAYER_CONFIG.sprintSpeed : PLAYER_CONFIG.walkSpeed;
      const targetVx = wishX * maxSpeed;
      const targetVz = wishZ * maxSpeed;
      const blend = Math.min(1, PLAYER_CONFIG.acceleration * dt);
      this.vx += (targetVx - this.vx) * blend;
      this.vz += (targetVz - this.vz) * blend;
    } else {
      const damping = Math.max(0, 1 - PLAYER_CONFIG.groundFriction * dt);
      this.vx *= damping;
      this.vz *= damping;
      if (this.speed < 0.08) {
        this.vx = 0;
        this.vz = 0;
        this.state = 'IDLE';
      }
    }
  }

  private updateCameraFeel(dt: number, strafeInput: number): void {
    const isSliding = this.state === 'SLIDE';

    let bobOffset = 0;
    if (this.isGrounded && !isSliding && this.speed > 0.5) {
      const freq = this.state === 'SPRINT' ? 13 : 9;
      const amp = this.state === 'SPRINT' ? 0.055 : 0.032;
      this.bobTimer += dt * freq;
      bobOffset = Math.sin(this.bobTimer) * amp;
    } else {
      this.bobTimer = 0;
    }

    const targetHeight =
      (isSliding ? PLAYER_CONFIG.slideEyeHeight : PLAYER_CONFIG.standEyeHeight) + bobOffset;
    this.eyeHeight += (targetHeight - this.eyeHeight) * Math.min(1, PLAYER_CONFIG.eyeLerpRate * dt);

    const targetFov = isSliding
      ? PLAYER_CONFIG.slideFov
      : this.state === 'SPRINT' || (this.state === 'AIR' && this.speed > 9.0)
        ? PLAYER_CONFIG.sprintFov
        : PLAYER_CONFIG.baseFov;
    this.fov += (targetFov - this.fov) * Math.min(1, PLAYER_CONFIG.fovLerpRate * dt);

    // 衰減蹬牆側傾衝擊
    this.rollImpulse *= Math.max(0, 1 - 10 * dt);
    const targetRoll = (isSliding ? -0.055 : -strafeInput * 0.016) + this.rollImpulse;
    this.roll += (targetRoll - this.roll) * Math.min(1, 14 * dt);
  }
}
