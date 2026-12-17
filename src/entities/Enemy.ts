import type { CollisionWorld } from '../world/CollisionWorld';
import type { AIDirector } from '../ai/AIDirector';
import type { GridPoint, NavGrid } from '../ai/NavGrid';
import type { ExecutionType } from '../data/weapons';

export type EnemyArchetype = 'grunt' | 'roller' | 'elite';
export type EnemyVariant = 'standard' | 'shield';
export type LabToolType = 'saw' | 'wrench' | 'baton' | 'claws' | 'lance' | 'mutant_blades';
export type BodyChassis = 'harvester' | 'bulwark' | 'stalker' | 'crusher' | 'apex';
export type StunKind = 'none' | 'physical' | 'electric';
export type HitZone = 'HEAD' | 'TORSO' | 'LEGS' | 'ARMS';
export type IdleBehavior = 'IDLE' | 'ROAM' | 'FEED';
export type EnemyRole =
  | 'IDLE'
  | 'PRESSURE'
  | 'FLANK'
  | 'HOLD'
  | 'PERIMETER'
  | 'SURGE'
  | 'SEARCH'
  | 'HUNT'
  | 'FLEE_EVOLVE'
  | 'RUSH'
  | 'APEX';
export type EnemyState =
  | 'DROP'
  | 'UNALERTED'
  | 'MOVE'
  | 'SIDESTEP'
  | 'WINDUP'
  | 'ATTACK'
  | 'RECOVER'
  | 'LEAP_PREP'
  | 'LEAP'
  | 'WALL_APPROACH'
  | 'WALL_CLING'
  | 'WALL_JUMP'
  | 'FLEE_EVOLVE'
  | 'EVOLVING'
  | 'STUNNED'
  | 'EXECUTABLE'
  | 'DEAD';

export interface DamageOutcome {
  killed: boolean;
  becameExecutable: boolean;
  countered: boolean;
  blockedByShield: boolean;
  interruptedEvolution: boolean;
}

export interface EliteActionEvent {
  kind: 'wall_cling' | 'wall_kick' | 'leap_launch' | 'leap_land';
  x: number;
  y: number;
  z: number;
  nx?: number;
  nz?: number;
}

export class Enemy {
  public readonly id: string;
  public readonly archetype: EnemyArchetype;
  public readonly variant: EnemyVariant;
  public readonly toolType: LabToolType;
  public readonly chassis: BodyChassis;
  public readonly spawnX: number;
  public readonly spawnZ: number;
  public readonly spawnYaw: number;
  public readonly tempoScale: number;

  public x: number;
  public y = 0;
  public z: number;
  public vx = 0;
  public vy = 0;
  public vz = 0;
  public facingYaw: number;

  public readonly radius: number;
  public readonly height: number;
  public readonly maxHp: number;
  public readonly staggerThreshold: number;
  public readonly attackDamage: number;
  public readonly attackRange: number;
  public readonly windupDuration: number;

  public hp: number;
  public stagger = 0;
  public state: EnemyState = 'UNALERTED';
  public role: EnemyRole = 'IDLE';

  public isAlerted = false;
  public alertFlashTimer = 0;

  public hasShield: boolean;
  public shieldIntact: boolean;
  public shieldFlashTimer = 0;

  public targetX: number;
  public targetZ: number;
  public moveSpeed = 2.5;

  public stateTimer = 0;
  public stateDuration = 0.5;
  public attackCooldown = 0;
  public hitFlashTimer = 0;
  public stunTimer = 0;
  public stunKind: StunKind = 'none';
  public executableTimer = 0;
  public respawnTimer = 0;

  // 菁英怪專屬機動狀態
  public leapCooldown = 2.2;
  public wallJumpCooldown = 3.5;
  public wallNormalX = 0;
  public wallNormalZ = 1;
  private wallApproachTimer = 0;
  private isWallJumpPounce = false;

  // 雜魚逃跑進化成新菁英怪狀態（逼迫玩家突圍攔截！）
  public evolveProgress = 0;
  public evolveDuration = 5.4;
  public fleeTimer = 0;
  public readyToMutate = false;

  // 技能樹元素異常狀態（劇毒疊層 / 凝滯緩速 / 感電易傷）
  public poisonStacks = 0;
  public poisonTimer = 0;
  public poisonDpsPerStack = 0;
  private poisonTickAccum = 0;
  public slowTimer = 0;
  public slowFactor = 0;
  public shockVulnTimer = 0;

  // 生物有機感與張揚戰術動作狀態（去除機器人僵硬感）
  public breathPhase: number;
  public headTwitchYaw = 0;
  public headTwitchRoll = 0;
  public bodyBankRoll = 0;
  public tacticalSignalTimer = 0;
  public searchSweepPhase = 0;
  private twitchCooldown = 1.4;
  private sidestepCooldown = 2.2;
  private sidestepDir = 1;

  // 靶場專用：木樁模式（不還手）與活動 X 軸邊界限制
  public isDummy = false;
  public rangeConfinedMaxX: number | null = null;

  // 部位打擊回饋（區分頭／胸／腿／臂的真實肉體彎折與深淺貫穿回饋）
  public hitFlinchTimer = 0;
  public hitFlinchZone: HitZone = 'TORSO';
  public hitFlinchSide: -1 | 1 = 1;

  // 未驚動生物自然生態（遊蕩巡視＋俯身啃食地面研究員屍體）
  public idleBehavior: IdleBehavior = 'ROAM';
  public isFeeding = false;
  public feedCycleTime = 0;
  public feedCorpseX = 0;
  public feedCorpseZ = 0;
  private hasFeedTarget = false;
  private feedTimer = 0;
  private feedTearFiredInCycle = false;
  private roamTimer = 1.5;
  private roamGoalX = 0;
  private roamGoalZ = 0;

  // 平滑尋路速度濾波（徹底消除聚集一團時的抖動與尋路失控）
  private smoothMoveVx = 0;
  private smoothMoveVz = 0;

  // 處決動畫即時演出狀態旗標
  public isBeingExecuted = false;
  public execType: ExecutionType | null = null;
  public execWallSide: -1 | 0 | 1 = -1;
  public execProgress = 0;
  public execLegsSevered = false;
  public execHeadCrushed = false;
  public execHeadSevered = false;
  public execOnAllFours = false;
  public execStaggerRecoil = 0;

  public animPhase = 0;
  public rollAngle = 0;
  public currentSpeed = 0;
  private didDealDamage = false;
  private hasBounced = false;
  private readonly strafeSign: number;
  private idleLookTimer = 0;
  public autoRespawn = false;

  private path: GridPoint[] = [];
  private pathIndex = 0;
  private repathTimer = 0;
  private lastPathGoalX = 9999;
  private lastPathGoalZ = 9999;
  private stuckCheckTimer = 0;
  private lastCheckX = 0;
  private lastCheckZ = 0;

  constructor(
    id: string,
    archetype: EnemyArchetype,
    x: number,
    z: number,
    facingYaw = 0,
    startY = 0,
    variant: EnemyVariant = 'standard',
    toolType?: LabToolType,
    hpScale = 1.0,
    stageLevel = 1,
  ) {
    this.id = id;
    this.archetype = archetype;
    this.variant = variant;
    this.spawnX = x;
    this.spawnZ = z;
    this.spawnYaw = facingYaw;
    // 越到後期關卡（1~9），出手與行動節奏線性提速（最高 +32% 節奏速度）
    this.tempoScale = 1.0 + Math.min(8, Math.max(0, stageLevel - 1)) * 0.04;

    this.x = x;
    this.y = startY;
    this.z = z;
    this.lastCheckX = x;
    this.lastCheckZ = z;
    this.targetX = x;
    this.targetZ = z;
    this.roamGoalX = x;
    this.roamGoalZ = z;
    this.roamTimer = 0.8 + ((id.charCodeAt(id.length - 1) * 13) % 10) * 0.25;
    this.facingYaw = facingYaw;
    this.strafeSign = id.charCodeAt(id.length - 1) % 2 === 0 ? 1 : -1;
    this.breathPhase = (id.charCodeAt(0) * 1.7 + x * 0.4) % (Math.PI * 2);
    this.twitchCooldown = 0.8 + ((id.charCodeAt(id.length - 1) * 17) % 10) * 0.25;

    this.hasShield = archetype === 'grunt' && variant === 'shield';
    this.shieldIntact = this.hasShield;

    if (archetype === 'elite') {
      this.toolType = 'mutant_blades';
      this.chassis = 'apex';
      this.radius = 0.68;
      this.height = 2.75;
      this.maxHp = Math.round(340 * hpScale);
      this.staggerThreshold = 145;
      this.attackDamage = 24;
      this.attackRange = 2.95;
      this.windupDuration = Math.max(0.32, 0.48 / this.tempoScale);
      this.role = 'IDLE';
      this.isAlerted = false;
      this.state = 'UNALERTED';
    } else if (archetype === 'roller') {
      this.toolType = 'saw';
      this.chassis = 'harvester';
      this.radius = 0.44;
      this.height = 0.88;
      this.maxHp = Math.round(28 * hpScale);
      this.staggerThreshold = 999;
      this.attackDamage = 6;
      this.attackRange = 1.65;
      this.windupDuration = 0.24;
      this.role = 'RUSH';
      this.isAlerted = true;
      this.state = startY > 0.2 ? 'DROP' : 'MOVE';
    } else {
      const resolvedTool: LabToolType =
        toolType ??
        (this.hasShield ? 'baton' : id.charCodeAt(id.length - 1) % 2 === 0 ? 'saw' : 'claws');
      this.toolType = resolvedTool;

      if (this.hasShield || resolvedTool === 'baton') {
        this.chassis = 'bulwark';
        this.radius = 0.54;
        this.height = 2.04;
        this.maxHp = Math.round(145 * hpScale);
        this.staggerThreshold = 94;
        this.attackDamage = 16;
        this.attackRange = 2.18;
        this.windupDuration = Math.max(0.42, 0.62 / this.tempoScale);
      } else if (resolvedTool === 'claws') {
        // 獵犬・反曲雙刃刺客：較低血但極快出手、會側閃突進
        this.chassis = 'stalker';
        this.radius = 0.46;
        this.height = 1.88;
        this.maxHp = Math.round(92 * hpScale);
        this.staggerThreshold = 60;
        this.attackDamage = 13;
        this.attackRange = 2.25;
        this.windupDuration = Math.max(0.3, 0.44 / this.tempoScale);
      } else if (resolvedTool === 'lance' || resolvedTool === 'wrench') {
        // 重錘・液壓打樁長矛體：厚實高大、中遠距離突刺擊退
        this.chassis = 'crusher';
        this.radius = 0.56;
        this.height = 2.16;
        this.maxHp = Math.round(138 * hpScale);
        this.staggerThreshold = 92;
        this.attackDamage = 19;
        this.attackRange = 2.85;
        this.windupDuration = Math.max(0.46, 0.68 / this.tempoScale);
      } else {
        // 收割者・液壓電鋸義肢體：均衡中堅近戰
        this.chassis = 'harvester';
        this.radius = 0.5;
        this.height = 1.98;
        this.maxHp = Math.round(115 * hpScale);
        this.staggerThreshold = 76;
        this.attackDamage = 15;
        this.attackRange = 2.22;
        this.windupDuration = Math.max(0.38, 0.56 / this.tempoScale);
      }

      this.role = 'IDLE';
      this.isAlerted = false;
      this.state = 'UNALERTED';
    }

    this.hp = this.maxHp;
  }

  public get isAlive(): boolean {
    return this.state !== 'DEAD';
  }

  public get isExecutable(): boolean {
    return this.state === 'EXECUTABLE';
  }

  public get isElite(): boolean {
    return this.archetype === 'elite';
  }

  public get isFleeingOrEvolving(): boolean {
    return this.state === 'FLEE_EVOLVE' || this.state === 'EVOLVING';
  }

  /** 供 EntityView 套用非線性加速曲線的當前狀態進度（0 → 1） */
  public get stateProgress(): number {
    if (this.stateDuration <= 0.001) return 1;
    return Math.max(0, Math.min(1, 1 - this.stateTimer / this.stateDuration));
  }

  public get isShieldBlocking(): boolean {
    return (
      this.hasShield &&
      this.shieldIntact &&
      this.isAlerted &&
      this.state !== 'WINDUP' &&
      this.state !== 'ATTACK' &&
      this.state !== 'STUNNED' &&
      this.state !== 'EXECUTABLE' &&
      this.state !== 'FLEE_EVOLVE' &&
      this.state !== 'EVOLVING' &&
      this.y <= 0.1
    );
  }

  public get canParticipateInAI(): boolean {
    return (
      this.isAlive &&
      this.isAlerted &&
      !this.isBeingExecuted &&
      this.state !== 'UNALERTED' &&
      this.state !== 'STUNNED' &&
      this.state !== 'EXECUTABLE' &&
      this.state !== 'FLEE_EVOLVE' &&
      this.state !== 'EVOLVING' &&
      this.state !== 'DROP'
    );
  }

  /** 觸發張揚戰術手勢／武器示威信號（包圍展開、散開搜索、終局追獵時觸發） */
  public triggerTacticalSignal(duration = 0.85): void {
    this.tacticalSignalTimer = Math.max(this.tacticalSignalTimer, duration);
  }

  /** 啟動逃跑進化程序：逃向場地最遠角落並開始突變成四臂變異菁英怪 */
  public startFleeToEvolve(destX: number, destZ: number, urgent = false): void {
    if (this.archetype !== 'grunt' || !this.isAlive) return;
    this.isAlerted = true;
    this.state = 'FLEE_EVOLVE';
    this.role = 'FLEE_EVOLVE';
    this.targetX = destX;
    this.targetZ = destZ;
    this.moveSpeed = urgent ? 5.6 : 5.0;
    this.fleeTimer = urgent ? 2.1 : 2.6;
    this.evolveDuration = urgent ? 4.3 : 5.4;
    this.evolveProgress = 0;
    this.readyToMutate = false;
    this.repathTimer = 0;
  }

  public assignCorpseFeeding(corpseX: number, corpseZ: number): void {
    this.feedCorpseX = corpseX;
    this.feedCorpseZ = corpseZ;
    this.hasFeedTarget = true;
    this.idleBehavior = 'FEED';
    this.feedTimer = 11.0 + Math.random() * 8.0;
    this.feedCycleTime = Math.random() * 1.4;
    this.feedTearFiredInCycle = false;
    this.targetX = corpseX;
    this.targetZ = corpseZ;
  }

  public beginExecutionSequence(type: ExecutionType, wallSide: -1 | 0 | 1 = -1): void {
    this.isBeingExecuted = true;
    this.execType = type;
    this.execWallSide = wallSide;
    this.execProgress = 0;
    this.execLegsSevered = false;
    this.execHeadCrushed = false;
    this.execHeadSevered = false;
    this.execOnAllFours = false;
    this.execStaggerRecoil = 0;
    this.vx = 0;
    this.vy = 0;
    this.vz = 0;
    this.y = 0;
    this.currentSpeed = 0;
  }

  public clearExecutionFlags(): void {
    this.isBeingExecuted = false;
    this.execType = null;
    this.execProgress = 0;
    this.execLegsSevered = false;
    this.execHeadCrushed = false;
    this.execHeadSevered = false;
    this.execOnAllFours = false;
    this.execStaggerRecoil = 0;
  }

  public alert(): void {
    if (this.isAlerted || !this.isAlive) return;
    this.isAlerted = true;
    this.isFeeding = false;
    this.alertFlashTimer = 1.1;
    if (this.state === 'UNALERTED') {
      this.state = 'MOVE';
    }
    this.repathTimer = 0;
  }

  public applyPoison(dpsPerStack: number, duration: number): void {
    if (!this.isAlive || dpsPerStack <= 0) return;
    this.poisonStacks = Math.min(5, this.poisonStacks + 1);
    this.poisonDpsPerStack = Math.max(this.poisonDpsPerStack, dpsPerStack);
    this.poisonTimer = Math.max(this.poisonTimer, duration);
  }

  public applySlow(factor: number, duration: number): void {
    if (!this.isAlive || factor <= 0) return;
    this.slowFactor = Math.max(this.slowFactor, Math.min(0.68, factor));
    this.slowTimer = Math.max(this.slowTimer, duration);
  }

  public applyShockVuln(duration: number): void {
    if (!this.isAlive || duration <= 0) return;
    this.shockVulnTimer = Math.max(this.shockVulnTimer, duration);
  }

  public invalidatePath(): void {
    this.repathTimer = 0;
  }

  public applyDamage(
    damage: number,
    staggerGain: number,
    knockX: number,
    knockZ: number,
    stunDuration = 0,
    forceBreak = false,
    knockUp = 0,
    attackerX?: number,
    attackerZ?: number,
    stunType: StunKind = 'physical',
    hitZone: HitZone = 'TORSO',
    hitSide: -1 | 1 = 1,
  ): DamageOutcome {
    if (this.state === 'DEAD') {
      return {
        killed: false,
        becameExecutable: false,
        countered: false,
        blockedByShield: false,
        interruptedEvolution: false,
      };
    }

    if (!this.isAlerted) {
      this.alert();
    }

    if (this.state === 'EXECUTABLE') {
      this.kill();
      return {
        killed: true,
        becameExecutable: false,
        countered: false,
        blockedByShield: false,
        interruptedEvolution: false,
      };
    }

    // 攔截逃跑／進化中的實驗體：任何攻擊皆立即中斷進化並造成重度暈眩與額外傷害！
    const wasEvolving = this.state === 'FLEE_EVOLVE' || this.state === 'EVOLVING';

    if (
      !wasEvolving &&
      this.isShieldBlocking &&
      !forceBreak &&
      knockUp <= 0 &&
      attackerX !== undefined &&
      attackerZ !== undefined
    ) {
      const toAtkX = attackerX - this.x;
      const toAtkZ = attackerZ - this.z;
      const dist = Math.hypot(toAtkX, toAtkZ) || 1;
      const fx = -Math.sin(this.facingYaw);
      const fz = -Math.cos(this.facingYaw);
      const frontDot = (toAtkX / dist) * fx + (toAtkZ / dist) * fz;

      if (frontDot > 0.25) {
        this.shieldFlashTimer = 0.22;
        this.vx += knockX * 0.25;
        this.vz += knockZ * 0.25;
        this.stagger += staggerGain * 0.2;
        return {
          killed: false,
          becameExecutable: false,
          countered: false,
          blockedByShield: true,
          interruptedEvolution: false,
        };
      }
    }

    if (this.hasShield && this.shieldIntact && (forceBreak || knockUp > 0 || wasEvolving)) {
      this.shieldIntact = false;
      this.shieldFlashTimer = 0.35;
    }

    const inCounterWindow =
      this.state === 'WINDUP' ||
      this.state === 'LEAP_PREP' ||
      this.state === 'WALL_CLING' ||
      this.state === 'WALL_JUMP' ||
      this.state === 'LEAP' ||
      this.state === 'SIDESTEP';
    const isCounter = inCounterWindow && (staggerGain >= 42 || forceBreak || knockUp > 0);
    const shockMult = this.shockVulnTimer > 0 ? 1.25 : 1.0;
    const effectiveDamage = Math.round((isCounter || wasEvolving ? damage * 1.55 : damage) * shockMult);

    this.hp = Math.max(0, this.hp - effectiveDamage);
    this.stagger += isCounter ? staggerGain * 1.55 : staggerGain;
    this.hitFlashTimer = 0.16;
    this.hitFlinchTimer = hitZone === 'LEGS' ? 0.36 : hitZone === 'HEAD' ? 0.3 : 0.24;
    this.hitFlinchZone = hitZone;
    this.hitFlinchSide = hitSide;

    const knockScale = this.isElite ? 0.52 : this.chassis === 'crusher' ? 0.72 : 1.0;
    this.vx += knockX * knockScale * (isCounter ? 1.25 : 1);
    this.vz += knockZ * knockScale * (isCounter ? 1.25 : 1);
    if (knockUp > 0) {
      this.vy = Math.max(this.vy, knockUp * (this.isElite ? 0.55 : 1.0));
    }
    this.repathTimer = 0;

    if (wasEvolving) {
      this.evolveProgress = 0;
      this.readyToMutate = false;
      this.stunTimer = Math.max(this.stunTimer, 1.75);
      this.stunKind = stunType === 'electric' ? 'electric' : 'physical';
    } else if (isCounter) {
      this.shieldIntact = false;
      this.stunTimer = Math.max(this.stunTimer, this.isElite ? 1.45 : 1.85);
      this.stunKind = stunType === 'electric' ? 'electric' : 'physical';
    } else if (stunDuration > 0) {
      const scaledStun = this.isElite ? stunDuration * 0.65 : stunDuration;
      this.stunTimer = Math.max(this.stunTimer, scaledStun);
      this.stunKind = stunType === 'electric' ? 'electric' : 'physical';
    }

    if (this.archetype === 'roller') {
      if (this.hp <= 0 || isCounter) {
        this.kill();
        return {
          killed: true,
          becameExecutable: false,
          countered: isCounter,
          blockedByShield: false,
          interruptedEvolution: false,
        };
      }
      if (this.stunTimer > 0) {
        this.state = 'STUNNED';
      }
      return {
        killed: false,
        becameExecutable: false,
        countered: false,
        blockedByShield: false,
        interruptedEvolution: false,
      };
    }

    if (this.hp <= 0) {
      this.hp = 0;
      this.shieldIntact = false;
      this.evolveProgress = 0;
      this.readyToMutate = false;
      this.y = 0;
      this.vy = 0;
      this.enterExecutable(this.isElite ? 7.5 : 6.5);
      return {
        killed: false,
        becameExecutable: true,
        countered: isCounter,
        blockedByShield: false,
        interruptedEvolution: wasEvolving,
      };
    }

    const isEliteAerial =
      this.isElite &&
      (this.state === 'LEAP' ||
        this.state === 'WALL_JUMP' ||
        this.state === 'WALL_APPROACH' ||
        this.state === 'WALL_CLING');

    if (wasEvolving || isCounter) {
      this.state = 'STUNNED';
      if (this.y > 0.2) this.vy = Math.min(this.vy, -2.5);
    } else if (this.stagger >= this.staggerThreshold) {
      this.stagger = 0;
      this.stunTimer = Math.max(this.stunTimer, this.isElite ? 1.05 : 0.85);
      this.stunKind = 'physical';
      this.state = 'STUNNED';
    } else if (this.stunTimer > 0 && !isEliteAerial) {
      this.state = 'STUNNED';
    } else if (!this.isElite && staggerGain >= 55 && this.state === 'WINDUP') {
      this.state = 'RECOVER';
      this.stateDuration = 0.45;
      this.stateTimer = 0.45;
    }

    return {
      killed: false,
      becameExecutable: false,
      countered: isCounter,
      blockedByShield: false,
      interruptedEvolution: wasEvolving,
    };
  }

  public enterExecutable(duration = 6.5): void {
    this.state = 'EXECUTABLE';
    this.executableTimer = duration;
    this.stagger = 0;
    this.stunTimer = 0;
  }

  public kill(): void {
    this.hp = 0;
    this.state = 'DEAD';
    this.respawnTimer = this.autoRespawn ? (this.isElite ? 14.0 : 6.5) : 9999;
    this.vx = 0;
    this.vy = 0;
    this.vz = 0;
    this.currentSpeed = 0;
    this.evolveProgress = 0;
    this.readyToMutate = false;
    this.poisonStacks = 0;
    this.poisonTimer = 0;
    this.slowTimer = 0;
    this.slowFactor = 0;
    this.shockVulnTimer = 0;
    this.tacticalSignalTimer = 0;
    this.path.length = 0;
    this.clearExecutionFlags();
  }

  public update(
    dt: number,
    world: CollisionWorld,
    navGrid: NavGrid,
    director: AIDirector,
    playerX: number,
    playerZ: number,
    allEnemies: readonly Enemy[],
    onHitPlayer: (damage: number, fromX: number, fromZ: number) => void,
    onEliteEvent?: (evt: EliteActionEvent) => void,
    onPoisonTick?: (enemy: Enemy, tickDmg: number, becameExecutable: boolean) => void,
    corpses?: readonly { x: number; z: number }[],
    onFeedingCrunch?: (x: number, z: number) => void,
  ): void {
    if (this.hitFlashTimer > 0) this.hitFlashTimer = Math.max(0, this.hitFlashTimer - dt);
    if (this.hitFlinchTimer > 0) this.hitFlinchTimer = Math.max(0, this.hitFlinchTimer - dt);
    if (this.shieldFlashTimer > 0) this.shieldFlashTimer = Math.max(0, this.shieldFlashTimer - dt);
    if (this.alertFlashTimer > 0) this.alertFlashTimer = Math.max(0, this.alertFlashTimer - dt);
    if (this.attackCooldown > 0) this.attackCooldown = Math.max(0, this.attackCooldown - dt);
    if (this.leapCooldown > 0) this.leapCooldown = Math.max(0, this.leapCooldown - dt);
    if (this.wallJumpCooldown > 0) this.wallJumpCooldown = Math.max(0, this.wallJumpCooldown - dt);
    if (this.sidestepCooldown > 0) this.sidestepCooldown = Math.max(0, this.sidestepCooldown - dt);
    if (this.tacticalSignalTimer > 0) this.tacticalSignalTimer = Math.max(0, this.tacticalSignalTimer - dt);
    if (this.execStaggerRecoil > 0) this.execStaggerRecoil = Math.max(0, this.execStaggerRecoil - dt * 4.5);

    // 生物有機呼吸與偶發神經歪頭抽搐（實驗室生物改造感，消除機器人呆板感）
    this.breathPhase += dt * (this.isAlerted ? 3.8 : 2.1);
    this.searchSweepPhase += dt * 2.4;
    this.twitchCooldown -= dt;
    if (this.twitchCooldown <= 0) {
      this.twitchCooldown = 0.75 + Math.random() * 1.9;
      this.headTwitchYaw = (Math.random() - 0.5) * 0.52;
      this.headTwitchRoll = (Math.random() - 0.5) * 0.42;
    } else {
      this.headTwitchYaw *= Math.max(0, 1 - 6.5 * dt);
      this.headTwitchRoll *= Math.max(0, 1 - 6.5 * dt);
    }

    if (this.slowTimer > 0) {
      this.slowTimer = Math.max(0, this.slowTimer - dt);
      if (this.slowTimer <= 0) this.slowFactor = 0;
    }
    if (this.shockVulnTimer > 0) {
      this.shockVulnTimer = Math.max(0, this.shockVulnTimer - dt);
    }

    if (this.isBeingExecuted) {
      return;
    }

    // 劇毒持續傷害（每 0.45 秒結算一次跳傷）
    if (this.isAlive && this.poisonTimer > 0 && this.poisonStacks > 0 && this.state !== 'EXECUTABLE') {
      this.poisonTimer = Math.max(0, this.poisonTimer - dt);
      this.poisonTickAccum += dt;
      if (this.poisonTickAccum >= 0.45) {
        this.poisonTickAccum -= 0.45;
        const tickDmg = Math.max(2, Math.round(this.poisonStacks * this.poisonDpsPerStack * 0.45));
        this.hp = Math.max(0, this.hp - tickDmg);
        let becameExec = false;
        if (this.hp <= 0) {
          this.hp = 0;
          this.shieldIntact = false;
          if (this.archetype === 'roller') {
            this.kill();
          } else {
            this.enterExecutable(this.isElite ? 7.5 : 6.5);
            becameExec = true;
          }
        }
        onPoisonTick?.(this, tickDmg, becameExec);
      }
      if (this.poisonTimer <= 0) {
        this.poisonStacks = 0;
      }
    }

    if (this.state === 'DEAD') {
      if (this.autoRespawn) {
        this.respawnTimer -= dt;
        if (this.respawnTimer <= 0) {
          this.reset();
        }
      }
      return;
    }

    if (this.state === 'DROP') {
      this.vy -= 22.0 * dt;
      this.y += this.vy * dt;
      this.x += this.vx * dt;
      this.z += this.vz * dt;
      this.rollAngle += dt * 12;

      const res = world.resolveCircle(this.x, this.z, Math.max(0, this.y), this.radius, this.vx, this.vz);
      this.x = res.x;
      this.z = res.z;
      this.vx = res.vx;
      this.vz = res.vz;

      if (this.y <= res.groundY) {
        this.y = res.groundY;
        if (!this.hasBounced && Math.abs(this.vy) > 4.5) {
          this.hasBounced = true;
          this.vy = 4.2;
        } else {
          this.vy = 0;
          this.state = 'MOVE';
          this.repathTimer = 0;
        }
      }
      return;
    }

    if (this.state === 'UNALERTED') {
      this.idleLookTimer += dt;
      let roamVx = 0;
      let roamVz = 0;

      // 生物自然生態：不再呆站原地，會主動遊蕩巡視並發現／俯身啃食地面研究員屍體！
      if (this.idleBehavior === 'FEED' && this.hasFeedTarget) {
        const dCorpse = Math.hypot(this.feedCorpseX - this.x, this.feedCorpseZ - this.z);
        const angToCorpse = Math.atan2(-(this.feedCorpseX - this.x), -(this.feedCorpseZ - this.z));
        if (dCorpse > 1.25) {
          this.isFeeding = false;
          this.targetX = this.feedCorpseX;
          this.targetZ = this.feedCorpseZ;
          const steer = this.followNavPath(dt, navGrid, allEnemies);
          roamVx = steer.dirX * 1.45;
          roamVz = steer.dirZ * 1.45;
          if (Math.hypot(steer.dirX, steer.dirZ) > 0.05) {
            this.facingYaw = this.lerpAngle(this.facingYaw, Math.atan2(-steer.dirX, -steer.dirZ), Math.min(1, 6 * dt));
          }
        } else {
          // 緩慢寫實的生物啃食週期（2.8 秒一輪：下探 0.45s → 埋頭啃咬 1.0s → 猛然撕咬上抬 0.43s → 咀嚼喘息）
          this.isFeeding = true;
          this.facingYaw = this.lerpAngle(this.facingYaw, angToCorpse, Math.min(1, 5 * dt));
          this.feedTimer -= dt;
          this.feedCycleTime += dt;
          if (!this.feedTearFiredInCycle && this.feedCycleTime >= 1.48) {
            this.feedTearFiredInCycle = true;
            onFeedingCrunch?.(this.feedCorpseX, this.feedCorpseZ);
          }
          if (this.feedCycleTime >= 2.8) {
            this.feedCycleTime -= 2.8;
            this.feedTearFiredInCycle = false;
          }
          if (this.feedTimer <= 0) {
            this.isFeeding = false;
            this.hasFeedTarget = false;
            this.idleBehavior = 'ROAM';
            this.roamTimer = 0.2;
          }
        }
      } else {
        this.isFeeding = false;
        this.roamTimer -= dt;

        // 遊蕩經過附近研究員屍體時（5.5m 內）高機率被血腥味吸引過去啃食！
        if (this.archetype === 'grunt' && corpses && corpses.length > 0 && this.roamTimer <= 0) {
          let nearCorpse: { x: number; z: number } | null = null;
          let nearDist = 5.8;
          for (const c of corpses) {
            const d = Math.hypot(c.x - this.x, c.z - this.z);
            if (d < nearDist) {
              nearDist = d;
              nearCorpse = c;
            }
          }
          if (nearCorpse && Math.random() < 0.45) {
            this.assignCorpseFeeding(nearCorpse.x, nearCorpse.z);
          }
        }

        if (this.idleBehavior !== 'FEED') {
          if (this.roamTimer <= 0) {
            if (this.idleBehavior === 'IDLE') {
              const ang = Math.random() * Math.PI * 2;
              const distR = 3.2 + Math.random() * 5.2;
              const goal = navGrid.snapToWalkable(
                this.spawnX + Math.cos(ang) * distR,
                this.spawnZ + Math.sin(ang) * distR,
              );
              this.roamGoalX = goal.x;
              this.roamGoalZ = goal.z;
              this.targetX = goal.x;
              this.targetZ = goal.z;
              this.idleBehavior = 'ROAM';
              this.roamTimer = 3.6 + Math.random() * 3.2;
            } else {
              this.idleBehavior = 'IDLE';
              this.roamTimer = 1.6 + Math.random() * 2.4;
            }
          }

          if (this.idleBehavior === 'ROAM') {
            const dGoal = Math.hypot(this.roamGoalX - this.x, this.roamGoalZ - this.z);
            if (dGoal < 0.9) {
              this.idleBehavior = 'IDLE';
              this.roamTimer = 1.8 + Math.random() * 2.2;
            } else {
              this.targetX = this.roamGoalX;
              this.targetZ = this.roamGoalZ;
              const steer = this.followNavPath(dt, navGrid, allEnemies);
              const walkSpd = this.isElite ? 1.85 : this.chassis === 'stalker' ? 1.7 : 1.32;
              roamVx = steer.dirX * walkSpd;
              roamVz = steer.dirZ * walkSpd;
              if (Math.hypot(steer.dirX, steer.dirZ) > 0.05) {
                this.facingYaw = this.lerpAngle(this.facingYaw, Math.atan2(-steer.dirX, -steer.dirZ), Math.min(1, 5.5 * dt));
              }
            }
          } else {
            this.facingYaw += Math.sin(this.idleLookTimer * 0.9 + this.spawnX) * 0.45 * dt;
          }
        }
      }

      if (Math.hypot(roamVx, roamVz) > 0.05) {
        const res = world.resolveCircle(this.x + roamVx * dt, this.z + roamVz * dt, 0, this.radius, roamVx, roamVz);
        this.x = this.rangeConfinedMaxX !== null ? Math.min(this.rangeConfinedMaxX, res.x) : res.x;
        this.z = res.z;
        this.currentSpeed = Math.hypot(roamVx, roamVz);
        this.animPhase += dt * this.currentSpeed * 2.1;
      } else {
        this.currentSpeed = 0;
      }

      // 視覺與近距離警覺（埋頭啃食時視角略微收窄，可讓玩家繞側偷襲！）
      const dxP = playerX - this.x;
      const dzP = playerZ - this.z;
      const dist = Math.hypot(dxP, dzP);

      const fx = -Math.sin(this.facingYaw);
      const fz = -Math.cos(this.facingYaw);
      const dot = dist > 0.01 ? (dxP * fx + dzP * fz) / dist : 1;

      const visionDist = this.isElite ? 34.0 : this.isFeeding ? 13.5 : 21.0;
      const visionDot = this.isElite ? 0.15 : this.isFeeding ? 0.58 : 0.36;
      const proxDist = this.isElite ? 11.5 : this.isFeeding ? 4.4 : 6.0;

      if ((dist <= visionDist && dot >= visionDot) || dist <= proxDist) {
        if (navGrid.hasClearLine(this.x, this.z, playerX, playerZ, this.isElite ? 2.4 : 1.45)) {
          this.alert();
          director.propagateAlert(this.x, this.z, allEnemies, this.isElite ? 18.0 : 13.5);
        }
      }
      return;
    }

    // ===== 靶場木樁模式：原地站立受測（照常承受擊退、浮空、暈眩、緩速、中毒與處決，但不追擊還手）=====
    if (this.isDummy) {
      if (this.y > 0 || this.vy > 0) {
        this.vy -= 21.0 * dt;
        this.y += this.vy * dt;
        if (this.y <= 0) {
          this.y = 0;
          this.vy = 0;
        }
      }
      if (this.stunTimer > 0) {
        this.stunTimer = Math.max(0, this.stunTimer - dt);
        if (this.stunTimer <= 0 && this.state === 'STUNNED') {
          this.stunKind = 'none';
          this.state = 'MOVE';
        }
      }
      if (this.state === 'EXECUTABLE') {
        this.executableTimer -= dt;
        if (this.executableTimer <= 0) {
          this.hp = Math.max(24, Math.round(this.maxHp * 0.35));
          this.state = 'MOVE';
        }
      }
      const nextX = this.x + this.vx * dt;
      const nextZ = this.z + this.vz * dt;
      const resolved = world.resolveCircle(nextX, nextZ, Math.max(0, this.y), this.radius, this.vx, this.vz);
      this.x = this.rangeConfinedMaxX !== null ? Math.min(this.rangeConfinedMaxX, resolved.x) : resolved.x;
      this.z = resolved.z;
      this.vx *= Math.max(0, 1 - 10.5 * dt);
      this.vz *= Math.max(0, 1 - 10.5 * dt);
      this.currentSpeed = 0;
      this.facingYaw = this.lerpAngle(this.facingYaw, Math.atan2(-(playerX - this.x), -(playerZ - this.z)), Math.min(1, 5 * dt));
      return;
    }

    // ===== 逃跑並進化成新菁英怪狀態 =====
    if (this.state === 'FLEE_EVOLVE') {
      this.fleeTimer -= dt;
      const steer = this.followNavPath(dt, navGrid, allEnemies);
      const moveVx = steer.dirX * this.moveSpeed;
      const moveVz = steer.dirZ * this.moveSpeed;
      if (Math.hypot(steer.dirX, steer.dirZ) > 0.05) {
        this.facingYaw = this.lerpAngle(this.facingYaw, Math.atan2(-steer.dirX, -steer.dirZ), Math.min(1, 12 * dt));
      }
      const nextX = this.x + (moveVx + this.vx) * dt;
      const nextZ = this.z + (moveVz + this.vz) * dt;
      const resolved = world.resolveCircle(nextX, nextZ, Math.max(0, this.y), this.radius, moveVx + this.vx, moveVz + this.vz);
      this.x = resolved.x;
      this.z = resolved.z;
      this.vx *= Math.max(0, 1 - 10 * dt);
      this.vz *= Math.max(0, 1 - 10 * dt);
      this.currentSpeed = Math.hypot(moveVx, moveVz);
      this.animPhase += dt * this.currentSpeed * 2.8;

      const distToSafe = Math.hypot(this.targetX - this.x, this.targetZ - this.z);
      if (distToSafe < 1.8 || this.fleeTimer <= 0) {
        this.state = 'EVOLVING';
        this.evolveProgress = 0;
        this.currentSpeed = 0;
        this.vx = 0;
        this.vz = 0;
      }
      return;
    }

    if (this.state === 'EVOLVING') {
      this.currentSpeed = 0;
      this.facingYaw = this.lerpAngle(this.facingYaw, Math.atan2(-(playerX - this.x), -(playerZ - this.z)), Math.min(1, 5 * dt));
      this.evolveProgress = Math.min(1, this.evolveProgress + dt / this.evolveDuration);
      if (this.evolveProgress >= 1) {
        this.readyToMutate = true;
      }
      return;
    }

    if (this.isElite) {
      const handled = this.updateEliteSpecialStates(
        dt,
        world,
        playerX,
        playerZ,
        onHitPlayer,
        onEliteEvent,
      );
      if (handled) return;
    }

    if (this.y > 0 || this.vy > 0) {
      this.vy -= 21.0 * dt;
      this.y += this.vy * dt;
      if (this.y <= 0) {
        this.y = 0;
        this.vy = 0;
      }
    }

    if (this.stunTimer > 0) {
      this.stunTimer = Math.max(0, this.stunTimer - dt);
      if (this.stunTimer <= 0 && this.state === 'STUNNED') {
        this.stunKind = 'none';
        this.state = 'MOVE';
        this.repathTimer = 0;
      }
    }

    if (this.state === 'EXECUTABLE') {
      this.executableTimer -= dt;
      if (this.executableTimer <= 0) {
        this.hp = Math.max(24, Math.round(this.maxHp * 0.22));
        this.state = 'MOVE';
      }
    }

    let moveVx = 0;
    let moveVz = 0;

    const dxP = playerX - this.x;
    const dzP = playerZ - this.z;
    const distToPlayer = Math.hypot(dxP, dzP);
    const angleToPlayer = Math.atan2(-dxP, -dzP);

    const hasDirectLOS =
      distToPlayer < (this.isElite ? 7.0 : 5.2) &&
      navGrid.hasClearLine(this.x, this.z, playerX, playerZ, 0.55);

    const isOuterWatcher = this.archetype === 'grunt' && (this.role === 'PERIMETER' || this.role === 'HOLD');
    const isSearching = this.role === 'SEARCH';
    const prevYaw = this.facingYaw;

    if (this.state === 'SIDESTEP') {
      // 獵犬雙刃體專屬：高速側閃步切角撲擊
      this.stateTimer -= dt;
      const nx = dxP / Math.max(0.01, distToPlayer);
      const nz = dzP / Math.max(0.01, distToPlayer);
      const sideX = -nz * this.sidestepDir;
      const sideZ = nx * this.sidestepDir;
      const dashSpd = 8.4 * (1 - this.slowFactor);
      moveVx = (sideX * 0.86 + nx * 0.48) * dashSpd;
      moveVz = (sideZ * 0.86 + nz * 0.48) * dashSpd;
      this.facingYaw = this.lerpAngle(this.facingYaw, angleToPlayer, Math.min(1, 14 * dt));
      this.bodyBankRoll += (this.sidestepDir * 0.36 - this.bodyBankRoll) * Math.min(1, 14 * dt);
      if (this.stateTimer <= 0) {
        this.state = 'MOVE';
      }
    } else if (this.state === 'MOVE' && this.y <= 0.08) {
      if (this.isElite && this.tryStartEliteMobility(world, navGrid, playerX, playerZ, distToPlayer)) {
        return;
      }

      // 獵犬刺客在中距離（3.4 ~ 6.8m）有視線時主動使出橫向側閃步，視覺極具侵略性！
      if (
        this.chassis === 'stalker' &&
        !isOuterWatcher &&
        !isSearching &&
        hasDirectLOS &&
        distToPlayer >= 3.3 &&
        distToPlayer <= 6.8 &&
        this.sidestepCooldown <= 0
      ) {
        this.state = 'SIDESTEP';
        this.stateDuration = 0.28;
        this.stateTimer = 0.28;
        this.sidestepCooldown = Math.max(1.8, 3.1 / this.tempoScale);
        this.sidestepDir = Math.random() < 0.5 ? 1 : -1;
      }

      const wantsAttack =
        !isOuterWatcher &&
        !isSearching &&
        hasDirectLOS &&
        distToPlayer <= this.attackRange + 0.18 &&
        this.attackCooldown <= 0;

      if (wantsAttack && director.tryAcquireAttackToken(this)) {
        this.state = 'WINDUP';
        this.stateDuration = this.windupDuration;
        this.stateTimer = this.windupDuration;
        this.didDealDamage = false;
        this.facingYaw = angleToPlayer;
      } else if (isOuterWatcher && distToPlayer < 7.4) {
        // 外圍包圍敵人刻意拉開橫向扇面，呈現明顯包圍走位而不往中心擠成一坨
        const nx = dxP / Math.max(0.01, distToPlayer);
        const nz = dzP / Math.max(0.01, distToPlayer);
        const strafeX = -nz * this.strafeSign;
        const strafeZ = nx * this.strafeSign;
        const retreatWeight = distToPlayer < 5.6 ? -0.95 : -0.45;
        const spd = 3.1 * (1 - this.slowFactor);
        moveVx = (nx * retreatWeight + strafeX * 0.92) * spd;
        moveVz = (nz * retreatWeight + strafeZ * 0.92) * spd;
        this.facingYaw = this.lerpAngle(this.facingYaw, angleToPlayer, Math.min(1, 10 * dt));
      } else if (
        this.archetype === 'grunt' &&
        !isOuterWatcher &&
        !isSearching &&
        hasDirectLOS &&
        distToPlayer <= this.attackRange + 0.75 &&
        this.role !== 'FLANK' &&
        this.role !== 'SURGE' &&
        this.role !== 'HUNT'
      ) {
        const nx = dxP / Math.max(0.01, distToPlayer);
        const nz = dzP / Math.max(0.01, distToPlayer);
        const strafeX = -nz * this.strafeSign;
        const strafeZ = nx * this.strafeSign;
        const idealDist = this.attackRange - 0.12;
        const radialAdjust = distToPlayer < idealDist - 0.35 ? -0.55 : distToPlayer > idealDist + 0.35 ? 0.45 : 0;
        const spd = (this.chassis === 'stalker' ? 2.4 : 1.75) * (1 - this.slowFactor);
        moveVx = (strafeX + nx * radialAdjust) * spd;
        moveVz = (strafeZ + nz * radialAdjust) * spd;
        this.facingYaw = this.lerpAngle(this.facingYaw, angleToPlayer, Math.min(1, 10 * dt));
      } else {
        const steer = this.followNavPath(dt, navGrid, allEnemies);
        const effSpeed = this.moveSpeed * (1 - this.slowFactor);
        moveVx = steer.dirX * effSpeed;
        moveVz = steer.dirZ * effSpeed;

        let desiredYaw: number;
        if (isSearching) {
          // 散開搜索模式：朝行進方向推進，同時探照頭燈左右大角度擺頭掃視房間角落！
          const baseDir =
            Math.hypot(steer.dirX, steer.dirZ) > 0.05 ? Math.atan2(-steer.dirX, -steer.dirZ) : angleToPlayer;
          desiredYaw = baseDir + Math.sin(this.searchSweepPhase + this.breathPhase * 0.5) * 0.78;
        } else {
          desiredYaw =
            this.isElite || isOuterWatcher || (hasDirectLOS && distToPlayer < 5.0)
              ? angleToPlayer
              : Math.hypot(steer.dirX, steer.dirZ) > 0.05
                ? Math.atan2(-steer.dirX, -steer.dirZ)
                : angleToPlayer;
        }
        this.facingYaw = this.lerpAngle(this.facingYaw, desiredYaw, Math.min(1, (isSearching ? 6.5 : 11) * dt));
      }
    } else if (this.state === 'WINDUP') {
      this.facingYaw = this.lerpAngle(this.facingYaw, angleToPlayer, Math.min(1, 8 * dt));
      this.stateTimer -= dt * (1 - this.slowFactor * 0.65);
      if (this.stateTimer <= 0) {
        this.state = 'ATTACK';
        this.stateDuration = 0.22;
        this.stateTimer = 0.22;
        if (distToPlayer > 0.1) {
          const lunge =
            this.archetype === 'roller'
              ? 8.8
              : this.isElite
                ? 8.8
                : this.chassis === 'stalker'
                  ? 7.2
                  : this.chassis === 'crusher'
                    ? 5.8
                    : 4.4;
          this.vx += (dxP / distToPlayer) * lunge;
          this.vz += (dzP / distToPlayer) * lunge;
        }
      }
    } else if (this.state === 'ATTACK') {
      this.stateTimer -= dt;
      if (!this.didDealDamage && hasDirectLOS && distToPlayer <= this.attackRange + 0.68) {
        this.didDealDamage = true;
        onHitPlayer(this.attackDamage, this.x, this.z);
      }
      if (this.stateTimer <= 0) {
        director.releaseAttackToken(this.id);
        this.state = 'RECOVER';
        const baseRec =
          this.archetype === 'roller'
            ? 0.62
            : this.isElite
              ? 0.48
              : this.chassis === 'stalker'
                ? 0.45
                : this.chassis === 'crusher'
                  ? 0.78
                  : 0.65;
        this.stateDuration = Math.max(0.32, baseRec / this.tempoScale);
        this.stateTimer = this.stateDuration;

        const baseCd =
          this.archetype === 'roller'
            ? 1.2
            : this.isElite
              ? 0.86
              : this.chassis === 'stalker'
                ? 0.95
                : this.chassis === 'crusher'
                  ? 1.45
                  : 1.25;
        this.attackCooldown = Math.max(0.55, baseCd / this.tempoScale);
      }
    } else if (this.state === 'RECOVER') {
      this.facingYaw = this.lerpAngle(this.facingYaw, angleToPlayer, Math.min(1, 6 * dt));
      this.stateTimer -= dt;
      if (this.stateTimer <= 0) {
        this.state = 'MOVE';
      }
    }

    // 轉彎側傾（Banking into turns）提升奔跑與切角真實感
    if (this.state !== 'SIDESTEP') {
      let yawDelta = this.facingYaw - prevYaw;
      if (yawDelta > Math.PI) yawDelta -= Math.PI * 2;
      if (yawDelta < -Math.PI) yawDelta += Math.PI * 2;
      const targetBank = Math.max(-0.28, Math.min(0.28, (yawDelta / Math.max(0.008, dt)) * 0.045));
      this.bodyBankRoll += (targetBank - this.bodyBankRoll) * Math.min(1, 9 * dt);
    }

    // 慣性移動平滑濾波：避免多隻敵人靠近彼此時方向瞬間跳變導致抽搐失控
    const steerSmooth = Math.min(1, 10.5 * dt);
    this.smoothMoveVx += (moveVx - this.smoothMoveVx) * steerSmooth;
    this.smoothMoveVz += (moveVz - this.smoothMoveVz) * steerSmooth;

    const totalVx = this.smoothMoveVx + this.vx;
    const totalVz = this.smoothMoveVz + this.vz;
    const nextX = this.x + totalVx * dt;
    const nextZ = this.z + totalVz * dt;

    const resolved = world.resolveCircle(nextX, nextZ, Math.max(0, this.y), this.radius, totalVx, totalVz);
    this.x = this.rangeConfinedMaxX !== null ? Math.min(this.rangeConfinedMaxX, resolved.x) : resolved.x;
    this.z = resolved.z;

    const knockSpeed = Math.hypot(this.vx, this.vz);
    if (
      this.archetype !== 'roller' &&
      resolved.hitSolid &&
      knockSpeed > 5.0 &&
      this.state !== 'EXECUTABLE'
    ) {
      this.hp = Math.max(0, this.hp - 18);
      this.hitFlashTimer = 0.14;
      if (this.hp <= 0) {
        this.shieldIntact = false;
        this.enterExecutable(this.isElite ? 7.5 : 6.5);
      } else if (!this.isElite) {
        this.stunTimer = Math.max(this.stunTimer, 0.75);
        this.stunKind = 'physical';
        this.state = 'STUNNED';
      }
    }

    const damping = Math.max(0, 1 - 10.5 * dt);
    this.vx *= damping;
    this.vz *= damping;
    if (Math.hypot(this.vx, this.vz) < 0.05) {
      this.vx = 0;
      this.vz = 0;
    }

    this.currentSpeed = Math.hypot(moveVx, moveVz);
    if (this.currentSpeed > 0.25) {
      const cadence = this.isElite ? 1.85 : this.chassis === 'stalker' ? 2.85 : this.chassis === 'crusher' ? 1.95 : 2.35;
      this.animPhase += dt * this.currentSpeed * cadence;
      this.rollAngle += dt * this.currentSpeed * 2.3;
    }
  }

  private tryStartEliteMobility(
    world: CollisionWorld,
    navGrid: NavGrid,
    playerX: number,
    playerZ: number,
    distToPlayer: number,
  ): boolean {
    if (this.wallJumpCooldown <= 0 && distToPlayer >= 5.2 && distToPlayer <= 21.0) {
      const nearbyWall = world.findWallNormal(this.x, this.z, 0, 4.8);
      if (nearbyWall) {
        this.wallNormalX = nearbyWall.nx;
        this.wallNormalZ = nearbyWall.nz;
        this.state = 'WALL_APPROACH';
        this.wallApproachTimer = 0.52;
        this.vx = -nearbyWall.nx * 10.2;
        this.vz = -nearbyWall.nz * 10.2;
        this.vy = 6.8;
        this.facingYaw = Math.atan2(-nearbyWall.nx, -nearbyWall.nz);
        this.currentSpeed = 0;
        return true;
      }
    }

    const blockedByLowCover =
      distToPlayer > 3.2 &&
      distToPlayer <= 15.0 &&
      !navGrid.hasClearLine(this.x, this.z, playerX, playerZ, 0.55) &&
      navGrid.hasClearLine(this.x, this.z, playerX, playerZ, 1.45);

    if (this.leapCooldown <= 0 && (blockedByLowCover || (distToPlayer >= 5.8 && distToPlayer <= 15.0))) {
      this.state = 'LEAP_PREP';
      this.stateDuration = 0.28;
      this.stateTimer = 0.28;
      this.vx = 0;
      this.vz = 0;
      this.facingYaw = Math.atan2(-(playerX - this.x), -(playerZ - this.z));
      this.currentSpeed = 0;
      return true;
    }

    return false;
  }

  private updateEliteSpecialStates(
    dt: number,
    world: CollisionWorld,
    playerX: number,
    playerZ: number,
    onHitPlayer: (damage: number, fromX: number, fromZ: number) => void,
    onEliteEvent?: (evt: EliteActionEvent) => void,
  ): boolean {
    const dxP = playerX - this.x;
    const dzP = playerZ - this.z;
    const distToPlayer = Math.hypot(dxP, dzP);
    const angleToPlayer = Math.atan2(-dxP, -dzP);

    if (this.state === 'LEAP_PREP') {
      this.facingYaw = this.lerpAngle(this.facingYaw, angleToPlayer, Math.min(1, 14 * dt));
      this.stateTimer -= dt;
      if (this.stateTimer <= 0) {
        this.state = 'LEAP';
        this.isWallJumpPounce = false;
        this.didDealDamage = false;
        const dirLen = Math.max(0.1, distToPlayer);
        const horizSpeed = Math.min(15.2, Math.max(9.8, distToPlayer * 1.28));
        this.vx = (dxP / dirLen) * horizSpeed;
        this.vz = (dzP / dirLen) * horizSpeed;
        this.vy = 9.4;
        this.leapCooldown = Math.max(2.6, 4.2 / this.tempoScale);
        onEliteEvent?.({ kind: 'leap_launch', x: this.x, y: 0.2, z: this.z });
      }
      return true;
    }

    if (this.state === 'WALL_APPROACH') {
      this.wallApproachTimer -= dt;
      this.vy -= 19.5 * dt;
      const nextX = this.x + this.vx * dt;
      const nextZ = this.z + this.vz * dt;
      const nextY = Math.max(0, this.y + this.vy * dt);

      const res = world.resolveCircle(nextX, nextZ, nextY, this.radius, this.vx, this.vz);
      this.x = res.x;
      this.z = res.z;
      this.y = nextY;

      const touchWall = world.findWallNormal(this.x, this.z, this.y, this.radius + 0.42);
      if (touchWall && (res.hitSolid || this.y >= 0.55)) {
        this.wallNormalX = touchWall.nx;
        this.wallNormalZ = touchWall.nz;
        this.y = Math.max(1.05, Math.min(2.6, this.y));
        this.vx = 0;
        this.vy = 0;
        this.vz = 0;
        this.facingYaw = Math.atan2(-touchWall.nx, -touchWall.nz);
        this.state = 'WALL_CLING';
        this.stateDuration = 0.34;
        this.stateTimer = 0.34;
        onEliteEvent?.({
          kind: 'wall_cling',
          x: this.x - touchWall.nx * 0.45,
          y: this.y + 0.35,
          z: this.z - touchWall.nz * 0.45,
          nx: touchWall.nx,
          nz: touchWall.nz,
        });
        return true;
      }

      if (this.wallApproachTimer <= 0 || (this.y <= res.groundY && this.vy <= 0)) {
        this.y = res.groundY;
        this.vy = 0;
        this.state = 'MOVE';
        this.wallJumpCooldown = 2.0;
      }
      return true;
    }

    if (this.state === 'WALL_CLING') {
      this.stateTimer -= dt;
      this.vx = 0;
      this.vy = 0;
      this.vz = 0;
      this.facingYaw = Math.atan2(-this.wallNormalX, -this.wallNormalZ);

      if (this.stateTimer <= 0) {
        this.state = 'WALL_JUMP';
        this.isWallJumpPounce = true;
        this.didDealDamage = false;
        this.wallJumpCooldown = Math.max(3.4, 5.2 / this.tempoScale);

        const dirLen = Math.max(0.1, distToPlayer);
        const toPx = dxP / dirLen;
        const toPz = dzP / dirLen;
        let lx = toPx * 15.8 + this.wallNormalX * 4.5;
        let lz = toPz * 15.8 + this.wallNormalZ * 4.5;
        const lLen = Math.hypot(lx, lz) || 1;
        const launchSpeed = Math.min(18.8, Math.max(13.8, distToPlayer * 1.42));
        lx = (lx / lLen) * launchSpeed;
        lz = (lz / lLen) * launchSpeed;

        this.vx = lx;
        this.vz = lz;
        this.vy = 7.2;
        this.facingYaw = angleToPlayer;

        onEliteEvent?.({
          kind: 'wall_kick',
          x: this.x - this.wallNormalX * 0.45,
          y: this.y + 0.3,
          z: this.z - this.wallNormalZ * 0.45,
          nx: this.wallNormalX,
          nz: this.wallNormalZ,
        });
      }
      return true;
    }

    if (this.state === 'LEAP' || this.state === 'WALL_JUMP') {
      this.facingYaw = this.lerpAngle(this.facingYaw, angleToPlayer, Math.min(1, 8 * dt));
      this.vy -= 22.0 * dt;

      const nextX = this.x + this.vx * dt;
      const nextZ = this.z + this.vz * dt;
      const nextY = this.y + this.vy * dt;

      const res = world.resolveCircle(
        nextX,
        nextZ,
        Math.max(0, Math.max(this.y, nextY)),
        this.radius,
        this.vx,
        this.vz,
      );
      this.x = res.x;
      this.z = res.z;
      this.vx = res.vx;
      this.vz = res.vz;

      if (nextY <= res.groundY && this.vy <= 0) {
        this.y = res.groundY;
        this.vy = 0;
        this.vx *= 0.25;
        this.vz *= 0.25;

        onEliteEvent?.({ kind: 'leap_land', x: this.x, y: this.y + 0.08, z: this.z });

        if (!this.didDealDamage && distToPlayer <= 3.7) {
          this.didDealDamage = true;
          onHitPlayer(this.isWallJumpPounce ? 30 : 26, this.x, this.z);
        }

        this.state = 'RECOVER';
        this.stateDuration = 0.44;
        this.stateTimer = 0.44;
        this.attackCooldown = Math.max(0.55, 0.85 / this.tempoScale);
      } else {
        this.y = Math.max(0, nextY);
      }
      return true;
    }

    return false;
  }

  private followNavPath(
    dt: number,
    navGrid: NavGrid,
    allEnemies: readonly Enemy[],
  ): { dirX: number; dirZ: number } {
    this.repathTimer -= dt;
    this.stuckCheckTimer += dt;

    if (this.stuckCheckTimer >= 0.45) {
      const moved = Math.hypot(this.x - this.lastCheckX, this.z - this.lastCheckZ);
      const distGoal = Math.hypot(this.targetX - this.x, this.targetZ - this.z);
      if (moved < 0.15 && distGoal > 1.35) {
        this.repathTimer = 0;
        const safe = navGrid.snapToWalkable(this.x, this.z);
        const toSafeX = safe.x - this.x;
        const toSafeZ = safe.z - this.z;
        const toSafeLen = Math.hypot(toSafeX, toSafeZ);
        if (toSafeLen > 0.15) {
          this.vx += (toSafeX / toSafeLen) * 2.2;
          this.vz += (toSafeZ / toSafeLen) * 2.2;
        }
      }
      this.lastCheckX = this.x;
      this.lastCheckZ = this.z;
      this.stuckCheckTimer = 0;
    }

    const goalShift = Math.hypot(this.targetX - this.lastPathGoalX, this.targetZ - this.lastPathGoalZ);
    if (this.repathTimer <= 0 || goalShift > 1.8 || this.pathIndex >= this.path.length) {
      this.path = navGrid.findPath(this.x, this.z, this.targetX, this.targetZ);
      this.pathIndex = 0;
      this.lastPathGoalX = this.targetX;
      this.lastPathGoalZ = this.targetZ;
      this.repathTimer = 0.28 + (this.strafeSign > 0 ? 0.05 : 0);
    }

    while (this.pathIndex < this.path.length) {
      const wp = this.path[this.pathIndex];
      if (Math.hypot(wp.x - this.x, wp.z - this.z) < (this.isElite ? 1.0 : 0.78)) {
        this.pathIndex++;
      } else {
        break;
      }
    }

    if (this.pathIndex >= this.path.length) {
      return { dirX: 0, dirZ: 0 };
    }

    const wp = this.path[this.pathIndex];
    let dx = wp.x - this.x;
    let dz = wp.z - this.z;
    const dist = Math.hypot(dx, dz);
    if (dist < 0.05) return { dirX: 0, dirZ: 0 };
    dx /= dist;
    dz /= dist;

    // 穩定版「切向避讓＋上限限幅」排斥力：
    // 即使多隻怪擠在窄口，排斥力只會推動它們往左右滑繞，絕不會把前進方向整個反轉導致原地震盪或撞牆失控！
    const wideSpread =
      this.role === 'PERIMETER' || this.role === 'FLANK' || this.role === 'SEARCH';
    const extraGap = wideSpread ? 2.2 : 1.05;

    let sepX = 0;
    let sepZ = 0;
    for (const other of allEnemies) {
      if (other === this || !other.isAlive) continue;
      const ox = this.x - other.x;
      const oz = this.z - other.z;
      const od = Math.hypot(ox, oz);
      const minSep = this.radius + other.radius + extraGap;
      if (od > 0.001 && od < minSep) {
        const weight = Math.pow((minSep - od) / minSep, 1.35);
        sepX += (ox / od) * weight;
        sepZ += (oz / od) * weight;
      }
    }

    const sepMag = Math.hypot(sepX, sepZ);
    if (sepMag > 0.001) {
      const maxSep = wideSpread ? 0.82 : 0.65;
      const clampedMag = Math.min(maxSep, sepMag * 0.75);
      let nxSep = (sepX / sepMag) * clampedMag;
      let nzSep = (sepZ / sepMag) * clampedMag;

      // 若排斥力剛好正對前進方向（被前方隊友擋路），自動轉成順暢的側向滑繞力！
      const backDot = nxSep * dx + nzSep * dz;
      if (backDot < -0.25) {
        const sideX = -dz * this.strafeSign;
        const sideZ = dx * this.strafeSign;
        nxSep = nxSep - dx * backDot * 0.85 + sideX * 0.45;
        nzSep = nzSep - dz * backDot * 0.85 + sideZ * 0.45;
      }

      dx += nxSep;
      dz += nzSep;
    }

    const len = Math.hypot(dx, dz);
    if (len < 0.001) return { dirX: 0, dirZ: 0 };
    return { dirX: dx / len, dirZ: dz / len };
  }

  private lerpAngle(a: number, b: number, t: number): number {
    let diff = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
    if (diff < -Math.PI) diff += Math.PI * 2;
    return a + diff * t;
  }

  public reset(): void {
    this.x = this.spawnX;
    this.y = 0;
    this.z = this.spawnZ;
    this.lastCheckX = this.spawnX;
    this.lastCheckZ = this.spawnZ;
    this.facingYaw = this.spawnYaw;
    this.vx = 0;
    this.vy = 0;
    this.vz = 0;
    this.hp = this.maxHp;
    this.stagger = 0;
    this.shieldIntact = this.hasShield;
    this.isAlerted = this.archetype === 'roller';
    this.state = this.isAlerted ? 'MOVE' : 'UNALERTED';
    this.role = this.isAlerted ? 'RUSH' : 'IDLE';
    this.stunTimer = 0;
    this.stunKind = 'none';
    this.executableTimer = 0;
    this.hitFlashTimer = 0;
    this.alertFlashTimer = 0;
    this.attackCooldown = 0.8;
    this.leapCooldown = 2.0;
    this.wallJumpCooldown = 3.2;
    this.sidestepCooldown = 2.0;
    this.evolveProgress = 0;
    this.readyToMutate = false;
    this.poisonStacks = 0;
    this.poisonTimer = 0;
    this.slowTimer = 0;
    this.slowFactor = 0;
    this.shockVulnTimer = 0;
    this.tacticalSignalTimer = 0;
    this.path.length = 0;
    this.repathTimer = 0;
    this.clearExecutionFlags();
  }
}
