import { Enemy } from '../entities/Enemy';
import type { NavGrid } from './NavGrid';

export interface SpawnerVent {
  id: string;
  x: number;
  y: number;
  z: number;
  inwardX: number;
  inwardZ: number;
  flashTimer: number;
}

export type TacticalMode =
  | 'STANDBY'
  | 'VALVE_SKIRMISH'
  | 'WIDE_ENCIRCLE'
  | 'SEARCH_SPREAD'
  | 'ELITE_DUEL_YIELD'
  | 'ELITE_DOWN_SURGE'
  | 'ENDGAME_HUNT';

export interface AIDirectorSummary {
  alertedCount: number;
  unalertedCount: number;
  engagedCount: number;
  perimeterCount: number;
  searchingCount: number;
  rollerCount: number;
  eliteState: string;
  tacticalMode: TacticalMode;
  evolvingProgress: number;
  isEndgameHunt: boolean;
}

export interface AIDirectorCallbacks {
  onEvolutionStarted?: (runner: Enemy, urgent: boolean) => void;
  onEliteSurgeStarted?: () => void;
  onSearchSpreadStarted?: () => void;
  onEndgameHuntStarted?: () => void;
  onEncircleStarted?: () => void;
}

/**
 * 戰術強化版 AI 導演：
 * 1. 脫離視野散開搜索（SEARCH_SPREAD）：玩家躲到牆柱後方失去視線超過 1.5s，全體敵人立刻張開扇形搜索網分頭包抄最後目擊點並開啟掃描光錐。
 * 2. 張揚擴散包圍網（WIDE_ENCIRCLE）：刻意將外圍與側翼敵人分散至 360° 大半徑不同象限，杜絕擠成一坨，且會做出明顯戰術手勢與側翼切角。
 * 3. 終局追獵（ENDGAME_HUNT）：當房間只剩最後 3 名以下核心敵人時，強制全圖鎖定主動尋人，同時大幅拉高殘存普通體緊急突變為四臂菁英怪的機率！
 * 4. 後期輪次強度動態升級（stageLevel 1~9）：隨關卡推進，同時進攻配額、攻擊節奏、換位頻率與突變速度全面提速。
 */
export class AIDirector {
  public readonly vents: SpawnerVent[] = [];
  private readonly activeAttackers = new Set<string>();
  private globalAttackBreather = 0;

  private roomWidth = 38;
  private roomDepth = 54;
  private stageLevel = 1;
  private eliteWasActive = false;
  private eliteDownSurgeTimer = 0;
  private evolveTriggerCooldown = 7.5;
  private perimeterOrbitAngle = 0;
  private tacticalShiftTimer = 4.5;
  private encircleSpinDir = 1;

  // 視野追蹤與散開搜索狀態
  private lastKnownX = 0;
  private lastKnownZ = 0;
  private hasLastKnown = false;
  private losLostTimer = 0;
  private wasSearching = false;
  private endgameTriggered = false;
  private encircleAnnounced = false;
  private combatEngagedOnce = false;

  private rollerSpawnTimer = 11.0;
  private rollerSeq = 0;
  private readonly maxActiveRollers = 1;

  public summary: AIDirectorSummary = {
    alertedCount: 0,
    unalertedCount: 0,
    engagedCount: 0,
    perimeterCount: 0,
    searchingCount: 0,
    rollerCount: 0,
    eliteState: 'NONE',
    tacticalMode: 'STANDBY',
    evolvingProgress: 0,
    isEndgameHunt: false,
  };

  public setVents(vents: SpawnerVent[], roomW = 38, roomD = 54, stageLevel = 1): void {
    this.vents.length = 0;
    this.vents.push(...vents);
    this.roomWidth = roomW;
    this.roomDepth = roomD;
    this.stageLevel = Math.max(1, stageLevel);
  }

  public reset(): void {
    this.activeAttackers.clear();
    this.globalAttackBreather = 0;
    this.eliteWasActive = false;
    this.eliteDownSurgeTimer = 0;
    this.evolveTriggerCooldown = 7.0;
    this.tacticalShiftTimer = 4.2;
    this.encircleSpinDir = 1;
    this.hasLastKnown = false;
    this.losLostTimer = 0;
    this.wasSearching = false;
    this.endgameTriggered = false;
    this.encircleAnnounced = false;
    this.combatEngagedOnce = false;
    this.rollerSpawnTimer = 11.0;
  }

  public propagateAlert(sourceX: number, sourceZ: number, enemies: readonly Enemy[], radius = 13.0): void {
    this.combatEngagedOnce = true;
    for (const e of enemies) {
      if (!e.isAlive || e.isAlerted) continue;
      const effectiveRadius = e.isElite ? radius * 1.5 : radius;
      if (Math.hypot(e.x - sourceX, e.z - sourceZ) <= effectiveRadius) {
        e.alert();
      }
    }
  }

  public tryAcquireAttackToken(enemy: Enemy): boolean {
    if (enemy.archetype === 'roller' || enemy.archetype === 'elite') return true;
    if (
      enemy.role === 'PERIMETER' ||
      enemy.role === 'HOLD' ||
      enemy.role === 'SEARCH' ||
      enemy.role === 'FLEE_EVOLVE'
    ) {
      return false;
    }
    if (this.activeAttackers.has(enemy.id)) return true;
    if (this.globalAttackBreather > 0) return false;

    const round = Math.floor((Math.max(1, this.stageLevel) - 1) / 3) + 1;
    const isUrgent =
      this.summary.tacticalMode === 'ELITE_DOWN_SURGE' ||
      this.summary.tacticalMode === 'ENDGAME_HUNT';
    const maxConcurrent = isUrgent ? Math.min(3, round + 1) : round >= 2 ? 2 : 1;
    if (this.activeAttackers.size >= maxConcurrent) return false;

    this.activeAttackers.add(enemy.id);
    const baseBreather = isUrgent ? 0.44 : 0.78;
    const tempoFactor = 1 + Math.min(8, this.stageLevel - 1) * 0.08;
    this.globalAttackBreather = Math.max(0.28, baseBreather / tempoFactor);
    return true;
  }

  public releaseAttackToken(enemyId: string): void {
    this.activeAttackers.delete(enemyId);
  }

  public update(
    dt: number,
    playerX: number,
    playerZ: number,
    playerYaw: number,
    enemies: Enemy[],
    navGrid: NavGrid,
    callbacks?: AIDirectorCallbacks,
  ): void {
    const round = Math.floor((Math.max(1, this.stageLevel) - 1) / 3) + 1;
    const speedBoost = 1 + Math.min(8, this.stageLevel - 1) * 0.032;

    if (this.globalAttackBreather > 0) {
      this.globalAttackBreather = Math.max(0, this.globalAttackBreather - dt);
    }
    if (this.eliteDownSurgeTimer > 0) {
      this.eliteDownSurgeTimer = Math.max(0, this.eliteDownSurgeTimer - dt);
    }
    if (this.evolveTriggerCooldown > 0) {
      this.evolveTriggerCooldown = Math.max(0, this.evolveTriggerCooldown - dt);
    }

    this.tacticalShiftTimer -= dt;
    let triggerPeriodicSignal = false;
    if (this.tacticalShiftTimer <= 0) {
      this.tacticalShiftTimer = Math.max(2.4, 5.2 - round * 0.85);
      this.encircleSpinDir *= -1;
      triggerPeriodicSignal = true;
    }
    this.perimeterOrbitAngle += dt * (0.28 + round * 0.08) * this.encircleSpinDir;

    // 清理未處於攻擊態的權杖
    const aliveAttackIds = new Set<string>();
    for (const e of enemies) {
      if (e.isAlive && (e.state === 'WINDUP' || e.state === 'ATTACK')) {
        aliveAttackIds.add(e.id);
      }
    }
    for (const id of Array.from(this.activeAttackers)) {
      if (!aliveAttackIds.has(id)) {
        this.activeAttackers.delete(id);
      }
    }

    // 統計場上核心存活敵人（判斷是否進入「終局追獵 ENDGAME_HUNT」）
    const livingCoreEnemies = enemies.filter((e) => e.isAlive && e.archetype !== 'roller');
    const anyAlertedAlready = livingCoreEnemies.some((e) => e.isAlerted);
    if (anyAlertedAlready) this.combatEngagedOnce = true;

    const isEndgameHunt =
      this.combatEngagedOnce && livingCoreEnemies.length > 0 && livingCoreEnemies.length <= 3;

    if (isEndgameHunt && !this.endgameTriggered) {
      this.endgameTriggered = true;
      for (const e of livingCoreEnemies) {
        e.alert();
        e.triggerTacticalSignal(1.1);
      }
      // 終局立刻大幅縮短突變冷卻，讓殘存普通體有機會緊急突變！
      this.evolveTriggerCooldown = Math.min(this.evolveTriggerCooldown, 1.4);
      callbacks?.onEndgameHuntStarted?.();
    }

    // 檢查是否有任何已警戒敵人「此刻直接看見玩家」
    let anyEnemySeesPlayer = false;
    for (const e of livingCoreEnemies) {
      if (!e.isAlerted) continue;
      const dist = Math.hypot(playerX - e.x, playerZ - e.z);
      if (dist <= 27.0 && navGrid.hasClearLine(e.x, e.z, playerX, playerZ, 1.45)) {
        anyEnemySeesPlayer = true;
        break;
      }
    }

    if (anyEnemySeesPlayer || isEndgameHunt) {
      this.lastKnownX = playerX;
      this.lastKnownZ = playerZ;
      this.hasLastKnown = true;
      this.losLostTimer = 0;
    } else if (anyAlertedAlready && this.hasLastKnown) {
      this.losLostTimer += dt;
    }

    const inSearchSpread =
      !isEndgameHunt && anyAlertedAlready && this.hasLastKnown && this.losLostTimer >= 1.5;

    if (inSearchSpread && !this.wasSearching) {
      callbacks?.onSearchSpreadStarted?.();
      for (const e of livingCoreEnemies) {
        if (e.isAlerted) e.triggerTacticalSignal(0.95);
      }
    }
    this.wasSearching = inSearchSpread;

    const pFx = -Math.sin(playerYaw);
    const pFz = -Math.cos(playerYaw);
    const pRx = Math.cos(playerYaw);
    const pRz = -Math.sin(playerYaw);

    const activeGrunts: { enemy: Enemy; dist: number }[] = [];
    let aliveRollers = 0;
    let aliveElites = 0;
    let eliteFighting = false;
    let eliteVulnerableNow = false;
    let alertedCount = 0;
    let unalertedCount = 0;
    let eliteState = 'NONE';
    let currentEvolver: Enemy | null = null;

    for (const e of enemies) {
      if (!e.isAlive) continue;

      if (e.archetype === 'elite') {
        aliveElites++;
        if (isEndgameHunt && !e.isAlerted) e.alert();
        if (!e.isAlerted) {
          unalertedCount++;
          e.role = 'IDLE';
          if (eliteState === 'NONE') eliteState = 'STALKING';
          continue;
        }
        alertedCount++;
        e.role = inSearchSpread ? 'SEARCH' : 'APEX';
        if (inSearchSpread) {
          const searchPt = navGrid.snapToWalkable(
            this.lastKnownX + Math.cos(this.perimeterOrbitAngle) * 4.5,
            this.lastKnownZ + Math.sin(this.perimeterOrbitAngle) * 4.5,
          );
          e.targetX = searchPt.x;
          e.targetZ = searchPt.z;
          e.moveSpeed = 5.2 * speedBoost;
        } else {
          e.targetX = playerX;
          e.targetZ = playerZ;
          e.moveSpeed = (isEndgameHunt ? 6.2 : 5.65) * speedBoost;
        }

        if (e.isExecutable || e.state === 'STUNNED' || e.isBeingExecuted) {
          eliteVulnerableNow = true;
          eliteState = e.isExecutable ? 'EXECUTE!' : 'STUNNED!';
        } else {
          eliteFighting = true;
          eliteState =
            e.state === 'WALL_CLING'
              ? 'WALL CLING!'
              : e.state === 'WALL_JUMP'
                ? 'WALL JUMP!'
                : e.state === 'LEAP' || e.state === 'LEAP_PREP'
                  ? 'LEAPING!'
                  : inSearchSpread
                    ? 'SEARCHING'
                    : 'HUNTING';
        }
        continue;
      }

      if (e.archetype === 'roller') {
        aliveRollers++;
        alertedCount++;
        e.role = 'RUSH';
        e.targetX = playerX;
        e.targetZ = playerZ;
        e.moveSpeed = 6.8 * speedBoost;
        continue;
      }

      if (isEndgameHunt && !e.isAlerted) e.alert();

      if (!e.isAlerted) {
        unalertedCount++;
        e.role = 'IDLE';
        continue;
      }

      alertedCount++;
      if (e.isFleeingOrEvolving) {
        currentEvolver = e;
        continue;
      }
      if (!e.canParticipateInAI) continue;

      activeGrunts.push({
        enemy: e,
        dist: Math.hypot(e.x - playerX, e.z - playerZ),
      });
    }

    // 偵測「菁英怪剛倒地／暈眩／進處決／死亡」瞬間 → 觸發外圍雜魚圍毆反撲（SURGE）！
    if (this.eliteWasActive && (!eliteFighting || eliteVulnerableNow)) {
      if (this.eliteDownSurgeTimer <= 0.2) {
        callbacks?.onEliteSurgeStarted?.();
      }
      this.eliteDownSurgeTimer = 4.6;
    }
    this.eliteWasActive = eliteFighting;

    // 決定當前戰術模式
    let tacticalMode: TacticalMode = 'STANDBY';
    if (alertedCount > 0) {
      if (isEndgameHunt) {
        tacticalMode = 'ENDGAME_HUNT';
      } else if (inSearchSpread) {
        tacticalMode = 'SEARCH_SPREAD';
      } else if (eliteFighting && !eliteVulnerableNow) {
        tacticalMode = 'ELITE_DUEL_YIELD';
      } else if (eliteVulnerableNow || this.eliteDownSurgeTimer > 0) {
        tacticalMode = 'ELITE_DOWN_SURGE';
      } else if (activeGrunts.length >= 4) {
        tacticalMode = 'WIDE_ENCIRCLE';
      } else {
        tacticalMode = 'VALVE_SKIRMISH';
      }
    }

    if (tacticalMode === 'WIDE_ENCIRCLE' && !this.encircleAnnounced) {
      this.encircleAnnounced = true;
      callbacks?.onEncircleStarted?.();
      for (const item of activeGrunts) {
        item.enemy.triggerTacticalSignal(0.85);
      }
    }

    // ===== 逃跑突變進化邏輯（終局殘存時突變機率與緊急度大幅提升！）=====
    const canEvolveNormally = activeGrunts.length >= 4 && aliveElites < 2;
    const canEvolveEndgame = isEndgameHunt && activeGrunts.length >= 1 && aliveElites < 2;
    if (!currentEvolver && this.evolveTriggerCooldown <= 0 && (canEvolveNormally || canEvolveEndgame)) {
      activeGrunts.sort((a, b) => b.dist - a.dist);
      const runnerItem = activeGrunts[0];
      const minDist = isEndgameHunt ? 4.2 : 6.8;
      // 終局每波檢測高機率觸發緊急突變，確保收尾張力拉滿
      const passRoll = isEndgameHunt ? Math.random() < 0.78 : true;

      if (runnerItem && runnerItem.dist >= minDist && passRoll) {
        const halfW = this.roomWidth * 0.5 - 4.8;
        const halfD = this.roomDepth * 0.5 - 4.8;
        const corners: [number, number][] = [
          [-halfW, -halfD],
          [halfW, -halfD],
          [-halfW, halfD],
          [halfW, halfD],
        ];
        let bestCorner = corners[0];
        let bestDist = -1;
        for (const c of corners) {
          const d = Math.hypot(c[0] - playerX, c[1] - playerZ);
          if (d > bestDist) {
            bestDist = d;
            bestCorner = c;
          }
        }
        const safeDest = navGrid.snapToWalkable(bestCorner[0], bestCorner[1]);
        runnerItem.enemy.startFleeToEvolve(safeDest.x, safeDest.z, isEndgameHunt);
        currentEvolver = runnerItem.enemy;
        this.evolveTriggerCooldown = isEndgameHunt ? 8.5 : Math.max(12.0, 20.0 - round * 2.5);
        activeGrunts.shift();
        callbacks?.onEvolutionStarted?.(runnerItem.enemy, isEndgameHunt);
      } else if (isEndgameHunt) {
        this.evolveTriggerCooldown = 2.6;
      }
    }

    let engagedCount = eliteFighting ? 1 : 0;
    let perimeterCount = 0;
    let searchingCount = 0;

    // ===== 分支 A：脫離視野散開搜索（SEARCH_SPREAD）=====
    if (tacticalMode === 'SEARCH_SPREAD') {
      const n = activeGrunts.length;
      const baseAngle = Math.atan2(playerZ - this.lastKnownZ, playerX - this.lastKnownX);
      activeGrunts.forEach((item, idx) => {
        const e = item.enemy;
        searchingCount++;
        e.role = 'SEARCH';
        // 均勻扇形散開搜索：有人直奔最後目擊點、左右翼大弧度包抄切角，絕不排隊走同條線！
        const sectorAngle = baseAngle + (idx / Math.max(1, n)) * Math.PI * 2 + this.perimeterOrbitAngle * 0.5;
        const searchDist = idx === 0 ? 2.2 : idx % 2 === 1 ? 6.8 : 10.6;
        const sx = Math.max(
          -this.roomWidth * 0.5 + 3.2,
          Math.min(this.roomWidth * 0.5 - 3.2, this.lastKnownX + Math.cos(sectorAngle) * searchDist),
        );
        const sz = Math.max(
          -this.roomDepth * 0.5 + 3.2,
          Math.min(this.roomDepth * 0.5 - 3.2, this.lastKnownZ + Math.sin(sectorAngle) * searchDist),
        );
        const pt = navGrid.snapToWalkable(sx, sz);
        e.targetX = pt.x;
        e.targetZ = pt.z;
        e.moveSpeed = (e.chassis === 'stalker' ? 4.4 : 3.25) * speedBoost;
        if (triggerPeriodicSignal && idx % 2 === 0) e.triggerTacticalSignal(0.75);
      });
    }
    // ===== 分支 B：終局追獵（ENDGAME_HUNT — 剩餘敵人全速包夾主動找玩家！）=====
    else if (tacticalMode === 'ENDGAME_HUNT') {
      activeGrunts.forEach((item, idx) => {
        const e = item.enemy;
        engagedCount++;
        e.role = 'HUNT';
        const angle = (idx / Math.max(1, activeGrunts.length)) * Math.PI * 2 + playerYaw + 0.6;
        const offsetR = idx === 0 ? 1.4 : 2.6;
        const pt = navGrid.snapToWalkable(
          playerX + Math.cos(angle) * offsetR,
          playerZ + Math.sin(angle) * offsetR,
        );
        e.targetX = pt.x;
        e.targetZ = pt.z;
        const baseHunt = e.chassis === 'stalker' ? 5.35 : e.hasShield && e.shieldIntact ? 3.85 : 4.55;
        e.moveSpeed = baseHunt * speedBoost;
      });
    }
    // ===== 分支 C：正面交戰 ＋ 張揚大扇面 360° 擴散包圍網 =====
    else {
      // 盾甲體與長矛重錘體優先卡正面壓制，獵犬刺客優先走側翼包夾！
      activeGrunts.sort((a, b) => {
        const aFrontBias =
          a.enemy.chassis === 'bulwark' ? -3.0 : a.enemy.chassis === 'crusher' ? -1.4 : a.enemy.chassis === 'stalker' ? 2.4 : 0;
        const bFrontBias =
          b.enemy.chassis === 'bulwark' ? -3.0 : b.enemy.chassis === 'crusher' ? -1.4 : b.enemy.chassis === 'stalker' ? 2.4 : 0;
        return a.dist + aFrontBias - (b.dist + bFrontBias);
      });

      // 後期輪次增加同時前壓名額（第 1 輪 3 名 → 第 2 輪 4 名 → 第 3 輪 4~5 名）
      const baseQuota = round >= 3 ? 4 : round === 2 ? 4 : 3;
      const maxEngagers =
        tacticalMode === 'ELITE_DUEL_YIELD' ? (activeGrunts.length >= 4 ? 1 : 0) : baseQuota;

      const engagers = activeGrunts.slice(0, maxEngagers);
      const perimeter = activeGrunts.slice(maxEngagers);

      engagers.forEach((item, idx) => {
        const e = item.enemy;
        engagedCount++;
        if (tacticalMode === 'ELITE_DOWN_SURGE') {
          const angle = (idx / Math.max(1, engagers.length)) * Math.PI * 2 + playerYaw;
          const pt = navGrid.snapToWalkable(
            playerX + Math.cos(angle) * 2.1,
            playerZ + Math.sin(angle) * 2.1,
          );
          e.role = 'SURGE';
          e.targetX = pt.x;
          e.targetZ = pt.z;
          e.moveSpeed = (e.chassis === 'stalker' ? 5.1 : e.hasShield && e.shieldIntact ? 3.55 : 4.45) * speedBoost;
        } else if (idx === 0 || (idx === 1 && e.chassis === 'bulwark')) {
          const lateral = idx === 0 ? 0 : 1.9;
          const pt = navGrid.snapToWalkable(
            playerX + pFx * 1.9 + pRx * lateral,
            playerZ + pFz * 1.9 + pRz * lateral,
          );
          e.role = 'PRESSURE';
          e.targetX = pt.x;
          e.targetZ = pt.z;
          e.moveSpeed = (e.hasShield && e.shieldIntact ? 2.45 : e.chassis === 'crusher' ? 2.7 : 3.0) * speedBoost;
        } else {
          // 誇張側翼切角：刻意拉開 4.8~6.2m 左右大弧線繞往玩家側後方！
          const sideSign = idx % 2 === 1 ? 1 : -1;
          const flankX = playerX - pFx * 2.2 + pRx * sideSign * 5.4;
          const flankZ = playerZ - pFz * 2.2 + pRz * sideSign * 5.4;
          const pt = navGrid.snapToWalkable(flankX, flankZ);
          e.role = 'FLANK';
          e.targetX = pt.x;
          e.targetZ = pt.z;
          e.moveSpeed = (e.chassis === 'stalker' ? 4.95 : 3.9) * speedBoost;
          if (triggerPeriodicSignal) e.triggerTacticalSignal(0.8);
        }
      });

      // 外圍擴散包圍網：將所有外圍單位均勻攤開到 300° 大弧度且半徑 8.6 ~ 11.4m，徹底避免擠成一團！
      const facingAngle = Math.atan2(pFz, pFx);
      const behindBaseAngle = facingAngle + Math.PI;
      const baseRadius = tacticalMode === 'ELITE_DUEL_YIELD' ? 10.6 : 9.2;
      perimeter.forEach((item, idx) => {
        const e = item.enemy;
        perimeterCount++;
        const frac = perimeter.length <= 1 ? 0 : idx / (perimeter.length - 1) - 0.5;
        // 寬幅 290° 環狀展開，加上動態公轉與交錯內外雙圈半徑
        const slotAngle =
          behindBaseAngle + frac * Math.PI * 1.65 + Math.sin(this.perimeterOrbitAngle + idx * 1.4) * 0.28;
        const ringRadius = baseRadius + (idx % 2 === 0 ? 1.4 : -0.6);
        const pt = navGrid.snapToWalkable(
          playerX + Math.cos(slotAngle) * ringRadius,
          playerZ + Math.sin(slotAngle) * ringRadius,
        );
        e.role = 'PERIMETER';
        e.targetX = pt.x;
        e.targetZ = pt.z;
        e.moveSpeed = (e.chassis === 'stalker' ? 3.8 : 2.95) * speedBoost;
        if (triggerPeriodicSignal && idx % 2 === 0) {
          e.triggerTacticalSignal(0.85);
        }
      });
    }

    // 通風口滾球怪增援（後期稍微加密）
    for (const v of this.vents) {
      if (v.flashTimer > 0) {
        v.flashTimer = Math.max(0, v.flashTimer - dt);
      }
    }

    const livingCoreCount = livingCoreEnemies.length;
    if (alertedCount > 0 && livingCoreCount > 0 && this.vents.length > 0 && aliveRollers < this.maxActiveRollers) {
      this.rollerSpawnTimer -= dt;
      if (this.rollerSpawnTimer <= 0) {
        const vent = this.vents[this.rollerSeq % this.vents.length];
        vent.flashTimer = 1.4;

        const roller = new Enemy(
          `roller-${++this.rollerSeq}`,
          'roller',
          vent.x + vent.inwardX * 1.1,
          vent.z + vent.inwardZ * 1.1,
          0,
          vent.y - 0.6,
          'standard',
          'saw',
          1 + (round - 1) * 0.3,
          this.stageLevel,
        );
        roller.vx = vent.inwardX * 6.5;
        roller.vz = vent.inwardZ * 6.5;
        roller.vy = -1.5;
        enemies.push(roller);

        this.rollerSpawnTimer = Math.max(9.5, 14.5 - round * 1.5);
      }
    }

    for (let i = enemies.length - 1; i >= 0; i--) {
      if (enemies[i].archetype === 'roller' && !enemies[i].isAlive) {
        enemies.splice(i, 1);
      }
    }

    this.summary = {
      alertedCount,
      unalertedCount,
      engagedCount,
      perimeterCount,
      searchingCount,
      rollerCount: aliveRollers,
      eliteState,
      tacticalMode,
      evolvingProgress: currentEvolver
        ? currentEvolver.state === 'EVOLVING'
          ? Math.max(0.05, currentEvolver.evolveProgress)
          : 0.01
        : 0,
      isEndgameHunt,
    };
  }
}
