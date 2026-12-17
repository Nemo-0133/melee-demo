export type UpdateFn = (dt: number) => void;
export type RenderFn = (alpha: number) => void;

export class Engine {
  private readonly fixedStep: number;
  private readonly updateFn: UpdateFn;
  private readonly renderFn: RenderFn;

  private running = false;
  private rafId = 0;
  private lastTime = 0;
  private accumulator = 0;

  constructor(updateFn: UpdateFn, renderFn: RenderFn, tickRate = 60) {
    this.updateFn = updateFn;
    this.renderFn = renderFn;
    this.fixedStep = 1 / tickRate;
  }

  public start(): void {
    if (this.running) return;
    this.running = true;
    this.lastTime = performance.now();
    this.accumulator = 0;
    this.rafId = requestAnimationFrame(this.loop);
  }

  public stop(): void {
    this.running = false;
    cancelAnimationFrame(this.rafId);
  }

  private readonly loop = (now: number): void => {
    if (!this.running) return;

    const frameTime = Math.min((now - this.lastTime) / 1000, 0.1);
    this.lastTime = now;
    this.accumulator += frameTime;

    while (this.accumulator >= this.fixedStep) {
      this.updateFn(this.fixedStep);
      this.accumulator -= this.fixedStep;
    }

    const alpha = this.accumulator / this.fixedStep;
    this.renderFn(alpha);

    this.rafId = requestAnimationFrame(this.loop);
  };
}