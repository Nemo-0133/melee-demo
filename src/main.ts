import './style.css';
import { Engine } from './core/Engine';
import { InputManager } from './core/InputManager';
import { CollisionWorld, type WallProbeResult } from './world/CollisionWorld';
import { PropSystem } from './world/PropSystem';
import { Player, PLAYER_CONFIG } from './entities/Player';
import { Enemy, type EliteActionEvent, type HitZone } from './entities/Enemy';
import { AIDirector } from './ai/AIDirector';
import {
  buildCombatRoom,
  getStageRoundInfo,
  pickNextRunRoomId,
  ROOM_CATALOG,
  ROOMS_PER_ROUND,
  TOTAL_CAMPAIGN_STAGES,
  type ResearcherCorpseSpec,
  type RoomId,
} from './world/RoomTemplates';
import {
  FIELD_CARDS,
  FIELD_CARD_POOL,
  MECHANISM_BOONS,
  rollRoomClearBoons,
  type BoonDef,
  type BoonId,
  type FieldCardId,
  type FieldCardSpawn,
} from './data/boons';
import {
  computeSpellStats,
  createInitialSkillLevels,
  getSkillUpgradeCost,
  isSkillNodeUnlocked,
  SKILL_TREE_NODES,
  type ComputedSpellStats,
  type SkillLevels,
  type SkillNodeDef,
} from './data/skills';
import { NavGrid } from './ai/NavGrid';
import { SoundFX } from './audio/SoundFX';
import { Renderer } from './render/Renderer';
import { WorldView } from './render/WorldView';
import { HubView, HUB_DIMENSIONS, type HubInteractable } from './render/HubView';
import { ViewModel, type MeleePhase } from './render/ViewModel';
import {
  EntityView,
  type BlackHoleEffect,
  type LightningEffect,
  type MagicBolt,
  type ScytheWaveEffect,
  type ShockwaveRing,
  type SlashArcEffect,
  type SparkBurst,
} from './render/EntityView';
import { FeelController } from './combat/FeelController';
import { ContextResolver } from './combat/ContextResolver';
import { ThrownWeaponSystem } from './combat/ThrownWeaponSystem';
import {
  EXECUTION_SPECS,
  FLOATING_BOLT_SLOTS,
  SPELL_CONFIG,
  SWING_PATTERNS,
  THROW_CONFIG,
  WEAPONS,
  type AttackKind,
  type ExecutionType,
  type SpellId,
  type SwingPattern,
  type WeaponId,
} from './data/weapons';

type SceneMode = 'hub' | 'arena';

const BOLT_FIRE_ORDER: 'random' | 'sequential' = 'random';

let currentRoomId: RoomId = 'small_courtyard';
let currentRoomName = '中庭實驗場';
let currentVariantLabel = '隨機路線';
let currentRoomW = 38;
let currentRoomD = 54;
let currentDoorZ = -27;
let currentStageLevel = 1;
let roomCleared = false;
let queuedDeployRoomId: RoomId | 'random' = 'random';
let mutatedEliteSeq = 0;
const visitedRunRooms = new Set<RoomId>();

const root = document.getElementById('game-root')!;
const lowHpVignetteEl = document.getElementById('low-hp-vignette')!;
const damageFlashEl = document.getElementById('damage-flash')!;
const goreFlashEl = document.getElementById('gore-flash')!;
const overlay = document.getElementById('overlay')!;
const resumeBtn = document.getElementById('resume-btn')!;
const pauseHubBtn = document.getElementById('pause-hub-btn')!;
const summaryModal = document.getElementById('summary-modal')!;
const summaryStatsEl = document.getElementById('summary-stats')!;
const returnHubBtn = document.getElementById('return-hub-btn')!;
const restartBtn = document.getElementById('restart-btn')!;
const armoryModal = document.getElementById('armory-modal')!;
const pickWarhammerBtn = document.getElementById('pick-warhammer')!;
const pickAxeBtn = document.getElementById('pick-axe')!;
const pickBoltsBtn = document.getElementById('pick-bolts')!;
const pickLightningBtn = document.getElementById('pick-lightning')!;
const closeArmoryBtn = document.getElementById('close-armory-btn')!;
const barModal = document.getElementById('bar-modal')!;
const barGoldReadout = document.getElementById('bar-gold-readout')!;
const upgradeListEl = document.getElementById('upgrade-list')!;
const closeBarBtn = document.getElementById('close-bar-btn')!;
const gateModal = document.getElementById('gate-modal')!;
const gateRoomListEl = document.getElementById('gate-room-list')!;
const deployRandomRunBtn = document.getElementById('deploy-random-run-btn')!;
const closeGateBtn = document.getElementById('close-gate-btn')!;
const debugPanel = document.getElementById('debug-panel')!;
const hpFillEl = document.getElementById('hp-fill')!;
const hpTrailEl = document.getElementById('hp-trail')!;
const hpTextEl = document.getElementById('hp-text')!;
const hpCrestEl = document.getElementById('hp-crest')!;
const goldPanel = document.getElementById('gold-panel')!;
const streakPanel = document.getElementById('streak-panel')!;
const hitmarkerEl = document.getElementById('hitmarker')!;
const chargeWrap = document.getElementById('charge-wrap')!;
const chargeFill = document.getElementById('charge-fill')!;
const killBanner = document.getElementById('kill-banner')!;
const contextBadge = document.getElementById('context-badge')!;
const loadoutBar = document.getElementById('loadout-bar')!;
const voltBarWrap = document.getElementById('volt-bar-wrap')!;
const voltLabelEl = document.getElementById('volt-label')!;
const voltValueEl = document.getElementById('volt-value')!;
const voltFillEl = document.getElementById('volt-fill')!;
const pauseSkillsBtn = document.getElementById('pause-skills-btn')!;
const barOpenSkillsBtn = document.getElementById('bar-open-skills-btn')!;
const skillsModal = document.getElementById('skills-modal')!;
const skillsSubtitle = document.getElementById('skills-subtitle')!;
const skillsGoldBadge = document.getElementById('skills-gold-badge')!;
const boltsTreeGrid = document.getElementById('bolts-tree-grid')!;
const voltTreeGrid = document.getElementById('volt-tree-grid')!;
const skillSummaryStrip = document.getElementById('skill-summary-strip')!;
const closeSkillsBtn = document.getElementById('close-skills-btn')!;
const toggleCreativeBtn = document.getElementById('toggle-creative-btn')!;
const creativeMaxBtn = document.getElementById('creative-max-btn')!;
const creativeResetBtn = document.getElementById('creative-reset-btn')!;
const creativeEnergyBtn = document.getElementById('creative-energy-btn')!;
const creativeGodBtn = document.getElementById('creative-god-btn')!;
const creativeGoldBtn = document.getElementById('creative-gold-btn')!;
const rangeModal = document.getElementById('range-modal')!;
const rangeLv1Btn = document.getElementById('range-lv-1')!;
const rangeLv2Btn = document.getElementById('range-lv-2')!;
const rangeLv3Btn = document.getElementById('range-lv-3')!;
const rangeModeDummyBtn = document.getElementById('range-mode-dummy')!;
const rangeModeLiveBtn = document.getElementById('range-mode-live')!;
const rangeSquadStdBtn = document.getElementById('range-squad-std')!;
const rangeSquadEliteBtn = document.getElementById('range-squad-elite')!;
const rangeSquadFullBtn = document.getElementById('range-squad-full')!;
const rangeRespawnBtn = document.getElementById('range-respawn-btn')!;
const closeRangeBtn = document.getElementById('close-range-btn')!;
const summaryTitleEl = document.getElementById('summary-title')!;
const summarySubtitleEl = document.getElementById('summary-subtitle')!;
const shieldBarWrap = document.getElementById('shield-bar-wrap')!;
const shieldFillEl = document.getElementById('shield-fill')!;
const shieldTextEl = document.getElementById('shield-text')!;
const boonPillsEl = document.getElementById('boon-pills')!;
const fieldCardBadge = document.getElementById('field-card-badge')!;
const boonModal = document.getElementById('boon-modal')!;
const boonSubtitle = document.getElementById('boon-subtitle')!;
const boonGrid = document.getElementById('boon-grid')!;
const creativeCardBtn = document.getElementById('creative-card-btn')!;
const resetSaveBtn = document.getElementById('reset-save-btn')!;

const renderer = new Renderer(root);
const world = new CollisionWorld();
const navGrid = new NavGrid(1.25);
const worldView = new WorldView(renderer.scene);
const hubView = new HubView(renderer.scene);
const viewModel = new ViewModel(renderer.camera);
const entityView = new EntityView(renderer.scene);
const propSystem = new PropSystem();
const thrownWeapon = new ThrownWeaponSystem();
const aiDirector = new AIDirector();
const feel = new FeelController();
const contextResolver = new ContextResolver();
const sfx = new SoundFX();
const player = new Player();

window.addEventListener('pointerdown', () => sfx.unlock());
window.addEventListener('keydown', () => sfx.unlock());

const enemies: Enemy[] = [];
const currentRoomCorpses: ResearcherCorpseSpec[] = [];
const magicBolts: MagicBolt[] = [];
const lightningEffects: LightningEffect[] = [];
const shockwaveRings: ShockwaveRing[] = [];
const slashArcs: SlashArcEffect[] = [];
const sparkBursts: SparkBurst[] = [];
const blackHoles: BlackHoleEffect[] = [];
const scytheWaves: ScytheWaveEffect[] = [];
const scytheWaveHitMap = new Map<number, Set<string>>();
let scytheWaveSeq = 0;
const explosiveBoltIds = new Set<number>();
const zeroGSuspended: { enemy: Enemy; timer: number; slammed: boolean }[] = [];

// ===== 場景狀態與核心升級成長（跨房保留） =====
let sceneMode: SceneMode = 'hub';
let openStationModal: 'none' | 'armory' | 'bar' | 'gate' | 'skills' | 'range' | 'boon' = 'none';

// ===== 本局機制詞條牌組、再生力場護盾、高空場地強力卡與本地存檔 =====
const SAVE_STORAGE_KEY = 'melee_roguelite_save_v1';
let bestStageCleared = 0;

const ownedBoons: Partial<Record<BoonId, number>> = {};
let goldGainMult = 1.0;
let playerShield = 0;
let playerMaxShield = 0;
let shieldRegenDelay = 0;
let frenzyTimer = 0;
let pendingBoonModalTimer = 0;
let boonOfferedThisRoom = false;
let hammerPullAccum = 0;

const fieldCardSpawns: FieldCardSpawn[] = [];
let heldFieldCard: FieldCardId | null = null;
let reaperScytheTimer = 0;
let rangeCardRespawnTimer = 0;
let activeFieldCast: {
  mode: 'embrace_barrage' | 'singularity_orb' | 'orbital_rail_lance' | 'zero_g_rupture';
  timer: number;
  duration: number;
  fired: boolean;
} | null = null;

// 樹狀技能樹與創造模式狀態
const skillLevels: SkillLevels = createInitialSkillLevels();
let creativeMode = false;
let creativeInfiniteEnergy = false;
let creativeGodMode = false;

// 整備室附屬試煉靶場設定
let rangeLevel: 1 | 2 | 3 = 1;
let rangeDummyMode = true;
let rangeSquad: 'std' | 'elite' | 'full' = 'std';

const upgrades = {
  meleeLv: 0, // +15% 近戰傷害 / 級
  hpLv: 0, // +25 最大血量 / 級
  chargeLv: 0, // +18% 蓄力速度 / 級
  spellLv: 0, // +20% 魔法威力 / 級
};

function getMaxPlayerHp(): number {
  return 160 + upgrades.hpLv * 35;
}
function getMeleeDmgMult(): number {
  return 1 + upgrades.meleeLv * 0.15;
}
function getChargeSpeedMult(): number {
  return 1 + upgrades.chargeLv * 0.18;
}
function getSpellStats(): ComputedSpellStats {
  return computeSpellStats(skillLevels, upgrades.spellLv);
}

function getBoonCount(id: BoonId): number {
  return ownedBoons[id] ?? 0;
}

function addGold(baseAmount: number): number {
  const gained = Math.max(1, Math.round(baseAmount * goldGainMult));
  gold += gained;
  return gained;
}

function renderBoonPills(): void {
  const entries = Object.entries(ownedBoons).filter(([, c]) => (c ?? 0) > 0);
  if (entries.length === 0 && goldGainMult <= 1.01) {
    boonPillsEl.innerHTML = '';
    return;
  }
  const pills: string[] = [];
  for (const [id, count] of entries) {
    const def = MECHANISM_BOONS.find((b) => b.id === id);
    if (!def) continue;
    pills.push(
      `<span class="boon-pill" style="border-color:${def.accent};color:${def.accent}">${def.name}${(count ?? 1) > 1 ? ` ×${count}` : ''}</span>`,
    );
  }
  if (goldGainMult > 1.01) {
    pills.push(
      `<span class="boon-pill" style="border-color:#fde047;color:#fde047">金幣收益 ×${goldGainMult.toFixed(1)}</span>`,
    );
  }
  boonPillsEl.innerHTML = pills.join('');
}

function resetRunBoonsAndCards(): void {
  for (const key of Object.keys(ownedBoons) as BoonId[]) {
    delete ownedBoons[key];
  }
  goldGainMult = 1.0;
  playerMaxShield = 0;
  playerShield = 0;
  shieldRegenDelay = 0;
  frenzyTimer = 0;
  heldFieldCard = null;
  reaperScytheTimer = 0;
  activeFieldCast = null;
  pendingBoonModalTimer = 0;
  boonOfferedThisRoom = false;
  renderBoonPills();
}

function saveProgress(): void {
  try {
    const payload = {
      gold,
      upgrades,
      skillLevels,
      currentWeaponId,
      activeSpell,
      bestStageCleared,
    };
    localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // 忽略隱私視窗或容量限制
  }
}

function loadProgress(): void {
  try {
    const raw = localStorage.getItem(SAVE_STORAGE_KEY);
    if (!raw) return;
    const data = JSON.parse(raw) as Partial<{
      gold: number;
      upgrades: typeof upgrades;
      skillLevels: SkillLevels;
      currentWeaponId: WeaponId;
      activeSpell: SpellId;
      bestStageCleared: number;
    }>;
    if (typeof data.gold === 'number' && Number.isFinite(data.gold)) {
      gold = Math.max(0, Math.round(data.gold));
    }
    if (data.upgrades) {
      upgrades.meleeLv = Math.max(0, Math.min(5, data.upgrades.meleeLv ?? 0));
      upgrades.hpLv = Math.max(0, Math.min(5, data.upgrades.hpLv ?? 0));
      upgrades.chargeLv = Math.max(0, Math.min(4, data.upgrades.chargeLv ?? 0));
      upgrades.spellLv = Math.max(0, Math.min(5, data.upgrades.spellLv ?? 0));
    }
    if (data.skillLevels) {
      for (const node of SKILL_TREE_NODES) {
        const val = data.skillLevels[node.id];
        if (typeof val === 'number') {
          skillLevels[node.id] = Math.max(0, Math.min(node.maxLevel, val));
        }
      }
    }
    if (data.currentWeaponId === 'warhammer' || data.currentWeaponId === 'axe') {
      currentWeaponId = data.currentWeaponId;
    }
    if (data.activeSpell === 'snap_bolts' || data.activeSpell === 'chain_lightning') {
      activeSpell = data.activeSpell;
    }
    if (typeof data.bestStageCleared === 'number') {
      bestStageCleared = Math.max(0, data.bestStageCleared);
    }
    playerHp = getMaxPlayerHp();
    voltEnergy = getSpellStats().voltMaxEnergy;
  } catch {
    // 損毀存檔忽略
  }
}

// 起始配發 60G 方便進核心升級房立即測試酒吧升級與販賣機飲料
let gold = 60;
let playerHp = getMaxPlayerHp();
let playerInvulnTimer = 0;
let damageFlashAlpha = 0;
let goreFlashAlpha = 0;
let isGameOver = false;

interface RunStats {
  kills: number;
  executions: number;
  counters: number;
  spellCombos: number;
  aoeSlams: number;
  damageDealt: number;
  streak: number;
  maxStreak: number;
}
const stats: RunStats = {
  kills: 0,
  executions: 0,
  counters: 0,
  spellCombos: 0,
  aoeSlams: 0,
  damageDealt: 0,
  streak: 0,
  maxStreak: 0,
};

// Hub 圓形艙室門與大門狀態
let podClosed = false;
let podOpenProgress = 1.0;
let hubGateTargetOpen = false;
let hubGateOpenProgress = 0.0;

// Arena 門狀態
let arenaDoorTargetOpen = false;
let arenaDoorOpenProgress = 0;
let lastArenaDoorSolid = true;

// 近戰連段 ＋ 左鍵蓄力 ＋ 右鍵範圍冷卻
let currentWeaponId: WeaponId = 'warhammer';
let meleePhase: MeleePhase = 'IDLE';
let currentAttackKind: AttackKind = 'light';
let currentSwingPattern: SwingPattern = 'SWEEP_R2L';
let comboStep = 0;
let comboResetTimer = 0;
let phaseTimer = 0;
let phaseDuration = 0;
let impactActiveT = 0.5;
let currentCleaveDepth = 0.6;
let heavySlamTriggered = false;
let heavyAoeCooldown = 0;

let lmbHoldTimer = 0;
let isHoldingForCharge = false;
let currentChargeRatio = 0;
let chargeFullChimed = false;
const activeSwingHitIds = new Set<string>();

let frameLookDX = 0;
let frameLookDY = 0;

// 獨立 10 槽蜉蝣遺物與雷霆擊能量條狀態
let activeSpell: SpellId = 'snap_bolts';
const boltSlotsActive: boolean[] = FLOATING_BOLT_SLOTS.map(() => false);
let boltIdSeq = 0;
let snapAnimTimer = 0;
let boltFireCooldown = 0;
let snapReloadCooldown = 0;
let voltEnergy = 100;
let voltRegenDelay = 0;
let qTrackingLightning = false;
let qHoldTimer = 0;
let isLightningChanneling = false;
let beamDamageTick = 0;
let beamSfxTick = 0;
let lightningFlash = 0;

interface ActiveExecution {
  target: Enemy;
  type: ExecutionType;
  wallNormal: WallProbeResult | null;
  wallSide: -1 | 0 | 1;
  timer: number;
  duration: number;
  startX: number;
  startZ: number;
  endX: number;
  endZ: number;
  startYaw: number;
  targetYaw: number;
  startPitch: number;
  beat1Done: boolean;
  beat2Done: boolean;
  corpseSwapped: boolean;
  windupFovPulled: boolean;
  crowdAmbush: boolean;
}
let activeExecution: ActiveExecution | null = null;
let bannerTimer = 0;


function getPropDisplayName(id: string): string {
  const prefix = id.split('-')[0];
  switch (prefix) {
    case 'microscope': return '顯微鏡';
    case 'pot': return '不鏽鋼湯鍋';
    case 'jar': return '標本瓶';
    case 'cryocan': return '液氮鋼瓶';
    case 'battery': return '高壓電池桶';
    case 'barrel': return '鐵桶';
    default: return '補給箱';
  }
}

function countActiveBoltSlots(): number {
  let n = 0;
  for (const active of boltSlotsActive) {
    if (active) n++;
  }
  return n;
}

function syncBoltSlotsCapacity(): void {
  const maxSlots = getSpellStats().boltMaxSlots;
  for (let i = maxSlots; i < boltSlotsActive.length; i++) {
    boltSlotsActive[i] = false;
  }
}

function rebuildNavigation(): void {
  if (sceneMode === 'hub') {
    navGrid.rebuild(world, 78, 30, 0.55);
  } else {
    navGrid.rebuild(world, currentRoomW, currentRoomD, 0.55);
  }
  for (const e of enemies) {
    e.invalidatePath();
  }
}

function showBanner(text: string, duration = 1.2): void {
  killBanner.textContent = text;
  killBanner.style.display = 'block';
  bannerTimer = duration;
}

function spawnSparks(x: number, y: number, z: number, color = 0xfbbf24): void {
  const dirs: [number, number, number][] = [];
  for (let i = 0; i < 12; i++) {
    const a = Math.random() * Math.PI * 2;
    const elev = (Math.random() - 0.15) * 1.1;
    const speed = 0.65 + Math.random() * 0.75;
    dirs.push([Math.cos(a) * speed, elev * speed, Math.sin(a) * speed]);
  }
  sparkBursts.push({ x, y, z, age: 0, duration: 0.28, dirs, color });
}

function getCameraForward(yaw: number, pitch: number): { fx: number; fy: number; fz: number } {
  const cosP = Math.cos(pitch);
  return {
    fx: -Math.sin(yaw) * cosP,
    fy: Math.sin(pitch),
    fz: -Math.cos(yaw) * cosP,
  };
}

function clearTransientCombatState(): void {
  meleePhase = 'IDLE';
  isHoldingForCharge = false;
  lmbHoldTimer = 0;
  currentChargeRatio = 0;
  heavyAoeCooldown = 0;
  activeExecution = null;
  qTrackingLightning = false;
  qHoldTimer = 0;
  isLightningChanneling = false;
  thrownWeapon.state = 'IDLE';
  magicBolts.length = 0;
  lightningEffects.length = 0;
  shockwaveRings.length = 0;
  slashArcs.length = 0;
  sparkBursts.length = 0;
  blackHoles.length = 0;
  scytheWaves.length = 0;
  scytheWaveHitMap.clear();
  explosiveBoltIds.clear();
  zeroGSuspended.length = 0;
  activeFieldCast = null;
}

// ===== 場景載入：核心升級房（Lab × Bar Hub） =====
function enterHubRoom(): void {
  sceneMode = 'hub';
  isGameOver = false;
  closeAllStationModals();
  summaryModal.classList.add('hidden');
  pauseHubBtn.classList.add('hidden');

  clearTransientCombatState();
  worldView.clear();
  propSystem.clear(world);
  entityView.clearDebris();
  enemies.length = 0;
  currentRoomCorpses.length = 0;
  aiDirector.reset();

  renderer.setEnvironment('hub');
  hubView.build(world);

  // 出生於南牆內嵌圓形甦醒艙內，面朝正北（房間與關卡大門方向）
  player.x = HUB_DIMENSIONS.spawnX;
  player.y = 0;
  player.z = HUB_DIMENSIONS.spawnZ;
  player.vx = 0;
  player.vy = 0;
  player.vz = 0;
  player.yaw = 0;
  player.pitch = 0;
  playerHp = Math.max(playerHp, getMaxPlayerHp());

  podClosed = false;
  podOpenProgress = 1.0;
  hubGateTargetOpen = false;
  hubGateOpenProgress = 0.0;
  hubView.updatePodDoor(1.0);
  hubView.updateMissionGate(0.0, false);

  resetRunBoonsAndCards();
  voltEnergy = getSpellStats().voltMaxEnergy;
  rebuildNavigation();
  spawnTrainingRangeEnemies();
  showBanner('整備室｜西側靶場  [K] 技能樹  [F] 抓物', 1.8);
}

/** 在整備室西側獨立試煉靶場刷新對應 Lv.1~3 難度之 4+1 寫實血肉兵種 ＋ 柱間高空場地卡 */
function spawnTrainingRangeEnemies(): void {
  if (sceneMode !== 'hub') return;
  const stageEquiv = rangeLevel === 1 ? 1 : rangeLevel === 2 ? 7 : 13;
  aiDirector.reset();
  aiDirector.setVents([], 26, 17, stageEquiv);
  enemies.length = 0;

  // 在靶場兩根柱子之間高空掛一張場地強力卡，方便直接練習蹬牆搶卡與試玩！
  fieldCardSpawns.length = 0;
  fieldCardSpawns.push({
    id: `range-card-${Date.now()}`,
    cardId: FIELD_CARD_POOL[Math.floor(Math.random() * FIELD_CARD_POOL.length)],
    x: -22.5,
    y: 3.55,
    z: 2.7,
    collected: false,
  });
  rangeCardRespawnTimer = 0;

  const hpScale = rangeLevel === 1 ? 1.0 : rangeLevel === 2 ? 1.65 : 2.6;
  const specs: {
    id: string;
    archetype: 'grunt' | 'elite';
    x: number;
    z: number;
    variant: 'standard' | 'shield';
    tool: 'saw' | 'claws' | 'lance' | 'baton' | 'mutant_blades';
  }[] =
    rangeSquad === 'elite'
      ? [
          { id: 'range-elite-0', archetype: 'elite', x: -30.5, z: 2.5, variant: 'standard', tool: 'mutant_blades' },
        ]
      : rangeSquad === 'full'
        ? [
            { id: 'range-shield-0', archetype: 'grunt', x: -26.5, z: 2.5, variant: 'shield', tool: 'baton' },
            { id: 'range-stalker-1', archetype: 'grunt', x: -28.0, z: -2.4, variant: 'standard', tool: 'claws' },
            { id: 'range-stalker-2', archetype: 'grunt', x: -28.0, z: 7.4, variant: 'standard', tool: 'claws' },
            { id: 'range-harv-3', archetype: 'grunt', x: -30.5, z: 0.4, variant: 'standard', tool: 'saw' },
            { id: 'range-crusher-4', archetype: 'grunt', x: -31.2, z: 5.2, variant: 'standard', tool: 'lance' },
            { id: 'range-elite-5', archetype: 'elite', x: -34.0, z: 2.5, variant: 'standard', tool: 'mutant_blades' },
          ]
        : [
            { id: 'range-shield-0', archetype: 'grunt', x: -27.2, z: 4.4, variant: 'shield', tool: 'baton' },
            { id: 'range-harv-1', archetype: 'grunt', x: -28.5, z: 0.2, variant: 'standard', tool: 'saw' },
            { id: 'range-stalker-2', archetype: 'grunt', x: -30.5, z: -2.5, variant: 'standard', tool: 'claws' },
            { id: 'range-crusher-3', archetype: 'grunt', x: -30.5, z: 7.0, variant: 'standard', tool: 'lance' },
          ];

  for (const s of specs) {
    const e = new Enemy(s.id, s.archetype, s.x, s.z, -Math.PI * 0.5, 0, s.variant, s.tool, hpScale, stageEquiv);
    e.autoRespawn = true;
    e.isDummy = rangeDummyMode;
    e.rangeConfinedMaxX = -12.4;
    if (rangeDummyMode) {
      e.isAlerted = true;
      e.state = 'MOVE';
    }
    enemies.push(e);
  }
}

// ===== 場景載入：戰鬥關卡（8 種多尺寸隨機變體房間） =====
function enterCombatArena(explicitRoomId?: RoomId, stageLevel = 1): void {
  sceneMode = 'arena';
  isGameOver = false;
  closeAllStationModals();
  summaryModal.classList.add('hidden');
  pauseHubBtn.classList.remove('hidden');

  clearTransientCombatState();
  hubView.clear();
  entityView.clearDebris();
  aiDirector.reset();
  enemies.length = 0;

  currentStageLevel = stageLevel;
  if (stageLevel === 1) {
    visitedRunRooms.clear();
    resetRunBoonsAndCards();
  }
  const chosenId: RoomId = explicitRoomId ?? pickNextRunRoomId(stageLevel, visitedRunRooms);
  visitedRunRooms.add(chosenId);

  const built = buildCombatRoom(chosenId, world, propSystem, stageLevel, Date.now() ^ (stageLevel * 7919));

  currentRoomId = built.id;
  currentRoomName = built.name;
  currentVariantLabel = built.variantLabel;
  currentRoomW = built.width;
  currentRoomD = built.depth;
  currentDoorZ = built.doorZ;
  roomCleared = false;
  boonOfferedThisRoom = false;
  pendingBoonModalTimer = 0;

  fieldCardSpawns.length = 0;
  fieldCardSpawns.push(...built.fieldCardSpawns);
  currentRoomCorpses.length = 0;
  currentRoomCorpses.push(...built.corpses);

  aiDirector.setVents(built.vents, built.width, built.depth, stageLevel);
  enemies.push(...built.enemies);

  renderer.applyLighting(built.lighting);
  worldView.buildFromWorld(
    world,
    built.width,
    built.depth,
    built.wallHeight,
    { x: 0, z: built.doorZ, width: built.doorWidth, height: built.doorHeight },
    built.vents,
    built.visualMeta.hasGlassDome,
    built.visualMeta,
  );

  arenaDoorTargetOpen = false;
  arenaDoorOpenProgress = 0;
  lastArenaDoorSolid = true;
  worldView.updateDoorAnimation(0, false);

  player.x = built.playerSpawnX;
  player.y = 0;
  player.z = built.playerSpawnZ;
  player.vx = 0;
  player.vy = 0;
  player.vz = 0;
  player.yaw = 0;
  player.pitch = 0;
  if (playerHp <= 0) playerHp = getMaxPlayerHp();

  rebuildNavigation();
  voltEnergy = getSpellStats().voltMaxEnergy;
  playerShield = playerMaxShield;
  const rInfo = getStageRoundInfo(stageLevel);
  const climaxTag = rInfo.isRoundClimax ? '【小關底】' : '';
  showBanner(`第 ${rInfo.round} 輪・第 ${rInfo.roomInRound}/${ROOMS_PER_ROUND} 房 ${climaxTag}｜${built.name}（${built.variantLabel}）`, 2.4);
}

// ===== Hub 站點互動介面控制 =====
function closeAllStationModals(): void {
  openStationModal = 'none';
  armoryModal.classList.add('hidden');
  barModal.classList.add('hidden');
  gateModal.classList.add('hidden');
  skillsModal.classList.add('hidden');
  rangeModal.classList.add('hidden');
  boonModal.classList.add('hidden');
}

function applyChosenBoon(def: BoonDef): void {
  if (def.id === 'refuse_boon') {
    const bonusG = addGold(110);
    goldGainMult = Math.round((goldGainMult + 0.3) * 10) / 10;
    playerHp = Math.min(getMaxPlayerHp() + 30, playerHp + 30);
    showBanner(`空無一物｜+${bonusG}G  +30HP  倍率 ×${goldGainMult.toFixed(1)}`, 1.8);
  } else {
    ownedBoons[def.id] = (ownedBoons[def.id] ?? 0) + 1;
    if (def.id === 'regen_aegis') {
      playerMaxShield += 45;
      playerShield = playerMaxShield;
    }
    showBanner(`詞條：${def.name}`, 1.4);
  }
  renderBoonPills();
  saveProgress();
  sfx.playChargeReady();
  closeAllStationModals();
  input.requestLock();
}

function openBoonModal(): void {
  closeAllStationModals();
  openStationModal = 'boon';
  boonOfferedThisRoom = true;

  const choices = rollRoomClearBoons(ownedBoons);
  boonSubtitle.textContent = `第 ${currentStageLevel} / ${TOTAL_CAMPAIGN_STAGES} 關清空`;
  boonGrid.innerHTML = '';

  choices.forEach((def, idx) => {
    const owned = ownedBoons[def.id] ?? 0;
    const btn = document.createElement('button');
    btn.className = `boon-card${def.isRefuseOption ? ' refuse' : ''}`;
    btn.style.borderColor = def.accent;
    btn.style.animationDelay = `${60 + idx * 75}ms`;
    btn.innerHTML = `
      <span class="boon-card-tag" style="color:${def.accent}">${def.tag}</span>
      <div class="boon-card-emblem" style="color:${def.accent}">${def.iconSvg}</div>
      <div class="boon-card-title" style="color:${def.accent}">${def.name}${owned > 0 ? `<span class="boon-card-stack">×${owned}</span>` : ''}</div>
      <div class="boon-card-desc">${def.desc}</div>
    `;
    btn.addEventListener('click', () => {
      sfx.unlock();
      applyChosenBoon(def);
    });
    boonGrid.appendChild(btn);
  });

  boonModal.classList.remove('hidden');
  overlay.classList.add('hidden');
  if (document.pointerLockElement) document.exitPointerLock();
}

function renderSkillBranch(container: HTMLElement, nodes: readonly SkillNodeDef[]): void {
  container.innerHTML = '';

  for (const node of nodes) {
    const lv = skillLevels[node.id];
    const unlocked = creativeMode || isSkillNodeUnlocked(node, skillLevels);
    const isMax = lv >= node.maxLevel;
    const cost = getSkillUpgradeCost(node, lv);
    const canBuy = unlocked && !isMax && (creativeMode || gold >= cost);

    const card = document.createElement('div');
    card.className = `skill-node-card tier-${node.tier}${isMax ? ' maxed' : lv > 0 ? ' learned' : ''}${!unlocked ? ' locked' : ''}`;

    const info = document.createElement('div');
    info.className = 'skill-node-info';
    const displayDesc = lv === 0 ? node.descByLevel[1] : isMax ? node.descByLevel[lv] : `${node.descByLevel[lv]} → ${node.descByLevel[lv + 1]}`;
    info.innerHTML = `
      <div class="skill-node-top">
        <span class="skill-node-name">${node.name}</span>
        <span class="skill-node-tag">${node.shortTag}</span>
        <span class="skill-node-tag">Lv.${lv}/${node.maxLevel}</span>
      </div>
      <div class="skill-node-desc">${displayDesc}</div>
    `;

    const actions = document.createElement('div');
    actions.className = 'skill-node-actions';

    if (creativeMode) {
      const minusBtn = document.createElement('button');
      minusBtn.className = 'node-btn';
      minusBtn.textContent = '-';
      minusBtn.disabled = lv <= 0;
      minusBtn.addEventListener('click', () => {
        sfx.unlock();
        skillLevels[node.id] = Math.max(0, skillLevels[node.id] - 1);
        syncBoltSlotsCapacity();
        voltEnergy = Math.min(voltEnergy, getSpellStats().voltMaxEnergy);
        sfx.playSnap();
        refreshSkillsUI();
      });

      const plusBtn = document.createElement('button');
      plusBtn.className = 'node-btn';
      plusBtn.textContent = '+';
      plusBtn.disabled = isMax;
      plusBtn.addEventListener('click', () => {
        sfx.unlock();
        skillLevels[node.id] = Math.min(node.maxLevel, skillLevels[node.id] + 1);
        syncBoltSlotsCapacity();
        voltEnergy = getSpellStats().voltMaxEnergy;
        sfx.playChargeReady();
        refreshSkillsUI();
      });

      actions.append(minusBtn, plusBtn);
    } else {
      const buyBtn = document.createElement('button');
      buyBtn.className = 'node-btn';
      buyBtn.textContent = isMax ? '已滿級' : !unlocked ? '未解鎖' : `${cost}G 升級`;
      buyBtn.disabled = !canBuy;
      buyBtn.addEventListener('click', () => {
        sfx.unlock();
        if (!canBuy) return;
        gold -= cost;
        skillLevels[node.id]++;
        syncBoltSlotsCapacity();
        voltEnergy = getSpellStats().voltMaxEnergy;
        sfx.playChargeReady();
        saveProgress();
        refreshSkillsUI();
        showBanner(`${node.name} 升至 Lv.${skillLevels[node.id]}`, 1.2);
      });
      actions.appendChild(buyBtn);
    }

    card.append(info, actions);
    container.appendChild(card);
  }
}

function refreshSkillsUI(): void {
  skillsGoldBadge.textContent = creativeMode ? '創造模式' : `${gold} G`;
  skillsSubtitle.textContent = creativeMode ? '自由調節等級' : '';

  toggleCreativeBtn.textContent = creativeMode ? '創造模式：開' : '創造模式：關';
  toggleCreativeBtn.classList.toggle('active', creativeMode);
  creativeEnergyBtn.textContent = creativeInfiniteEnergy ? '無限電能：開' : '無限電能：關';
  creativeEnergyBtn.classList.toggle('active', creativeInfiniteEnergy);
  creativeGodBtn.textContent = creativeGodMode ? '無敵：開' : '無敵：關';
  creativeGodBtn.classList.toggle('active', creativeGodMode);

  for (const btn of [creativeMaxBtn, creativeResetBtn, creativeEnergyBtn, creativeGodBtn, creativeGoldBtn, creativeCardBtn]) {
    btn.classList.toggle('hidden', !creativeMode);
  }

  renderSkillBranch(
    boltsTreeGrid,
    SKILL_TREE_NODES.filter((n) => n.branch === 'bolts'),
  );
  renderSkillBranch(
    voltTreeGrid,
    SKILL_TREE_NODES.filter((n) => n.branch === 'lightning'),
  );

  const ss = getSpellStats();
  const baseBoltDmg = Math.round(SPELL_CONFIG.snap_bolts.boltDamage * ss.boltDamageMult);
  skillSummaryStrip.textContent =
    `蜉蝣遺物：${ss.boltMaxSlots}發 · ${baseBoltDmg}傷 · 毒${ss.poisonDpsPerStack > 0 ? `${ss.poisonDpsPerStack}/s` : '0'} · 緩${Math.round(ss.slowFactor * 100)}% · 雙星Lv.${ss.geminiStarTier}\n` +
    `雷霆擊：電能 ${ss.voltMaxEnergy} (${Math.round(ss.voltRegenPerSec)}/s) · 跳電 ${ss.voltTapMaxTargets}隻 · 硬控 ${1 + ss.voltBeamExtraTargets}隻`;
}

function openSkillsModal(): void {
  closeAllStationModals();
  openStationModal = 'skills';
  refreshSkillsUI();
  skillsModal.classList.remove('hidden');
  overlay.classList.add('hidden');
  if (document.pointerLockElement) document.exitPointerLock();
}

function refreshRangeUI(): void {
  rangeLv1Btn.classList.toggle('selected', rangeLevel === 1);
  rangeLv2Btn.classList.toggle('selected', rangeLevel === 2);
  rangeLv3Btn.classList.toggle('selected', rangeLevel === 3);
  rangeModeDummyBtn.classList.toggle('selected', rangeDummyMode);
  rangeModeLiveBtn.classList.toggle('selected', !rangeDummyMode);
  rangeSquadStdBtn.classList.toggle('selected', rangeSquad === 'std');
  rangeSquadEliteBtn.classList.toggle('selected', rangeSquad === 'elite');
  rangeSquadFullBtn.classList.toggle('selected', rangeSquad === 'full');
}

function openRangeModal(): void {
  closeAllStationModals();
  openStationModal = 'range';
  refreshRangeUI();
  rangeModal.classList.remove('hidden');
  overlay.classList.add('hidden');
  if (document.pointerLockElement) document.exitPointerLock();
}

function openGateModal(): void {
  openStationModal = 'gate';
  gateRoomListEl.innerHTML = '';

  for (const room of ROOM_CATALOG) {
    const btn = document.createElement('button');
    btn.className = `choice-card${queuedDeployRoomId === room.id ? ' selected' : ''}`;
    btn.innerHTML = `
      <div class="choice-name"><span class="room-tier-badge ${room.sizeTier}">${room.sizeTier.toUpperCase()}</span>${room.name}</div>
      <div class="choice-desc">${room.subtitle}</div>
    `;
    btn.addEventListener('click', () => {
      sfx.unlock();
      queuedDeployRoomId = room.id;
      hubGateTargetOpen = true;
      sfx.playChargeReady();
      closeAllStationModals();
      input.requestLock();
      showBanner(`大門已鎖定：${room.name}，直接走過去即可出擊`, 1.8);
    });
    gateRoomListEl.appendChild(btn);
  }

  gateModal.classList.remove('hidden');
  overlay.classList.add('hidden');
  if (document.pointerLockElement) document.exitPointerLock();
}

function refreshArmoryUI(): void {
  pickWarhammerBtn.classList.toggle('selected', currentWeaponId === 'warhammer');
  pickAxeBtn.classList.toggle('selected', currentWeaponId === 'axe');
  pickBoltsBtn.classList.toggle('selected', activeSpell === 'snap_bolts');
  pickLightningBtn.classList.toggle('selected', activeSpell === 'chain_lightning');
}

function openArmoryModal(): void {
  openStationModal = 'armory';
  refreshArmoryUI();
  armoryModal.classList.remove('hidden');
  overlay.classList.add('hidden');
  if (document.pointerLockElement) document.exitPointerLock();
}

function refreshBarUpgradeUI(): void {
  barGoldReadout.textContent = `${gold} G`;

  interface UpgradeDef {
    key: keyof typeof upgrades;
    name: string;
    desc: string;
    iconSvg: string;
    maxLv: number;
    baseCost: number;
    stepCost: number;
    onBuy?: () => void;
  }

  const defs: UpgradeDef[] = [
    {
      key: 'meleeLv',
      name: '重擊',
      desc: `近戰傷害 +15%（目前 +${upgrades.meleeLv * 15}%）`,
      iconSvg: `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.4"><line x1="16" y1="52" x2="42" y2="20" stroke-width="3"/><polygon points="28,12 52,24 46,35 22,23" fill="currentColor" fill-opacity="0.22"/></svg>`,
      maxLv: 5,
      baseCost: 40,
      stepCost: 30,
    },
    {
      key: 'hpLv',
      name: '體質',
      desc: `生命上限 +35（目前 ${getMaxPlayerHp()} HP）`,
      iconSvg: `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.4"><polygon points="32,8 54,28 32,56 10,28" fill="currentColor" fill-opacity="0.2"/><line x1="32" y1="22" x2="32" y2="42" stroke-width="3"/><line x1="22" y1="32" x2="42" y2="32" stroke-width="3"/></svg>`,
      maxLv: 5,
      baseCost: 35,
      stepCost: 25,
      onBuy: () => {
        playerHp = Math.max(playerHp + 35, getMaxPlayerHp());
      },
    },
    {
      key: 'chargeLv',
      name: '蓄力',
      desc: `蓄力速度 +18%（目前 +${upgrades.chargeLv * 18}%）`,
      iconSvg: `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.4"><circle cx="32" cy="32" r="20" stroke-dasharray="6 4"/><polyline points="24,36 32,18 40,36" stroke-width="2.8"/><line x1="32" y1="18" x2="32" y2="46" stroke-width="2.6"/></svg>`,
      maxLv: 4,
      baseCost: 40,
      stepCost: 30,
    },
    {
      key: 'spellLv',
      name: '遺物',
      desc: `能力威力 +20%（目前 +${upgrades.spellLv * 20}%）`,
      iconSvg: `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.2"><polygon points="32,8 39,25 56,32 39,39 32,56 25,39 8,32 25,25" fill="currentColor" fill-opacity="0.22"/><circle cx="32" cy="32" r="5" fill="currentColor"/></svg>`,
      maxLv: 5,
      baseCost: 45,
      stepCost: 30,
    },
  ];

  upgradeListEl.innerHTML = '';
  for (const def of defs) {
    const lv = upgrades[def.key];
    const isMax = lv >= def.maxLv;
    const cost = def.baseCost + lv * def.stepCost;
    const canAfford = !isMax && gold >= cost;

    const btn = document.createElement('button');
    btn.className = `choice-card icon-card${canAfford ? '' : ' disabled'}`;
    btn.innerHTML = `
      <div class="card-emblem gold-emblem">${def.iconSvg}</div>
      <div class="card-text">
        <div class="choice-name">${def.name} <span class="lv-badge">Lv.${lv}/${def.maxLv}</span></div>
        <div class="choice-desc">${def.desc}</div>
        <div class="choice-cost">${isMax ? 'MAX' : `${cost} G`}</div>
      </div>
    `;
    btn.addEventListener('click', () => {
      sfx.unlock();
      if (!canAfford) return;
      gold -= cost;
      upgrades[def.key]++;
      def.onBuy?.();
      sfx.playChargeReady();
      saveProgress();
      refreshBarUpgradeUI();
      showBanner(`${def.name} 升至 Lv.${upgrades[def.key]}`, 1.2);
    });
    upgradeListEl.appendChild(btn);
  }
}

function openBarModal(): void {
  openStationModal = 'bar';
  refreshBarUpgradeUI();
  barModal.classList.remove('hidden');
  overlay.classList.add('hidden');
  if (document.pointerLockElement) document.exitPointerLock();
}

function findNearestHubStation(): HubInteractable | null {
  let best: HubInteractable | null = null;
  let bestDist = Infinity;
  for (const st of hubView.stations) {
    const d = Math.hypot(player.x - st.x, player.z - st.z);
    if (d <= st.radius && d < bestDist) {
      bestDist = d;
      best = st;
    }
  }
  return best;
}

function resolvePlayerEnemyCollisions(): void {
  if (activeExecution) return;
  const pRad = PLAYER_CONFIG.radius;

  for (let iter = 0; iter < 2; iter++) {
    for (const enemy of enemies) {
      if (!enemy.isAlive) continue;
      if (player.y >= enemy.y + enemy.height - 0.35) continue;

      const dx = player.x - enemy.x;
      const dz = player.z - enemy.z;
      const minDist = pRad + enemy.radius + 0.04;
      const distSq = dx * dx + dz * dz;
      if (distSq >= minDist * minDist) continue;

      let nx = 0;
      let nz = 1;
      let dist = Math.sqrt(distSq);
      if (dist > 1e-5) {
        nx = dx / dist;
        nz = dz / dist;
      } else {
        dist = 0;
      }

      const overlap = minDist - dist;
      const playerShare = enemy.archetype === 'roller' ? 0.38 : 0.7;
      const enemyShare = 1 - playerShare;

      player.x += nx * overlap * playerShare;
      player.z += nz * overlap * playerShare;
      enemy.x -= nx * overlap * enemyShare;
      enemy.z -= nz * overlap * enemyShare;

      const vn = player.vx * nx + player.vz * nz;
      if (vn < 0) {
        player.vx -= vn * nx;
        player.vz -= vn * nz;
      }

      const eRes = world.resolveCircle(enemy.x, enemy.z, Math.max(0, enemy.y), enemy.radius, enemy.vx, enemy.vz);
      enemy.x = eRes.x;
      enemy.z = eRes.z;
    }
  }

  // 溫和的敵我／敵敵位置去重（防止多隻怪擠成一團疊在同一格導致尋路振盪失控）
  for (let i = 0; i < enemies.length; i++) {
    const a = enemies[i];
    if (!a.isAlive || a.isBeingExecuted) continue;
    for (let j = i + 1; j < enemies.length; j++) {
      const b = enemies[j];
      if (!b.isAlive || b.isBeingExecuted) continue;
      if (Math.abs(a.y - b.y) > 1.2) continue;
      const dx = a.x - b.x;
      const dz = a.z - b.z;
      const minDist = a.radius + b.radius + 0.14;
      const distSq = dx * dx + dz * dz;
      if (distSq >= minDist * minDist) continue;
      const dist = Math.sqrt(distSq);
      const nx = dist > 1e-4 ? dx / dist : (i % 2 === 0 ? 1 : -1);
      const nz = dist > 1e-4 ? dz / dist : 0;
      const push = (minDist - dist) * 0.42;
      a.x += nx * push;
      a.z += nz * push;
      b.x -= nx * push;
      b.z -= nz * push;
      const ra = world.resolveCircle(a.x, a.z, Math.max(0, a.y), a.radius, 0, 0);
      a.x = a.rangeConfinedMaxX !== null ? Math.min(a.rangeConfinedMaxX, ra.x) : ra.x;
      a.z = ra.z;
      const rb = world.resolveCircle(b.x, b.z, Math.max(0, b.y), b.radius, 0, 0);
      b.x = b.rangeConfinedMaxX !== null ? Math.min(b.rangeConfinedMaxX, rb.x) : rb.x;
      b.z = rb.z;
    }
  }

  const pRes = world.resolveCircle(player.x, player.z, player.y, pRad, player.vx, player.vz);
  player.x = pRes.x;
  player.z = pRes.z;
  player.vx = pRes.vx;
  player.vz = pRes.vz;
}

function recordKill(
  enemy: Enemy,
  dirX: number,
  dirZ: number,
  goldReward: number,
  style: ExecutionType | 'AOE' | 'NORMAL' = 'NORMAL',
): void {
  addGold(goldReward);
  stats.kills++;
  stats.streak++;
  if (stats.streak > stats.maxStreak) stats.maxStreak = stats.streak;
  entityView.spawnDeathShatter(enemy, dirX, dirZ, style);
}

function openRunSummary(victory = false): void {
  isGameOver = true;
  if (document.pointerLockElement) {
    document.exitPointerLock();
  }
  overlay.classList.add('hidden');
  summaryModal.classList.remove('hidden');
  saveProgress();
  summaryTitleEl.textContent = victory ? '試煉通關' : '戰鬥結算';
  summarySubtitleEl.textContent = `最高紀錄：第 ${bestStageCleared} 關`;

  const cards: [string, string][] = [
    ['擊殺', String(stats.kills)],
    ['處決', String(stats.executions)],
    ['反擊', String(stats.counters)],
    ['聯動', String(stats.spellCombos)],
    ['震地', String(stats.aoeSlams)],
    ['金幣', `${gold} G`],
  ];
  summaryStatsEl.innerHTML = cards
    .map(
      ([label, val]) =>
        `<div class="stat-card"><div class="stat-label">${label}</div><div class="stat-value">${val}</div></div>`,
    )
    .join('');
}

function handlePlayerDamaged(damage: number, fromX: number, fromZ: number): void {
  if (playerInvulnTimer > 0 || isGameOver || creativeGodMode) return;
  // 處決期間：周圍不滿 2 名其他敵人時享有安全處決無敵；超過 2 名時觸發圍攻突襲，承受 60% 破防磨血傷害
  if (activeExecution && !activeExecution.crowdAmbush) return;

  const actualDamage = activeExecution ? Math.max(4, Math.round(damage * 0.6)) : damage;
  shieldRegenDelay = 3.5;

  let remainingDamage = actualDamage;
  if (playerShield > 0) {
    const absorbed = Math.min(playerShield, remainingDamage);
    playerShield = Math.max(0, playerShield - absorbed);
    remainingDamage -= absorbed;
    if (remainingDamage <= 0) {
      sfx.playWallClank();
      damageFlashAlpha = 0.25;
      playerInvulnTimer = 0.42;
      feel.addShake(0.14);
      return;
    }
  }

  playerHp = Math.max(0, playerHp - remainingDamage);
  playerInvulnTimer = activeExecution ? 0.72 : 0.65;
  damageFlashAlpha = 0.92;
  feel.addShake(activeExecution ? 0.3 : 0.24);
  sfx.playMeatHit(false, 0.25);

  if (!activeExecution) {
    const dx = player.x - fromX;
    const dz = player.z - fromZ;
    const dist = Math.hypot(dx, dz) || 1;
    player.vx += (dx / dist) * 5.0;
    player.vz += (dz / dist) * 5.0;
  } else {
    showBanner(`處決時遭到圍攻 (-${actualDamage} HP)`, 0.9);
  }

  if (playerHp <= 0) {
    if (sceneMode === 'hub') {
      playerHp = getMaxPlayerHp();
      showBanner('靶場演習保護：生命值已自動回滿', 1.3);
      return;
    }
    activeExecution?.target.clearExecutionFlags();
    activeExecution = null;
    openRunSummary(false);
  }
}

function handleEliteActionEvent(evt: EliteActionEvent): void {
  if (evt.kind === 'wall_cling') {
    spawnSparks(evt.x, evt.y, evt.z, 0xf97316);
    sfx.playWallClank();
    feel.addShake(0.1);
  } else if (evt.kind === 'wall_kick') {
    spawnSparks(evt.x, evt.y, evt.z, 0xfef08a);
    shockwaveRings.push({
      x: evt.x,
      y: evt.y,
      z: evt.z,
      maxRadius: 2.6,
      age: 0,
      duration: 0.28,
      color: 0xef4444,
    });
    sfx.playWhoosh(true, 1.0);
    feel.addShake(0.16);
    showBanner('變異體蹬牆飛撲！', 0.95);
  } else if (evt.kind === 'leap_launch') {
    shockwaveRings.push({
      x: evt.x,
      y: 0.08,
      z: evt.z,
      maxRadius: 2.2,
      age: 0,
      duration: 0.25,
      color: 0x84cc16,
    });
    sfx.playWhoosh(true, 0.8);
  } else if (evt.kind === 'leap_land') {
    shockwaveRings.push(
      {
        x: evt.x,
        y: 0.08,
        z: evt.z,
        maxRadius: 4.0,
        age: 0,
        duration: 0.34,
        color: 0xef4444,
      },
      {
        x: evt.x,
        y: 0.14,
        z: evt.z,
        maxRadius: 2.4,
        age: 0,
        duration: 0.22,
        color: 0xf97316,
      },
    );
    spawnSparks(evt.x, 0.2, evt.z, 0xf97316);
    sfx.playAoESlam();
    feel.addShake(0.28);
  }
}


// 讀取本地存檔後進入整備室（出生於圓形甦醒艙內）
loadProgress();
enterHubRoom();

const input = new InputManager(renderer.webgl.domElement, (locked) => {
  if (!isGameOver && openStationModal === 'none') {
    overlay.classList.toggle('hidden', locked);
  }
});

resumeBtn.addEventListener('click', () => {
  sfx.unlock();
  input.requestLock();
});

pauseHubBtn.addEventListener('click', () => {
  sfx.unlock();
  enterHubRoom();
  input.requestLock();
});

returnHubBtn.addEventListener('click', () => {
  sfx.unlock();
  playerHp = getMaxPlayerHp();
  enterHubRoom();
  input.requestLock();
});

restartBtn.addEventListener('click', () => {
  sfx.unlock();
  playerHp = getMaxPlayerHp();
  enterCombatArena(currentRoomId, 1);
  input.requestLock();
});

pickWarhammerBtn.addEventListener('click', () => {
  currentWeaponId = 'warhammer';
  comboStep = 0;
  sfx.playChargeReady();
  refreshArmoryUI();
});
pickAxeBtn.addEventListener('click', () => {
  currentWeaponId = 'axe';
  comboStep = 0;
  sfx.playChargeReady();
  refreshArmoryUI();
});
pickBoltsBtn.addEventListener('click', () => {
  activeSpell = 'snap_bolts';
  sfx.playSnap();
  refreshArmoryUI();
});
pickLightningBtn.addEventListener('click', () => {
  activeSpell = 'chain_lightning';
  sfx.playLightning(false);
  refreshArmoryUI();
});

closeArmoryBtn.addEventListener('click', () => {
  closeAllStationModals();
  input.requestLock();
});
closeBarBtn.addEventListener('click', () => {
  closeAllStationModals();
  input.requestLock();
});

deployRandomRunBtn.addEventListener('click', () => {
  sfx.unlock();
  queuedDeployRoomId = 'random';
  hubGateTargetOpen = true;
  sfx.playChargeReady();
  closeAllStationModals();
  input.requestLock();
  showBanner('隨機房間推進已就緒，穿過北門出擊', 1.8);
});

closeGateBtn.addEventListener('click', () => {
  closeAllStationModals();
  input.requestLock();
});

pauseSkillsBtn.addEventListener('click', () => {
  sfx.unlock();
  openSkillsModal();
});
barOpenSkillsBtn.addEventListener('click', () => {
  sfx.unlock();
  openSkillsModal();
});
closeSkillsBtn.addEventListener('click', () => {
  closeAllStationModals();
  input.requestLock();
});

toggleCreativeBtn.addEventListener('click', () => {
  sfx.unlock();
  creativeMode = !creativeMode;
  if (!creativeMode) {
    creativeInfiniteEnergy = false;
    creativeGodMode = false;
  }
  sfx.playChargeReady();
  refreshSkillsUI();
});
creativeMaxBtn.addEventListener('click', () => {
  sfx.unlock();
  for (const n of SKILL_TREE_NODES) {
    skillLevels[n.id] = n.maxLevel;
  }
  syncBoltSlotsCapacity();
  voltEnergy = getSpellStats().voltMaxEnergy;
  sfx.playLightning(true);
  refreshSkillsUI();
  showBanner('創造模式：全部魔法技能已升至滿級', 1.4);
});
creativeResetBtn.addEventListener('click', () => {
  sfx.unlock();
  for (const n of SKILL_TREE_NODES) {
    skillLevels[n.id] = 0;
  }
  syncBoltSlotsCapacity();
  voltEnergy = Math.min(voltEnergy, getSpellStats().voltMaxEnergy);
  sfx.playSnap();
  refreshSkillsUI();
});
creativeEnergyBtn.addEventListener('click', () => {
  sfx.unlock();
  creativeInfiniteEnergy = !creativeInfiniteEnergy;
  if (creativeInfiniteEnergy) voltEnergy = getSpellStats().voltMaxEnergy;
  refreshSkillsUI();
});
creativeGodBtn.addEventListener('click', () => {
  sfx.unlock();
  creativeGodMode = !creativeGodMode;
  refreshSkillsUI();
});
creativeGoldBtn.addEventListener('click', () => {
  sfx.unlock();
  gold += 500;
  saveProgress();
  sfx.playChargeReady();
  refreshSkillsUI();
});

creativeCardBtn.addEventListener('click', () => {
  sfx.unlock();
  const picked = FIELD_CARD_POOL[Math.floor(Math.random() * FIELD_CARD_POOL.length)];
  if (picked === 'reaper_scythe') {
    reaperScytheTimer = FIELD_CARDS.reaper_scythe.duration;
    showBanner('創造模式：死神鐮刀變身啟動（14 秒）', 1.6);
  } else {
    heldFieldCard = picked;
    showBanner(`創造模式：獲得【${FIELD_CARDS[picked].name}】按 G 施放`, 1.6);
  }
  sfx.playChargeReady();
  closeAllStationModals();
  input.requestLock();
});

resetSaveBtn.addEventListener('click', () => {
  localStorage.removeItem(SAVE_STORAGE_KEY);
  gold = 60;
  upgrades.meleeLv = 0;
  upgrades.hpLv = 0;
  upgrades.chargeLv = 0;
  upgrades.spellLv = 0;
  for (const n of SKILL_TREE_NODES) skillLevels[n.id] = 0;
  bestStageCleared = 0;
  playerHp = getMaxPlayerHp();
  resetRunBoonsAndCards();
  enterHubRoom();
  showBanner('存檔已重置回初始狀態', 1.6);
});

rangeLv1Btn.addEventListener('click', () => {
  rangeLevel = 1;
  refreshRangeUI();
});
rangeLv2Btn.addEventListener('click', () => {
  rangeLevel = 2;
  refreshRangeUI();
});
rangeLv3Btn.addEventListener('click', () => {
  rangeLevel = 3;
  refreshRangeUI();
});
rangeModeDummyBtn.addEventListener('click', () => {
  rangeDummyMode = true;
  refreshRangeUI();
});
rangeModeLiveBtn.addEventListener('click', () => {
  rangeDummyMode = false;
  refreshRangeUI();
});
rangeSquadStdBtn.addEventListener('click', () => {
  rangeSquad = 'std';
  refreshRangeUI();
});
rangeSquadEliteBtn.addEventListener('click', () => {
  rangeSquad = 'elite';
  refreshRangeUI();
});
rangeSquadFullBtn.addEventListener('click', () => {
  rangeSquad = 'full';
  refreshRangeUI();
});
rangeRespawnBtn.addEventListener('click', () => {
  sfx.unlock();
  spawnTrainingRangeEnemies();
  sfx.playChargeReady();
  closeAllStationModals();
  input.requestLock();
  showBanner(`靶場已刷新：Lv.${rangeLevel}・${rangeDummyMode ? '木樁測傷' : '實戰演練'}`, 1.5);
});
closeRangeBtn.addEventListener('click', () => {
  closeAllStationModals();
  input.requestLock();
});

function beginAttackWindup(kind: AttackKind, chargeRatio = 0): void {
  const weapon = WEAPONS[currentWeaponId];
  const spec = weapon[kind];

  currentAttackKind = kind;
  currentChargeRatio = chargeRatio;

  if (kind === 'heavy') {
    currentSwingPattern = 'OVERHEAD_SLAM';
    heavyAoeCooldown = spec.aoeCooldown;
  } else {
    const combo = weapon.lightCombo;
    currentSwingPattern = combo[comboStep % combo.length];
    comboStep = (comboStep + 1) % combo.length;
    comboResetTimer = 1.25;
  }

  heavySlamTriggered = false;
  activeSwingHitIds.clear();

  const pSpec = SWING_PATTERNS[currentSwingPattern];

  if (kind === 'light' && chargeRatio > 0.05) {
    enterActiveSwing();
    return;
  }

  meleePhase = 'WINDUP';
  phaseDuration = spec.windup;
  phaseTimer = spec.windup;

  if (kind === 'light') {
    if (currentWeaponId === 'warhammer') {
      if (currentSwingPattern === 'FLIP_UPPERCUT') {
        feel.addKick(-0.045, -0.04, -0.025);
      } else {
        feel.addKick(-0.02, -pSpec.slashDir * 0.042, -pSpec.slashDir * 0.032);
      }
      feel.addFovPunch(-3.0);
    } else {
      feel.addKick(0, -pSpec.slashDir * 0.02);
    }
  } else {
    feel.addKick(0.065, 0);
    if (currentWeaponId === 'warhammer') feel.addFovPunch(-4.0);
  }
}

function enterActiveSwing(): void {
  const spec = WEAPONS[currentWeaponId][currentAttackKind];
  const pSpec = SWING_PATTERNS[currentSwingPattern];
  const { fx: flatFx, fz: flatFz } = getCameraForward(player.yaw, 0);
  const flatLen = Math.hypot(flatFx, flatFz) || 1;
  const fwdX = flatFx / flatLen;
  const fwdZ = flatFz / flatLen;

  meleePhase = 'ACTIVE';
  phaseDuration = spec.active;
  phaseTimer = spec.active;

  sfx.playWhoosh(currentWeaponId === 'warhammer' || currentAttackKind === 'heavy', currentChargeRatio);

  if (reaperScytheTimer > 0) {
    const swId = ++scytheWaveSeq;
    scytheWaveHitMap.set(swId, new Set<string>());
    scytheWaves.push({
      id: swId,
      x: player.x + fwdX * 1.15,
      y: player.y + 1.18,
      z: player.z + fwdZ * 1.15,
      vx: fwdX * 25.0,
      vz: fwdZ * 25.0,
      yaw: player.yaw,
      spin: 0,
      radius: 2.35,
      life: 1.15,
    });
    sfx.playBoltFire(true);
    feel.addShake(0.14);
  }

  if (currentWeaponId === 'warhammer' || reaperScytheTimer > 0 || currentChargeRatio > 0.45) {
    slashArcs.push({
      x: player.x + fwdX * 0.48,
      y: player.y + 1.25,
      z: player.z + fwdZ * 0.48,
      yaw: player.yaw,
      dir: pSpec.slashDir,
      tiltZ: pSpec.slashTiltZ,
      vertical: currentSwingPattern === 'OVERHEAD_SLAM',
      upward: currentSwingPattern === 'FLIP_UPPERCUT',
      radius: (currentSwingPattern === 'SWEEP_R2L' ? 2.45 : 2.18) + currentChargeRatio * 0.42,
      age: 0,
      duration: 0.25,
    });
  }

  if (currentSwingPattern === 'FLIP_UPPERCUT') {
    feel.addKick(0.07, 0.04, 0.025);
    feel.addFovPunch(4.5 + currentChargeRatio * 3.0);
    feel.addShake(0.08 + currentChargeRatio * 0.08);
  } else if (currentAttackKind === 'light') {
    feel.addKick(
      -0.02,
      pSpec.slashDir * (0.085 + currentChargeRatio * 0.05),
      pSpec.slashDir * (0.07 + currentChargeRatio * 0.04),
    );
    feel.addFovPunch(4.5 + currentChargeRatio * 3.5);
    feel.addShake(0.09 + currentChargeRatio * 0.1);
  } else {
    feel.addKick(-0.07, 0);
    feel.addFovPunch(5.5);
  }
}

function triggerHeavyAoEShockwave(fwdX: number, fwdZ: number): void {
  const spec = WEAPONS[currentWeaponId].heavy;
  const centerX = player.x + fwdX * 1.95;
  const centerZ = player.z + fwdZ * 1.95;

  stats.aoeSlams++;
  sfx.playAoESlam();
  feel.addShake(currentWeaponId === 'warhammer' ? 0.44 : 0.24);
  feel.addKick(-0.095, 0);
  feel.addFovPunch(6.5);

  shockwaveRings.push(
    {
      x: centerX,
      y: 0.08,
      z: centerZ,
      maxRadius: spec.aoeRadius,
      age: 0,
      duration: 0.34,
      color: 0xfef08a,
    },
    {
      x: centerX,
      y: 0.14,
      z: centerZ,
      maxRadius: spec.aoeRadius * 0.72,
      age: 0,
      duration: 0.24,
      color: 0xf97316,
    },
  );
  spawnSparks(centerX, 0.15, centerZ, 0xfde047);

  let hitCount = 0;
  let counteredAny = false;
  let execAny = false;

  for (const enemy of enemies) {
    if (!enemy.isAlive || activeSwingHitIds.has(enemy.id)) continue;
    const dx = enemy.x - centerX;
    const dz = enemy.z - centerZ;
    const dist = Math.hypot(dx, dz);
    if (dist > spec.aoeRadius + enemy.radius) continue;

    activeSwingHitIds.add(enemy.id);
    hitCount++;
    const pushLen = Math.max(0.1, dist);
    const nx = dx / pushLen;
    const nz = dz / pushLen;
    const falloff = 1 - Math.min(0.45, (dist / spec.aoeRadius) * 0.45);
    const dmg = Math.round(spec.aoeDamage * falloff * getMeleeDmgMult());
    stats.damageDealt += dmg;

    const hadShield = enemy.hasShield && enemy.shieldIntact;
    const res = enemy.applyDamage(
      dmg,
      spec.aoeStagger,
      nx * spec.aoeKnockback,
      nz * spec.aoeKnockback,
      0.65,
      true,
      spec.aoeKnockUp,
      player.x,
      player.z,
      'physical',
    );

    if (hadShield && !enemy.shieldIntact) {
      entityView.spawnShieldShatter(enemy.x, enemy.y + 1.2, enemy.z, nx, nz);
    } else {
      entityView.spawnHitBurst(enemy.x, enemy.y + 1.1, enemy.z, nx, nz, true);
    }

    if (res.interruptedEvolution) {
      gold += 25;
      sfx.playCounter();
      showBanner('打斷突變進化！+25G', 1.4);
    }
    if (res.countered) {
      counteredAny = true;
      stats.counters++;
    }
    if (res.becameExecutable) execAny = true;
    if (res.killed) {
      recordKill(enemy, nx, nz, enemy.archetype === 'roller' ? 8 : 18, 'AOE');
    }
  }

  if (counteredAny) {
    sfx.playCounter();
    feel.triggerHitstop(0.14);
    showBanner(execAny ? '反擊震地！按 [E] 處決' : '反擊破防！', 1.2);
  } else if (execAny) {
    feel.triggerHitstop(0.09);
    feel.triggerHitmarker(0.2);
    showBanner('重擊破防 — 按 [E] 處決', 1.1);
  } else if (hitCount > 0) {
    feel.triggerHitstop(0.08);
    feel.triggerHitmarker(0.2);
    if (hitCount >= 2) {
      showBanner(`震地擊飛 ×${hitCount}`, 1.05);
    }
  }
}

function findExecutableTarget(fx: number, fz: number): Enemy | null {
  let best: Enemy | null = null;
  let bestDist = 3.2;

  for (const e of enemies) {
    if (!e.isExecutable) continue;
    const dx = e.x - player.x;
    const dz = e.z - player.z;
    const dist = Math.hypot(dx, dz);
    if (dist > (e.isElite ? bestDist + 0.65 : bestDist) || dist < 0.01) continue;

    const dot = (dx * fx + dz * fz) / dist;
    if (dot < 0.48) continue;

    bestDist = dist;
    best = e;
  }
  return best;
}

function lerpAngleShort(a: number, b: number, t: number): number {
  let diff = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return a + diff * t;
}

function countCrowdingEnemies(exclude: Enemy, radius = 6.2): number {
  let count = 0;
  for (const e of enemies) {
    if (e === exclude || !e.isAlive || !e.isAlerted) continue;
    if (Math.hypot(e.x - player.x, e.z - player.z) <= radius) {
      count++;
    }
  }
  return count;
}

function startExecution(target: Enemy): void {
  const ctx = contextResolver.resolveExecutionContext(player, target, world);
  const spec = EXECUTION_SPECS[ctx.type];

  const dx = target.x - player.x;
  const dz = target.z - player.z;
  const dist = Math.hypot(dx, dz) || 1;
  const dirX = dx / dist;
  const dirZ = dz / dist;

  // 將玩家平滑移動至最佳觀賞距離，同時確保目標點不會穿牆
  const desiredDist = target.isElite ? spec.idealDist + 0.55 : spec.idealDist;
  const rawEndX = target.x - dirX * desiredDist;
  const rawEndZ = target.z - dirZ * desiredDist;
  const safePos = world.resolveCircle(rawEndX, rawEndZ, player.y, PLAYER_CONFIG.radius, 0, 0);

  const targetYaw = Math.atan2(-dirX, -dirZ);
  // 若非背部處決，讓敵人面向玩家呈現最清楚的正面演出張力
  if (ctx.type !== 'BACK') {
    target.facingYaw = Math.atan2(dirX, dirZ);
  } else {
    target.facingYaw = Math.atan2(-dirX, -dirZ);
  }

  target.beginExecutionSequence(ctx.type, ctx.wallSide);
  const crowdAmbush = countCrowdingEnemies(target, 6.2) >= 2;

  activeExecution = {
    target,
    type: ctx.type,
    wallNormal: ctx.wallNormal,
    wallSide: ctx.wallSide,
    timer: 0,
    duration: spec.duration,
    startX: player.x,
    startZ: player.z,
    endX: safePos.x,
    endZ: safePos.z,
    startYaw: player.yaw,
    targetYaw,
    startPitch: player.pitch,
    beat1Done: false,
    beat2Done: false,
    corpseSwapped: false,
    windupFovPulled: false,
    crowdAmbush,
  };

  meleePhase = 'IDLE';
  isHoldingForCharge = false;
  currentChargeRatio = 0;
  player.vx = 0;
  player.vz = 0;
  sfx.playWhoosh(true, 0.8);

  if (crowdAmbush) {
    showBanner('周圍敵人過多，處決有被偷襲風險！', 0.95);
  }
}

/** 處決第一段打擊（斷腿下跪 / 砸腳趾 / 左劈四肢著地 / 砸後腿趴地 / 頭撞牆壁） */
function triggerExecutionBeat1(exec: ActiveExecution): void {
  const target = exec.target;
  const dx = target.x - player.x;
  const dz = target.z - player.z;
  const len = Math.hypot(dx, dz) || 1;
  const fwdX = dx / len;
  const fwdZ = dz / len;
  const rightX = -fwdZ;
  const rightZ = fwdX;

  target.hitFlashTimer = 0.16;
  target.execStaggerRecoil = 1.0;
  sfx.playBoneCrunch();
  feel.triggerHitstop(0.11);
  feel.addShake(0.40);
  feel.addFovPunch(5.5);
  feel.triggerHitmarker(0.2);
  goreFlashAlpha = Math.max(goreFlashAlpha, 0.32);

  if (exec.type === 'FRONT') {
    // 正面胸腔：第一擊橫掃直接把雙腿砸斷飛出，敵方跪倒在殘肢上
    target.execLegsSevered = true;
    entityView.spawnSeveredPart(
      'leg',
      target.x - rightX * 0.22,
      0.55,
      target.z - rightZ * 0.22,
      -rightX * 7.8 + fwdX * 2.5,
      4.2,
      -rightZ * 7.8 + fwdZ * 2.5,
      target.hasShield,
    );
    entityView.spawnSeveredPart(
      'leg',
      target.x + rightX * 0.18,
      0.55,
      target.z + rightZ * 0.18,
      -rightX * 5.6 + fwdX * 4.2,
      5.1,
      -rightZ * 5.6 + fwdZ * 4.2,
      target.hasShield,
    );
    entityView.spawnBloodFountain(target.x, 0.55, target.z, -rightX, 0.35, -rightZ, 30, 5.8, 0.95);
    feel.addKick(-0.08, 0.1, 0.08);
  } else if (exec.type === 'LEG') {
    // 腿部：往腳趾重砸，痛得彎腰前傾
    entityView.spawnBloodFountain(target.x, 0.22, target.z, fwdX, 0.6, fwdZ, 24, 5.0, 0.8);
    shockwaveRings.push({
      x: target.x,
      y: 0.06,
      z: target.z,
      maxRadius: 1.9,
      age: 0,
      duration: 0.24,
      color: 0xdc2626,
    });
    feel.addKick(-0.12, -0.06, 0);
  } else if (exec.type === 'HEAD') {
    // 頭部：猛烈往左劈倒，敵方四肢著地呈現下跪趴姿
    target.execOnAllFours = true;
    entityView.spawnBloodFountain(target.x, 1.35, target.z, -rightX, 0.3, -rightZ, 28, 5.5, 0.9);
    feel.addKick(-0.06, 0.12, 0.09);
  } else if (exec.type === 'BACK') {
    // 背部：砸斷後腿令對方四肢著地呈下跪姿態
    target.execOnAllFours = true;
    entityView.spawnBloodFountain(target.x, 0.6, target.z, fwdX, 0.35, fwdZ, 26, 5.2, 0.88);
    feel.addKick(-0.09, -0.08, 0);
  } else if (exec.type === 'WALL') {
    // 靠牆：第一下重擊將頭部死死壓撞在牆面上爆出血印
    const wn = exec.wallNormal;
    if (wn) {
      entityView.spawnWallBloodDecal(target.x - wn.nx * 0.42, 1.55, target.z - wn.nz * 0.42, wn.nx, wn.nz, 1.15);
      entityView.spawnBloodFountain(target.x, 1.55, target.z, wn.nx, 0.35, wn.nz, 30, 5.5, 0.95);
    } else {
      entityView.spawnBloodFountain(target.x, 1.55, target.z, -fwdX, 0.35, -fwdZ, 28, 5.5, 0.95);
    }
    spawnSparks(target.x, 1.55, target.z, 0xfbbf24);
    const wDir1 = exec.wallSide === 1 ? -1 : 1;
    feel.addKick(0.05, wDir1 * 0.14, wDir1 * 0.1);
  } else {
    // 靠桌：壓倒上桌
    target.execOnAllFours = true;
    entityView.spawnBloodFountain(target.x, 1.15, target.z, fwdX, 0.4, fwdZ, 24, 5.0, 0.85);
    feel.addKick(-0.08, 0.08, 0);
  }
}

/** 處決第二段終結（頭顱砸入胸腔 / 上挑飛頭 / 頭顱砸碎 / 橫掃擊飛 / 撞牆爆頭） */
function triggerExecutionBeat2(exec: ActiveExecution): void {
  const target = exec.target;
  const spec = EXECUTION_SPECS[exec.type];
  const dx = target.x - player.x;
  const dz = target.z - player.z;
  const len = Math.hypot(dx, dz) || 1;
  const fwdX = dx / len;
  const fwdZ = dz / len;
  const rightX = -fwdZ;
  const rightZ = fwdX;

  sfx.playGoreSplash();
  feel.triggerHitstop(spec.hitstop);
  feel.addShake(spec.shake);
  feel.addFovPunch(spec.fovPunch);
  feel.triggerHitmarker(0.28);
  goreFlashAlpha = 0.88;

  if (exec.type === 'FRONT') {
    // 雙手蓄力下砸：直接將頭顱壓進胸腔並從頸腔噴出高壓血漿柱！
    target.execHeadCrushed = true;
    entityView.spawnBloodFountain(target.x, 1.05, target.z, 0, 1.0, 0, 54, 7.6, 1.28);
    shockwaveRings.push({
      x: target.x,
      y: 0.08,
      z: target.z,
      maxRadius: 3.4,
      age: 0,
      duration: 0.32,
      color: 0xdc2626,
    });
    feel.addKick(-0.18, 0.05, 0);
  } else if (exec.type === 'LEG') {
    // 爆發上挑：直接把敵方整顆頭顱砸飛上天，頸部噴出沖天血泉！
    target.execHeadSevered = true;
    entityView.spawnSeveredPart(
      'head',
      target.x,
      1.55,
      target.z,
      fwdX * 9.5 + (Math.random() - 0.5) * 3.0,
      11.5,
      fwdZ * 9.5 + (Math.random() - 0.5) * 3.0,
      target.hasShield,
    );
    entityView.spawnBloodFountain(target.x, 1.48, target.z, fwdX * 0.3, 1.25, fwdZ * 0.3, 52, 6.2, 1.32);
    feel.addKick(0.2, 0.1, 0.06);
  } else if (exec.type === 'HEAD') {
    // 垂直重砸四肢著地的頭部：頭顱當場粉碎爆成漫天血霧與碎塊！
    target.execHeadSevered = true;
    entityView.spawnBloodFountain(target.x, 0.68, target.z, 0, 0.85, 0, 58, 8.2, 1.3);
    shockwaveRings.push({
      x: target.x,
      y: 0.08,
      z: target.z,
      maxRadius: 3.2,
      age: 0,
      duration: 0.3,
      color: 0xef4444,
    });
    feel.addKick(-0.18, -0.06, 0);
  } else if (exec.type === 'BACK') {
    // 170° 全壘打橫掃：將整具敵人軀體直接擊飛橫越半個場地（撞牆還會爆血印！）
    const launchVx = (fwdX * 0.82 - rightX * 0.58) * 23.0;
    const launchVz = (fwdZ * 0.82 - rightZ * 0.58) * 23.0;
    entityView.spawnSeveredPart(
      'body',
      target.x,
      0.95,
      target.z,
      launchVx,
      6.8,
      launchVz,
      target.hasShield,
    );
    entityView.spawnBloodFountain(target.x, 0.9, target.z, -rightX, 0.5, -rightZ, 50, 7.5, 1.25);
    slashArcs.push({
      x: player.x + fwdX * 0.5,
      y: player.y + 1.0,
      z: player.z + fwdZ * 0.5,
      yaw: player.yaw,
      dir: 1,
      tiltZ: 0.08,
      vertical: false,
      upward: false,
      radius: 2.8,
      age: 0,
      duration: 0.28,
    });
    feel.addKick(0.05, 0.18, 0.16);
  } else if (exec.type === 'WALL') {
    // 靠牆二段碾碎：頭顱在牆壁上徹底爆碎，留下巨幅牆面血漿噴濺！
    target.execHeadSevered = true;
    const wn = exec.wallNormal;
    if (wn) {
      entityView.spawnWallBloodDecal(target.x - wn.nx * 0.42, 1.55, target.z - wn.nz * 0.42, wn.nx, wn.nz, 1.85);
      entityView.spawnBloodFountain(target.x, 1.55, target.z, wn.nx, 0.5, wn.nz, 56, 7.6, 1.3);
    } else {
      entityView.spawnBloodFountain(target.x, 1.55, target.z, -fwdX, 0.5, -fwdZ, 56, 7.6, 1.3);
    }
    spawnSparks(target.x, 1.55, target.z, 0xfde047);
    const wDir2 = exec.wallSide === 1 ? -1 : 1;
    feel.addKick(0.08, wDir2 * 0.18, wDir2 * 0.12);
  } else {
    target.execHeadSevered = true;
    entityView.spawnBloodFountain(target.x, 1.15, target.z, 0, 0.9, 0, 50, 7.2, 1.2);
    feel.addKick(-0.16, 0, 0);
  }

  // 結算擊殺、回血與金幣
  stats.executions++;
  const bonusGold = target.isElite ? spec.goldBonus + 50 : spec.goldBonus;
  const bonusHeal = target.isElite ? spec.healAmount + 12 : spec.healAmount;
  gold += bonusGold;
  stats.kills++;
  stats.streak++;
  if (stats.streak > stats.maxStreak) stats.maxStreak = stats.streak;

  // BACK 全壘打已將完整軀體轟飛，立刻隱藏原敵人；
  // 其餘 5 種處決先保留「頭壓進胸腔／無頭狀態」在錘面底下被碾壓 0.14s，等收錘瞬間再無縫切換成完整倒地殘屍（絕不原地爆炸！）
  if (exec.type === 'BACK') {
    exec.corpseSwapped = true;
    target.kill();
  }

  // 終結威懾衝擊波（若有「血肉共振處決」詞條，升級為 7.5m 血壓爆破並補滿雷霆電能！）
  const detStacks = getBoonCount('execution_detonate');
  const shockRad = detStacks > 0 ? 7.5 : 4.2;
  if (detStacks > 0) {
    voltEnergy = getSpellStats().voltMaxEnergy;
    shockwaveRings.push({
      x: player.x,
      y: 0.14,
      z: player.z,
      maxRadius: shockRad,
      age: 0,
      duration: 0.36,
      color: 0xef4444,
    });
    sfx.playAoESlam();
  }
  for (const other of enemies) {
    if (!other.isAlive) continue;
    const odx = other.x - player.x;
    const odz = other.z - player.z;
    const od = Math.hypot(odx, odz);
    if (od > 0.05 && od <= shockRad) {
      const nx = odx / od;
      const nz = odz / od;
      if (detStacks > 0) {
        const res = other.applyDamage(65 * detStacks, 90, nx * 13.0, nz * 13.0, 1.3, true, 3.8, player.x, player.z, 'physical');
        entityView.spawnHitBurst(other.x, other.y + 1.2, other.z, nx, nz, true);
        if (res.killed) recordKill(other, nx, nz, other.archetype === 'roller' ? 8 : 15, 'AOE');
      } else {
        other.vx += nx * 8.5;
        other.vz += nz * 8.5;
        other.stunTimer = Math.max(other.stunTimer, 0.65);
        other.stunKind = 'physical';
        other.state = 'STUNNED';
      }
    }
  }

  playerHp = Math.min(getMaxPlayerHp() + 30, Math.max(playerHp, Math.min(getMaxPlayerHp(), playerHp + bonusHeal)));
  showBanner(`${spec.label}  +${bonusGold}G  +${bonusHeal}HP`, 1.55);
}

type ImpactOutcome = 'NONE' | 'HIT' | 'CLANK';

function checkActiveMeleeImpact(activeProgress: number): ImpactOutcome {
  const spec = WEAPONS[currentWeaponId][currentAttackKind];
  const pSpec = SWING_PATTERNS[currentSwingPattern];

  const { fx, fz } = getCameraForward(player.yaw, 0);
  const flatLen = Math.hypot(fx, fz) || 1;
  const dirX = fx / flatLen;
  const dirZ = fz / flatLen;
  const rightX = -dirZ;
  const rightZ = dirX;

  if (currentAttackKind === 'heavy' && activeProgress < 0.34) {
    return 'NONE';
  }

  const whip = 1 - Math.pow(1 - activeProgress, 3.4);
  const sweepAngle = pSpec.slashDir * (pSpec.maxSweepRad - pSpec.maxSweepRad * 2 * whip);

  const cosA = Math.cos(sweepAngle);
  const sinA = Math.sin(sweepAngle);
  const headDirX = dirX * cosA + rightX * sinA;
  const headDirZ = dirZ * cosA + rightZ * sinA;
  let headDirY = 0;
  if (currentSwingPattern === 'DIAG_DOWN_L2R' || currentSwingPattern === 'DIAG_DOWN_R2L') {
    headDirY = 0.42 - whip * 0.84;
  } else if (currentSwingPattern === 'FLIP_UPPERCUT') {
    headDirY = -0.48 + whip * 0.96;
  } else if (currentSwingPattern === 'OVERHEAD_SLAM') {
    headDirY = 0.4 - whip * 0.8;
  }

  const wallProbeReach = spec.range * pSpec.wallReachFactor;
  const wallHit = world.raycastHardStructure(
    player.x,
    player.y + 1.35,
    player.z,
    headDirX,
    headDirY,
    headDirZ,
    wallProbeReach,
    0.16,
  );

  const angleWindow = currentWeaponId === 'warhammer' ? 0.46 : 0.48;
  let closestEnemy: Enemy | null = null;
  let closestEnemyDist = Infinity;

  for (const enemy of enemies) {
    if (!enemy.isAlive || activeSwingHitIds.has(enemy.id)) continue;
    const dx = enemy.x - player.x;
    const dz = enemy.z - player.z;
    const dist = Math.hypot(dx, dz);
    if (dist > spec.range + enemy.radius) continue;
    if (sceneMode === 'arena' && !navGrid.hasClearLine(player.x, player.z, enemy.x, enemy.z, 1.5)) continue;

    const fwdProj = (dx * dirX + dz * dirZ) / Math.max(0.01, dist);
    if (fwdProj < spec.arcCos) continue;

    if (currentAttackKind === 'light') {
      const sideProj = (dx * rightX + dz * rightZ) / Math.max(0.01, dist);
      const enemyAngle = Math.atan2(sideProj, fwdProj);
      const effectiveWindow = dist < 1.35 ? 0.9 : angleWindow;
      if (Math.abs(enemyAngle - sweepAngle) > effectiveWindow) continue;
    }

    if (dist < closestEnemyDist) {
      closestEnemyDist = dist;
      closestEnemy = enemy;
    }
  }

  if (wallHit && (!closestEnemy || wallHit.dist < closestEnemyDist - 0.12)) {
    spawnSparks(wallHit.x, wallHit.y, wallHit.z, 0xfbbf24);
    shockwaveRings.push({
      x: wallHit.x,
      y: wallHit.y,
      z: wallHit.z,
      maxRadius: 1.15,
      age: 0,
      duration: 0.18,
      color: 0xfde047,
    });
    sfx.playWallClank();
    feel.triggerHitstop(0.085);
    feel.addShake(0.28);
    feel.addKick(0.04, -pSpec.slashDir * 0.085, -pSpec.slashDir * 0.055);
    showBanner('敲到硬物反彈！', 0.72);
    return 'CLANK';
  }

  if (!closestEnemy) return 'NONE';

  const isChargedBlow = currentAttackKind === 'light' && currentChargeRatio >= 0.45;
  const dmgChargeMult = 1 + (spec.chargeDamageMult - 1) * currentChargeRatio;
  const stagChargeMult = 1 + (spec.chargeStaggerMult - 1) * currentChargeRatio;
  const kbChargeMult = 1 + (spec.chargeKnockbackMult - 1) * currentChargeRatio;
  const forceGuardBreak = spec.guardBreak || currentChargeRatio >= 0.55;

  const targetsToHit: Enemy[] = spec.ignoreRecoil
    ? enemies.filter((e) => {
        if (!e.isAlive || activeSwingHitIds.has(e.id)) return false;
        const dx = e.x - player.x;
        const dz = e.z - player.z;
        const dist = Math.hypot(dx, dz);
        if (dist > spec.range + e.radius) return false;
        if (sceneMode === 'arena' && !navGrid.hasClearLine(player.x, player.z, e.x, e.z, 1.5)) return false;
        const fwdProj = (dx * dirX + dz * dirZ) / Math.max(0.01, dist);
        return fwdProj >= spec.arcCos;
      })
    : [closestEnemy];

  let blockedByShield = false;
  let counteredAny = false;
  let execAny = false;
  let shatteredShield = false;
  currentCleaveDepth = 0.55;

  for (const enemy of targetsToHit) {
    activeSwingHitIds.add(enemy.id);
    const dx = enemy.x - player.x;
    const dz = enemy.z - player.z;
    const dist = Math.max(0.1, Math.hypot(dx, dz));
    const nx = dx / dist;
    const nz = dz / dist;

    // 判定真實擊中軀幹部位（腿部深砸 / 頭部重創 / 軀幹黏滯貫穿 / 手臂機械淺削）
    const eyeY = player.y + player.eyeHeight;
    const clampedP = Math.max(-1.15, Math.min(1.15, player.pitch));
    const aimY = eyeY + Math.tan(clampedP) * Math.max(0.75, dist);
    const relY = (aimY - enemy.y) / Math.max(0.6, enemy.height);
    const sideProjHit = dx * rightX + dz * rightZ;
    const hitSide: -1 | 1 = sideProjHit >= 0 ? 1 : -1;

    let hitZone: HitZone = 'TORSO';
    if (relY <= 0.39) {
      hitZone = 'LEGS';
    } else if (relY >= 0.76) {
      hitZone = 'HEAD';
    } else if (Math.abs(sideProjHit) > enemy.radius * 0.52) {
      hitZone = 'ARMS';
    }

    // 依擊中部位決定武器砸入貫穿深度（腿部最深 0.96 / 胸軀 0.66 / 頭部 0.44 / 手臂機械 0.34）
    const zoneDepth =
      hitZone === 'LEGS' ? 0.96 : hitZone === 'TORSO' ? 0.66 : hitZone === 'HEAD' ? 0.44 : 0.34;
    currentCleaveDepth = Math.max(currentCleaveDepth, zoneDepth);

    const zoneDmgMult = hitZone === 'HEAD' ? 1.24 : hitZone === 'LEGS' ? 0.96 : hitZone === 'ARMS' ? 0.92 : 1.0;
    const zoneStagMult = hitZone === 'LEGS' ? 1.28 : hitZone === 'HEAD' ? 1.22 : 1.0;

    const aerialBonus = !player.isGrounded && player.wallJumpEmpowered ? 1.45 : 1.0;
    const finalDmg = Math.round(spec.damage * pSpec.damageMult * dmgChargeMult * getMeleeDmgMult() * aerialBonus * zoneDmgMult);
    const finalStagger = Math.round(spec.staggerPower * pSpec.staggerMult * stagChargeMult * aerialBonus * zoneStagMult);
    const knockUp = pSpec.knockUp + (isChargedBlow || aerialBonus > 1 ? 2.4 : 0);

    const hadShield = enemy.hasShield && enemy.shieldIntact;
    const res = enemy.applyDamage(
      finalDmg,
      finalStagger,
      nx * spec.knockback * kbChargeMult,
      nz * spec.knockback * kbChargeMult,
      currentAttackKind === 'heavy' || isChargedBlow ? 0.55 : hitZone === 'LEGS' ? 0.38 : currentSwingPattern === 'FLIP_UPPERCUT' ? 0.45 : 0,
      forceGuardBreak || aerialBonus > 1,
      knockUp,
      player.x,
      player.z,
      'physical',
      hitZone,
      hitSide,
    );

    if (res.blockedByShield) {
      blockedByShield = true;
      spawnSparks(enemy.x - nx * 0.45, 1.25, enemy.z - nz * 0.45, 0x38bdf8);
      sfx.playWallClank();
      feel.triggerHitstop(0.08);
      feel.addShake(0.24);
      showBanner('被隔板擋下 — 長按蓄力或右鍵破防', 1.05);
      continue;
    }

    const hitContactY =
      enemy.y +
      enemy.height *
        (hitZone === 'LEGS' ? 0.28 : hitZone === 'HEAD' ? 0.86 : hitZone === 'ARMS' ? 0.64 : 0.56);
    if (hadShield && !enemy.shieldIntact) {
      shatteredShield = true;
      entityView.spawnShieldShatter(enemy.x, hitContactY, enemy.z, nx, nz);
    } else {
      entityView.spawnBioMechHitBurst(
        enemy.x - nx * enemy.radius * 0.65,
        hitContactY,
        enemy.z - nz * enemy.radius * 0.65,
        nx,
        nz,
        hitZone,
        isChargedBlow || currentAttackKind === 'heavy' || res.countered,
      );
      if (hitZone === 'ARMS' || hitZone === 'TORSO') {
        spawnSparks(
          enemy.x - nx * enemy.radius * 0.65,
          hitContactY,
          enemy.z - nz * enemy.radius * 0.65,
          0xfbbf24,
        );
      }
    }

    stats.damageDealt += finalDmg;
    aiDirector.propagateAlert(enemy.x, enemy.z, enemies, 12);

    // 詞條：嗜血連斬節奏（回血＋4秒攻速與移速加速）
    const vampStacks = getBoonCount('vampiric_frenzy');
    if (vampStacks > 0) {
      playerHp = Math.min(getMaxPlayerHp() + 30, playerHp + 4 * vampStacks);
      frenzyTimer = 4.0;
    }

    // 詞條：武器電弧傳導（近戰命中自動連鎖放電跳擊鄰近敵人！）
    const arcStacks = getBoonCount('chain_arc_weapon');
    if (arcStacks > 0) {
      const arcTargets = enemies
        .filter((o) => o !== enemy && o.isAlive)
        .map((o) => ({ o, d: Math.hypot(o.x - enemy.x, o.z - enemy.z) }))
        .filter((x) => x.d <= 6.5)
        .sort((a, b2) => a.d - b2.d)
        .slice(0, 2 * arcStacks);
      if (arcTargets.length > 0) {
        const pts: [number, number, number][] = [[enemy.x, enemy.y + 1.2, enemy.z]];
        for (const item of arcTargets) {
          pts.push([item.o.x, item.o.y + 1.2, item.o.z]);
          const arcRes = item.o.applyDamage(22 * arcStacks, 24, 0, 0, 0.55, false, 0, undefined, undefined, 'electric');
          entityView.spawnElementalBurst(item.o.x, item.o.y + 1.1, item.o.z, 'volt_overload', 5);
          if (arcRes.killed) recordKill(item.o, 0, 0, item.o.archetype === 'roller' ? 8 : 15, 'NORMAL');
        }
        lightningEffects.push({ points: pts, life: 0.22, color: 0xfef08a });
      }
    }

    // 詞條：碎冰震盪脈衝（對異常狀態目標施加重擊／蓄力打擊引爆震波！）
    const novaStacks = getBoonCount('frost_shatter_nova');
    if (
      novaStacks > 0 &&
      (isChargedBlow || currentAttackKind === 'heavy') &&
      (enemy.slowTimer > 0 || enemy.poisonStacks > 0 || enemy.shockVulnTimer > 0)
    ) {
      shockwaveRings.push({
        x: enemy.x,
        y: 0.16,
        z: enemy.z,
        maxRadius: 5.5,
        age: 0,
        duration: 0.3,
        color: 0x2dd4bf,
      });
      entityView.spawnElementalBurst(enemy.x, enemy.y + 1.1, enemy.z, 'frost', 14);
      for (const o of enemies) {
        if (!o.isAlive || Math.hypot(o.x - enemy.x, o.z - enemy.z) > 5.5) continue;
        const nRes = o.applyDamage(45 * novaStacks, 40, 0, 0, 0.6, true, 1.8, enemy.x, enemy.z, 'physical');
        if (nRes.killed) recordKill(o, 0, 0, o.archetype === 'roller' ? 8 : 15, 'AOE');
      }
    }

    // 詞條：破招超載反擊（反擊打斷黃光時震碎周圍 6m 所有隔板並群暈！）
    if (res.countered && getBoonCount('counter_overdrive') > 0) {
      shockwaveRings.push({
        x: enemy.x,
        y: 0.18,
        z: enemy.z,
        maxRadius: 6.2,
        age: 0,
        duration: 0.34,
        color: 0xfde047,
      });
      for (const o of enemies) {
        if (o === enemy || !o.isAlive) continue;
        if (Math.hypot(o.x - enemy.x, o.z - enemy.z) <= 6.2) {
          o.shieldIntact = false;
          o.stunTimer = Math.max(o.stunTimer, 1.8);
          o.stunKind = 'electric';
          o.state = 'STUNNED';
        }
      }
    }

    if (res.interruptedEvolution) {
      gold += 25;
      sfx.playCounter();
      showBanner('打斷突變進化！+25G', 1.4);
    }
    if (res.countered) {
      counteredAny = true;
      stats.counters++;
    }
    if (res.becameExecutable) {
      execAny = true;
    }

    if (res.killed) {
      recordKill(enemy, nx, nz, enemy.archetype === 'roller' ? 8 : 15, 'NORMAL');
    }
  }

  if (blockedByShield && targetsToHit.length === 1) {
    return 'CLANK';
  }

  if (counteredAny) {
    sfx.playCounter();
    feel.triggerHitstop(0.14);
    feel.addShake(0.42);
    feel.addFovPunch(7.5);
    feel.triggerHitmarker(0.24);
    showBanner(execAny ? '反擊破防！按 [E] 處決' : '反擊打斷！重度暈眩', 1.15);
  } else {
    sfx.playMeatHit(currentWeaponId === 'warhammer' || currentAttackKind === 'heavy', currentChargeRatio);
    feel.triggerHitstop(spec.hitstop + currentChargeRatio * 0.045);
    feel.addShake(spec.shake + currentChargeRatio * 0.14);
    feel.addFovPunch(spec.fovPunch + currentChargeRatio * 3.0);
    feel.triggerHitmarker(0.18);
    if (execAny) {
      showBanner('目標瀕死 — 按 [E] 處決', 1.1);
    } else if (shatteredShield) {
      sfx.playWallClank();
      showBanner('防爆隔板已砸碎！', 1.0);
    }
  }

  if (currentSwingPattern === 'FLIP_UPPERCUT') {
    feel.addKick(0.085, 0.04, 0);
  } else if (currentAttackKind === 'light') {
    feel.addKick(-0.03, pSpec.slashDir * 0.07, pSpec.slashDir * 0.048);
  } else {
    feel.addKick(-0.1, 0);
  }

  return 'HIT';
}

function handleEnemyPoisonTick(enemy: Enemy, tickDmg: number, becameExec: boolean): void {
  stats.damageDealt += tickDmg;
  entityView.spawnElementalBurst(enemy.x, enemy.y + 1.1, enemy.z, 'poison', 4);
  if (becameExec) {
    const ss = getSpellStats();
    if (ss.poisonSpreadOnDeath) {
      shockwaveRings.push({
        x: enemy.x,
        y: 0.14,
        z: enemy.z,
        maxRadius: 6.5,
        age: 0,
        duration: 0.36,
        color: 0x4ade80,
      });
      entityView.spawnElementalBurst(enemy.x, enemy.y + 1.2, enemy.z, 'poison', 16);
      for (const other of enemies) {
        if (other === enemy || !other.isAlive) continue;
        if (Math.hypot(other.x - enemy.x, other.z - enemy.z) <= 6.5) {
          other.applyPoison(ss.poisonDpsPerStack, ss.poisonDuration);
        }
      }
      showBanner('劇毒爆散！毒素擴散至周圍敵人', 1.15);
    }
  }
}

function getVoltArcColor(tier: 0 | 1 | 2): number {
  return tier >= 2 ? 0xe879f9 : tier === 1 ? 0xfef08a : 0x7dd3fc;
}

function triggerHammerTeslaOverload(startPt: [number, number, number]): void {
  const ss = getSpellStats();
  thrownWeapon.onSpellComboHit(0.5);
  stats.spellCombos++;
  sfx.playLightning(true);

  const hx = thrownWeapon.x;
  const hy = thrownWeapon.y;
  const hz = thrownWeapon.z;
  const radius = ss.voltConductorRadius;
  const dmg = ss.voltConductorBonusDmg;
  const arcCol = getVoltArcColor(ss.voltVisualTier);

  const affected: Enemy[] = [];
  for (const e of enemies) {
    if (!e.isAlive) continue;
    const d = Math.hypot(e.x - hx, e.z - hz);
    if (d <= radius) {
      affected.push(e);
    }
  }

  lightningEffects.push({
    points: [startPt, [hx, hy, hz]],
    life: 0.36,
    color: arcCol,
  });

  for (const target of affected) {
    lightningEffects.push({
      points: [
        [hx, hy, hz],
        [target.x, target.y + target.height * 0.6, target.z],
      ],
      life: 0.34,
      color: ss.voltVisualTier >= 2 ? 0xfef08a : 0xe0f2fe,
    });
    stats.damageDealt += dmg;
    if (ss.voltShockVulnDuration > 0) target.applyShockVuln(ss.voltShockVulnDuration);
    const res = target.applyDamage(dmg, 48, 0, 0, THROW_CONFIG.conductorStun, true, 0, undefined, undefined, 'electric');
    entityView.spawnElementalBurst(target.x, target.y + 1.2, target.z, 'volt_overload', 12);
    if (res.killed) recordKill(target, 0, 0, target.archetype === 'roller' ? 8 : 15, 'AOE');
  }

  shockwaveRings.push(
    {
      x: hx,
      y: Math.max(0.15, hy * 0.35),
      z: hz,
      maxRadius: radius,
      age: 0,
      duration: 0.42,
      color: arcCol,
    },
    {
      x: hx,
      y: Math.max(0.22, hy * 0.4),
      z: hz,
      maxRadius: radius * 0.62,
      age: 0,
      duration: 0.28,
      color: 0xfef08a,
    },
  );
  entityView.spawnElementalBurst(hx, hy, hz, 'volt_overload', 20);

  feel.triggerHitstop(0.08);
  feel.addShake(0.32);
  feel.addFovPunch(6.5);
  feel.triggerHitmarker(0.24);
  showBanner(`雷霆導爆！麻痺 ×${affected.length}`, 1.35);
}

/** 蜉蝣遺物：彈指喚出 5~10 枚懸浮遺物，或逐發射出（附劇毒／緩速／Gemini 雙子星芒） */
function castSnapBolts(fx: number, fy: number, fz: number): void {
  const cfg = SPELL_CONFIG.snap_bolts;
  const ss = getSpellStats();
  syncBoltSlotsCapacity();

  const availableIndices: number[] = [];
  for (let i = 0; i < ss.boltMaxSlots; i++) {
    if (boltSlotsActive[i]) availableIndices.push(i);
  }

  if (availableIndices.length === 0) {
    if (snapReloadCooldown > 0) return;
    for (let i = 0; i < ss.boltMaxSlots; i++) {
      boltSlotsActive[i] = true;
    }
    snapAnimTimer = cfg.snapDuration;
    sfx.playSnap();
    feel.addKick(0.04, -0.045);
    return;
  }

  if (boltFireCooldown > 0) return;

  const pickedSlot =
    BOLT_FIRE_ORDER === 'random'
      ? availableIndices[Math.floor(Math.random() * availableIndices.length)]
      : availableIndices[0];

  boltSlotsActive[pickedSlot] = false;
  boltFireCooldown = ss.boltFireCooldown;
  if (countActiveBoltSlots() === 0) {
    snapReloadCooldown = ss.boltReloadCooldown;
  }

  const slotSpec = FLOATING_BOLT_SLOTS[pickedSlot];
  const pose = player.getRenderPose(1);
  const rx = Math.cos(player.yaw);
  const rz = -Math.sin(player.yaw);

  renderer.camera.updateMatrixWorld(true);
  const worldPos = viewModel.getBoltSlotWorldPos(pickedSlot);
  const sx = worldPos ? worldPos.x : pose.x - rx * (0.45 - slotSpec.offsetX) + fx * 0.55;
  const sy = worldPos ? worldPos.y : pose.y - 0.12 + slotSpec.offsetY + fy * 0.55;
  const sz = worldPos ? worldPos.z : pose.z - rz * (0.45 - slotSpec.offsetX) + fz * 0.55;

  let aimDist = 24;
  if (thrownWeapon.isTargetedByRay(pose.x, pose.y, pose.z, fx, fy, fz, 26)) {
    aimDist = Math.hypot(
      thrownWeapon.x - pose.x,
      thrownWeapon.y - pose.y,
      thrownWeapon.z - pose.z,
    );
  }
  const targetX = pose.x + fx * aimDist;
  const targetY = pose.y + fy * aimDist;
  const targetZ = pose.z + fz * aimDist;

  const dx = targetX - sx;
  const dy = targetY - sy;
  const dz = targetZ - sz;
  const dLen = Math.hypot(dx, dy, dz) || 1;

  const isGeminiStar =
    slotSpec.shape === 'gemini_star' ||
    ss.geminiStarTier >= 2 ||
    (ss.geminiStarTier === 1 && pickedSlot % 2 === 0);
  const geminiBoost = isGeminiStar ? (ss.geminiStarTier >= 1 ? 1.45 : 1.12) : 1.0;

  const speed = cfg.boltSpeed * slotSpec.speedMult * ss.boltSpeedMult;
  const damage = Math.round(cfg.boltDamage * slotSpec.damageMult * ss.boltDamageMult * geminiBoost);
  const boltColor = isGeminiStar
    ? 0x818cf8
    : ss.poisonDpsPerStack > 0 && ss.slowFactor > 0
      ? 0x2dd4bf
      : ss.poisonDpsPerStack > 0
        ? 0x4ade80
        : ss.slowFactor > 0
          ? 0x7dd3fc
          : slotSpec.color;

  magicBolts.push({
    id: ++boltIdSeq,
    shape: isGeminiStar ? 'gemini_star' : slotSpec.shape,
    color: boltColor,
    trailColor: isGeminiStar ? 0xc084fc : boltColor,
    x: sx,
    y: sy,
    z: sz,
    vx: (dx / dLen) * speed,
    vy: (dy / dLen) * speed,
    vz: (dz / dLen) * speed,
    damage,
    stagger: Math.round(cfg.boltStagger * (isGeminiStar ? 1.35 : 1.0)),
    life: 1.9,
    isRicochet: false,
    isGeminiStar,
    hasVenom: ss.poisonDpsPerStack > 0,
    hasFrost: ss.slowFactor > 0,
    homingTarget: null,
    trail: [[sx, sy, sz]],
  });

  sfx.playBoltFire(isGeminiStar && ss.geminiStarTier > 0);
  feel.addShake(isGeminiStar ? 0.06 : 0.042);
  feel.addKick(0.018, 0);
}

/** 雷霆擊點按：消耗電能條施放連鎖跳電（初期溫和控場，隨技能樹強化至 6 跳＋感電易傷） */
function castTapChainLightning(fx: number, fy: number, fz: number): void {
  const ss = getSpellStats();
  const cfg = SPELL_CONFIG.chain_lightning;
  if (!creativeInfiniteEnergy && voltEnergy < ss.voltTapCost) {
    showBanner('雷霆電能不足，稍候回復', 0.85);
    return;
  }

  if (!creativeInfiniteEnergy) {
    voltEnergy = Math.max(0, voltEnergy - ss.voltTapCost);
  }
  voltRegenDelay = cfg.regenDelay;
  lightningFlash = 1.0;

  const pose = player.getRenderPose(1);
  const rx = Math.cos(player.yaw);
  const rz = -Math.sin(player.yaw);
  renderer.camera.updateMatrixWorld(true);
  const palmPos = viewModel.getLeftPalmWorldPos();
  const startPt: [number, number, number] = palmPos
    ? [palmPos.x, palmPos.y, palmPos.z]
    : [
        pose.x - rx * 0.36 + fx * 0.6,
        pose.y - 0.18 + fy * 0.5,
        pose.z - rz * 0.36 + fz * 0.6,
      ];

  if (thrownWeapon.isTargetedByRay(pose.x, pose.y, pose.z, fx, fy, fz, cfg.castRange + 5)) {
    triggerHammerTeslaOverload(startPt);
    return;
  }

  sfx.playLightning(ss.voltVisualTier >= 2);
  const arcCol = getVoltArcColor(ss.voltVisualTier);

  let primary: Enemy | null = null;
  let bestScore = Infinity;
  for (const e of enemies) {
    if (!e.isAlive) continue;
    const dx = e.x - pose.x;
    const dy = e.y + e.height * 0.55 - pose.y;
    const dz = e.z - pose.z;
    const dist = Math.hypot(dx, dy, dz);
    if (dist > cfg.castRange || dist < 0.1) continue;
    const dot = (dx * fx + dy * fy + dz * fz) / dist;
    if (dot < 0.72) continue;
    const score = dist * (1.5 - dot);
    if (score < bestScore) {
      bestScore = score;
      primary = e;
    }
  }

  feel.addShake(0.14 + ss.voltVisualTier * 0.04);
  feel.addFovPunch(3.0 + ss.voltVisualTier);

  if (!primary) {
    lightningEffects.push({
      points: [startPt, [pose.x + fx * 10, pose.y + fy * 10, pose.z + fz * 10]],
      life: 0.2,
      color: arcCol,
    });
    return;
  }

  const hitSet = new Set<Enemy>([primary]);
  const chainOrder: Enemy[] = [primary];

  while (chainOrder.length < ss.voltTapMaxTargets) {
    const last = chainOrder[chainOrder.length - 1];
    let nextTarget: Enemy | null = null;
    let minDist = ss.voltTapChainRadius;

    for (const candidate of enemies) {
      if (!candidate.isAlive || hitSet.has(candidate)) continue;
      const d = Math.hypot(candidate.x - last.x, candidate.z - last.z);
      if (d < minDist) {
        minDist = d;
        nextTarget = candidate;
      }
    }

    if (!nextTarget) break;
    hitSet.add(nextTarget);
    chainOrder.push(nextTarget);
  }

  const pts: [number, number, number][] = [startPt];
  for (const target of chainOrder) {
    pts.push([target.x, target.y + target.height * 0.6, target.z]);
    stats.damageDealt += ss.voltTapDamage;
    if (ss.voltShockVulnDuration > 0) target.applyShockVuln(ss.voltShockVulnDuration);
    const res = target.applyDamage(
      ss.voltTapDamage,
      20,
      0,
      0,
      ss.voltTapStun,
      false,
      0,
      undefined,
      undefined,
      'electric',
    );
    if (ss.voltVisualTier >= 1) {
      entityView.spawnElementalBurst(target.x, target.y + 1.2, target.z, 'volt_overload', 8 + ss.voltVisualTier * 4);
    } else {
      entityView.spawnHitBurst(target.x, target.y + 1.2, target.z, 0, 0, false);
    }
    if (res.interruptedEvolution) {
      gold += 25;
      sfx.playCounter();
      showBanner('雷霆擊打斷突變！+25G', 1.4);
    }
    if (res.killed) recordKill(target, 0, 0, target.archetype === 'roller' ? 8 : 15, 'NORMAL');
  }

  lightningEffects.push({ points: pts, life: 0.28, color: arcCol });
  feel.triggerHitmarker(0.2);

  if (thrownWeapon.isActive) {
    const lastTarget = chainOrder[chainOrder.length - 1];
    if (Math.hypot(lastTarget.x - thrownWeapon.x, lastTarget.z - thrownWeapon.z) < 7.5) {
      triggerHammerTeslaOverload([lastTarget.x, 1.2, lastTarget.z]);
    }
  }
}

/** 雷霆擊長按 Q：持續消耗電能條噴射電弧流，強制硬控鎖定目標（可分叉硬控鄰近敵人） */
function tickLightningChannelBeam(dt: number, fx: number, fy: number, fz: number): void {
  const ss = getSpellStats();
  const cfg = SPELL_CONFIG.chain_lightning;
  const drain = ss.voltBeamDrainPerSec * dt;

  if (!creativeInfiniteEnergy) {
    voltEnergy = Math.max(0, voltEnergy - drain);
    if (voltEnergy <= 0.5) {
      isLightningChanneling = false;
      qTrackingLightning = false;
      voltRegenDelay = cfg.regenDelay + 0.35;
      showBanner('雷霆電能耗盡！', 0.9);
      return;
    }
  }
  voltRegenDelay = cfg.regenDelay;
  lightningFlash = 0.85;

  const pose = player.getRenderPose(1);
  const rx = Math.cos(player.yaw);
  const rz = -Math.sin(player.yaw);
  renderer.camera.updateMatrixWorld(true);
  const palmPos = viewModel.getLeftPalmWorldPos();
  const startPt: [number, number, number] = palmPos
    ? [palmPos.x, palmPos.y, palmPos.z]
    : [
        pose.x - rx * 0.36 + fx * 0.62,
        pose.y - 0.16 + fy * 0.52,
        pose.z - rz * 0.36 + fz * 0.62,
      ];

  // 若電弧流掃到空中懸停戰錘 → 立即觸發大範圍磁暴導爆！
  if (thrownWeapon.isTargetedByRay(pose.x, pose.y, pose.z, fx, fy, fz, cfg.beamRange + 4)) {
    isLightningChanneling = false;
    qTrackingLightning = false;
    triggerHammerTeslaOverload(startPt);
    return;
  }

  const arcCol = getVoltArcColor(ss.voltVisualTier);

  // 尋找準心鎖定的主目標
  let primary: Enemy | null = null;
  let bestScore = Infinity;
  for (const e of enemies) {
    if (!e.isAlive) continue;
    const dx = e.x - pose.x;
    const dy = e.y + e.height * 0.55 - pose.y;
    const dz = e.z - pose.z;
    const dist = Math.hypot(dx, dy, dz);
    if (dist > cfg.beamRange || dist < 0.1) continue;
    const dot = (dx * fx + dy * fy + dz * fz) / dist;
    if (dot < 0.72) continue;
    const score = dist * (1.45 - dot);
    if (score < bestScore) {
      bestScore = score;
      primary = e;
    }
  }

  beamSfxTick -= dt;
  if (beamSfxTick <= 0) {
    beamSfxTick = 0.24;
    sfx.playLightning(false);
    feel.addShake(0.055);
  }

  if (!primary) {
    lightningEffects.push({
      points: [startPt, [pose.x + fx * 11, pose.y + fy * 11, pose.z + fz * 11]],
      life: 0.06,
      color: arcCol,
    });
    return;
  }

  const locked: Enemy[] = [primary];
  if (ss.voltBeamExtraTargets > 0) {
    const extraCandidates = enemies
      .filter((e) => e !== primary && e.isAlive)
      .map((e) => ({ e, d: Math.hypot(e.x - primary!.x, e.z - primary!.z) }))
      .filter((x) => x.d <= 6.8)
      .sort((a, b) => a.d - b.d)
      .slice(0, ss.voltBeamExtraTargets);
    for (const item of extraCandidates) {
      locked.push(item.e);
    }
  }

  // 每幀繪製持續閃動的雙股高壓電弧流
  const pPt: [number, number, number] = [primary.x, primary.y + primary.height * 0.58, primary.z];
  lightningEffects.push(
    { points: [startPt, pPt], life: 0.06, color: arcCol },
    { points: [startPt, pPt], life: 0.05, color: 0xffffff },
  );
  for (let k = 1; k < locked.length; k++) {
    const t = locked[k];
    lightningEffects.push({
      points: [pPt, [t.x, t.y + t.height * 0.58, t.z]],
      life: 0.06,
      color: ss.voltVisualTier >= 2 ? 0xfef08a : arcCol,
    });
  }

  // 持續強制硬控所有被電弧鎖定的目標（含菁英怪，僅限電能未耗盡前！）
  for (const t of locked) {
    if (!t.isExecutable && !t.isBeingExecuted) {
      t.isAlerted = true;
      t.stunTimer = Math.max(t.stunTimer, 0.34);
      t.stunKind = 'electric';
      t.state = 'STUNNED';
      t.vx *= 0.85;
      t.vz *= 0.85;
    }
    if (ss.voltShockVulnDuration > 0) t.applyShockVuln(ss.voltShockVulnDuration);
  }

  beamDamageTick -= dt;
  if (beamDamageTick <= 0) {
    beamDamageTick = 0.18;
    const tickDmg = Math.max(2, Math.round(ss.voltBeamDps * 0.18));
    for (const t of locked) {
      stats.damageDealt += tickDmg;
      const res = t.applyDamage(tickDmg, 14, 0, 0, 0.34, false, 0, undefined, undefined, 'electric');
      entityView.spawnElementalBurst(t.x, t.y + t.height * 0.55, t.z, 'volt_overload', 5);
      if (res.interruptedEvolution) {
        gold += 25;
        sfx.playCounter();
        showBanner('電弧流鎖死突變！+25G', 1.3);
      }
      if (res.killed) recordKill(t, 0, 0, t.archetype === 'roller' ? 8 : 15, 'NORMAL');
    }
    feel.triggerHitmarker(0.12);
  }
}

function updateMagicBolts(dt: number): void {
  const ss = getSpellStats();

  for (let i = magicBolts.length - 1; i >= 0; i--) {
    const b = magicBolts[i];
    b.life -= dt;

    if (b.isRicochet && b.homingTarget && b.homingTarget.isAlive) {
      const tx = b.homingTarget.x;
      const ty = b.homingTarget.y + b.homingTarget.height * 0.6;
      const tz = b.homingTarget.z;
      const dx = tx - b.x;
      const dy = ty - b.y;
      const dz = tz - b.z;
      const dist = Math.hypot(dx, dy, dz) || 1;
      const speed = 48;
      b.vx = (dx / dist) * speed;
      b.vy = (dy / dist) * speed;
      b.vz = (dz / dist) * speed;
    }

    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.z += b.vz * dt;

    b.trail.push([b.x, b.y, b.z]);
    const maxTrailPts = b.isRicochet ? 14 : 9;
    if (b.trail.length > maxTrailPts) {
      b.trail.shift();
    }

    if (!b.isRicochet && thrownWeapon.checkBoltIntersection(b.x, b.y, b.z)) {
      const candidates = enemies
        .filter((e) => e.isAlive)
        .map((e) => ({ e, d: Math.hypot(e.x - thrownWeapon.x, e.z - thrownWeapon.z) }))
        .filter((x) => x.d < THROW_CONFIG.ricochetSearchRadius)
        .sort((a, b2) => a.d - b2.d);

      if (candidates.length > 0) {
        const nearest = candidates[0].e;
        b.isRicochet = true;
        b.homingTarget = nearest;
        b.damage = Math.round(b.damage * THROW_CONFIG.ricochetDamageMult);
        b.stagger = THROW_CONFIG.ricochetStagger;
        b.life = 1.6;
        b.x = thrownWeapon.x;
        b.y = thrownWeapon.y;
        b.z = thrownWeapon.z;
        b.trail.push([b.x, b.y, b.z]);

        // 滿級雙子星芒（Lv.2）撞錘時額外分裂出第二枚雙星追蹤彈！
        if ((b.isGeminiStar && ss.geminiStarTier >= 2) || getBoonCount('ricochet_storm') > 0) {
          const secondTarget = candidates[1]?.e ?? nearest;
          magicBolts.push({
            id: ++boltIdSeq,
            shape: 'gemini_star',
            color: 0xf472b6,
            trailColor: 0xfef08a,
            x: thrownWeapon.x,
            y: thrownWeapon.y + 0.18,
            z: thrownWeapon.z,
            vx: -b.vx * 0.4,
            vy: 6.0,
            vz: -b.vz * 0.4,
            damage: b.damage,
            stagger: b.stagger,
            life: 1.65,
            isRicochet: true,
            isGeminiStar: true,
            hasVenom: b.hasVenom,
            hasFrost: b.hasFrost,
            homingTarget: secondTarget,
            trail: [[thrownWeapon.x, thrownWeapon.y + 0.18, thrownWeapon.z]],
          });
          entityView.spawnElementalBurst(thrownWeapon.x, thrownWeapon.y, thrownWeapon.z, 'gemini', 18);
          showBanner('雙子星芒撞錘・雙星分裂鎖敵！', 1.0);
        } else {
          showBanner('遺物撞錘折射鎖敵！', 0.85);
        }

        stats.spellCombos++;
        thrownWeapon.onSpellComboHit(0.32);
        sfx.playBoltFire(true);
        shockwaveRings.push({
          x: thrownWeapon.x,
          y: thrownWeapon.y,
          z: thrownWeapon.z,
          maxRadius: 2.4,
          age: 0,
          duration: 0.24,
          color: b.isGeminiStar ? 0xc084fc : 0x38bdf8,
        });
        feel.triggerHitstop(0.032);
        feel.addShake(0.1);
        continue;
      }
    }

    if (
      b.life <= 0 ||
      b.y < 0.05 ||
      (!b.isRicochet && world.intersectsSolidPoint(b.x, b.y, b.z, 0.14))
    ) {
      if (explosiveBoltIds.has(b.id)) {
        explosiveBoltIds.delete(b.id);
        detonateExplosiveBolt(b.x, Math.max(0.2, b.y), b.z);
      }
      magicBolts.splice(i, 1);
      continue;
    }

    let hit = false;
    for (const enemy of enemies) {
      if (!enemy.isAlive) continue;
      const dist = Math.hypot(b.x - enemy.x, b.z - enemy.z);
      if (
        dist <= enemy.radius + (b.isRicochet ? 0.55 : 0.3) &&
        b.y >= enemy.y - 0.1 &&
        b.y <= enemy.y + enemy.height + 0.35
      ) {
        const len = Math.hypot(b.vx, b.vz) || 1;
        const nx = b.vx / len;
        const nz = b.vz / len;
        const pierceShield = b.isRicochet || (b.isGeminiStar && ss.geminiStarTier >= 1);
        const res = enemy.applyDamage(
          b.damage,
          b.stagger,
          nx * (b.isRicochet ? 6.2 : 2.8),
          nz * (b.isRicochet ? 6.2 : 2.8),
          0,
          pierceShield,
          0,
          b.x - nx,
          b.z - nz,
          'physical',
        );
        if (!res.blockedByShield) {
          stats.damageDealt += b.damage;
          if (b.hasVenom && ss.poisonDpsPerStack > 0) {
            enemy.applyPoison(ss.poisonDpsPerStack, ss.poisonDuration);
            entityView.spawnElementalBurst(b.x, b.y, b.z, 'poison', 8);
          }
          if (b.hasFrost && ss.slowFactor > 0) {
            enemy.applySlow(ss.slowFactor, ss.slowDuration);
            entityView.spawnElementalBurst(b.x, b.y, b.z, 'frost', 9);
          }
          if (b.isGeminiStar) {
            entityView.spawnElementalBurst(b.x, b.y, b.z, 'gemini', 12);
          } else {
            entityView.spawnHitBurst(b.x, b.y, b.z, nx, nz, b.isRicochet);
          }
          sfx.playMeatHit(false, b.isRicochet || b.isGeminiStar ? 0.55 : 0);
        } else {
          spawnSparks(b.x, b.y, b.z, 0x38bdf8);
          sfx.playWallClank();
        }
        if (res.interruptedEvolution) {
          gold += 25;
          sfx.playCounter();
          showBanner('遠程攔截成功，突變中斷！+25G', 1.4);
        }
        if (res.killed) recordKill(enemy, nx, nz, enemy.archetype === 'roller' ? 8 : 15, 'NORMAL');
        feel.triggerHitmarker();
        hit = true;
        break;
      }
    }

    if (hit) {
      if (explosiveBoltIds.has(b.id)) {
        explosiveBoltIds.delete(b.id);
        detonateExplosiveBolt(b.x, b.y, b.z);
      }
      magicBolts.splice(i, 1);
    }
  }
}

/** 蹬牆跳急墜落地特攻：重錘「撼地擊」／手斧「空降旋斬」 */
function triggerWallJumpSpecialLanding(peakY: number, chain: number): void {
  const isHammer = currentWeaponId === 'warhammer' || reaperScytheTimer > 0;
  const quakeStacks = getBoonCount('wall_quake_surge');
  const radiusBoost = quakeStacks > 0 ? 1 + 0.45 * quakeStacks : 1.0;
  const heightBonus = 1 + Math.min(0.45, Math.max(0, (peakY - 1.5) * 0.14));
  const chainMult = chain >= 2 ? 1.32 : 1.0;

  const radius = (isHammer ? 6.6 : 5.4) * radiusBoost * (chain >= 2 ? 1.15 : 1.0);
  const baseDmg = isHammer ? 122 : 90;
  const finalDmg = Math.round(baseDmg * getMeleeDmgMult() * heightBonus * chainMult);

  stats.aoeSlams++;
  sfx.playAoESlam();
  feel.triggerHitstop(isHammer ? 0.13 : 0.085);
  feel.addShake(isHammer ? 0.56 : 0.36);
  feel.addKick(-0.14, 0);
  feel.addFovPunch(9.5);

  if (quakeStacks > 0) {
    heavyAoeCooldown = 0;
  }

  shockwaveRings.push(
    { x: player.x, y: 0.08, z: player.z, maxRadius: radius, age: 0, duration: 0.42, color: isHammer ? 0xf97316 : 0xef4444 },
    { x: player.x, y: 0.16, z: player.z, maxRadius: radius * 0.68, age: 0, duration: 0.3, color: 0xfef08a },
    { x: player.x, y: 0.24, z: player.z, maxRadius: radius * 0.4, age: 0, duration: 0.22, color: 0xffffff },
  );
  spawnSparks(player.x, 0.2, player.z, 0xfde047);

  if (!isHammer) {
    slashArcs.push(
      { x: player.x, y: 1.05, z: player.z, yaw: player.yaw, dir: 1, tiltZ: 0.08, vertical: false, upward: false, radius: radius * 0.72, age: 0, duration: 0.3 },
      { x: player.x, y: 1.25, z: player.z, yaw: player.yaw + Math.PI, dir: -1, tiltZ: -0.08, vertical: false, upward: false, radius: radius * 0.72, age: 0, duration: 0.3 },
    );
  }

  let hitCount = 0;
  for (const enemy of enemies) {
    if (!enemy.isAlive) continue;
    const dx = enemy.x - player.x;
    const dz = enemy.z - player.z;
    const dist = Math.hypot(dx, dz);
    if (dist > radius + enemy.radius) continue;

    hitCount++;
    const pushLen = Math.max(0.1, dist);
    // 擁有「蹬牆引爆專家」詞條時，改將敵人往落點吸附集中方便接處決或連斬！
    const dirSign = quakeStacks > 0 ? -0.65 : 1.0;
    const nx = (dx / pushLen) * dirSign;
    const nz = (dz / pushLen) * dirSign;
    const falloff = 1 - Math.min(0.35, (dist / radius) * 0.35);
    const dmg = Math.round(finalDmg * falloff);
    stats.damageDealt += dmg;

    const hadShield = enemy.hasShield && enemy.shieldIntact;
    const res = enemy.applyDamage(
      dmg,
      140,
      nx * 14.5,
      nz * 14.5,
      1.15,
      true,
      isHammer ? 6.8 : 4.2,
      player.x,
      player.z,
      'physical',
    );
    if (hadShield && !enemy.shieldIntact) {
      entityView.spawnShieldShatter(enemy.x, enemy.y + 1.2, enemy.z, dx / pushLen, dz / pushLen);
    } else {
      entityView.spawnHitBurst(enemy.x, enemy.y + 1.2, enemy.z, dx / pushLen, dz / pushLen, true);
    }
    if (res.killed) recordKill(enemy, dx / pushLen, dz / pushLen, enemy.archetype === 'roller' ? 8 : 20, 'AOE');
  }

  if (!isHammer && hitCount > 0) {
    playerHp = Math.min(getMaxPlayerHp() + 30, playerHp + 10);
    frenzyTimer = Math.max(frenzyTimer, 4.0);
  }

  const label = isHammer
    ? chain >= 2 ? '二段蹬牆・裂地撼地擊！' : '蹬牆特攻・撼地擊！'
    : chain >= 2 ? '二段蹬牆・血月空降旋斬！' : '蹬牆特攻・空降旋斬！';
  showBanner(hitCount > 0 ? `${label} 命中 ×${hitCount}` : label, 1.35);
}

/** 啟動手中高空場地一次性強力卡（按 G） */
function startFieldCardCast(): void {
  if (!heldFieldCard || activeFieldCast) return;
  const cardId = heldFieldCard;
  heldFieldCard = null;

  if (cardId === 'reaper_scythe') {
    reaperScytheTimer = FIELD_CARDS.reaper_scythe.duration;
    sfx.playChargeReady();
    showBanner('死神鐮刀覺醒（14 秒）：每次揮擊射出旋轉鐮刃！', 1.8);
    return;
  }

  meleePhase = 'IDLE';
  isHoldingForCharge = false;
  currentChargeRatio = 0;
  activeFieldCast = {
    mode: cardId,
    timer: 0,
    duration: cardId === 'singularity_orb' ? 0.62 : 0.54,
    fired: false,
  };
  sfx.playSnap();
  feel.addFovPunch(-4.5);
}

/** 場地強力卡實際引爆點（在雙手演出到頂點時釋放） */
function executeFieldCardPayload(
  mode: 'embrace_barrage' | 'singularity_orb' | 'orbital_rail_lance' | 'zero_g_rupture',
  fx: number,
  fy: number,
  fz: number,
): void {
  const pose = player.getRenderPose(1);
  const rx = Math.cos(player.yaw);
  const rz = -Math.sin(player.yaw);

  if (mode === 'embrace_barrage') {
    // 懷抱爆裂彈幕：前方扇面一口氣齊射 7 枚特化高爆遺物彈！
    for (let i = 0; i < 7; i++) {
      const spread = (i - 3) * 0.085;
      const cosA = Math.cos(spread);
      const sinA = Math.sin(spread);
      const vx = (fx * cosA + rx * sinA) * 38;
      const vy = (fy + 0.04) * 38;
      const vz = (fz * cosA + rz * sinA) * 38;
      const bId = ++boltIdSeq;
      explosiveBoltIds.add(bId);
      magicBolts.push({
        id: bId,
        shape: 'star_lance',
        color: 0xf97316,
        trailColor: 0xfef08a,
        x: pose.x + fx * 0.9 + rx * (i - 3) * 0.16,
        y: pose.y - 0.12 + Math.cos((i - 3) * 0.4) * 0.1,
        z: pose.z + fz * 0.9 + rz * (i - 3) * 0.16,
        vx,
        vy,
        vz,
        damage: 58,
        stagger: 80,
        life: 2.2,
        isRicochet: false,
        isGeminiStar: true,
        hasVenom: false,
        hasFrost: false,
        homingTarget: null,
        trail: [[pose.x + fx * 0.9, pose.y - 0.12, pose.z + fz * 0.9]],
      });
    }
    sfx.playAoESlam();
    feel.addShake(0.35);
    feel.addFovPunch(8.5);
    showBanner('懷抱爆裂彈幕・七連高爆齊射！', 1.4);
  } else if (mode === 'singularity_orb') {
    // 手搓奇點黑洞：在準心前方 9m（或牆前安全距離）生成持續 3.8 秒的聚怪黑洞！
    let targetDist = 9.5;
    for (let d = 2.0; d <= 10.0; d += 0.75) {
      if (world.intersectsSolidPoint(pose.x + fx * d, 1.4, pose.z + fz * d, 0.5)) {
        targetDist = Math.max(2.0, d - 1.2);
        break;
      }
    }
    const bx = pose.x + fx * targetDist;
    const bz = pose.z + fz * targetDist;
    blackHoles.push({
      x: bx,
      y: 1.55,
      z: bz,
      age: 0,
      duration: 3.8,
      radius: 12.5,
    });
    sfx.playLightning(true);
    feel.addShake(0.32);
    feel.addFovPunch(7.0);
    showBanner('奇點黑洞展開 — 聚攏壓扁全場敵群！', 1.7);
  } else if (mode === 'orbital_rail_lance') {
    // 高壓電磁軌道槍：42m 貫穿光束蒸發沿線所有敵人！
    const startPt: [number, number, number] = [pose.x + fx * 0.8, pose.y - 0.12, pose.z + fz * 0.8];
    const endPt: [number, number, number] = [pose.x + fx * 42, Math.max(0.4, pose.y + fy * 42), pose.z + fz * 42];
    lightningEffects.push(
      { points: [startPt, endPt], life: 0.45, color: 0x38bdf8 },
      { points: [startPt, endPt], life: 0.38, color: 0xffffff },
      { points: [startPt, endPt], life: 0.42, color: 0xfef08a },
    );
    let hits = 0;
    for (const e of enemies) {
      if (!e.isAlive) continue;
      const dx = e.x - pose.x;
      const dy = e.y + e.height * 0.5 - pose.y;
      const dz = e.z - pose.z;
      const proj = dx * fx + dy * fy + dz * fz;
      if (proj < 0.5 || proj > 42) continue;
      const perpSq = dx * dx + dy * dy + dz * dz - proj * proj;
      if (perpSq <= (e.radius + 1.45) * (e.radius + 1.45)) {
        hits++;
        const dmg = 165;
        stats.damageDealt += dmg;
        const res = e.applyDamage(dmg, 160, fx * 14, fz * 14, 2.8, true, 3.0, pose.x, pose.z, 'electric');
        entityView.spawnElementalBurst(e.x, e.y + 1.2, e.z, 'volt_overload', 16);
        if (res.killed) recordKill(e, fx, fz, e.archetype === 'roller' ? 8 : 20, 'AOE');
      }
    }
    sfx.playLightning(true);
    sfx.playAoESlam();
    feel.triggerHitstop(0.11);
    feel.addShake(0.45);
    feel.addFovPunch(10.0);
    showBanner(`高壓電磁軌道槍・貫穿 ×${hits}！`, 1.5);
  } else {
    // 重力反轉震爆：將 14m 內全部敵人吊上高空懸浮 1.8 秒後集體砸地壓碎！
    shockwaveRings.push(
      { x: player.x, y: 0.14, z: player.z, maxRadius: 14.0, age: 0, duration: 0.45, color: 0x2dd4bf },
    );
    let lifted = 0;
    for (const e of enemies) {
      if (!e.isAlive) continue;
      if (Math.hypot(e.x - player.x, e.z - player.z) <= 14.0) {
        lifted++;
        e.isAlerted = true;
        e.vy = 10.5;
        e.y = Math.max(e.y, 0.35);
        e.stunTimer = Math.max(e.stunTimer, 2.5);
        e.stunKind = 'electric';
        e.state = 'STUNNED';
        zeroGSuspended.push({ enemy: e, timer: 1.8, slammed: false });
      }
    }
    sfx.playAoESlam();
    feel.addShake(0.34);
    feel.addFovPunch(8.0);
    showBanner(`重力反轉！吊起 ×${lifted} 名敵人準備砸地！`, 1.6);
  }
}

function detonateExplosiveBolt(x: number, y: number, z: number): void {
  shockwaveRings.push(
    { x, y: Math.max(0.12, y), z, maxRadius: 4.0, age: 0, duration: 0.28, color: 0xf97316 },
    { x, y: Math.max(0.18, y), z, maxRadius: 2.5, age: 0, duration: 0.2, color: 0xfef08a },
  );
  spawnSparks(x, y, z, 0xf97316);
  sfx.playAoESlam();
  feel.addShake(0.2);

  for (const e of enemies) {
    if (!e.isAlive) continue;
    const dx = e.x - x;
    const dz = e.z - z;
    const d = Math.hypot(dx, dz);
    if (d > 4.0 + e.radius) continue;
    const len = Math.max(0.1, d);
    const res = e.applyDamage(68, 85, (dx / len) * 11, (dz / len) * 11, 0.9, true, 3.6, x, z, 'physical');
    stats.damageDealt += 68;
    entityView.spawnHitBurst(e.x, e.y + 1.1, e.z, dx / len, dz / len, true);
    if (res.killed) recordKill(e, dx / len, dz / len, e.archetype === 'roller' ? 8 : 18, 'AOE');
  }
}

function updateFieldCardsAndSpecialFx(dt: number, fx: number, fy: number, fz: number): void {
  // 1. 檢查玩家是否靠蹬牆跳／跳躍觸碰到高空場地強力卡
  for (const c of fieldCardSpawns) {
    if (c.collected) continue;
    const dist3d = Math.hypot(player.x - c.x, player.y + 1.1 - c.y, player.z - c.z);
    if (dist3d <= 2.15) {
      c.collected = true;
      const def = FIELD_CARDS[c.cardId];
      sfx.playChargeReady();
      feel.addFovPunch(5.0);
      entityView.spawnElementalBurst(c.x, c.y, c.z, 'gemini', 20);
      if (c.cardId === 'reaper_scythe') {
        reaperScytheTimer = def.duration;
        showBanner('搶到【旋轉死神鐮刀】14 秒內每次揮擊射出穿透鐮刃！', 2.0);
      } else {
        heldFieldCard = c.cardId;
        showBanner(`搶到場地卡【${def.name}】按 [G] 施放！`, 2.0);
      }
      if (sceneMode === 'hub') {
        rangeCardRespawnTimer = 6.0;
      }
    }
  }

  // 靶場練習用高空卡 6 秒自動重生
  if (sceneMode === 'hub' && rangeCardRespawnTimer > 0) {
    rangeCardRespawnTimer -= dt;
    if (rangeCardRespawnTimer <= 0) {
      fieldCardSpawns.length = 0;
      fieldCardSpawns.push({
        id: `range-card-${Date.now()}`,
        cardId: FIELD_CARD_POOL[Math.floor(Math.random() * FIELD_CARD_POOL.length)],
        x: -22.5,
        y: 3.55,
        z: 2.7,
        collected: false,
      });
    }
  }

  // 2. 推進雙手場地卡施放演出
  if (activeFieldCast) {
    activeFieldCast.timer += dt;
    const p = activeFieldCast.timer / activeFieldCast.duration;
    if (!activeFieldCast.fired && p >= 0.56) {
      activeFieldCast.fired = true;
      executeFieldCardPayload(activeFieldCast.mode, fx, fy, fz);
    }
    if (p >= 1.0) {
      activeFieldCast = null;
    }
  }

  // 3. 限時死神鐮刀倒數
  if (reaperScytheTimer > 0) {
    reaperScytheTimer = Math.max(0, reaperScytheTimer - dt);
  }

  // 4. 推進旋轉鐮刃投射物（大範圍穿透收割！）
  for (let i = scytheWaves.length - 1; i >= 0; i--) {
    const sw = scytheWaves[i];
    sw.life -= dt;
    sw.x += sw.vx * dt;
    sw.z += sw.vz * dt;
    sw.spin += dt * 22.0;

    const hitSet = scytheWaveHitMap.get(sw.id);
    for (const e of enemies) {
      if (!e.isAlive || hitSet?.has(e.id)) continue;
      if (Math.hypot(e.x - sw.x, e.z - sw.z) <= sw.radius + e.radius) {
        hitSet?.add(e.id);
        const spd = Math.hypot(sw.vx, sw.vz) || 1;
        const nx = sw.vx / spd;
        const nz = sw.vz / spd;
        const res = e.applyDamage(75, 85, nx * 9.5, nz * 9.5, 0.55, true, 1.8, sw.x, sw.z, 'physical');
        stats.damageDealt += 75;
        entityView.spawnHitBurst(e.x, e.y + 1.2, e.z, nx, nz, true);
        sfx.playMeatHit(true, 0.6);
        feel.triggerHitmarker(0.16);
        if (res.killed) recordKill(e, nx, nz, e.archetype === 'roller' ? 8 : 16, 'AOE');
      }
    }

    if (sw.life <= 0 || world.intersectsSolidPoint(sw.x, sw.y, sw.z, 0.35)) {
      scytheWaveHitMap.delete(sw.id);
      scytheWaves.splice(i, 1);
    }
  }

  // 5. 推進奇點黑洞（持續強吸聚怪壓扁 ＋ 結尾坍縮巨爆！）
  for (let i = blackHoles.length - 1; i >= 0; i--) {
    const bh = blackHoles[i];
    const prevTick = Math.floor(bh.age / 0.32);
    bh.age += dt;
    const curTick = Math.floor(bh.age / 0.32);
    const doCrushTick = curTick > prevTick;

    for (const e of enemies) {
      if (!e.isAlive || e.isBeingExecuted) continue;
      const dx = bh.x - e.x;
      const dz = bh.z - e.z;
      const dist = Math.hypot(dx, dz);
      if (dist > bh.radius) continue;

      if (dist > 0.45) {
        const pull = (1 - dist / bh.radius) * 32.0 + 10.0;
        e.vx += (dx / dist) * pull * dt;
        e.vz += (dz / dist) * pull * dt;
      }
      e.y = Math.max(0.25, e.y + (0.85 - e.y) * Math.min(1, 5 * dt));
      e.vy = 0;
      if (!e.isExecutable) {
        e.stunTimer = Math.max(e.stunTimer, 0.35);
        e.stunKind = 'electric';
        e.state = 'STUNNED';
      }

      if (doCrushTick) {
        const cRes = e.applyDamage(16, 20, 0, 0, 0.35, true, 0, bh.x, bh.z, 'electric');
        stats.damageDealt += 16;
        if (cRes.killed) recordKill(e, 0, 0, e.archetype === 'roller' ? 8 : 15, 'AOE');
      }
    }

    if (bh.age >= bh.duration) {
      shockwaveRings.push(
        { x: bh.x, y: 0.2, z: bh.z, maxRadius: 8.8, age: 0, duration: 0.45, color: 0xa855f7 },
        { x: bh.x, y: 0.3, z: bh.z, maxRadius: 5.5, age: 0, duration: 0.3, color: 0xf472b6 },
      );
      entityView.spawnElementalBurst(bh.x, bh.y, bh.z, 'gemini', 28);
      sfx.playAoESlam();
      sfx.playLightning(true);
      feel.triggerHitstop(0.1);
      feel.addShake(0.45);

      for (const e of enemies) {
        if (!e.isAlive) continue;
        const d = Math.hypot(e.x - bh.x, e.z - bh.z);
        if (d <= 8.8) {
          const res = e.applyDamage(115, 140, 0, 0, 1.5, true, 4.5, bh.x, bh.z, 'physical');
          stats.damageDealt += 115;
          if (res.killed) recordKill(e, 0, 0, e.archetype === 'roller' ? 8 : 20, 'AOE');
        }
      }
      blackHoles.splice(i, 1);
    }
  }

  // 6. 推進重力反轉震爆（懸浮 1.8 秒後集體砸地！）
  for (let i = zeroGSuspended.length - 1; i >= 0; i--) {
    const item = zeroGSuspended[i];
    const e = item.enemy;
    if (!e.isAlive || e.isBeingExecuted) {
      zeroGSuspended.splice(i, 1);
      continue;
    }
    item.timer -= dt;
    if (item.timer > 0) {
      e.y = Math.max(e.y, 2.8 + Math.sin(item.timer * 5) * 0.25);
      e.vy = 0;
    } else if (!item.slammed) {
      item.slammed = true;
      e.vy = -28.0;
      e.y = 0;
      const res = e.applyDamage(95, 130, 0, 0, 1.6, true, 0, player.x, player.z, 'physical');
      stats.damageDealt += 95;
      shockwaveRings.push({ x: e.x, y: 0.1, z: e.z, maxRadius: 3.0, age: 0, duration: 0.25, color: 0x2dd4bf });
      entityView.spawnHitBurst(e.x, 0.3, e.z, 0, 0, true);
      if (res.killed) recordKill(e, 0, 0, e.archetype === 'roller' ? 8 : 18, 'AOE');
      sfx.playAoESlam();
      feel.addShake(0.28);
      zeroGSuspended.splice(i, 1);
    }
  }
}

const engine = new Engine(
  (dt) => {
    input.tickBuffers(dt);
    feel.update(dt);
    entityView.updateDebris(dt, world);

    if (sceneMode === 'hub') {
      hubView.updateAnimations(dt);
    }

    if (isGameOver || openStationModal !== 'none') return;

    if (playerInvulnTimer > 0) playerInvulnTimer = Math.max(0, playerInvulnTimer - dt);
    if (heavyAoeCooldown > 0) heavyAoeCooldown = Math.max(0, heavyAoeCooldown - dt);
    if (frenzyTimer > 0) frenzyTimer = Math.max(0, frenzyTimer - dt);

    // 再生力場護盾自動回充（脫離受傷 3.5 秒後每秒回充 12 點護盾）
    if (playerMaxShield > 0) {
      if (shieldRegenDelay > 0) {
        shieldRegenDelay = Math.max(0, shieldRegenDelay - dt);
      } else if (playerShield < playerMaxShield) {
        playerShield = Math.min(playerMaxShield, playerShield + 12.0 * dt);
      }
    }

    // 房間清空短暫慶祝延遲後彈出 4 選 1 機制詞條視窗
    if (pendingBoonModalTimer > 0) {
      pendingBoonModalTimer -= dt;
      if (pendingBoonModalTimer <= 0 && !boonOfferedThisRoom && sceneMode === 'arena' && !isGameOver) {
        openBoonModal();
        return;
      }
    }
    if (damageFlashAlpha > 0) {
      damageFlashAlpha = Math.max(0, damageFlashAlpha - dt * 2.8);
      damageFlashEl.style.opacity = damageFlashAlpha.toFixed(2);
    }
    if (goreFlashAlpha > 0) {
      goreFlashAlpha = Math.max(0, goreFlashAlpha - dt * 1.45);
      goreFlashEl.style.opacity = goreFlashAlpha.toFixed(2);
    }

    if (bannerTimer > 0) {
      bannerTimer -= dt;
      if (bannerTimer <= 0) {
        killBanner.style.display = 'none';
      }
    }

    hitmarkerEl.classList.toggle('active', feel.isHitmarkerActive);

    if (feel.tickHitstop(dt)) {
      return;
    }

    if (meleePhase === 'IDLE' && comboResetTimer > 0) {
      comboResetTimer -= dt;
      if (comboResetTimer <= 0) {
        comboStep = 0;
      }
    }

    if (snapAnimTimer > 0) snapAnimTimer = Math.max(0, snapAnimTimer - dt);
    if (boltFireCooldown > 0) boltFireCooldown = Math.max(0, boltFireCooldown - dt);
    if (snapReloadCooldown > 0) snapReloadCooldown = Math.max(0, snapReloadCooldown - dt);
    if (lightningFlash > 0) lightningFlash = Math.max(0, lightningFlash - dt * 3.5);

    const spellStatsNow = getSpellStats();
    if (creativeInfiniteEnergy) {
      voltEnergy = spellStatsNow.voltMaxEnergy;
    } else if (!isLightningChanneling) {
      if (voltRegenDelay > 0) {
        voltRegenDelay = Math.max(0, voltRegenDelay - dt);
      } else if (voltEnergy < spellStatsNow.voltMaxEnergy) {
        voltEnergy = Math.min(spellStatsNow.voltMaxEnergy, voltEnergy + spellStatsNow.voltRegenPerSec * dt);
      }
    }

    for (let i = lightningEffects.length - 1; i >= 0; i--) {
      lightningEffects[i].life -= dt;
      if (lightningEffects[i].life <= 0) lightningEffects.splice(i, 1);
    }
    for (let i = shockwaveRings.length - 1; i >= 0; i--) {
      shockwaveRings[i].age += dt;
      if (shockwaveRings[i].age >= shockwaveRings[i].duration) shockwaveRings.splice(i, 1);
    }
    for (let i = slashArcs.length - 1; i >= 0; i--) {
      slashArcs[i].age += dt;
      if (slashArcs[i].age >= slashArcs[i].duration) slashArcs.splice(i, 1);
    }
    for (let i = sparkBursts.length - 1; i >= 0; i--) {
      sparkBursts[i].age += dt;
      if (sparkBursts[i].age >= sparkBursts[i].duration) sparkBursts.splice(i, 1);
    }

    const { fx, fy, fz } = getCameraForward(player.yaw, player.pitch);
    const { fx: flatFx, fz: flatFz } = getCameraForward(player.yaw, 0);

    if (activeExecution) {
      const spec = EXECUTION_SPECS[activeExecution.type];
      // 在終結技第二擊即將砸下前的短暫瞬間加入 0.45× 微慢動作蓄勢張力，放大觀賞性！
      const preT = activeExecution.timer / activeExecution.duration;
      const inSlowMoWindow =
        !activeExecution.beat2Done && preT >= spec.beat2At - 0.11 && preT < spec.beat2At - 0.02;
      const stepDt = inSlowMoWindow ? dt * 0.48 : dt;

      activeExecution.timer += stepDt;
      const t = Math.min(1, activeExecution.timer / activeExecution.duration);
      activeExecution.target.execProgress = t;

      // 動態檢測周圍敵人數量（>= 2 名其他警戒敵人於 6.2m 內即觸發圍攻風險）
      activeExecution.crowdAmbush = countCrowdingEnemies(activeExecution.target, 6.2) >= 2;

      // 前 22% 時間平滑切入最佳處決距離與鏡頭鎖定角
      const posBlend = Math.min(1, t / 0.22);
      const posEase = 1 - Math.pow(1 - posBlend, 3);
      player.x = activeExecution.startX + (activeExecution.endX - activeExecution.startX) * posEase;
      player.z = activeExecution.startZ + (activeExecution.endZ - activeExecution.startZ) * posEase;
      player.yaw = lerpAngleShort(activeExecution.startYaw, activeExecution.targetYaw, posEase);

      // 鏡頭俯仰角精準鎖定至與 ViewModel 錘面 FK 解算完全一致的角度，確保錘面死死貼在目標部位正中央！
      let desiredPitch = -0.24;
      if (activeExecution.type === 'FRONT') {
        desiredPitch = t < 0.34 ? -0.38 : t < 0.58 ? -0.04 : t < 0.72 ? -0.26 : -0.36;
      } else if (activeExecution.type === 'LEG') {
        desiredPitch = t < 0.36 ? -0.62 : t < 0.68 ? -0.12 : 0.24;
      } else if (activeExecution.type === 'HEAD') {
        desiredPitch = t < 0.35 ? -0.12 : t < 0.58 ? -0.18 : t < 0.72 ? -0.42 : -0.52;
      } else if (activeExecution.type === 'BACK') {
        desiredPitch = t < 0.34 ? -0.38 : -0.30;
      } else if (activeExecution.type === 'WALL') {
        desiredPitch = -0.06;
      } else {
        desiredPitch = t < 0.34 ? -0.28 : -0.36;
      }
      player.pitch += (desiredPitch - player.pitch) * Math.min(1, 14 * dt);

      // 第二擊蓄力頂點前縮緊 FOV（-7°），放大高舉蓄勁的壓迫感，隨後在 Beat 2 猛然爆開 (+14°)
      if (!activeExecution.windupFovPulled && t >= spec.beat2At - 0.16) {
        activeExecution.windupFovPulled = true;
        feel.addFovPunch(-7.0);
        sfx.playWhoosh(true, 1.0);
      }

      // Beat 1：斷腿／砸腳／左劈四肢著地／砸後腿四肢著地／頭撞牆壁
      if (!activeExecution.beat1Done && t >= spec.beat1At) {
        activeExecution.beat1Done = true;
        triggerExecutionBeat1(activeExecution);
      }

      // Beat 2：錘面貼緊敵方部位爆發終結（頭入胸／上挑飛頭／頭碎／全壘打擊飛／撞牆爆頭）
      if (!activeExecution.beat2Done && t >= spec.beat2At) {
        activeExecution.beat2Done = true;
        triggerExecutionBeat2(activeExecution);
      }

      // 貼面碾壓停頓結束、錘子準備抬起瞬間，將敵人切換為「完整定向殘缺屍體」倒伏於地面（不爆炸）
      if (activeExecution.beat2Done && !activeExecution.corpseSwapped && t >= spec.beat2At + 0.14) {
        activeExecution.corpseSwapped = true;
        const tgt = activeExecution.target;
        const ddx = tgt.x - player.x;
        const ddz = tgt.z - player.z;
        const dLen = Math.hypot(ddx, ddz) || 1;
        entityView.spawnExecutionCorpse(tgt, activeExecution.type, ddx / dLen, ddz / dLen);
        tgt.kill();
      }

      if (t >= 1) {
        if (!activeExecution.corpseSwapped) {
          const tgt = activeExecution.target;
          const ddx = tgt.x - player.x;
          const ddz = tgt.z - player.z;
          const dLen = Math.hypot(ddx, ddz) || 1;
          entityView.spawnExecutionCorpse(tgt, activeExecution.type, ddx / dLen, ddz / dLen);
          tgt.kill();
        }
        activeExecution.target.clearExecutionFlags();
        activeExecution = null;
      }
    } else if (input.isPointerLocked) {
      player.update(dt, input, world);

      const diveLand = player.consumeDiveLanding();
      if (diveLand) {
        triggerWallJumpSpecialLanding(diveLand.peakY, diveLand.chain);
      }

      if (input.consumeBuffer('useFieldCard') && heldFieldCard && !activeFieldCast) {
        startFieldCardCast();
      }

      if (meleePhase === 'IDLE' && !isHoldingForCharge && !thrownWeapon.isActive) {
        if (input.consumeBuffer('weapon1')) {
          currentWeaponId = 'warhammer';
          comboStep = 0;
        }
        if (input.consumeBuffer('weapon2')) {
          currentWeaponId = 'axe';
          comboStep = 0;
        }
      }

      if (input.consumeBuffer('openSkills')) {
        openSkillsModal();
        return;
      }

      if (input.consumeBuffer('switchMagic')) {
        activeSpell = activeSpell === 'snap_bolts' ? 'chain_lightning' : 'snap_bolts';
        qTrackingLightning = false;
        isLightningChanneling = false;
      }

      if (!propSystem.heldProp && input.consumeBuffer('castMagic')) {
        if (activeSpell === 'snap_bolts') {
          castSnapBolts(fx, fy, fz);
        } else {
          qTrackingLightning = true;
          qHoldTimer = 0;
          isLightningChanneling = false;
        }
      }

      if (qTrackingLightning && activeSpell === 'chain_lightning' && !propSystem.heldProp) {
        if (input.isDown('KeyQ')) {
          qHoldTimer += dt;
          if (qHoldTimer >= SPELL_CONFIG.chain_lightning.holdThreshold) {
            isLightningChanneling = true;
            tickLightningChannelBeam(dt, fx, fy, fz);
          }
        } else {
          if (!isLightningChanneling) {
            castTapChainLightning(fx, fy, fz);
          }
          qTrackingLightning = false;
          isLightningChanneling = false;
          qHoldTimer = 0;
        }
      } else {
        isLightningChanneling = false;
      }

      if (
        input.consumeBuffer('weaponSkill') &&
        !propSystem.heldProp &&
        meleePhase === 'IDLE' &&
        !isHoldingForCharge
      ) {
        if (thrownWeapon.isActive) {
          thrownWeapon.recall();
          sfx.playWhoosh(false, 0.3);
        } else {
          const pose = player.getRenderPose(1);
          thrownWeapon.throwWeapon(currentWeaponId, pose.x, pose.y, pose.z, fx, fy, fz);
          sfx.playWhoosh(true, 0.7);
          feel.addKick(0.06, -0.05);
        }
      }

      if (input.consumeBuffer('lightAttack')) {
        if (propSystem.heldProp) {
          const pose = player.getRenderPose(1);
          propSystem.throwHeld(pose.x, pose.y, pose.z, fx, fy, fz);
          sfx.playWhoosh(true, 0.3);
          feel.addKick(0.05, 0);
        } else if (!thrownWeapon.isActive && meleePhase === 'IDLE' && !isHoldingForCharge) {
          isHoldingForCharge = true;
          lmbHoldTimer = 0;
          currentChargeRatio = 0;
          chargeFullChimed = false;
        }
      }

      if (isHoldingForCharge) {
        const lightSpec = WEAPONS[currentWeaponId].light;
        const combo = WEAPONS[currentWeaponId].lightCombo;
        currentSwingPattern = combo[comboStep % combo.length];
        currentAttackKind = 'light';

        if (input.isLeftMouseDown) {
          lmbHoldTimer += dt;
          if (lmbHoldTimer >= lightSpec.chargeMinHold) {
            meleePhase = 'CHARGING';
            const effectiveMax = lightSpec.chargeMaxTime / getChargeSpeedMult();
            const raw = (lmbHoldTimer - lightSpec.chargeMinHold) / effectiveMax;
            currentChargeRatio = Math.max(0, Math.min(1, raw));
            if (currentChargeRatio >= 1 && !chargeFullChimed) {
              chargeFullChimed = true;
              sfx.playChargeReady();
              feel.addFovPunch(-3.0);
            }
          }
        } else {
          input.consumeBuffer('lightRelease');
          const ratio = meleePhase === 'CHARGING' ? Math.max(0.2, currentChargeRatio) : 0;
          isHoldingForCharge = false;
          lmbHoldTimer = 0;
          beginAttackWindup('light', ratio);
        }
      } else {
        input.consumeBuffer('lightRelease');
      }

      if (input.consumeBuffer('heavyAttack') && !propSystem.heldProp && !activeFieldCast) {
        if (!player.isGrounded && player.wallJumpEmpowered && !player.isAerialDiving && !thrownWeapon.isActive) {
          if (player.triggerAerialDive(flatFx, flatFz)) {
            meleePhase = 'IDLE';
            isHoldingForCharge = false;
            currentChargeRatio = 0;
            sfx.playWhoosh(true, 1.0);
            feel.addFovPunch(-6.0);
          }
        } else if (
          !thrownWeapon.isActive &&
          meleePhase === 'IDLE' &&
          !isHoldingForCharge &&
          heavyAoeCooldown <= 0
        ) {
          beginAttackWindup('heavy', 0);
        }
      }

      // ===== 場景分流互動 [E] =====
      if (sceneMode === 'hub') {
        const station = findNearestHubStation();
        const execCandidate = findExecutableTarget(flatFx, flatFz);
        if (input.consumeBuffer('interact')) {
          if (execCandidate && !propSystem.heldProp) {
            startExecution(execCandidate);
          } else if (station) {
            if (station.id === 'armory') {
              openArmoryModal();
            } else if (station.id === 'skills') {
              openSkillsModal();
            } else if (station.id === 'bar') {
              openBarModal();
            } else if (station.id === 'range_console') {
              openRangeModal();
            } else if (station.id === 'vending') {
              if (gold >= 15) {
                gold -= 15;
                playerHp = Math.min(getMaxPlayerHp() + 30, Math.max(getMaxPlayerHp() + 30, playerHp + 45));
                sfx.playSnap();
                sfx.playChargeReady();
                showBanner('喝下飲料：滿血並附帶 +30 護盾', 1.4);
              } else {
                sfx.playWallClank();
                showBanner('金幣不足（需要 15G）', 1.0);
              }
            } else if (station.id === 'mission_gate') {
              openGateModal();
            }
          }
        }
        if (input.consumeBuffer('toggleDoor')) {
          hubGateTargetOpen = !hubGateTargetOpen;
        }
      } else {
        const execCandidate = findExecutableTarget(flatFx, flatFz);
        const pose = player.getRenderPose(1);
        const grabCandidate = propSystem.findGrabbable(pose.x, pose.y, pose.z, fx, fy, fz);
        const distToDoor = Math.hypot(player.x, player.z - currentDoorZ);
        const nearDoor = distToDoor < 6.0;

        // [F] 專職抓取／放下場景物件（不與 E 處決衝突！）
        if (input.consumeBuffer('grabProp')) {
          if (propSystem.heldProp) {
            propSystem.drop(world, player.x, player.z, flatFx, flatFz);
            rebuildNavigation();
          } else if (grabCandidate) {
            propSystem.grab(grabCandidate, world);
            rebuildNavigation();
          }
        }

        // [E] 專職處決與開門互動
        if (input.consumeBuffer('interact')) {
          if (execCandidate && !propSystem.heldProp) {
            startExecution(execCandidate);
          } else if (nearDoor) {
            arenaDoorTargetOpen = !arenaDoorTargetOpen;
          }
        }

        if (input.consumeBuffer('toggleDoor')) {
          arenaDoorTargetOpen = !arenaDoorTargetOpen;
        }
      }
    }

    // 推進近戰狀態機
    if (meleePhase !== 'IDLE' && meleePhase !== 'CHARGING') {
      const spec = WEAPONS[currentWeaponId][currentAttackKind];
      phaseTimer -= dt * (frenzyTimer > 0 ? 1.18 : 1.0);

      if (meleePhase === 'WINDUP') {
        if (phaseTimer <= 0) {
          enterActiveSwing();
        }
      } else if (meleePhase === 'ACTIVE') {
        const activeProgress = 1 - Math.max(0, phaseTimer) / Math.max(0.001, phaseDuration);
        const outcome = checkActiveMeleeImpact(activeProgress);

        if (
          outcome !== 'CLANK' &&
          currentAttackKind === 'heavy' &&
          !heavySlamTriggered &&
          activeProgress >= 0.8
        ) {
          heavySlamTriggered = true;
          const flatLen = Math.hypot(flatFx, flatFz) || 1;
          triggerHeavyAoEShockwave(flatFx / flatLen, flatFz / flatLen);
        }

        if (outcome === 'CLANK') {
          impactActiveT = activeProgress;
          meleePhase = 'RECOIL';
          phaseDuration = Math.max(0.24, spec.recoilDuration);
          phaseTimer = phaseDuration;
          currentChargeRatio = 0;
        } else if (outcome === 'HIT' && !spec.ignoreRecoil) {
          // 擊中肉體×機械：進入「阻尼貫穿 CLEAVE」而非牆面反彈！腿部貫穿時間略深沉，手臂較俐落
          impactActiveT = activeProgress;
          meleePhase = 'CLEAVE';
          phaseDuration = spec.recoilDuration * (0.92 + currentCleaveDepth * 0.42);
          phaseTimer = phaseDuration;
          currentChargeRatio = 0;
        } else if (phaseTimer <= 0) {
          meleePhase = 'RECOVERY';
          phaseDuration = spec.recovery;
          phaseTimer = spec.recovery;
          currentChargeRatio = 0;
        }
      } else if (meleePhase === 'CLEAVE' || meleePhase === 'RECOIL' || meleePhase === 'RECOVERY') {
        if (phaseTimer <= 0) {
          meleePhase = 'IDLE';
          currentChargeRatio = 0;
        }
      }
    }

    // ===== 場景各自物理與門動畫推進 =====
    if (sceneMode === 'hub') {
      // 玩家走出圓形艙室後（z < 9.6），艙門自動關閉並鎖上碰撞體
      if (!podClosed && player.z < 9.6) {
        podClosed = true;
        sfx.playWallClank();
        showBanner('圓形艙室已封閉', 1.1);
      }
      const podTarget = podClosed ? 0 : 1;
      if (podOpenProgress > podTarget) {
        podOpenProgress = Math.max(podTarget, podOpenProgress - 1.6 * dt);
      } else if (podOpenProgress < podTarget) {
        podOpenProgress = Math.min(podTarget, podOpenProgress + 1.6 * dt);
      }
      world.setBoxSolid('hub-pod-door', podOpenProgress < 0.45);
      hubView.updatePodDoor(podOpenProgress);

      // 北側關卡出發大門動畫＋穿過大門進入戰鬥關卡
      if (hubGateTargetOpen && hubGateOpenProgress < 1) {
        hubGateOpenProgress = Math.min(1, hubGateOpenProgress + 1.55 * dt);
      } else if (!hubGateTargetOpen && hubGateOpenProgress > 0) {
        hubGateOpenProgress = Math.max(0, hubGateOpenProgress - 1.55 * dt);
      }
      world.setBoxSolid('hub-gate', hubGateOpenProgress < 0.75);
      hubView.updateMissionGate(hubGateOpenProgress, hubGateTargetOpen);

      if (hubGateOpenProgress > 0.75 && player.z < HUB_DIMENSIONS.gateZ - 1.5) {
        const targetRoom = queuedDeployRoomId === 'random' ? undefined : queuedDeployRoomId;
        enterCombatArena(targetRoom, 1);
        return;
      }

      // 推動西側試煉靶場內的靶怪（木樁或實戰 AI），並限制實戰怪絕不跑出靶場進入酒吧區
      if (enemies.length > 0) {
        const playerInRange = player.x < -11.0;
        if (!rangeDummyMode && playerInRange) {
          aiDirector.update(dt, player.x, player.z, player.yaw, enemies, navGrid);
        }
        for (const enemy of enemies) {
          if (!rangeDummyMode && !playerInRange && enemy.isAlerted) {
            enemy.targetX = enemy.spawnX;
            enemy.targetZ = enemy.spawnZ;
          }
          enemy.update(
            dt,
            world,
            navGrid,
            aiDirector,
            playerInRange ? player.x : -24.0,
            playerInRange ? player.z : 2.5,
            enemies,
            handlePlayerDamaged,
            handleEliteActionEvent,
            handleEnemyPoisonTick,
          );
        }
        resolvePlayerEnemyCollisions();
      }
    } else {
      aiDirector.update(dt, player.x, player.z, player.yaw, enemies, navGrid, {
        onEvolutionStarted: (_runner, urgent) => {
          sfx.playLightning(false);
          feel.addShake(0.18);
          showBanner(
            urgent ? '終局警訊：殘存實驗體正在緊急突變，快攔截！' : '遠處有實驗體正在逃跑突變，快突圍攔截！',
            2.2,
          );
        },
        onEliteSurgeStarted: () => {
          showBanner('變異體倒下，外圍敵人衝進來了！', 1.45);
        },
        onSearchSpreadStarted: () => {
          showBanner('敵群散開搜索中', 1.4);
        },
        onEncircleStarted: () => {
          showBanner('敵群展開包圍', 1.4);
        },
        onEndgameHuntStarted: () => {
          sfx.playWhoosh(true, 0.8);
          showBanner('殘敵主動追獵', 1.6);
        },
      });
      for (const enemy of enemies) {
        enemy.update(
          dt,
          world,
          navGrid,
          aiDirector,
          player.x,
          player.z,
          enemies,
          handlePlayerDamaged,
          handleEliteActionEvent,
          handleEnemyPoisonTick,
          currentRoomCorpses,
          (cx, cz) => {
            entityView.spawnBloodFountain(cx, 0.22, cz, 0, 0.65, 0, 5, 2.2, 0.4);
          },
        );
      }

      // 檢查是否有逃跑敵人完成進化 → 現場突變成全新四臂變異菁英怪！
      for (let i = enemies.length - 1; i >= 0; i--) {
        const e = enemies[i];
        if (!e.isAlive || !e.readyToMutate) continue;
        const mx = e.x;
        const mz = e.z;
        const myaw = e.facingYaw;
        e.kill();
        enemies.splice(i, 1);

        const hpScale = getStageRoundInfo(currentStageLevel).hpScale;
        const newbornElite = new Enemy(
          `elite-mutated-${++mutatedEliteSeq}`,
          'elite',
          mx,
          mz,
          myaw,
          0,
          'standard',
          'mutant_blades',
          hpScale,
          currentStageLevel,
        );
        newbornElite.autoRespawn = false;
        newbornElite.alert();
        enemies.push(newbornElite);

        shockwaveRings.push(
          { x: mx, y: 0.15, z: mz, maxRadius: 6.5, age: 0, duration: 0.48, color: 0xd946ef },
          { x: mx, y: 0.25, z: mz, maxRadius: 4.0, age: 0, duration: 0.34, color: 0x4ade80 },
        );
        spawnSparks(mx, 1.4, mz, 0xe879f9);
        sfx.playAoESlam();
        sfx.playLightning(true);
        feel.addShake(0.38);
        showBanner('突變完成！新的四臂變異體出現了', 2.1);
      }

      // 檢測房間清場：當所有核心敵人（非滾球怪）全數肅清時開啟北門、發放清場獎金並彈出 4 選 1 詞條
      if (!roomCleared && enemies.every((e) => !e.isAlive || e.archetype === 'roller')) {
        roomCleared = true;
        arenaDoorTargetOpen = true;
        const clearBonus = addGold(40 + currentStageLevel * 14);
        playerHp = Math.min(getMaxPlayerHp() + 30, Math.max(playerHp, Math.min(getMaxPlayerHp(), playerHp + 25)));
        if (currentStageLevel > bestStageCleared) bestStageCleared = currentStageLevel;
        saveProgress();
        sfx.playChargeReady();
        const BOON_STAGE_INTERVAL = 3;
        if (currentStageLevel < TOTAL_CAMPAIGN_STAGES) {
          if (currentStageLevel % BOON_STAGE_INTERVAL === 0) {
            pendingBoonModalTimer = 0.72;
            showBanner(`清空｜+${clearBonus}G  +25HP｜詞條解鎖`, 1.9);
          } else {
            const leftToBoon = BOON_STAGE_INTERVAL - (currentStageLevel % BOON_STAGE_INTERVAL);
            showBanner(`清空｜+${clearBonus}G  +25HP（再清 ${leftToBoon} 房選詞條）`, 2.0);
          }
        } else {
          showBanner(`第 ${TOTAL_CAMPAIGN_STAGES} 關清空｜穿過北門結算`, 2.4);
        }
      }

      resolvePlayerEnemyCollisions();
      worldView.updateVentLights(aiDirector.vents);

      const doorSpeed = 1.55;
      if (arenaDoorTargetOpen && arenaDoorOpenProgress < 1) {
        arenaDoorOpenProgress = Math.min(1, arenaDoorOpenProgress + doorSpeed * dt);
      } else if (!arenaDoorTargetOpen && arenaDoorOpenProgress > 0) {
        arenaDoorOpenProgress = Math.max(0, arenaDoorOpenProgress - doorSpeed * dt);
      }
      const doorSolid = arenaDoorOpenProgress < 0.75;
      world.setBoxSolid('main-door', doorSolid);
      if (doorSolid !== lastArenaDoorSolid) {
        lastArenaDoorSolid = doorSolid;
        rebuildNavigation();
      }
      worldView.updateDoorAnimation(arenaDoorOpenProgress, arenaDoorTargetOpen);

      // 走過戰鬥關卡北側出口門 → 三輪九房推進（完成第 9 房即結算通關，後續開放 Boss 房）
      if (arenaDoorOpenProgress > 0.75 && player.z < currentDoorZ - 2.6) {
        if (currentStageLevel >= TOTAL_CAMPAIGN_STAGES) {
          gold += 150;
          sfx.playChargeReady();
          openRunSummary(true);
          return;
        }
        enterCombatArena(undefined, currentStageLevel + 1);
        return;
      }
    }

    const camPose = player.getRenderPose(1);
    const rx = Math.cos(player.yaw);
    const rz = -Math.sin(player.yaw);

    thrownWeapon.update(
      dt,
      world,
      enemies,
      camPose.x + rx * 0.4,
      camPose.y - 0.3,
      camPose.z + rz * 0.4,
      (enemy, dirX, dirZ, isReturning) => {
        const dmg = Math.round(
          (isReturning ? THROW_CONFIG.returnDamage : THROW_CONFIG.outboundDamage) * getMeleeDmgMult(),
        );
        const pushForce = isReturning ? THROW_CONFIG.returnPull : THROW_CONFIG.knockback;
        const res = enemy.applyDamage(
          dmg,
          THROW_CONFIG.stagger,
          dirX * pushForce,
          dirZ * pushForce,
          isReturning ? 0.4 : 0,
          isReturning,
          0,
          undefined,
          undefined,
          'physical',
        );
        stats.damageDealt += dmg;
        entityView.spawnHitBurst(enemy.x, enemy.y + 1.2, enemy.z, dirX, dirZ, isReturning);
        sfx.playMeatHit(true, isReturning ? 0.5 : 0.2);
        feel.triggerHitstop(isReturning ? 0.05 : 0.032);
        feel.addShake(isReturning ? 0.22 : 0.14);
        feel.triggerHitmarker(0.18);
        if (res.interruptedEvolution) {
          gold += 25;
          sfx.playCounter();
          showBanner('飛錘打斷突變！+25G', 1.45);
        } else if (res.countered) {
          stats.counters++;
          sfx.playCounter();
          showBanner(res.becameExecutable ? '飛錘反擊！按 [E] 處決' : '飛錘反擊暈眩！', 1.05);
        } else if (isReturning) {
          showBanner('回錘重擊！', 0.75);
        }
        if (res.killed) recordKill(enemy, dirX, dirZ, enemy.archetype === 'roller' ? 8 : 15, 'NORMAL');
      },
      () => {
        spawnSparks(thrownWeapon.x, thrownWeapon.y, thrownWeapon.z, 0xfbbf24);
        sfx.playWallClank();
        feel.addShake(0.1);
      },
    );

    if (sceneMode === 'arena') {
      const propNavDirty = propSystem.update(
        dt,
        world,
        enemies,
        camPose.x,
        camPose.y,
        camPose.z,
        fx,
        fy,
        fz,
        (impact) => {
          if (impact.enemy) {
            const hadShield = impact.enemy.hasShield && impact.enemy.shieldIntact;
            const res = impact.enemy.applyDamage(
              42,
              95,
              fx * 9.5,
              fz * 9.5,
              1.0,
              true,
              2.5,
              undefined,
              undefined,
              'physical',
            );
            stats.damageDealt += 42;
            if (hadShield && !impact.enemy.shieldIntact) {
              entityView.spawnShieldShatter(impact.x, impact.y, impact.z, fx, fz);
            } else {
              entityView.spawnHitBurst(impact.x, impact.y, impact.z, fx, fz, true);
            }
            sfx.playAoESlam();
            feel.triggerHitstop(0.075);
            feel.addShake(0.32);
            feel.triggerHitmarker();
            if (res.countered) {
              stats.counters++;
              sfx.playCounter();
            }
            if (res.killed) {
              recordKill(impact.enemy, fx, fz, impact.enemy.archetype === 'roller' ? 8 : 20, 'AOE');
            } else if (res.becameExecutable) {
              showBanner('重物砸暈 — 按 [E] 處決', 1.2);
            }
          } else {
            sfx.playMeatHit(false, 0);
            feel.addShake(0.1);
          }
        },
      );
      if (propNavDirty) {
        rebuildNavigation();
      }
    }

    updateMagicBolts(dt);
    updateFieldCardsAndSpecialFx(dt, fx, fy, fz);

    // 詞條：飛錘迴旋磁場（戰錘空中懸停期間脈衝吸附周圍敵人）
    if (thrownWeapon.state === 'HOVER' && getBoonCount('ricochet_storm') > 0) {
      hammerPullAccum += dt;
      for (const e of enemies) {
        if (!e.isAlive || e.isBeingExecuted) continue;
        const dx = thrownWeapon.x - e.x;
        const dz = thrownWeapon.z - e.z;
        const d = Math.hypot(dx, dz);
        if (d > 0.8 && d <= 7.2) {
          e.vx += (dx / d) * 14.0 * dt;
          e.vz += (dz / d) * 14.0 * dt;
        }
      }
      if (hammerPullAccum >= 0.38) {
        hammerPullAccum = 0;
        shockwaveRings.push({
          x: thrownWeapon.x,
          y: Math.max(0.2, thrownWeapon.y * 0.5),
          z: thrownWeapon.z,
          maxRadius: 3.4,
          age: 0,
          duration: 0.28,
          color: 0xa855f7,
        });
      }
    }

    // ===== HUD 更新 =====
    if (meleePhase === 'CHARGING') {
      chargeWrap.style.display = 'block';
      chargeFill.style.width = `${Math.round(currentChargeRatio * 100)}%`;
      chargeFill.classList.toggle('full', currentChargeRatio >= 0.99);
    } else {
      chargeWrap.style.display = 'none';
    }

    // 再生力場護盾條更新
    if (playerMaxShield > 0) {
      shieldBarWrap.classList.remove('hidden');
      const shPct = Math.max(0, Math.min(100, (playerShield / playerMaxShield) * 100));
      shieldFillEl.style.width = `${shPct}%`;
      shieldTextEl.textContent = `護盾 ${Math.round(playerShield)} / ${playerMaxShield}`;
    } else {
      shieldBarWrap.classList.add('hidden');
    }

    // 右下角場地強力卡／死神鐮刀限時提示框
    if (reaperScytheTimer > 0) {
      fieldCardBadge.classList.remove('hidden');
      fieldCardBadge.style.borderColor = '#ef4444';
      fieldCardBadge.textContent = `死神鐮刀 ${reaperScytheTimer.toFixed(1)}s`;
    } else if (heldFieldCard) {
      const def = FIELD_CARDS[heldFieldCard];
      fieldCardBadge.classList.remove('hidden');
      fieldCardBadge.style.borderColor = def.hexStr;
      fieldCardBadge.textContent = `[G] ${def.name}`;
    } else {
      fieldCardBadge.classList.add('hidden');
    }

    const maxHp = getMaxPlayerHp();
    const hpPct = Math.max(0, Math.min(100, (playerHp / maxHp) * 100));
    hpFillEl.style.width = `${hpPct}%`;
    hpFillEl.classList.toggle('overheal', playerHp > maxHp);
    hpTrailEl.style.width = `${hpPct}%`;
    hpTextEl.textContent = `${playerHp} / ${maxHp}`;
    hpCrestEl.classList.toggle('low-hp', hpPct <= 35);

    // 殘血紅光閃爍警告特效（<= 35% 開始呼吸紅閃，<= 20% 急促心跳紅閃）
    if (!isGameOver && playerHp > 0 && hpPct <= 35) {
      const severity = Math.min(1, (35 - hpPct) / 22);
      lowHpVignetteEl.style.opacity = (0.38 + severity * 0.52).toFixed(2);
      lowHpVignetteEl.classList.toggle('active', hpPct > 20);
      lowHpVignetteEl.classList.toggle('critical', hpPct <= 20);
    } else {
      lowHpVignetteEl.style.opacity = '0';
      lowHpVignetteEl.classList.remove('active', 'critical');
    }
    goldPanel.textContent = `金幣 ${gold}`;
    streakPanel.textContent =
      sceneMode === 'hub'
        ? `整備室  •  強化 Lv.${upgrades.meleeLv + upgrades.hpLv + upgrades.chargeLv + upgrades.spellLv}`
        : `擊殺 ${stats.kills}  •  處決 ${stats.executions}`;

    const ssHud = getSpellStats();
    const activeBolts = countActiveBoltSlots();
    const slotVisualBar = boltSlotsActive
      .slice(0, ssHud.boltMaxSlots)
      .map((on) => (on ? '◆' : '◇'))
      .join('');
    const spellStatus =
      activeSpell === 'snap_bolts'
        ? activeBolts > 0
          ? `蜉蝣遺物 [${slotVisualBar}]`
          : snapReloadCooldown > 0
            ? `蜉蝣遺物（裝填 ${snapReloadCooldown.toFixed(1)}s）`
            : `蜉蝣遺物 [Q 喚出 ${ssHud.boltMaxSlots} 枚]`
        : isLightningChanneling
          ? '雷霆擊 [硬控放電中]'
          : '雷霆擊 [Q 點按連鎖 / 長按硬控]';

    // 右下角雷霆電能條更新
    const showVoltBar = activeSpell === 'chain_lightning' || voltEnergy < ssHud.voltMaxEnergy - 0.5;
    voltBarWrap.style.display = showVoltBar ? 'block' : 'none';
    voltBarWrap.classList.toggle('channeling', isLightningChanneling);
    const voltPct = Math.max(0, Math.min(100, (voltEnergy / ssHud.voltMaxEnergy) * 100));
    voltFillEl.style.width = `${voltPct}%`;
    voltFillEl.classList.toggle('overload', ssHud.voltVisualTier >= 2 || isLightningChanneling);
    voltLabelEl.textContent = creativeInfiniteEnergy ? '雷霆電能（無限）' : '雷霆電能';
    voltValueEl.textContent = `${Math.round(voltEnergy)} / ${ssHud.voltMaxEnergy}`;

    const slamStatus = heavyAoeCooldown > 0 ? `震地 ${heavyAoeCooldown.toFixed(1)}s` : '右鍵震地就緒';
    const weaponStateStr = thrownWeapon.isActive
      ? `${WEAPONS[currentWeaponId].name} [投出中]`
      : `${WEAPONS[currentWeaponId].name} [${slamStatus}]`;

    loadoutBar.textContent = `${weaponStateStr}   |   ${spellStatus}`;

    if (sceneMode === 'hub') {
      const inRange = player.x < -11.0;
      const creativeTag = creativeMode ? ' [創造模式]' : '';
      debugPanel.textContent = [
        `位置：${inRange ? `試煉靶場（Lv.${rangeLevel}・${rangeDummyMode ? '木樁' : '實戰'}）` : '整備室'}${creativeTag}  |  [K] 技能樹`,
        `強化：近戰 +${upgrades.meleeLv * 15}% | 血上限 ${maxHp} | 蓄力 +${upgrades.chargeLv * 18}% | 能力 +${upgrades.spellLv * 20}%`,
        `大門：${hubGateTargetOpen ? '已開啟，直走進入關卡' : '關閉中，靠近按 E 選房'}`,
      ].join('\n');

      const hubExec = !activeExecution ? findExecutableTarget(flatFx, flatFz) : null;
      const station = findNearestHubStation();
      if (hubExec) {
        const execType = contextResolver.resolveExecution(player, hubExec, world);
        contextBadge.className = 'execute';
        contextBadge.style.display = 'block';
        contextBadge.textContent = `[E] 處決：${EXECUTION_SPECS[execType].label}`;
      } else if (station) {
        contextBadge.className = station.id === 'mission_gate' ? 'combo' : '';
        contextBadge.style.display = 'block';
        contextBadge.textContent =
          station.id === 'mission_gate' && hubGateTargetOpen
            ? `大門已開（${queuedDeployRoomId === 'random' ? '三輪十五關推進' : ROOM_CATALOG.find((r) => r.id === queuedDeployRoomId)?.name}）直走出擊  |  [E] 重選`
            : station.label;
      } else if (!player.isGrounded && player.wallJumpEmpowered && !player.isAerialDiving) {
        contextBadge.className = 'combo';
        contextBadge.style.display = 'block';
        contextBadge.textContent =
          currentWeaponId === 'warhammer'
            ? '⚡ 蹬牆充能！按 [右鍵] 試打撼地擊'
            : '⚡ 蹬牆充能！按 [右鍵] 試打空降旋斬';
      } else {
        contextBadge.style.display = 'none';
      }
    } else {
      const ai = aiDirector.summary;
      const modeName =
        ai.tacticalMode === 'ENDGAME_HUNT'
          ? '終局追獵'
          : ai.tacticalMode === 'SEARCH_SPREAD'
            ? '脫離視野・扇形搜房'
            : ai.tacticalMode === 'WIDE_ENCIRCLE'
              ? '擴散包圍網'
              : ai.tacticalMode === 'ELITE_DUEL_YIELD'
                ? '變異體單挑（外圍張網）'
                : ai.tacticalMode === 'ELITE_DOWN_SURGE'
                  ? '外圍合圍撲殺'
                  : '接戰中';
      const evoTag =
        ai.evolvingProgress > 0 ? `  |  突變進度 ${Math.round(ai.evolvingProgress * 100)}%` : '';
      const aiLine =
        ai.alertedCount === 0
          ? ai.unalertedCount === 0 ? '區域已清空' : `未驚動（剩餘 ${ai.unalertedCount} 隻）`
          : `${modeName}（前線 ${ai.engagedCount}/3・外圍 ${ai.perimeterCount}）${evoTag}`;

      debugPanel.textContent = [
        `第 ${getStageRoundInfo(currentStageLevel).round} 輪 (${getStageRoundInfo(currentStageLevel).roomInRound}/${ROOMS_PER_ROUND}・總 ${currentStageLevel}/${TOTAL_CAMPAIGN_STAGES})｜${currentRoomName}（${currentVariantLabel}）${creativeMode ? ' [創造]' : ''}`,
        `AI    : ${aiLine}`,
        `動作：${SWING_PATTERNS[currentSwingPattern].label}${meleePhase === 'CHARGING' ? ` 蓄力 ${Math.round(currentChargeRatio * 100)}%` : ''}  |  蹬牆跳：${player.wallJumpsLeft}/${player.maxWallJumps}`, 
      ].join('\n');

      const execTarget = !propSystem.heldProp && !activeExecution ? findExecutableTarget(flatFx, flatFz) : null;
      if (activeExecution) {
        if (activeExecution.crowdAmbush) {
          contextBadge.className = 'execute';
          contextBadge.style.display = 'block';
          contextBadge.textContent = '警戒：周圍敵人正在趁隙偷襲！';
        } else {
          contextBadge.className = 'combo';
          contextBadge.style.display = 'block';
          contextBadge.textContent = `處決中：${EXECUTION_SPECS[activeExecution.type].label}`;
        }
      } else if (execTarget) {
        const execType = contextResolver.resolveExecution(player, execTarget, world);
        const crowdCount = countCrowdingEnemies(execTarget, 6.2);
        const riskTag = crowdCount >= 2 ? '（注意圍攻）' : '';
        contextBadge.className = 'execute';
        contextBadge.style.display = 'block';
        contextBadge.textContent = `[E] 處決：${EXECUTION_SPECS[execType].label} (+${EXECUTION_SPECS[execType].healAmount} HP)${riskTag}`;
      } else if (thrownWeapon.state === 'HOVER' || thrownWeapon.state === 'OUTBOUND') {
        contextBadge.className = 'combo';
        contextBadge.style.display = 'block';
        contextBadge.textContent =
          activeSpell === 'snap_bolts'
            ? '聯動就緒：[Q] 射出蜉蝣遺物撞錘鎖敵  |  [中鍵] 召回'
            : '聯動就緒：[Q] 雷霆擊導電引爆  |  [中鍵] 召回';
      } else {
        contextBadge.className = '';
        const labels: string[] = [];
        const grab = propSystem.findGrabbable(camPose.x, camPose.y, camPose.z, fx, fy, fz);
        if (!player.isGrounded && player.wallJumpEmpowered && !player.isAerialDiving) {
          labels.push(
            currentWeaponId === 'warhammer'
              ? `⚡ 蹬牆充能！按 [右鍵] 發動撼地擊${player.wallJumpChainCount >= 2 ? '（二段強化）' : ''}`
              : `⚡ 蹬牆充能！按 [右鍵] 發動空降旋斬${player.wallJumpChainCount >= 2 ? '（二段強化）' : ''}`,
          );
        }
        if (propSystem.heldProp) {
          labels.push('[左鍵] 砸出去  |  [F] 放下');
        } else if (grab) {
          labels.push(`[F] 拿起 ${getPropDisplayName(grab.id)}`);
        }
        if (Math.hypot(player.x, player.z - currentDoorZ) < 6.0) {
          labels.push(arenaDoorTargetOpen ? '穿過大門進入下一房' : '[E] 手動開啟北門');
        }
        if (
          !player.isGrounded &&
          player.wallJumpsLeft > 0 &&
          world.findWallNormal(player.x, player.z, player.y, 0.9)
        ) {
          labels.push(`[空白鍵] 蹬牆跳（剩 ${player.wallJumpsLeft} 次）`);
        }

        if (labels.length > 0) {
          contextBadge.style.display = 'block';
          contextBadge.textContent = labels.join('  |  ');
        } else {
          contextBadge.style.display = 'none';
        }
      }
    }
  },
  (alpha) => {
    frameLookDX = 0;
    frameLookDY = 0;
    if (input.isPointerLocked && !activeExecution && !isGameOver && openStationModal === 'none') {
      const { dx, dy } = input.consumeMouseDelta();
      frameLookDX = dx;
      frameLookDY = dy;
      player.applyLook(dx, dy);
    }

    const pose = activeExecution
      ? {
          x: player.x,
          y: player.y + player.eyeHeight,
          z: player.z,
          yaw: player.yaw,
          pitch: player.pitch,
          roll: player.roll,
          fov: player.fov,
        }
      : player.getRenderPose(alpha);
    const offset = feel.sampleCameraOffset();

    renderer.syncCamera(
      pose.x + offset.x,
      pose.y + offset.y,
      pose.z,
      pose.yaw + offset.yaw,
      pose.pitch + offset.pitch,
      pose.roll + offset.roll,
      pose.fov + offset.fov,
    );

    const phaseProgress =
      meleePhase === 'IDLE' || meleePhase === 'CHARGING' || phaseDuration <= 0
        ? currentChargeRatio
        : 1 - Math.max(0, phaseTimer) / phaseDuration;

    viewModel.update({
      weaponId: currentWeaponId,
      activeSpell,
      meleePhase,
      attackKind: currentAttackKind,
      swingPattern: currentSwingPattern,
      phaseProgress,
      impactActiveT,
      cleaveDepth: currentCleaveDepth,
      chargeRatio: currentChargeRatio,
      isWeaponThrown: thrownWeapon.isActive,
      isHoldingProp: propSystem.heldProp !== null,
      isExecuting: activeExecution !== null,
      execType: activeExecution ? activeExecution.type : null,
      execWallSide: activeExecution ? activeExecution.wallSide : -1,
      execProgress: activeExecution ? Math.min(1, activeExecution.timer / activeExecution.duration) : 0,
      boltSlotsActive,
      snapAnimProgress:
        snapAnimTimer > 0 ? 1 - snapAnimTimer / SPELL_CONFIG.snap_bolts.snapDuration : 0,
      lightningFlash,
      isLightningChanneling,
      voltVisualTier: getSpellStats().voltVisualTier,
      boltVenomActive: getSpellStats().poisonDpsPerStack > 0,
      boltFrostActive: getSpellStats().slowFactor > 0,
      geminiStarTier: getSpellStats().geminiStarTier,
      reaperScytheActive: reaperScytheTimer > 0,
      isAerialDiving: player.isAerialDiving,
      fieldCastMode: activeFieldCast ? activeFieldCast.mode : null,
      fieldCastProgress: activeFieldCast ? Math.min(1, activeFieldCast.timer / activeFieldCast.duration) : 0,
      moveSpeed: player.speed,
      playerVy: player.vy,
      lookDX: frameLookDX,
      lookDY: frameLookDY,
      isSliding: player.state === 'SLIDE',
      dt: 1 / 60,
    });

    entityView.syncEnemies(enemies, pose.x, pose.z);
    entityView.syncThrownWeapon(thrownWeapon);
    entityView.syncProps(propSystem.props);
    entityView.syncFieldCards(fieldCardSpawns);
    entityView.syncSpecialFx(blackHoles, scytheWaves);
    entityView.syncProjectilesAndFx(
      magicBolts,
      lightningEffects,
      shockwaveRings,
      slashArcs,
      sparkBursts,
    );

    renderer.render();
  },
);

engine.start();
