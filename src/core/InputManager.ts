export type BufferedAction =
  | 'jump'
  | 'slide'
  | 'lightAttack'
  | 'lightRelease'
  | 'heavyAttack'
  | 'weaponSkill'
  | 'castMagic'
  | 'switchMagic'
  | 'weapon1'
  | 'weapon2'
  | 'interact'
  | 'toggleDoor'
  | 'openSkills'
  | 'grabProp'
  | 'useFieldCard';

export class InputManager {
  private readonly targetElement: HTMLElement;
  private readonly keysDown = new Set<string>();
  private readonly actionBuffers = new Map<BufferedAction, number>();
  private readonly onLockChange?: (locked: boolean) => void;

  private mouseDX = 0;
  private mouseDY = 0;
  public isPointerLocked = false;
  public isRawMouseActive = false;
  public isLeftMouseDown = false;

  constructor(targetElement: HTMLElement, onLockChange?: (locked: boolean) => void) {
    this.targetElement = targetElement;
    this.onLockChange = onLockChange;

    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('mousedown', this.handleMouseDown);
    window.addEventListener('mouseup', this.handleMouseUp);
    window.addEventListener('mousemove', this.handleMouseMove);
    window.addEventListener('contextmenu', this.handleContextMenu);
    window.addEventListener('blur', this.handleBlur);
    document.addEventListener('pointerlockchange', this.handlePointerLockChange);
  }

  public requestLock(): void {
    if (this.isPointerLocked) return;

    const el = this.targetElement as HTMLElement & {
      requestPointerLock: (options?: { unadjustedMovement?: boolean }) => Promise<void> | void;
    };

    try {
      const result = el.requestPointerLock({ unadjustedMovement: true });
      if (result && typeof result.then === 'function') {
        result
          .then(() => {
            this.isRawMouseActive = true;
          })
          .catch(() => {
            this.isRawMouseActive = false;
            this.targetElement.requestPointerLock();
          });
      } else {
        this.isRawMouseActive = true;
      }
    } catch {
      this.isRawMouseActive = false;
      this.targetElement.requestPointerLock();
    }
  }

  public isDown(code: string): boolean {
    return this.keysDown.has(code);
  }

  public hasBuffer(action: BufferedAction): boolean {
    return (this.actionBuffers.get(action) ?? 0) > 0;
  }

  public consumeBuffer(action: BufferedAction): boolean {
    const remaining = this.actionBuffers.get(action) ?? 0;
    if (remaining > 0) {
      this.actionBuffers.delete(action);
      return true;
    }
    return false;
  }

  public tickBuffers(dt: number): void {
    for (const [action, time] of this.actionBuffers.entries()) {
      const next = time - dt;
      if (next <= 0) {
        this.actionBuffers.delete(action);
      } else {
        this.actionBuffers.set(action, next);
      }
    }
  }

  public consumeMouseDelta(): { dx: number; dy: number } {
    const dx = this.mouseDX;
    const dy = this.mouseDY;
    this.mouseDX = 0;
    this.mouseDY = 0;
    return { dx, dy };
  }

  private readonly handleContextMenu = (e: MouseEvent): void => {
    if (this.isPointerLocked || e.target === this.targetElement) {
      e.preventDefault();
    }
  };

  private readonly handleMouseDown = (e: MouseEvent): void => {
    if (!this.isPointerLocked) return;
    if (e.button === 0) {
      this.isLeftMouseDown = true;
      this.actionBuffers.set('lightAttack', 0.16);
    } else if (e.button === 2) {
      e.preventDefault();
      this.actionBuffers.set('heavyAttack', 0.18);
    } else if (e.button === 1) {
      e.preventDefault();
      this.actionBuffers.set('weaponSkill', 0.18);
    }
  };

  private readonly handleMouseUp = (e: MouseEvent): void => {
    if (e.button === 0 && this.isLeftMouseDown) {
      this.isLeftMouseDown = false;
      if (this.isPointerLocked) {
        this.actionBuffers.set('lightRelease', 0.18);
      }
    }
  };

  private readonly handleKeyDown = (e: KeyboardEvent): void => {
    if (!this.keysDown.has(e.code)) {
      if (e.code === 'Space') this.actionBuffers.set('jump', 0.14);
      if (e.code === 'KeyC' || e.code === 'AltLeft') this.actionBuffers.set('slide', 0.15);
      if (e.code === 'KeyE') this.actionBuffers.set('interact', 0.16);
      if (e.code === 'KeyF') this.actionBuffers.set('grabProp', 0.16);
      if (e.code === 'KeyG') this.actionBuffers.set('useFieldCard', 0.18);
      if (e.code === 'KeyT') this.actionBuffers.set('toggleDoor', 0.15);
      if (e.code === 'KeyK') this.actionBuffers.set('openSkills', 0.16);
      if (e.code === 'KeyQ') this.actionBuffers.set('castMagic', 0.16);
      if (e.code === 'KeyR') this.actionBuffers.set('switchMagic', 0.15);
      if (e.code === 'Digit1') this.actionBuffers.set('weapon1', 0.15);
      if (e.code === 'Digit2') this.actionBuffers.set('weapon2', 0.15);
    }
    this.keysDown.add(e.code);

    if (this.isPointerLocked && (e.code === 'Space' || e.code === 'AltLeft')) {
      e.preventDefault();
    }
  };

  private readonly handleKeyUp = (e: KeyboardEvent): void => {
    this.keysDown.delete(e.code);
  };

  private readonly handleMouseMove = (e: MouseEvent): void => {
    if (!this.isPointerLocked) return;
    if (Math.abs(e.movementX) > 450 || Math.abs(e.movementY) > 450) return;
    this.mouseDX += e.movementX;
    this.mouseDY += e.movementY;
  };

  private readonly handleBlur = (): void => {
    this.keysDown.clear();
    this.actionBuffers.clear();
    this.isLeftMouseDown = false;
  };

  private readonly handlePointerLockChange = (): void => {
    this.isPointerLocked = document.pointerLockElement === this.targetElement;
    if (!this.isPointerLocked) {
      this.keysDown.clear();
      this.mouseDX = 0;
      this.mouseDY = 0;
      this.isLeftMouseDown = false;
    }
    this.onLockChange?.(this.isPointerLocked);
  };
}
