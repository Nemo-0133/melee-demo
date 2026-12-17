export interface CameraOffset {
  x: number;
  y: number;
  yaw: number;
  pitch: number;
  roll: number;
  fov: number;
}

export class FeelController {
  private hitstopTimer = 0;
  private shakeIntensity = 0;
  private fovPunch = 0;
  private yawKick = 0;
  private pitchKick = 0;
  private rollKick = 0;
  private hitmarkerTimer = 0;

  public triggerHitstop(duration: number): void {
    this.hitstopTimer = Math.max(this.hitstopTimer, duration);
  }

  public addShake(amount: number): void {
    this.shakeIntensity = Math.min(0.7, this.shakeIntensity + amount);
  }

  public addFovPunch(degrees: number): void {
    this.fovPunch = Math.max(-6, Math.min(16, this.fovPunch + degrees));
  }

  public addKick(pitch: number, roll: number, yaw = 0): void {
    this.pitchKick += pitch;
    this.rollKick += roll;
    this.yawKick += yaw;
  }

  public triggerHitmarker(duration = 0.14): void {
    this.hitmarkerTimer = Math.max(this.hitmarkerTimer, duration);
  }

  public get isHitmarkerActive(): boolean {
    return this.hitmarkerTimer > 0;
  }

  public tickHitstop(dt: number): boolean {
    if (this.hitmarkerTimer > 0) {
      this.hitmarkerTimer = Math.max(0, this.hitmarkerTimer - dt);
    }
    if (this.hitstopTimer > 0) {
      this.hitstopTimer = Math.max(0, this.hitstopTimer - dt);
      return true;
    }
    return false;
  }

  public update(dt: number): void {
    const decay = Math.max(0, 1 - 11 * dt);
    this.shakeIntensity *= Math.max(0, 1 - 13 * dt);
    this.fovPunch *= decay;
    this.yawKick *= decay;
    this.pitchKick *= decay;
    this.rollKick *= decay;

    if (this.shakeIntensity < 0.002) this.shakeIntensity = 0;
    if (Math.abs(this.fovPunch) < 0.02) this.fovPunch = 0;
    if (Math.abs(this.yawKick) < 0.0005) this.yawKick = 0;
  }

  public sampleCameraOffset(): CameraOffset {
    const s = this.shakeIntensity;
    return {
      x: (Math.random() * 2 - 1) * s * 0.24,
      y: (Math.random() * 2 - 1) * s * 0.2,
      yaw: this.yawKick,
      pitch: this.pitchKick + (Math.random() * 2 - 1) * s * 0.045,
      roll: this.rollKick + (Math.random() * 2 - 1) * s * 0.06,
      fov: this.fovPunch,
    };
  }
}