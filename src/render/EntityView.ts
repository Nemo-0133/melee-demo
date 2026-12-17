import * as THREE from 'three';
import type { BodyChassis, Enemy, HitZone, LabToolType } from '../entities/Enemy';
import type { CollisionWorld } from '../world/CollisionWorld';
import type { PropItem } from '../world/PropSystem';
import type { ThrownWeaponSystem } from '../combat/ThrownWeaponSystem';
import type { BoltShape, ExecutionType } from '../data/weapons';
import { FIELD_CARDS, type FieldCardSpawn } from '../data/boons';

export interface MagicBolt {
  id: number;
  shape: BoltShape;
  color: number;
  trailColor: number;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  damage: number;
  stagger: number;
  life: number;
  isRicochet: boolean;
  isGeminiStar: boolean;
  hasVenom: boolean;
  hasFrost: boolean;
  homingTarget: Enemy | null;
  trail: [number, number, number][];
}

export interface LightningEffect {
  points: [number, number, number][];
  life: number;
  color: number;
}

export interface ShockwaveRing {
  x: number;
  y: number;
  z: number;
  maxRadius: number;
  age: number;
  duration: number;
  color: number;
}

export interface SlashArcEffect {
  x: number;
  y: number;
  z: number;
  yaw: number;
  dir: 1 | -1;
  tiltZ: number;
  vertical: boolean;
  upward: boolean;
  radius: number;
  age: number;
  duration: number;
}

export interface SparkBurst {
  x: number;
  y: number;
  z: number;
  age: number;
  duration: number;
  dirs: [number, number, number][];
  color: number;
}


export interface BlackHoleEffect {
  x: number;
  y: number;
  z: number;
  age: number;
  duration: number;
  radius: number;
}

export interface ScytheWaveEffect {
  id: number;
  x: number;
  y: number;
  z: number;
  vx: number;
  vz: number;
  yaw: number;
  spin: number;
  radius: number;
  life: number;
}

interface DebrisPiece {
  mesh: THREE.Object3D;
  halfH: number;
  vx: number;
  vy: number;
  vz: number;
  rx: number;
  ry: number;
  rz: number;
  settled: boolean;
  bleedTimer: number;
  splatOnWall: boolean;
}

interface HitParticle {
  mesh: THREE.Mesh;
  vx: number;
  vy: number;
  vz: number;
  age: number;
  maxAge: number;
  stainFloor: boolean;
}

/** 實驗室生物機械融合體（收割者 / 盾甲體 / 獵犬刺客 / 重錘長矛體）視覺節點 */
interface SpecimenNode {
  kind: 'grunt';
  chassis: BodyChassis;
  group: THREE.Group;
  pelvis: THREE.Group;
  torso: THREE.Group;
  headGroup: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftKnee: THREE.Group;
  rightKnee: THREE.Group;
  sawDisc: THREE.Mesh | null;
  heartCore: THREE.Mesh | null;
  shieldMesh: THREE.Group;
  shieldFrameMat: THREE.MeshLambertMaterial;
  fleshMat: THREE.MeshLambertMaterial;
  muscleMat: THREE.MeshLambertMaterial;
  vialMat: THREE.MeshBasicMaterial;
  toolTipMat: THREE.MeshBasicMaterial;
  searchCone: THREE.Mesh;
  searchConeMat: THREE.MeshBasicMaterial;
  tacticalRing: THREE.Mesh;
  tacticalRingMat: THREE.MeshBasicMaterial;
  hpBarFill: THREE.Mesh;
  hpHolder: THREE.Group;
  alertMarker: THREE.Mesh;
  spotSign: THREE.Mesh;
  stunHalo: THREE.Mesh;
  evolveBeacon: THREE.Group;
}

/** 實驗室四臂巨型生物機械變異菁英體視覺節點（具雙關節腿部，支援真實腳步貼牆動畫） */
interface EliteMutantNode {
  kind: 'elite';
  group: THREE.Group;
  pelvis: THREE.Group;
  torso: THREE.Group;
  headGroup: THREE.Group;
  upperLeftArm: THREE.Group;
  upperRightArm: THREE.Group;
  lowerLeftArm: THREE.Group;
  lowerRightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftKnee: THREE.Group;
  rightKnee: THREE.Group;
  leftFoot: THREE.Group;
  rightFoot: THREE.Group;
  heartCore: THREE.Mesh | null;
  fleshMat: THREE.MeshLambertMaterial;
  armorMat: THREE.MeshLambertMaterial;
  spineMat: THREE.MeshBasicMaterial;
  eyeMat: THREE.MeshBasicMaterial;
  bladeEdgeMat: THREE.MeshBasicMaterial;
  searchCone: THREE.Mesh;
  searchConeMat: THREE.MeshBasicMaterial;
  tacticalRing: THREE.Mesh;
  tacticalRingMat: THREE.MeshBasicMaterial;
  hpBarFill: THREE.Mesh;
  hpHolder: THREE.Group;
  alertMarker: THREE.Mesh;
  spotSign: THREE.Mesh;
  stunHalo: THREE.Mesh;
}

/** 生化培養球滾動幼體 */
interface RollerNode {
  kind: 'roller';
  group: THREE.Group;
  spinner: THREE.Group;
  shellMat: THREE.MeshLambertMaterial;
  coreMat: THREE.MeshBasicMaterial;
  hpBarFill: THREE.Mesh;
}

type EnemyVisualNode = SpecimenNode | EliteMutantNode | RollerNode;

export class EntityView {
  private readonly scene: THREE.Scene;
  private readonly enemyNodes = new Map<string, EnemyVisualNode>();
  private readonly propMeshes = new Map<string, THREE.Group>();
  private readonly fieldCardMeshes = new Map<string, THREE.Group>();
  private readonly specialFxGroup = new THREE.Group();
  private readonly boltVisualMap = new Map<number, THREE.Group>();
  private readonly boltTrailGroup = new THREE.Group();
  private readonly fxGroup = new THREE.Group();
  private readonly ringGroup = new THREE.Group();
  private readonly slashGroup = new THREE.Group();
  private readonly sparkGroup = new THREE.Group();
  private readonly debrisGroup = new THREE.Group();
  private readonly decalGroup = new THREE.Group();
  private readonly particleGroup = new THREE.Group();

  private readonly debrisPieces: DebrisPiece[] = [];
  private readonly floorDecals: THREE.Group[] = [];
  private readonly hitParticles: HitParticle[] = [];

  private readonly maxDebrisPieces = 220;
  private readonly maxFloorDecals = 54;

  private readonly thrownHammerGroup: THREE.Group;
  private readonly thrownHalo: THREE.Mesh;
  private readonly thrownHaloMat: THREE.MeshBasicMaterial;

  constructor(scene: THREE.Scene) {
    this.scene = scene;
    scene.add(
      this.boltTrailGroup,
      this.fxGroup,
      this.ringGroup,
      this.slashGroup,
      this.sparkGroup,
      this.decalGroup,
      this.debrisGroup,
      this.particleGroup,
      this.specialFxGroup,
    );

    this.thrownHammerGroup = this.createWorldWarhammer();
    this.thrownHaloMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.65,
      side: THREE.DoubleSide,
    });
    this.thrownHalo = new THREE.Mesh(
      new THREE.RingGeometry(0.78, 0.96, 16),
      this.thrownHaloMat,
    );
    this.thrownHalo.rotation.x = -Math.PI / 2;
    this.thrownHammerGroup.add(this.thrownHalo);
    this.thrownHammerGroup.visible = false;
    scene.add(this.thrownHammerGroup);
  }

  public spawnHitBurst(
    x: number,
    y: number,
    z: number,
    dirX: number,
    dirZ: number,
    heavy = false,
  ): void {
    const count = heavy ? 14 : 7;
    const colors = heavy ? [0xdc2626, 0x991b1b, 0xfbbf24, 0x4ade80] : [0xb91c1c, 0x9aa89b, 0x5c2328];

    for (let i = 0; i < count; i++) {
      const size = heavy ? 0.07 + Math.random() * 0.08 : 0.05 + Math.random() * 0.05;
      const col = colors[i % colors.length];
      const mat = new THREE.MeshBasicMaterial({ color: col });
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(size, size, size), mat);
      mesh.position.set(
        x + (Math.random() - 0.5) * 0.28,
        y + (Math.random() - 0.5) * 0.3,
        z + (Math.random() - 0.5) * 0.28,
      );
      this.particleGroup.add(mesh);

      const speed = (heavy ? 5.5 : 3.6) + Math.random() * 4.5;
      this.hitParticles.push({
        mesh,
        vx: dirX * speed + (Math.random() - 0.5) * 5.2,
        vy: 1.8 + Math.random() * (heavy ? 5.2 : 3.2),
        vz: dirZ * speed + (Math.random() - 0.5) * 5.2,
        age: 0,
        maxAge: 0.32 + Math.random() * 0.22,
        stainFloor: heavy && i % 5 === 0,
      });
    }
  }



  /** 血肉 × 機械混合打擊粒子（依擊中部位輸出不同比例的鮮血塊與金屬碎火花） */
  public spawnBioMechHitBurst(
    x: number,
    y: number,
    z: number,
    dirX: number,
    dirZ: number,
    zone: HitZone,
    heavy = false,
  ): void {
    const fleshCount = zone === 'LEGS' ? 14 : zone === 'HEAD' ? 16 : heavy ? 14 : 9;
    const sparkCount = zone === 'ARMS' ? 9 : zone === 'TORSO' ? 6 : 3;

    // 1. 黏稠暗紅血塊與肌肉組織噴濺
    const fleshCols = [0x991b1b, 0xdc2626, 0x5c181d, 0x7f1d1d];
    for (let i = 0; i < fleshCount; i++) {
      const size = (heavy ? 0.075 : 0.055) + Math.random() * 0.065;
      const mat = new THREE.MeshBasicMaterial({ color: fleshCols[i % fleshCols.length] });
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(size, size, size), mat);
      mesh.position.set(
        x + (Math.random() - 0.5) * 0.24,
        y + (Math.random() - 0.5) * 0.24,
        z + (Math.random() - 0.5) * 0.24,
      );
      this.particleGroup.add(mesh);

      const spd = (heavy ? 5.2 : 3.5) + Math.random() * 4.2;
      this.hitParticles.push({
        mesh,
        vx: dirX * spd + (Math.random() - 0.5) * 4.8,
        vy: (zone === 'LEGS' ? 1.2 : 2.2) + Math.random() * 4.4,
        vz: dirZ * spd + (Math.random() - 0.5) * 4.8,
        age: 0,
        maxAge: 0.36 + Math.random() * 0.26,
        stainFloor: i % 4 === 0,
      });
    }

    // 2. 改造機械骨骼／手術鐵件崩飛的高速橘白火花碎片
    const sparkCols = [0xfef08a, 0xf97316, 0xe2e8f0];
    for (let i = 0; i < sparkCount; i++) {
      const size = 0.032 + Math.random() * 0.032;
      const mat = new THREE.MeshBasicMaterial({ color: sparkCols[i % sparkCols.length] });
      const mesh = new THREE.Mesh(new THREE.OctahedronGeometry(size, 0), mat);
      mesh.position.set(x, y, z);
      this.particleGroup.add(mesh);

      const spd = 6.5 + Math.random() * 6.0;
      this.hitParticles.push({
        mesh,
        vx: -dirX * spd * 0.45 + (Math.random() - 0.5) * 7.5,
        vy: 2.5 + Math.random() * 5.2,
        vz: -dirZ * spd * 0.45 + (Math.random() - 0.5) * 7.5,
        age: 0,
        maxAge: 0.18 + Math.random() * 0.14,
        stainFloor: false,
      });
    }
  }

  /** 技能樹升級專屬多樣化粒子特效（劇毒氣泡 / 寒冰晶體 / 雙子星塵 / 雷霆電漿） */
  public spawnElementalBurst(
    x: number,
    y: number,
    z: number,
    kind: 'poison' | 'frost' | 'gemini' | 'volt_overload',
    count = 14,
  ): void {
    const palette: Record<typeof kind, number[]> = {
      poison: [0x22c55e, 0x4ade80, 0x84cc16, 0x15803d],
      frost: [0x7dd3fc, 0x38bdf8, 0xe0f2fe, 0x818cf8],
      gemini: [0x818cf8, 0xc084fc, 0x38bdf8, 0xfef08a],
      volt_overload: [0xfef08a, 0xe879f9, 0x38bdf8, 0xffffff],
    };
    const cols = palette[kind];

    for (let i = 0; i < count; i++) {
      const size = kind === 'gemini' || kind === 'volt_overload' ? 0.08 + Math.random() * 0.08 : 0.06 + Math.random() * 0.07;
      const mat = new THREE.MeshBasicMaterial({ color: cols[i % cols.length] });
      const geo =
        kind === 'frost' || kind === 'gemini'
          ? new THREE.OctahedronGeometry(size * 0.72, 0)
          : new THREE.BoxGeometry(size, size, size);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(
        x + (Math.random() - 0.5) * 0.45,
        y + (Math.random() - 0.5) * 0.45,
        z + (Math.random() - 0.5) * 0.45,
      );
      this.particleGroup.add(mesh);

      const angle = Math.random() * Math.PI * 2;
      const radial = (kind === 'poison' ? 1.8 : 4.2) + Math.random() * 4.5;
      const upSpeed = kind === 'poison' ? 4.2 + Math.random() * 3.2 : 1.5 + Math.random() * 4.8;
      this.hitParticles.push({
        mesh,
        vx: Math.cos(angle) * radial,
        vy: upSpeed,
        vz: Math.sin(angle) * radial,
        age: 0,
        maxAge: kind === 'poison' ? 0.52 + Math.random() * 0.25 : 0.34 + Math.random() * 0.24,
        stainFloor: false,
      });
    }
  }

  /** 防爆實驗隔板被擊碎飛散的鋼框與玻璃碎片 */
  public spawnShieldShatter(x: number, y: number, z: number, dirX: number, dirZ: number): void {
    const shards: [number, number, number, number][] = [
      [0.36, 0.44, 0.08, 0x38bdf8],
      [0.34, 0.38, 0.08, 0x7dd3fc],
      [0.44, 0.14, 0.1, 0xd97706],
      [0.32, 0.24, 0.09, 0x1e293b],
    ];
    for (const [w, h, d, col] of shards) {
      this.addPersistentPiece(
        x + (Math.random() - 0.5) * 0.3,
        y + (Math.random() - 0.5) * 0.3,
        z + (Math.random() - 0.5) * 0.3,
        w,
        h,
        d,
        col,
        dirX * (4.8 + Math.random() * 4.0) + (Math.random() - 0.5) * 5.0,
        3.2 + Math.random() * 3.8,
        dirZ * (4.8 + Math.random() * 4.0) + (Math.random() - 0.5) * 5.0,
      );
    }
    this.spawnHitBurst(x, y, z, dirX, dirZ, true);
  }

  public spawnBloodFountain(
    x: number,
    y: number,
    z: number,
    dirX: number,
    dirY: number,
    dirZ: number,
    count = 36,
    spread = 6.0,
    speedScale = 1.0,
  ): void {
    const colors = [0x991b1b, 0xdc2626, 0x7f1d1d, 0xef4444, 0x5c0d0d];
    for (let i = 0; i < count; i++) {
      const isClot = i % 4 === 0;
      const size = isClot ? 0.08 + Math.random() * 0.09 : 0.045 + Math.random() * 0.055;
      const col = colors[i % colors.length];
      const mat = new THREE.MeshBasicMaterial({ color: col });
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(size, size, size), mat);
      mesh.position.set(
        x + (Math.random() - 0.5) * 0.3,
        y + (Math.random() - 0.5) * 0.28,
        z + (Math.random() - 0.5) * 0.3,
      );
      this.particleGroup.add(mesh);

      const spd = (4.2 + Math.random() * 6.5) * speedScale;
      this.hitParticles.push({
        mesh,
        vx: dirX * spd + (Math.random() - 0.5) * spread,
        vy: dirY * spd + 1.8 + Math.random() * 5.6 * speedScale,
        vz: dirZ * spd + (Math.random() - 0.5) * spread,
        age: 0,
        maxAge: 0.42 + Math.random() * 0.35,
        stainFloor: i % 8 === 0,
      });
    }
  }

  public spawnWallBloodDecal(x: number, y: number, z: number, nx: number, nz: number, scale = 1.25): void {
    while (this.floorDecals.length >= this.maxFloorDecals) {
      const oldest = this.floorDecals.shift()!;
      this.disposeObject3D(oldest);
      this.decalGroup.remove(oldest);
    }

    const g = new THREE.Group();
    const matDark = new THREE.MeshBasicMaterial({
      color: 0x6b0f12,
      transparent: true,
      opacity: 0.86,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const matBright = new THREE.MeshBasicMaterial({
      color: 0xb91c1c,
      transparent: true,
      opacity: 0.82,
      side: THREE.DoubleSide,
      depthWrite: false,
    });

    const center = new THREE.Mesh(new THREE.CircleGeometry(0.54 * scale, 10), matDark);
    g.add(center);

    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + Math.random() * 0.4;
      const r = (0.35 + Math.random() * 0.45) * scale;
      const dot = new THREE.Mesh(
        new THREE.CircleGeometry((0.12 + Math.random() * 0.14) * scale, 7),
        i % 2 === 0 ? matBright : matDark,
      );
      dot.position.set(Math.cos(a) * r, Math.sin(a) * r, 0.004);
      g.add(dot);
    }

    for (let i = 0; i < 3; i++) {
      const dripH = (0.45 + Math.random() * 0.55) * scale;
      const drip = new THREE.Mesh(new THREE.PlaneGeometry(0.08 * scale, dripH), matDark);
      drip.position.set((i - 1) * 0.24 * scale, -dripH * 0.5 - 0.12, 0.006);
      g.add(drip);
    }

    g.position.set(x + nx * 0.04, Math.max(0.55, y), z + nz * 0.04);
    g.lookAt(x + nx * 2.0, Math.max(0.55, y), z + nz * 2.0);
    this.decalGroup.add(g);
    this.floorDecals.push(g);
  }

  public spawnSeveredPart(
    kind: 'head' | 'leg' | 'body',
    x: number,
    y: number,
    z: number,
    vx: number,
    vy: number,
    vz: number,
    isHeavyBio = false,
  ): void {
    const baseCol = isHeavyBio ? 0x6f7c72 : 0x9aa89b;
    const limbMat = new THREE.MeshLambertMaterial({ color: baseCol });
    const jointMat = new THREE.MeshLambertMaterial({ color: 0x5c2328 });
    const bloodMat = new THREE.MeshLambertMaterial({ color: 0x991b1b });
    const visorMat = new THREE.MeshBasicMaterial({ color: 0x4ade80 });

    const g = new THREE.Group();
    let halfH = 0.2;

    if (kind === 'head') {
      const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18, 0), limbMat);
      const visor = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.05, 0.06), visorMat);
      visor.position.set(0, 0.02, -0.15);
      const neckStump = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.08, 7), bloodMat);
      neckStump.position.y = -0.17;
      g.add(head, visor, neckStump);
      halfH = 0.16;
    } else if (kind === 'leg') {
      const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.07, 0.42, 7), limbMat);
      const knee = new THREE.Mesh(new THREE.SphereGeometry(0.075, 7, 6), jointMat);
      knee.position.y = -0.22;
      const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.055, 0.42, 7), limbMat);
      shin.position.y = -0.44;
      const stump = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.07, 7), bloodMat);
      stump.position.y = 0.22;
      g.add(thigh, knee, shin, stump);
      halfH = 0.15;
    } else {
      // 背部全壘打處決：擊飛的是「完整不爆炸的軀體」（頭、胸、四肢俱全，僅腿部沾血折曲）
      const chest = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.42, 0.3), limbMat);
      const pelvis = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.2, 0.25), jointMat);
      pelvis.position.y = -0.32;
      const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18, 0), limbMat);
      head.position.y = 0.42;
      const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.38, 7), visorMat);
      tank.position.set(0, 0.06, 0.21);
      const armL = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.62, 6), limbMat);
      armL.position.set(-0.36, 0.02, 0);
      armL.rotation.z = -0.58;
      const armR = armL.clone();
      armR.position.x = 0.36;
      armR.rotation.z = 0.58;
      const legL = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.06, 0.72, 6), limbMat);
      legL.position.set(-0.15, -0.74, 0.08);
      legL.rotation.x = -0.35;
      const legR = legL.clone();
      legR.position.x = 0.15;
      legR.rotation.x = 0.25;
      const bloodSpot = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.16, 0.28), bloodMat);
      bloodSpot.position.y = -0.42;
      g.add(chest, pelvis, head, tank, armL, armR, legL, legR, bloodSpot);
      halfH = 0.24;
    }

    while (this.debrisPieces.length >= this.maxDebrisPieces) {
      const oldest = this.debrisPieces.shift()!;
      this.disposeObject3D(oldest.mesh);
      this.debrisGroup.remove(oldest.mesh);
    }

    g.position.set(x, y, z);
    this.debrisGroup.add(g);
    this.debrisPieces.push({
      mesh: g,
      halfH,
      vx,
      vy,
      vz,
      rx: (Math.random() - 0.5) * 18,
      ry: (Math.random() - 0.5) * 18,
      rz: (Math.random() - 0.5) * 18,
      settled: false,
      bleedTimer: kind === 'body' ? 1.4 : 0.95,
      splatOnWall: kind === 'body' || kind === 'head',
    });
  }

  private disposeObject3D(obj: THREE.Object3D): void {
    obj.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.geometry.dispose();
        if (Array.isArray(child.material)) {
          child.material.forEach((m) => m.dispose());
        } else {
          (child.material as THREE.Material).dispose();
        }
      }
    });
  }

  /**
   * 處決專用「完整定向殘缺屍體」（取代原地整具爆炸成方塊）：
   * - 僅呈現被處決部位的定向破壞（胸腔：無腿＋頭壓入胸；頭部／腿部／靠牆／靠桌：完整無頭軀體倒地）
   * - 僅在頭顱碎裂點噴出數片細小顱骨碎屑與大片血池，屍體本體完整倒伏留存於場上
   */
  public spawnExecutionCorpse(
    enemy: Enemy,
    style: ExecutionType,
    dirX: number,
    dirZ: number,
  ): void {
    const isElite = enemy.archetype === 'elite';
    const scale = isElite ? 1.38 : 1.0;
    const baseCol = isElite ? 0x52393e : enemy.hasShield ? 0x76857a : 0x9aa89b;
    const muscleCol = isElite ? 0x7f1d1d : 0x5c2328;
    const gearCol = isElite ? 0x282d38 : 0x1e2530;

    const fleshMat = new THREE.MeshLambertMaterial({ color: baseCol });
    const muscleMat = new THREE.MeshLambertMaterial({ color: muscleCol });
    const gearMat = new THREE.MeshLambertMaterial({ color: gearCol });
    const bloodMat = new THREE.MeshLambertMaterial({ color: 0x8b1114 });
    const glowMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });

    // 腳下大面積深紅血池
    this.spawnFloorDecal(enemy.x, enemy.z, 0x6b0f12, isElite ? 2.1 : 1.55);

    // 頭部被砸碎時，只在頭部位置噴出數片細小碎顱骨與面罩殘片（而非整個人炸開）
    if (style === 'HEAD' || style === 'WALL' || style === 'TABLE') {
      for (let i = 0; i < 6; i++) {
        this.addPersistentPiece(
          enemy.x + (Math.random() - 0.5) * 0.25,
          style === 'WALL' ? 1.45 : 0.45,
          enemy.z + (Math.random() - 0.5) * 0.25,
          0.09 + Math.random() * 0.06,
          0.07 + Math.random() * 0.05,
          0.09 + Math.random() * 0.06,
          i % 2 === 0 ? 0x991b1b : baseCol,
          (Math.random() - 0.5) * 6.5,
          2.2 + Math.random() * 3.8,
          (Math.random() - 0.5) * 6.5,
        );
      }
    }

    // 建構完整倒伏屍體群組（面朝地面倒臥，z 軸為身體縱軸）
    const corpse = new THREE.Group();
    corpse.scale.setScalar(scale);

    // 胸腔、腹與骨盆（完整保留）
    const chest = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.3, 0.46), fleshMat);
    chest.position.set(0, 0.16, -0.22);
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.32, 0.12), gearMat);
    strap.position.set(0, 0.16, -0.2);
    const abdomen = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, 0.26), muscleMat);
    abdomen.position.set(0, 0.14, 0.1);
    const pelvis = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.24, 0.22), gearMat);
    pelvis.position.set(0, 0.14, 0.32);
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.36, 7), glowMat);
    tank.rotation.x = Math.PI * 0.5;
    tank.position.set(0, 0.34, -0.18);
    corpse.add(chest, strap, abdomen, pelvis, tank);

    // 雙臂自然癱軟於地面兩側（菁英體多帶下雙副臂）
    const armL = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.052, 0.68, 7), fleshMat);
    armL.rotation.x = Math.PI * 0.5;
    armL.rotation.z = 0.45;
    armL.position.set(-0.4, 0.1, -0.45);
    const armR = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.052, 0.68, 7), fleshMat);
    armR.rotation.x = Math.PI * 0.5;
    armR.rotation.z = -0.38;
    armR.position.set(0.38, 0.1, -0.42);
    corpse.add(armL, armR);

    if (isElite) {
      const subL = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.045, 0.52, 6), muscleMat);
      subL.rotation.x = Math.PI * 0.5;
      subL.rotation.z = 0.78;
      subL.position.set(-0.44, 0.09, -0.05);
      const subR = subL.clone();
      subR.position.x = 0.44;
      subR.rotation.z = -0.78;
      corpse.add(subL, subR);
    }

    // 頸部與頭部狀態：FRONT 把頭壓扁嵌進胸口；HEAD/LEG/WALL/TABLE 為斷頸血口無頭
    if (style === 'FRONT') {
      const crushedHead = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18, 0), fleshMat);
      crushedHead.scale.set(1.22, 0.45, 0.92);
      crushedHead.position.set(0, 0.18, -0.44);
      const neckGore = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.09, 8), bloodMat);
      neckGore.rotation.x = Math.PI * 0.5;
      neckGore.position.set(0, 0.16, -0.43);
      corpse.add(crushedHead, neckGore);
    } else {
      // 完整無頭斷頸血口
      const stump = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.14, 8), bloodMat);
      stump.rotation.x = Math.PI * 0.5;
      stump.position.set(0, 0.16, -0.48);
      corpse.add(stump);
    }

    // 腿部狀態：FRONT 在 Beat 1 已把雙腿砸斷飛走，故僅留斷腿血口；其餘保留完整雙腿！
    if (style === 'FRONT') {
      for (const sx of [-0.14, 0.14]) {
        const legStump = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.09, 0.14, 7), bloodMat);
        legStump.rotation.x = Math.PI * 0.5;
        legStump.position.set(sx, 0.12, 0.46);
        corpse.add(legStump);
      }
    } else {
      for (const sx of [-0.16, 0.16]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.06, 0.84, 7), fleshMat);
        leg.rotation.x = Math.PI * 0.5;
        leg.rotation.z = sx * 0.6;
        leg.position.set(sx * 1.15, 0.1, 0.82);
        corpse.add(leg);
      }
    }

    while (this.debrisPieces.length >= this.maxDebrisPieces) {
      const oldest = this.debrisPieces.shift()!;
      this.disposeObject3D(oldest.mesh);
      this.debrisGroup.remove(oldest.mesh);
    }

    corpse.position.set(enemy.x, 0.36, enemy.z);
    corpse.rotation.y = enemy.facingYaw;
    this.debrisGroup.add(corpse);

    // 讓完整屍體帶微幅下墜與向後滑移落地（絕不翻滾炸開）
    this.debrisPieces.push({
      mesh: corpse,
      halfH: 0.02,
      vx: dirX * (style === 'WALL' ? 0.35 : 1.1),
      vy: -1.6,
      vz: dirZ * (style === 'WALL' ? 0.35 : 1.1),
      rx: 0,
      ry: 0,
      rz: 0,
      settled: false,
      bleedTimer: 0.55,
      splatOnWall: false,
    });
  }

  public spawnDeathShatter(
    enemy: Enemy,
    dirX: number,
    dirZ: number,
    style: ExecutionType | 'AOE' | 'NORMAL' = 'NORMAL',
  ): void {
    const isRoller = enemy.archetype === 'roller';
    const isElite = enemy.archetype === 'elite';
    const baseColor = isRoller ? 0x263238 : isElite ? 0x4a3438 : enemy.hasShield ? 0x6f7c72 : 0x9aa89b;
    const accentColor = isRoller ? 0x84cc16 : isElite ? 0x22c55e : 0x5c2328;

    const isExec = style !== 'NORMAL';
    this.spawnFloorDecal(
      enemy.x,
      enemy.z,
      isRoller ? 0x1a2e05 : 0x6b0f12,
      (isExec ? 1.75 : 1.05) * (isElite ? 1.4 : 1.0),
    );
    if ((isExec || isElite) && !isRoller) {
      this.spawnBloodFountain(
        enemy.x,
        enemy.y + (isElite ? 1.6 : 1.2),
        enemy.z,
        dirX,
        0.5,
        dirZ,
        isElite ? 58 : 42,
        7.5,
        isElite ? 1.3 : 1.15,
      );
    } else {
      this.spawnHitBurst(enemy.x, enemy.y + 1.15, enemy.z, dirX, dirZ, true);
    }

    const specs: [number, number, number, number, number][] = isRoller
      ? [
          [0.32, 0.32, 0.32, 0.5, accentColor],
          [0.24, 0.24, 0.24, 0.45, baseColor],
          [0.28, 0.14, 0.28, 0.4, baseColor],
          [0.22, 0.22, 0.22, 0.55, baseColor],
          [0.2, 0.2, 0.2, 0.35, accentColor],
        ]
      : isElite
        ? [
            [0.38, 0.36, 0.38, 2.4, baseColor], // 巨型變異頭顱
            [0.72, 0.58, 0.42, 1.85, baseColor], // 寬闊胸腔
            [0.52, 0.3, 0.34, 1.3, 0x5c1a1f], // 骨盆
            [0.2, 0.78, 0.2, 1.9, baseColor], // 上左巨臂
            [0.2, 0.78, 0.2, 1.9, baseColor], // 上右巨臂
            [0.16, 0.62, 0.16, 1.5, 0x7f1d1d], // 下左副臂
            [0.16, 0.62, 0.16, 1.5, 0x7f1d1d], // 下右副臂
            [0.22, 0.8, 0.22, 0.7, baseColor], // 左巨腿
            [0.22, 0.8, 0.22, 0.7, baseColor], // 右巨腿
            [0.18, 0.45, 0.18, 2.2, accentColor], // 斷裂發光生化背脊
            [0.18, 0.45, 0.18, 2.2, accentColor],
            [0.14, 0.95, 0.16, 1.5, 0x475569], // 巨型切骨刃
          ]
        : [
            [0.28, 0.3, 0.28, 1.8, baseColor],
            [0.48, 0.4, 0.28, 1.35, baseColor],
            [0.38, 0.22, 0.24, 0.95, accentColor],
            [0.14, 0.55, 0.14, 1.35, baseColor],
            [0.14, 0.55, 0.14, 1.35, baseColor],
            [0.16, 0.62, 0.16, 0.55, baseColor],
            [0.16, 0.62, 0.16, 0.55, baseColor],
            [0.16, 0.38, 0.16, 1.45, 0x22c55e], // 破裂生化液背囊
            [0.12, 0.65, 0.12, 1.2, 0x475569], // 實驗室工具
          ];

    const forceMult =
      style === 'WALL' || style === 'AOE' ? 1.5 : style === 'TABLE' || style === 'FRONT' ? 1.32 : 1.0;

    for (let i = 0; i < specs.length; i++) {
      const [w, h, d, startY, col] = specs[i];
      const spread = (Math.random() - 0.5) * 6.5;
      const side = (Math.random() - 0.5) * 6.5;
      let vy = (3.4 + Math.random() * 4.5) * forceMult;
      let vx = dirX * (4.2 + Math.random() * 4.8) * forceMult + spread;
      let vz = dirZ * (4.2 + Math.random() * 4.8) * forceMult + side;

      if (style === 'LEG' && i >= 5) {
        vy = 6.0;
        vx *= 1.4;
        vz *= 1.4;
      } else if (style === 'WALL') {
        vx = -dirX * (3.5 + Math.random() * 4.5) + spread * 1.35;
        vz = -dirZ * (3.5 + Math.random() * 4.5) + side * 1.35;
      }

      this.addPersistentPiece(
        enemy.x + (Math.random() - 0.5) * 0.45,
        enemy.y + startY,
        enemy.z + (Math.random() - 0.5) * 0.45,
        w,
        h,
        d,
        col,
        vx,
        vy,
        vz,
      );
    }
  }

  private addPersistentPiece(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: number,
    vx: number,
    vy: number,
    vz: number,
  ): void {
    while (this.debrisPieces.length >= this.maxDebrisPieces) {
      const oldest = this.debrisPieces.shift()!;
      this.disposeObject3D(oldest.mesh);
      this.debrisGroup.remove(oldest.mesh);
    }

    const mat = new THREE.MeshLambertMaterial({ color });
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(x, y, z);
    mesh.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
    this.debrisGroup.add(mesh);

    this.debrisPieces.push({
      mesh,
      halfH: Math.min(w, h, d) * 0.5 + 0.02,
      vx,
      vy,
      vz,
      rx: (Math.random() - 0.5) * 14,
      ry: (Math.random() - 0.5) * 14,
      rz: (Math.random() - 0.5) * 14,
      settled: false,
      bleedTimer: 0,
      splatOnWall: false,
    });
  }

  private spawnFloorDecal(x: number, z: number, color: number, scale: number): void {
    while (this.floorDecals.length >= this.maxFloorDecals) {
      const oldest = this.floorDecals.shift()!;
      this.disposeObject3D(oldest);
      this.decalGroup.remove(oldest);
    }

    const g = new THREE.Group();
    const mat = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    });

    const mainDisc = new THREE.Mesh(new THREE.CircleGeometry(0.62 * scale, 10), mat);
    mainDisc.rotation.x = -Math.PI / 2;
    g.add(mainDisc);

    for (let i = 0; i < 3; i++) {
      const a = Math.random() * Math.PI * 2;
      const dist = (0.45 + Math.random() * 0.55) * scale;
      const dot = new THREE.Mesh(new THREE.CircleGeometry((0.16 + Math.random() * 0.16) * scale, 7), mat);
      dot.rotation.x = -Math.PI / 2;
      dot.position.set(Math.cos(a) * dist, 0, Math.sin(a) * dist);
      g.add(dot);
    }

    g.position.set(x, 0.024, z);
    this.decalGroup.add(g);
    this.floorDecals.push(g);
  }

  public updateDebris(dt: number, world?: CollisionWorld): void {
    for (const p of this.debrisPieces) {
      if (p.settled) continue;

      p.vy -= 21.5 * dt;
      const nextX = p.mesh.position.x + p.vx * dt;
      const nextY = p.mesh.position.y + p.vy * dt;
      const nextZ = p.mesh.position.z + p.vz * dt;

      if (world && p.splatOnWall && Math.hypot(p.vx, p.vz) > 4.5) {
        const wall = world.findWallNormal(nextX, nextZ, Math.max(0, nextY), 0.55);
        if (wall) {
          this.spawnWallBloodDecal(nextX, Math.max(0.8, nextY), nextZ, wall.nx, wall.nz, 1.35);
          this.spawnBloodFountain(nextX, nextY, nextZ, wall.nx, 0.3, wall.nz, 24, 5.5, 0.9);
          p.vx = wall.nx * 3.5 + (Math.random() - 0.5) * 2.5;
          p.vz = wall.nz * 3.5 + (Math.random() - 0.5) * 2.5;
          p.vy = Math.max(1.2, p.vy * 0.4);
          p.splatOnWall = false;
        }
      }

      p.mesh.position.set(nextX, nextY, nextZ);

      if (p.bleedTimer > 0) {
        p.bleedTimer -= dt;
        if (Math.random() < 0.45) {
          this.spawnBloodFountain(p.mesh.position.x, p.mesh.position.y, p.mesh.position.z, 0, 0.2, 0, 2, 2.2, 0.35);
        }
      }

      if (p.mesh.position.y <= p.halfH) {
        p.mesh.position.y = p.halfH;
        if (Math.abs(p.vy) > 1.2) {
          if (p.bleedTimer > 0) {
            this.spawnFloorDecal(p.mesh.position.x, p.mesh.position.z, 0x6b0f12, 0.55);
          }
          p.vy = -p.vy * 0.34;
        } else {
          p.vy = 0;
        }
        p.vx *= 0.72;
        p.vz *= 0.72;
        p.rx *= 0.65;
        p.ry *= 0.65;
        p.rz *= 0.65;

        if (p.vy === 0 && Math.hypot(p.vx, p.vz) < 0.12) {
          p.vx = 0;
          p.vz = 0;
          p.rx = 0;
          p.ry = 0;
          p.rz = 0;
          p.settled = true;
        }
      }

      p.mesh.rotation.x += p.rx * dt;
      p.mesh.rotation.y += p.ry * dt;
      p.mesh.rotation.z += p.rz * dt;
    }

    for (let i = this.hitParticles.length - 1; i >= 0; i--) {
      const pt = this.hitParticles[i];
      pt.age += dt;
      if (pt.age >= pt.maxAge) {
        pt.mesh.geometry.dispose();
        (pt.mesh.material as THREE.Material).dispose();
        this.particleGroup.remove(pt.mesh);
        this.hitParticles.splice(i, 1);
        continue;
      }

      pt.vy -= 20.5 * dt;
      pt.mesh.position.x += pt.vx * dt;
      const ny = pt.mesh.position.y + pt.vy * dt;
      if (ny <= 0.04) {
        if (pt.stainFloor) {
          pt.stainFloor = false;
          this.spawnFloorDecal(pt.mesh.position.x, pt.mesh.position.z, 0x7f1d1d, 0.32);
        }
        pt.mesh.position.y = 0.04;
        pt.vx *= 0.3;
        pt.vz *= 0.3;
        pt.vy = 0;
      } else {
        pt.mesh.position.y = ny;
      }
      pt.mesh.position.z += pt.vz * dt;
      pt.mesh.scale.setScalar(Math.max(0.08, 1 - (pt.age / pt.maxAge) * 0.85));
    }
  }

  public clearDebris(): void {
    for (const p of this.debrisPieces) {
      this.disposeObject3D(p.mesh);
      this.debrisGroup.remove(p.mesh);
    }
    this.debrisPieces.length = 0;

    for (const d of this.floorDecals) {
      this.disposeObject3D(d);
      this.decalGroup.remove(d);
    }
    this.floorDecals.length = 0;

    for (const pt of this.hitParticles) {
      pt.mesh.geometry.dispose();
      (pt.mesh.material as THREE.Material).dispose();
      this.particleGroup.remove(pt.mesh);
    }
    this.hitParticles.length = 0;
  }

  public syncEnemies(enemies: readonly Enemy[], camX: number, camZ: number): void {
    const now = performance.now() * 0.012;
    const activeIds = new Set<string>();

    for (const enemy of enemies) {
      activeIds.add(enemy.id);
      let node = this.enemyNodes.get(enemy.id);
      if (!node) {
        node =
          enemy.archetype === 'roller'
            ? this.createRollerNode()
            : enemy.archetype === 'elite'
              ? this.createEliteMutantNode()
              : this.createSpecimenNode(enemy.chassis, enemy.toolType);
        this.enemyNodes.set(enemy.id, node);
        this.scene.add(node.group);
      }

      if (!enemy.isAlive) {
        node.group.visible = false;
        continue;
      }

      node.group.visible = true;
      node.group.position.set(enemy.x, enemy.y, enemy.z);
      node.group.rotation.y = enemy.facingYaw;

      if (node.kind === 'grunt') {
        this.updateSpecimenPose(node, enemy, now, camX, camZ);
      } else if (node.kind === 'elite') {
        this.updateElitePose(node, enemy, now, camX, camZ);
      } else {
        this.updateRollerPose(node, enemy, now, camX, camZ);
      }
    }

    for (const [id, node] of this.enemyNodes.entries()) {
      if (!activeIds.has(id)) {
        this.scene.remove(node.group);
        this.enemyNodes.delete(id);
      }
    }
  }

  private updateSpecimenPose(
    node: SpecimenNode,
    enemy: Enemy,
    now: number,
    camX: number,
    camZ: number,
  ): void {
    const breath = Math.sin(enemy.breathPhase);
    const isStalker = node.chassis === 'stalker';
    const isCrusher = node.chassis === 'crusher';
    const basePelvisY = isStalker ? 0.88 : isCrusher ? 1.02 : 0.94;

    // 電動解剖鋸片高速自轉 & 生物核心脈動
    if (node.sawDisc) {
      node.sawDisc.rotation.x += enemy.state === 'WINDUP' || enemy.state === 'ATTACK' ? 0.65 : 0.22;
    }
    if (node.heartCore) {
      const pulse = 1.0 + Math.sin(enemy.breathPhase * 2.2) * 0.14;
      node.heartCore.scale.setScalar(pulse);
    }

    node.shieldMesh.visible = enemy.hasShield && enemy.shieldIntact;
    if (node.shieldMesh.visible) {
      node.shieldFrameMat.color.setHex(enemy.shieldFlashTimer > 0 ? 0x38bdf8 : 0x1e293b);
      node.shieldFrameMat.emissive.setHex(enemy.shieldFlashTimer > 0 ? 0x0284c7 : 0x000000);
    }

    // 寫實血肉表皮與深暗肌腱色調（徹底去除高飽和卡通螢光感）
    const defaultFlesh =
      node.chassis === 'stalker'
        ? 0x8e5d5b
        : node.chassis === 'crusher'
          ? 0xa88278
          : node.chassis === 'bulwark'
            ? 0x997d79
            : 0xb69289;
    const defaultMuscle =
      node.chassis === 'stalker' ? 0x54151a : node.chassis === 'crusher' ? 0x611a1e : 0x5c181d;

    if (enemy.hitFlashTimer > 0) {
      node.fleshMat.color.setHex(0xfce7e7);
      node.fleshMat.emissive.setHex(0x662222);
      node.muscleMat.color.setHex(0xffc9c9);
    } else if (enemy.isExecutable) {
      const pulse = Math.sin(now * 2.4) > 0;
      node.fleshMat.color.setHex(pulse ? 0xdc2626 : 0x7c1d20);
      node.fleshMat.emissive.setHex(pulse ? 0x7a0c0c : 0x240404);
      node.muscleMat.color.setHex(0x450a0a);
    } else if (enemy.state === 'STUNNED' && enemy.stunKind === 'electric') {
      const spark = Math.sin(now * 3.2) > 0;
      node.fleshMat.color.setHex(spark ? 0x93c5fd : defaultFlesh);
      node.fleshMat.emissive.setHex(spark ? 0x1d4ed8 : 0x000000);
      node.muscleMat.color.setHex(defaultMuscle);
    } else if (enemy.state === 'STUNNED') {
      node.fleshMat.color.setHex(defaultFlesh);
      node.fleshMat.emissive.setHex(0x1a0d0a);
      node.muscleMat.color.setHex(defaultMuscle);
    } else if (!enemy.isAlerted) {
      node.fleshMat.color.setHex(defaultFlesh);
      node.fleshMat.emissive.setHex(0x000000);
      node.muscleMat.color.setHex(defaultMuscle);
    } else {
      if (enemy.poisonStacks > 0) {
        node.fleshMat.color.setHex(0x6e8c68);
        node.fleshMat.emissive.setHex(0x16381c);
      } else if (enemy.slowTimer > 0) {
        node.fleshMat.color.setHex(0x7d9bb0);
        node.fleshMat.emissive.setHex(0x0f2f47);
      } else if (enemy.shockVulnTimer > 0) {
        node.fleshMat.color.setHex(0x9a88a8);
        node.fleshMat.emissive.setHex(0x28153b);
      } else {
        node.fleshMat.color.setHex(defaultFlesh);
        node.fleshMat.emissive.setHex(0x000000);
      }
      if (enemy.isFleeingOrEvolving) {
        const pulse = Math.sin(now * 4.0) > 0;
        node.fleshMat.color.setHex(pulse ? 0xa21caf : 0x6b2226);
        node.fleshMat.emissive.setHex(pulse ? 0x581c87 : 0x2a0808);
        node.muscleMat.color.setHex(0x991b1b);
      } else {
        // 永遠維持真實血肉深紅，不再用藍/黃把肌肉染成卡通玩具！
        node.muscleMat.color.setHex(defaultMuscle);
      }
    }

    // 暗沉血紅器官／感測燈（只在起手 WINDUP 閃黃警告方便玩家抓反擊時機）
    const organHex = enemy.isExecutable
      ? 0xff2222
      : enemy.role === 'SEARCH'
        ? 0xd97706
        : enemy.isAlerted
          ? 0x9e1b20
          : 0x6b282b;
    node.vialMat.color.setHex(organHex);
    node.toolTipMat.color.setHex(
      enemy.state === 'WINDUP' ? 0xfacc15 : enemy.toolType === 'baton' ? 0x60a5fa : 0xb0b8c2,
    );

    // 肢體可視與處決形變
    node.leftLeg.visible = !enemy.execLegsSevered;
    node.rightLeg.visible = !enemy.execLegsSevered;
    node.headGroup.visible = !enemy.execHeadSevered;
    if (enemy.execHeadCrushed) {
      node.headGroup.position.y = -0.38;
      node.headGroup.scale.set(1.25, 0.42, 1.25);
    } else {
      node.headGroup.position.y = 0;
      node.headGroup.scale.set(1, 1, 1);
    }

    // 有機胸腔呼吸微膨脹 ＋ 偶發神經歪頭抽搐（去除機器人死板感！）
    node.torso.scale.set(1 + breath * 0.028, 1 + breath * 0.022, 1 + breath * 0.028);
    node.headGroup.rotation.set(
      breath * 0.04,
      enemy.isBeingExecuted ? 0 : enemy.headTwitchYaw,
      enemy.isBeingExecuted ? 0 : enemy.headTwitchRoll,
    );
    node.pelvis.rotation.set(0, 0, enemy.isBeingExecuted ? 0 : enemy.bodyBankRoll);

    const stride = Math.sin(enemy.animPhase) * Math.min(1, enemy.currentSpeed * 0.34);
    const liftL = Math.max(0, Math.cos(enemy.animPhase)) * Math.min(1, enemy.currentSpeed * 0.34);
    const liftR = Math.max(0, -Math.cos(enemy.animPhase)) * Math.min(1, enemy.currentSpeed * 0.34);
    node.leftKnee.rotation.x = 0;
    node.rightKnee.rotation.x = 0;

    if (enemy.isBeingExecuted) {
      const flinch = enemy.execStaggerRecoil;
      if (enemy.execOnAllFours) {
        node.pelvis.position.y = 0.52 - flinch * 0.06;
        node.torso.rotation.set(-1.25 - flinch * 0.16, 0, Math.sin(now * 1.5) * 0.05);
        node.leftArm.rotation.set(1.28, 0, -0.18);
        node.rightArm.rotation.set(1.28, 0, 0.18);
        node.leftLeg.rotation.x = 0.22;
        node.leftKnee.rotation.x = -1.75;
        node.rightLeg.rotation.x = 0.22;
        node.rightKnee.rotation.x = -1.75;
      } else if (enemy.execLegsSevered) {
        node.pelvis.position.y = 0.22 - (enemy.execHeadCrushed ? 0.06 : 0) - flinch * 0.04;
        node.torso.rotation.set(-0.22 - (enemy.execHeadCrushed ? 0.26 : 0), 0, Math.sin(now * 2) * 0.05);
        node.leftArm.rotation.set(0.45, 0, -0.48);
        node.rightArm.rotation.set(0.45, 0, 0.48);
      } else if (enemy.execType === 'LEG') {
        const hurtBend = enemy.execProgress > 0.25 ? -0.82 : -0.34;
        node.pelvis.position.y = 0.78;
        node.torso.rotation.set(hurtBend + flinch * 0.15, 0, 0);
        node.leftArm.rotation.set(0.95, 0, -0.18);
        node.rightArm.rotation.set(0.95, 0, 0.18);
        node.leftLeg.rotation.x = 0.35;
        node.leftKnee.rotation.x = -0.65;
        node.rightLeg.rotation.x = -0.15;
        node.rightKnee.rotation.x = -0.3;
      } else if (enemy.execType === 'WALL') {
        const wSide = enemy.execWallSide === 0 ? -1 : enemy.execWallSide;
        node.pelvis.position.y = 0.92;
        node.torso.rotation.set(-0.08, -wSide * flinch * 0.56, wSide * flinch * 0.38);
        node.leftArm.rotation.set(0.55, 0, -0.45);
        node.rightArm.rotation.set(0.55, 0, 0.45);
        node.leftLeg.rotation.x = 0.15;
        node.leftKnee.rotation.x = -0.3;
        node.rightLeg.rotation.x = -0.1;
      } else {
        node.pelvis.position.y = 0.58;
        node.torso.rotation.set(-0.42 - flinch * 0.2, 0, 0);
        node.leftLeg.rotation.x = 0.22;
        node.leftKnee.rotation.x = -1.72;
        node.rightLeg.rotation.x = 0.92;
        node.rightKnee.rotation.x = -0.98;
        node.leftArm.rotation.set(0.55, 0, -0.22);
        node.rightArm.rotation.set(0.55, 0, 0.22);
      }
    } else if (enemy.state === 'EVOLVING') {
      const convulse = Math.sin(now * 7.5) * 0.15;
      node.pelvis.position.y = 0.64 + enemy.evolveProgress * 0.2;
      node.torso.rotation.set(-0.35 + convulse, Math.sin(now * 5.2) * 0.18, convulse * 0.7);
      node.leftArm.rotation.set(0.95 + convulse, 0, -0.65);
      node.rightArm.rotation.set(0.95 - convulse, 0, 0.65);
      node.leftLeg.rotation.x = 0.25;
      node.leftKnee.rotation.x = -1.65;
      node.rightLeg.rotation.x = 0.25;
      node.rightKnee.rotation.x = -1.65;
    } else if (enemy.y > 0.12) {
      node.pelvis.position.y = basePelvisY;
      node.torso.rotation.set(0.28, 0, Math.sin(now * 2) * 0.15);
      node.leftArm.rotation.set(1.15, 0, -0.45);
      node.rightArm.rotation.set(1.15, 0, 0.45);
      node.leftLeg.rotation.x = 0.45;
      node.leftKnee.rotation.x = -0.5;
      node.rightLeg.rotation.x = -0.25;
    } else if (enemy.isExecutable) {
      node.pelvis.position.y = 0.58;
      node.torso.rotation.set(-0.44 + breath * 0.04, 0, Math.sin(now * 1.2) * 0.06);
      node.leftLeg.rotation.x = 0.22;
      node.leftKnee.rotation.x = -1.72;
      node.rightLeg.rotation.x = 0.92;
      node.rightKnee.rotation.x = -0.98;
      node.leftArm.rotation.set(0.58, 0, -0.22);
      node.rightArm.rotation.set(0.58, 0, 0.22);
    } else if (enemy.state === 'STUNNED') {
      if (enemy.stunKind === 'electric') {
        node.pelvis.position.y = basePelvisY - 0.04;
        node.torso.rotation.set(0.1, Math.sin(now * 4.5) * 0.14, Math.cos(now * 4.0) * 0.1);
        node.leftArm.rotation.set(0.55, 0, -0.52);
        node.rightArm.rotation.set(0.55, 0, 0.52);
        node.leftLeg.rotation.x = 0.14;
        node.leftKnee.rotation.x = -0.28;
        node.rightLeg.rotation.x = -0.1;
      } else {
        const sway = Math.sin(now * 0.48);
        node.pelvis.position.y = basePelvisY - 0.1;
        node.torso.rotation.set(-0.34, sway * 0.16, sway * 0.12);
        node.leftArm.rotation.set(0.38, 0, -0.25);
        node.rightArm.rotation.set(0.32, 0, 0.25);
        node.leftLeg.rotation.x = 0.22;
        node.leftKnee.rotation.x = -0.45;
        node.rightLeg.rotation.x = -0.1;
        node.rightKnee.rotation.x = -0.22;
      }
    } else if (enemy.state === 'SIDESTEP') {
      // 獵犬刺客低伏猛撲側閃：重心壓低、雙鐮後張蓄勢！
      node.pelvis.position.y = 0.72;
      node.torso.rotation.set(-0.62, 0.25, enemy.bodyBankRoll * 0.8);
      node.leftArm.rotation.set(-0.65, 0, -0.58);
      node.rightArm.rotation.set(-0.65, 0, 0.58);
      node.leftLeg.rotation.x = 0.58;
      node.leftKnee.rotation.x = -1.05;
      node.rightLeg.rotation.x = -0.35;
      node.rightKnee.rotation.x = -0.45;
    } else if (enemy.state === 'WINDUP') {
      // 非線性三次方蓄力後仰 ＋ 頂點張力顫動（告別機器人定格！）
      const p = enemy.stateProgress;
      const pull = 1 - Math.pow(1 - p, 2.5);
      const tremor = p > 0.65 ? Math.sin(now * 16) * 0.06 * (p - 0.65) : 0;
      node.pelvis.position.y = basePelvisY - 0.06 * pull;
      if (isCrusher) {
        // 長矛重錘體：雙腳扎馬後拉長矛蓄力突刺
        node.torso.rotation.set(0.18 * pull, -0.62 * pull, tremor);
        node.rightArm.rotation.set(0.65 + 0.75 * pull, -0.35 * pull, 0.25);
        node.leftArm.rotation.set(0.95 * pull, 0.35 * pull, -0.25);
      } else if (isStalker) {
        // 獵犬雙刃體：雙鐮同步高舉交叉蓄勢
        node.torso.rotation.set(-0.2 + 0.42 * pull, -0.25 * pull, tremor);
        node.rightArm.rotation.set(2.35 * pull, 0, 0.45);
        node.leftArm.rotation.set(2.2 * pull, 0, -0.45);
      } else {
        node.torso.rotation.set(0.24 * pull, -0.46 * pull, tremor);
        node.rightArm.rotation.set(0.35 + 2.15 * pull, 0, 0.28);
        node.leftArm.rotation.set(0.55 * pull, 0, -0.38);
      }
      node.leftLeg.rotation.x = 0.28 * pull;
      node.leftKnee.rotation.x = -0.45 * pull;
      node.rightLeg.rotation.x = -0.24 * pull;
    } else if (enemy.state === 'ATTACK') {
      // 爆發甩臂揮砍曲線（1 - (1 - p)^3.5）
      const whip = 1 - Math.pow(1 - enemy.stateProgress, 3.5);
      node.pelvis.position.y = basePelvisY - 0.1 * whip;
      if (isCrusher) {
        node.torso.rotation.set(-0.36 * whip, -0.5 + 1.15 * whip, 0);
        node.rightArm.rotation.set(1.42 - 0.28 * whip, 0.2 * whip, 0.06);
        node.leftArm.rotation.set(-0.35 * whip, 0, -0.4);
      } else if (isStalker) {
        node.torso.rotation.set(-0.58 * whip, 0.32 * whip, 0);
        node.rightArm.rotation.set(2.35 - 2.15 * whip, 0, 0.12);
        node.leftArm.rotation.set(2.2 - 2.05 * whip, 0, -0.12);
      } else {
        node.torso.rotation.set(-0.42 * whip, -0.4 + 0.96 * whip, 0);
        node.rightArm.rotation.set(2.45 - 2.05 * whip, 0, 0.12);
        node.leftArm.rotation.set(-0.35 * whip, 0, -0.32);
      }
      node.leftLeg.rotation.x = 0.34;
      node.leftKnee.rotation.x = -0.44;
      node.rightLeg.rotation.x = -0.28;
    } else if (enemy.state === 'RECOVER') {
      const rec = enemy.stateProgress;
      node.pelvis.position.y = basePelvisY - 0.08 * (1 - rec);
      node.torso.rotation.set(-0.35 * (1 - rec) - 0.15 * rec, 0.35 * (1 - rec), 0);
      node.rightArm.rotation.set(0.45, 0, 0.22);
      node.leftArm.rotation.set(0.25, 0, -0.2);
      node.leftLeg.rotation.x = 0.15;
      node.leftKnee.rotation.x = -0.25;
      node.rightLeg.rotation.x = -0.1;
    } else if (!enemy.isAlerted) {
      if (enemy.isFeeding) {
        // 慢節奏寫實生物進食週期（2.8s）：
        // 0.00~0.45s 緩緩下探 → 0.45~1.45s 頭部深埋啃咬整整 1 秒 → 1.45~1.88s 猛然撕咬上抬扯肉 → 1.88~2.80s 緩慢咀嚼
        const ct = enemy.feedCycleTime % 2.8;
        const smooth = (x: number) => {
          const c = Math.max(0, Math.min(1, x));
          return c * c * (3 - 2 * c);
        };

        let torsoPitch = -1.02;
        let torsoYaw = 0;
        let torsoRoll = 0;
        let headPitch = 0.0;
        let headYaw = 0;
        let headRoll = 0;
        let pelvisY = 0.56;
        let armPress = 1.18;

        if (ct < 0.45) {
          // 階段 1：沉重俯身、頭頸緩慢下探貼近屍體
          const u = smooth(ct / 0.45);
          pelvisY = 0.58 - u * 0.09;
          torsoPitch = -0.96 - u * 0.38;
          headPitch = -0.08 + u * 0.52;
          armPress = 1.05 + u * 0.28;
        } else if (ct < 1.45) {
          // 階段 2：頭頸埋入屍體整整 1.0 秒（低頻壓按與細微啃咬擺動，絕不鬼畜！）
          const bt = ct - 0.45;
          const gnaw = Math.sin(bt * Math.PI * 3.0);
          pelvisY = 0.49 + Math.sin(bt * Math.PI * 2.0) * 0.012;
          torsoPitch = -1.34 + Math.sin(bt * Math.PI * 2.0) * 0.04;
          torsoYaw = gnaw * 0.05;
          headPitch = 0.44 + Math.sin(bt * Math.PI * 4.0) * 0.05;
          headYaw = gnaw * 0.14;
          headRoll = Math.cos(bt * Math.PI * 3.0) * 0.12;
          armPress = 1.33 + gnaw * 0.05;
        } else if (ct < 1.88) {
          // 階段 3：發力猛然上抬＋側扭撕咬扯下血肉！
          const u = 1 - Math.pow(1 - (ct - 1.45) / 0.43, 2.4);
          pelvisY = 0.49 + u * 0.12;
          torsoPitch = -1.34 + u * 0.54;
          torsoYaw = u * 0.18 * (enemy.spawnX >= 0 ? 1 : -1);
          torsoRoll = u * 0.12 * (enemy.spawnX >= 0 ? -1 : 1);
          headPitch = 0.44 - u * 0.72;
          headRoll = u * 0.26 * (enemy.spawnX >= 0 ? 1 : -1);
          armPress = 1.33 - u * 0.28;
        } else {
          // 階段 4：微昂頭緩慢咀嚼兩口，準備下一次下探
          const mt = (ct - 1.88) / 0.92;
          const settle = smooth(mt);
          const chewSlow = Math.sin(mt * Math.PI * 4.0) * (1 - mt * 0.4);
          pelvisY = 0.61 - settle * 0.03;
          torsoPitch = -0.80 - settle * 0.16 + chewSlow * 0.025;
          torsoYaw = (1 - settle) * 0.18 * (enemy.spawnX >= 0 ? 1 : -1);
          headPitch = -0.28 + settle * 0.20 + chewSlow * 0.09;
          headRoll = (1 - settle) * 0.24 * (enemy.spawnX >= 0 ? 1 : -1);
          armPress = 1.05;
        }

        node.pelvis.position.y = pelvisY;
        node.torso.rotation.set(torsoPitch, torsoYaw, torsoRoll);
        node.headGroup.rotation.set(headPitch, headYaw, headRoll);
        node.leftLeg.rotation.x = 0.3;
        node.leftKnee.rotation.x = -1.72;
        node.rightLeg.rotation.x = 0.85;
        node.rightKnee.rotation.x = -1.15;
        node.leftArm.rotation.set(armPress, 0.18, -0.26);
        node.rightArm.rotation.set(armPress, -0.18, 0.26);
      } else if (enemy.currentSpeed > 0.12) {
        // 緩慢有機遊蕩巡視步態
        const roamStride = Math.sin(enemy.animPhase) * 0.52;
        const hunch = isStalker ? -0.38 : isCrusher ? -0.26 : -0.2;
        node.pelvis.position.y = basePelvisY + Math.abs(roamStride) * 0.04 + breath * 0.015;
        node.torso.rotation.set(hunch + breath * 0.03, roamStride * 0.14, roamStride * 0.06);
        node.leftLeg.rotation.x = roamStride * 0.65 + 0.1;
        node.leftKnee.rotation.x = -Math.max(0.15, Math.max(0, Math.cos(enemy.animPhase)) * 0.55 + 0.15);
        node.rightLeg.rotation.x = -roamStride * 0.65 + 0.1;
        node.rightKnee.rotation.x = -Math.max(0.15, Math.max(0, -Math.cos(enemy.animPhase)) * 0.55 + 0.15);
        node.leftArm.rotation.set(-roamStride * 0.45 + 0.22, 0, -0.16);
        node.rightArm.rotation.set(roamStride * 0.45 + 0.26, 0, 0.16);
      } else {
        // 駐足嗅探四處張望
        const hunch = isStalker ? -0.36 : isCrusher ? -0.26 : -0.18;
        node.pelvis.position.y = basePelvisY + breath * 0.018;
        node.torso.rotation.set(hunch + breath * 0.03, Math.sin(now * 0.35 + enemy.spawnX) * 0.18, breath * 0.025);
        node.leftLeg.rotation.x = 0.1;
        node.leftKnee.rotation.x = -0.2;
        node.rightLeg.rotation.x = 0.1;
        node.rightKnee.rotation.x = -0.2;
        node.leftArm.rotation.set(0.24 + breath * 0.05, 0, -0.14);
        node.rightArm.rotation.set(0.28 - breath * 0.05, 0, 0.14);
      }
    } else {
      // 依機體原型差異化步態：獵犬低伏掠食衝刺 / 重錘沉重搖晃 / 電鋸歪肩跛衝
      const speedNorm = Math.min(1, enemy.currentSpeed * 0.26);
      const hunchBase =
        isStalker
          ? -0.46 - speedNorm * 0.2
          : isCrusher
            ? -0.24 - speedNorm * 0.1
            : -0.2 - speedNorm * 0.14;
      const lurchRoll = node.chassis === 'harvester' ? 0.11 + stride * 0.08 : isCrusher ? stride * 0.12 : 0;

      node.pelvis.position.y = basePelvisY + Math.abs(stride) * (isStalker ? 0.09 : 0.05) + breath * 0.015;
      node.torso.rotation.set(hunchBase, stride * (isStalker ? 0.22 : 0.16), lurchRoll);

      node.leftLeg.rotation.x = stride * (isStalker ? 0.88 : 0.68) + (isStalker ? 0.28 : 0.12);
      node.leftKnee.rotation.x = -Math.max(isStalker ? 0.42 : 0.14, liftL * 0.85 + 0.22);
      node.rightLeg.rotation.x = -stride * (isStalker ? 0.88 : 0.68) + (isStalker ? 0.28 : 0.12);
      node.rightKnee.rotation.x = -Math.max(isStalker ? 0.42 : 0.14, liftR * 0.85 + 0.22);

      // 張揚戰術信號動作：剛進入包圍／側翼／散開搜索時高舉左臂指向或搖晃武器示威！
      if (enemy.tacticalSignalTimer > 0 && !enemy.isShieldBlocking) {
        const wave = Math.sin(now * 3.8) * 0.25;
        node.leftArm.rotation.set(2.15 + wave, 0.18, -0.35);
        node.rightArm.rotation.set(0.85 - wave, 0, 0.25);
      } else if (enemy.isShieldBlocking) {
        node.leftArm.rotation.set(1.02, 0.36, -0.2);
        node.rightArm.rotation.set(stride * 0.45 + 0.42, 0, 0.16);
      } else if (isStalker) {
        // 雙鐮刺客衝刺時雙臂微張向後掠開如猛禽！
        node.leftArm.rotation.set(-0.35 - stride * 0.42, 0, -0.45);
        node.rightArm.rotation.set(-0.35 + stride * 0.42, 0, 0.45);
      } else {
        node.leftArm.rotation.set(-stride * 0.55 + 0.28, 0, -0.18);
        node.rightArm.rotation.set(stride * 0.48 + (isCrusher ? 0.72 : 0.4), 0, 0.18);
      }
    }

    // 部位受擊即時局部形變（砸腿時膝蓋深陷彎折、砸頭時後仰甩頭、砸胸時內縮、砸臂時甩肩！）
    if (!enemy.isBeingExecuted && enemy.hitFlinchTimer > 0) {
      const f = Math.min(1, enemy.hitFlinchTimer / 0.3);
      const easeF = Math.sin(f * Math.PI);
      const sDir = enemy.hitFlinchSide;
      if (enemy.hitFlinchZone === 'LEGS') {
        node.pelvis.position.y -= 0.24 * easeF;
        node.leftKnee.rotation.x -= 0.68 * easeF;
        node.rightKnee.rotation.x -= 0.68 * easeF;
        node.torso.rotation.x -= 0.32 * easeF;
      } else if (enemy.hitFlinchZone === 'HEAD') {
        node.headGroup.rotation.x += 0.58 * easeF;
        node.headGroup.rotation.y += sDir * 0.52 * easeF;
        node.torso.rotation.x += 0.24 * easeF;
      } else if (enemy.hitFlinchZone === 'ARMS') {
        node.torso.rotation.y += sDir * 0.45 * easeF;
        if (sDir > 0) node.rightArm.rotation.z += 0.68 * easeF;
        else node.leftArm.rotation.z -= 0.68 * easeF;
      } else {
        node.torso.rotation.x -= 0.36 * easeF;
        node.torso.rotation.z += sDir * 0.22 * easeF;
        node.pelvis.position.y -= 0.08 * easeF;
      }
    }

    // ===== 戰術視覺張揚指示：搜索光錐 ＋ 地面包圍／側翼光環 =====
    const showSearchCone =
      !enemy.isBeingExecuted &&
      !enemy.isExecutable &&
      enemy.state !== 'STUNNED' &&
      (enemy.role === 'SEARCH' || !enemy.isAlerted);
    node.searchCone.visible = showSearchCone;
    if (showSearchCone) {
      if (enemy.role === 'SEARCH') {
        node.searchConeMat.color.setHex(0xf59e0b);
        node.searchConeMat.opacity = 0.22 + Math.sin(now * 2.5) * 0.06;
      } else {
        node.searchConeMat.color.setHex(0x38bdf8);
        node.searchConeMat.opacity = 0.09;
      }
    }

    const showTactRing =
      !enemy.isBeingExecuted &&
      !enemy.isExecutable &&
      enemy.isAlerted &&
      (enemy.role === 'FLANK' ||
        enemy.role === 'PERIMETER' ||
        enemy.role === 'SEARCH' ||
        enemy.role === 'HUNT' ||
        enemy.role === 'SURGE');
    node.tacticalRing.visible = showTactRing;
    if (showTactRing) {
      node.tacticalRing.rotation.z = now * (enemy.role === 'FLANK' ? 0.9 : 0.45);
      const pulseScale = 1.0 + (enemy.tacticalSignalTimer > 0 ? 0.28 : Math.sin(now * 1.8) * 0.08);
      node.tacticalRing.scale.setScalar(pulseScale);
      if (enemy.role === 'FLANK') {
        node.tacticalRingMat.color.setHex(0x38bdf8);
        node.tacticalRingMat.opacity = 0.65;
      } else if (enemy.role === 'PERIMETER') {
        node.tacticalRingMat.color.setHex(0xf59e0b);
        node.tacticalRingMat.opacity = 0.48;
      } else if (enemy.role === 'SEARCH') {
        node.tacticalRingMat.color.setHex(0xfde047);
        node.tacticalRingMat.opacity = 0.52;
      } else {
        node.tacticalRingMat.color.setHex(0xef4444);
        node.tacticalRingMat.opacity = 0.72;
      }
    }

    node.spotSign.visible = enemy.alertFlashTimer > 0 && !enemy.isExecutable;
    if (node.spotSign.visible) {
      node.spotSign.position.y = enemy.height + 0.55 + Math.sin(now * 2) * 0.06;
    }

    node.alertMarker.visible = enemy.isExecutable && !enemy.isBeingExecuted;
    if (enemy.isExecutable) {
      node.alertMarker.position.y = enemy.height + 0.48 + Math.sin(now) * 0.08;
      node.alertMarker.rotation.y = now * 0.4;
    }

    const swellScale = enemy.state === 'EVOLVING' ? 1.0 + enemy.evolveProgress * 0.48 : 1.0;
    node.pelvis.scale.setScalar(swellScale);
    node.evolveBeacon.visible = enemy.isFleeingOrEvolving && !enemy.isBeingExecuted;
    if (node.evolveBeacon.visible) {
      node.evolveBeacon.rotation.y = now * 0.85;
      const ringScale = enemy.state === 'EVOLVING' ? 0.85 + enemy.evolveProgress * 0.95 : 0.65;
      node.evolveBeacon.scale.set(ringScale, 1.0 + enemy.evolveProgress * 0.6, ringScale);
    }

    node.stunHalo.visible = enemy.state === 'STUNNED' && !enemy.isExecutable;
    if (node.stunHalo.visible) {
      node.stunHalo.position.y = enemy.height + 0.36 + Math.sin(now * 0.6) * 0.04;
      node.stunHalo.rotation.z = now * 0.55;
      (node.stunHalo.material as THREE.MeshBasicMaterial).color.setHex(
        enemy.stunKind === 'electric' ? 0x7dd3fc : 0xfacc15,
      );
    }

    node.hpHolder.visible = !enemy.isBeingExecuted && (enemy.isAlerted || enemy.hp < enemy.maxHp);
    const hpRatio = Math.max(0, enemy.hp / enemy.maxHp);
    node.hpBarFill.visible = hpRatio > 0.001;
    if (node.hpBarFill.visible) {
      node.hpBarFill.scale.x = hpRatio;
      node.hpBarFill.position.x = -(1 - hpRatio) * 0.48;
    }
    const toCamYaw = Math.atan2(camX - enemy.x, camZ - enemy.z);
    node.hpHolder.rotation.y = toCamYaw - enemy.facingYaw;
  }

  /**
   * 四臂巨型生物機械變異菁英怪動畫驅動（含呼吸、神經抽搐、轉彎側傾、腳步貼牆與非線性暴斬）
   */
  private updateElitePose(
    node: EliteMutantNode,
    enemy: Enemy,
    now: number,
    camX: number,
    camZ: number,
  ): void {
    const breath = Math.sin(enemy.breathPhase);
    if (node.heartCore) {
      node.heartCore.scale.setScalar(1.0 + Math.sin(enemy.breathPhase * 2.4) * 0.16);
    }

    if (enemy.hitFlashTimer > 0) {
      node.fleshMat.color.setHex(0xffffff);
      node.fleshMat.emissive.setHex(0x777777);
      node.armorMat.color.setHex(0xffffff);
    } else if (enemy.isExecutable) {
      const pulse = Math.sin(now * 2.4) > 0;
      node.fleshMat.color.setHex(pulse ? 0xff2222 : 0x7f1010);
      node.fleshMat.emissive.setHex(pulse ? 0xaa0000 : 0x260000);
      node.armorMat.color.setHex(0x3b0a0a);
    } else if (enemy.state === 'STUNNED' && enemy.stunKind === 'electric') {
      const spark = Math.sin(now * 3.2) > 0;
      node.fleshMat.color.setHex(spark ? 0x93c5fd : 0x64748b);
      node.fleshMat.emissive.setHex(spark ? 0x1d4ed8 : 0x000000);
      node.armorMat.color.setHex(0xfef08a);
    } else {
      if (enemy.poisonStacks > 0) {
        node.fleshMat.color.setHex(0x3f6f4a);
        node.fleshMat.emissive.setHex(0x14532d);
      } else if (enemy.slowTimer > 0) {
        node.fleshMat.color.setHex(0x4b7494);
        node.fleshMat.emissive.setHex(0x0c4a6e);
      } else if (enemy.shockVulnTimer > 0) {
        node.fleshMat.color.setHex(0x6b4b8a);
        node.fleshMat.emissive.setHex(0x3b0764);
      } else {
        node.fleshMat.color.setHex(0x7a383a);
        node.fleshMat.emissive.setHex(
          enemy.state === 'WALL_CLING' || enemy.state === 'LEAP_PREP' ? 0x2e0808 : 0x000000,
        );
      }
      node.armorMat.color.setHex(0x24272c);
    }

    const furiousState =
      enemy.state === 'WINDUP' ||
      enemy.state === 'LEAP_PREP' ||
      enemy.state === 'WALL_CLING' ||
      enemy.state === 'WALL_JUMP' ||
      enemy.state === 'LEAP';
    node.eyeMat.color.setHex(furiousState ? 0xff2626 : enemy.isAlerted ? 0xc81e1e : 0x7f1d1d);
    // 蒼白骨質背棘（取代原本的 Ben 10 螢光綠晶刺！）
    node.spineMat.color.setHex(enemy.isExecutable ? 0xdc2626 : furiousState ? 0xe5d6c5 : 0xcbc0ae);
    node.bladeEdgeMat.color.setHex(furiousState ? 0xfacc15 : 0x9ca3af);

    node.leftLeg.visible = !enemy.execLegsSevered;
    node.rightLeg.visible = !enemy.execLegsSevered;
    node.headGroup.visible = !enemy.execHeadSevered;
    if (enemy.execHeadCrushed) {
      node.headGroup.position.y = -0.45;
      node.headGroup.scale.set(1.2, 0.45, 1.2);
    } else {
      node.headGroup.position.y = 0;
      node.headGroup.scale.set(1, 1, 1);
    }

    node.torso.scale.set(1 + breath * 0.03, 1 + breath * 0.025, 1 + breath * 0.03);
    node.headGroup.rotation.set(
      breath * 0.05,
      enemy.isBeingExecuted ? 0 : enemy.headTwitchYaw * 0.85,
      enemy.isBeingExecuted ? 0 : enemy.headTwitchRoll * 0.75,
    );

    node.pelvis.position.set(0, 1.32, 0);
    node.pelvis.rotation.set(0, 0, enemy.isBeingExecuted ? 0 : enemy.bodyBankRoll);
    node.leftKnee.rotation.x = 0;
    node.rightKnee.rotation.x = 0;
    node.leftFoot.rotation.x = 0;
    node.rightFoot.rotation.x = 0;

    const stride = Math.sin(enemy.animPhase) * Math.min(1, enemy.currentSpeed * 0.24);

    if (enemy.isBeingExecuted) {
      const flinch = enemy.execStaggerRecoil;
      if (enemy.execOnAllFours) {
        node.pelvis.position.set(0, 0.72 - flinch * 0.08, 0);
        node.torso.rotation.set(-1.24 - flinch * 0.18, 0, 0);
        node.upperLeftArm.rotation.set(1.26, 0, -0.25);
        node.upperRightArm.rotation.set(1.26, 0, 0.25);
        node.lowerLeftArm.rotation.set(1.1, 0, -0.35);
        node.lowerRightArm.rotation.set(1.1, 0, 0.35);
        node.leftLeg.rotation.x = 0.24;
        node.leftKnee.rotation.x = -1.75;
        node.rightLeg.rotation.x = 0.24;
        node.rightKnee.rotation.x = -1.75;
      } else if (enemy.execLegsSevered) {
        node.pelvis.position.set(0, 0.32 - flinch * 0.06, 0);
        node.torso.rotation.set(-0.24 - (enemy.execHeadCrushed ? 0.3 : 0), 0, 0);
        node.upperLeftArm.rotation.set(0.55, 0, -0.45);
        node.upperRightArm.rotation.set(0.55, 0, 0.45);
        node.lowerLeftArm.rotation.set(0.45, 0, -0.55);
        node.lowerRightArm.rotation.set(0.45, 0, 0.55);
      } else {
        node.pelvis.position.set(0, 0.78, 0);
        node.torso.rotation.set(-0.48 - flinch * 0.2, 0, 0);
        node.leftLeg.rotation.x = 0.24;
        node.leftKnee.rotation.x = -1.72;
        node.rightLeg.rotation.x = 0.9;
        node.rightKnee.rotation.x = -0.96;
        node.upperLeftArm.rotation.set(0.5, 0, -0.28);
        node.upperRightArm.rotation.set(0.5, 0, 0.28);
        node.lowerLeftArm.rotation.set(0.35, 0, -0.38);
        node.lowerRightArm.rotation.set(0.35, 0, 0.38);
      }
    } else if (enemy.state === 'WALL_CLING') {
      const tension = Math.sin(now * 5.0) * 0.04;
      node.pelvis.position.set(0, 1.18, 0.22);
      node.pelvis.rotation.set(-0.18, 0, 0);
      node.torso.rotation.set(-0.36 - tension, 0, 0);

      node.leftLeg.rotation.set(0.62, 0, -0.18);
      node.leftKnee.rotation.x = -1.85;
      node.leftFoot.rotation.x = 1.25;

      node.rightLeg.rotation.set(0.24, 0, 0.18);
      node.rightKnee.rotation.x = -1.56;
      node.rightFoot.rotation.x = 1.32;

      node.lowerLeftArm.rotation.set(-0.68, 0, -0.42);
      node.lowerRightArm.rotation.set(-0.68, 0, 0.42);
      node.upperLeftArm.rotation.set(1.55, 0, -0.72);
      node.upperRightArm.rotation.set(1.72, 0, 0.68);
    } else if (enemy.state === 'WALL_APPROACH' || enemy.state === 'LEAP_PREP') {
      node.pelvis.position.set(0, 0.86, 0);
      node.torso.rotation.set(-0.56, 0, Math.sin(now * 4) * 0.05);
      node.leftLeg.rotation.set(0.82, 0, -0.14);
      node.leftKnee.rotation.x = -1.52;
      node.leftFoot.rotation.x = 0.7;
      node.rightLeg.rotation.set(0.82, 0, 0.14);
      node.rightKnee.rotation.x = -1.52;
      node.rightFoot.rotation.x = 0.7;
      node.upperLeftArm.rotation.set(-0.35, 0, -0.52);
      node.upperRightArm.rotation.set(-0.35, 0, 0.52);
      node.lowerLeftArm.rotation.set(0.72, 0, -0.45);
      node.lowerRightArm.rotation.set(0.72, 0, 0.45);
    } else if (enemy.state === 'WALL_JUMP' || enemy.state === 'LEAP') {
      node.pelvis.position.set(0, 1.36, 0);
      node.pelvis.rotation.set(-0.28, 0, 0);
      node.torso.rotation.set(-0.42, 0, 0);
      node.leftLeg.rotation.set(-0.62, 0, -0.14);
      node.leftKnee.rotation.x = -0.45;
      node.rightLeg.rotation.set(-0.48, 0, 0.14);
      node.rightKnee.rotation.x = -0.35;
      node.upperLeftArm.rotation.set(2.05, 0, -0.42);
      node.upperRightArm.rotation.set(2.15, 0, 0.42);
      node.lowerLeftArm.rotation.set(1.45, 0, -0.62);
      node.lowerRightArm.rotation.set(1.45, 0, 0.62);
    } else if (enemy.isExecutable) {
      node.pelvis.position.set(0, 0.78, 0);
      node.torso.rotation.set(-0.48, 0, Math.sin(now * 1.2) * 0.06);
      node.leftLeg.rotation.x = 0.24;
      node.leftKnee.rotation.x = -1.72;
      node.rightLeg.rotation.x = 0.9;
      node.rightKnee.rotation.x = -0.96;
      node.upperLeftArm.rotation.set(0.55, 0, -0.25);
      node.upperRightArm.rotation.set(0.55, 0, 0.25);
      node.lowerLeftArm.rotation.set(0.35, 0, -0.35);
      node.lowerRightArm.rotation.set(0.35, 0, 0.35);
    } else if (enemy.state === 'STUNNED') {
      const sway = Math.sin(now * (enemy.stunKind === 'electric' ? 3.8 : 0.45));
      node.pelvis.position.set(0, 1.18, 0);
      node.torso.rotation.set(-0.32, sway * 0.14, sway * 0.1);
      node.upperLeftArm.rotation.set(0.42, 0, -0.45);
      node.upperRightArm.rotation.set(0.42, 0, 0.45);
      node.lowerLeftArm.rotation.set(0.28, 0, -0.52);
      node.lowerRightArm.rotation.set(0.28, 0, 0.52);
    } else if (enemy.state === 'WINDUP') {
      const pull = 1 - Math.pow(1 - enemy.stateProgress, 2.5);
      node.pelvis.position.set(0, 1.28 - 0.08 * pull, 0);
      node.torso.rotation.set(0.28 * pull, -0.48 * pull, 0);
      node.upperRightArm.rotation.set(0.5 + 2.05 * pull, 0, 0.38);
      node.upperLeftArm.rotation.set(0.4 + 1.45 * pull, 0, -0.48);
      node.lowerRightArm.rotation.set(0.4 + 1.0 * pull, 0, 0.52);
      node.lowerLeftArm.rotation.set(0.4 + 0.75 * pull, 0, -0.52);
      node.leftLeg.rotation.x = 0.28 * pull;
      node.leftKnee.rotation.x = -0.38 * pull;
      node.rightLeg.rotation.x = -0.22 * pull;
    } else if (enemy.state === 'ATTACK') {
      const whip = 1 - Math.pow(1 - enemy.stateProgress, 3.5);
      node.pelvis.position.set(0, 1.18, 0);
      node.torso.rotation.set(-0.46 * whip, -0.4 + 1.0 * whip, 0);
      node.upperRightArm.rotation.set(2.5 - 2.1 * whip, 0, 0.18);
      node.upperLeftArm.rotation.set(1.8 - 1.35 * whip, 0, -0.22);
      node.lowerRightArm.rotation.set(1.3 - 1.0 * whip, 0, 0.35);
      node.lowerLeftArm.rotation.set(1.1 - 0.8 * whip, 0, -0.35);
    } else {
      node.pelvis.position.set(0, 1.28 + Math.abs(stride) * 0.09 + breath * 0.025, 0);
      node.torso.rotation.set(-0.30 + breath * 0.04, stride * 0.2, stride * 0.06);
      node.leftLeg.rotation.x = stride * 0.72 + 0.16;
      node.leftKnee.rotation.x = -Math.max(0.15, -stride * 0.65 + 0.32);
      node.rightLeg.rotation.x = -stride * 0.72 + 0.16;
      node.rightKnee.rotation.x = -Math.max(0.15, stride * 0.65 + 0.32);

      node.upperLeftArm.rotation.set(-stride * 0.65 + 0.45, 0, -0.32);
      node.upperRightArm.rotation.set(stride * 0.65 + 0.52, 0, 0.32);
      node.lowerLeftArm.rotation.set(stride * 0.7 + 0.55, 0, -0.52);
      node.lowerRightArm.rotation.set(-stride * 0.7 + 0.55, 0, 0.52);
    }

    if (!enemy.isBeingExecuted && enemy.hitFlinchTimer > 0) {
      const f = Math.min(1, enemy.hitFlinchTimer / 0.3);
      const easeF = Math.sin(f * Math.PI);
      const sDir = enemy.hitFlinchSide;
      if (enemy.hitFlinchZone === 'LEGS') {
        node.pelvis.position.y -= 0.22 * easeF;
        node.leftKnee.rotation.x -= 0.45 * easeF;
        node.rightKnee.rotation.x -= 0.45 * easeF;
      } else if (enemy.hitFlinchZone === 'HEAD') {
        node.headGroup.rotation.x += 0.45 * easeF;
        node.headGroup.rotation.y += sDir * 0.4 * easeF;
      } else {
        node.torso.rotation.x -= 0.26 * easeF;
        node.torso.rotation.y += sDir * 0.25 * easeF;
      }
    }

    const showSearch = !enemy.isBeingExecuted && !enemy.isExecutable && (enemy.role === 'SEARCH' || !enemy.isAlerted);
    node.searchCone.visible = showSearch;
    if (showSearch) {
      node.searchConeMat.color.setHex(enemy.role === 'SEARCH' ? 0xf97316 : 0xfacc15);
      node.searchConeMat.opacity = enemy.role === 'SEARCH' ? 0.24 : 0.09;
    }

    node.tacticalRing.visible = enemy.isAlerted && !enemy.isBeingExecuted && !enemy.isExecutable;
    if (node.tacticalRing.visible) {
      node.tacticalRing.rotation.z = -now * 0.55;
      node.tacticalRingMat.color.setHex(enemy.role === 'SEARCH' ? 0xf59e0b : 0xef4444);
    }

    node.spotSign.visible = enemy.alertFlashTimer > 0 && !enemy.isExecutable;
    if (node.spotSign.visible) {
      node.spotSign.position.y = 3.4 + Math.sin(now * 2) * 0.08;
    }

    node.alertMarker.visible = enemy.isExecutable && !enemy.isBeingExecuted;
    if (enemy.isExecutable) {
      node.alertMarker.position.y = 3.32 + Math.sin(now) * 0.1;
      node.alertMarker.rotation.y = now * 0.45;
    }

    node.stunHalo.visible = enemy.state === 'STUNNED' && !enemy.isExecutable;
    if (node.stunHalo.visible) {
      node.stunHalo.position.y = 3.15 + Math.sin(now * 0.6) * 0.05;
      node.stunHalo.rotation.z = now * 0.55;
      (node.stunHalo.material as THREE.MeshBasicMaterial).color.setHex(
        enemy.stunKind === 'electric' ? 0x7dd3fc : 0xfacc15,
      );
    }

    node.hpHolder.visible = !enemy.isBeingExecuted && (enemy.isAlerted || enemy.hp < enemy.maxHp);
    const hpRatio = Math.max(0, enemy.hp / enemy.maxHp);
    node.hpBarFill.visible = hpRatio > 0.001;
    if (node.hpBarFill.visible) {
      node.hpBarFill.scale.x = hpRatio;
      node.hpBarFill.position.x = -(1 - hpRatio) * 0.76;
    }
    const toCamYaw = Math.atan2(camX - enemy.x, camZ - enemy.z);
    node.hpHolder.rotation.y = toCamYaw - enemy.facingYaw;
  }

  private updateRollerPose(
    node: RollerNode,
    enemy: Enemy,
    now: number,
    camX: number,
    camZ: number,
  ): void {
    node.spinner.rotation.x = -enemy.rollAngle;

    if (enemy.hitFlashTimer > 0) {
      node.shellMat.color.setHex(0xffffff);
      node.coreMat.color.setHex(0xffffff);
    } else if (enemy.state === 'STUNNED') {
      node.shellMat.color.setHex(0x60a5fa);
      node.coreMat.color.setHex(0xfef08a);
    } else {
      node.shellMat.color.setHex(0x263238);
      node.coreMat.color.setHex(Math.sin(now * 3) > 0 ? 0x84cc16 : 0xf97316);
    }

    const hpRatio = Math.max(0.01, enemy.hp / enemy.maxHp);
    node.hpBarFill.scale.x = hpRatio;
    node.hpBarFill.position.x = -(1 - hpRatio) * 0.32;
    const toCamYaw = Math.atan2(camX - enemy.x, camZ - enemy.z);
    node.hpBarFill.parent!.rotation.y = toCamYaw - enemy.facingYaw;
  }

  public syncThrownWeapon(thrown: ThrownWeaponSystem): void {
    if (!thrown.isActive) {
      this.thrownHammerGroup.visible = false;
      return;
    }

    this.thrownHammerGroup.visible = true;
    this.thrownHammerGroup.position.set(thrown.x, thrown.y, thrown.z);
    this.thrownHammerGroup.rotation.set(0, thrown.spinAngle, 0);

    const isOverloaded = thrown.overloadFlash > 0.05;
    this.thrownHalo.visible = thrown.state === 'HOVER' || isOverloaded;
    this.thrownHaloMat.color.setHex(isOverloaded ? 0x7dd3fc : 0x38bdf8);
    const haloScale = isOverloaded ? 1.45 : 1.0 + Math.sin(performance.now() * 0.015) * 0.1;
    this.thrownHalo.scale.setScalar(haloScale);
  }


  /** 同步渲染高空懸浮場地一次性強力卡（發光卡牌＋垂直光柱＋外環，提示玩家蹬牆去搶！） */
  public syncFieldCards(cards: readonly FieldCardSpawn[]): void {
    const t = performance.now() * 0.003;
    const aliveIds = new Set<string>();

    for (const c of cards) {
      if (c.collected) continue;
      aliveIds.add(c.id);
      let mesh = this.fieldCardMeshes.get(c.id);
      if (!mesh) {
        const def = FIELD_CARDS[c.cardId];
        mesh = new THREE.Group();
        const cardPlate = new THREE.Mesh(
          new THREE.BoxGeometry(0.56, 0.86, 0.06),
          new THREE.MeshBasicMaterial({ color: def.color }),
        );
        const cardCore = new THREE.Mesh(
          new THREE.BoxGeometry(0.42, 0.72, 0.08),
          new THREE.MeshBasicMaterial({ color: 0x0f172a }),
        );
        const emblem = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.18, 0),
          new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true }),
        );
        const halo = new THREE.Mesh(
          new THREE.TorusGeometry(0.68, 0.035, 6, 18),
          new THREE.MeshBasicMaterial({ color: def.color }),
        );
        const beam = new THREE.Mesh(
          new THREE.CylinderGeometry(0.08, 0.24, 3.2, 8, 1, true),
          new THREE.MeshBasicMaterial({
            color: def.color,
            transparent: true,
            opacity: 0.22,
            side: THREE.DoubleSide,
            depthWrite: false,
          }),
        );
        beam.position.y = -1.5;
        mesh.add(cardPlate, cardCore, emblem, halo, beam);
        this.fieldCardMeshes.set(c.id, mesh);
        this.scene.add(mesh);
      }
      mesh.position.set(c.x, c.y + Math.sin(t + c.x) * 0.16, c.z);
      mesh.children[0].rotation.y = t * 1.4;
      mesh.children[1].rotation.y = t * 1.4;
      mesh.children[2].rotation.y = -t * 2.2;
      mesh.children[3].rotation.x = t * 1.1;
      mesh.children[3].rotation.y = t * 0.8;
    }

    for (const [id, mesh] of this.fieldCardMeshes.entries()) {
      if (!aliveIds.has(id)) {
        this.disposeObject3D(mesh);
        this.scene.remove(mesh);
        this.fieldCardMeshes.delete(id);
      }
    }
  }

  /** 同步渲染奇點黑洞與旋轉死神鐮刃投射物 */
  public syncSpecialFx(
    blackHoles: readonly BlackHoleEffect[],
    scytheWaves: readonly ScytheWaveEffect[],
  ): void {
    while (this.specialFxGroup.children.length > 0) {
      const child = this.specialFxGroup.children[0];
      this.disposeObject3D(child);
      this.specialFxGroup.remove(child);
    }

    const tNow = performance.now() * 0.008;

    for (const bh of blackHoles) {
      const p = Math.min(1, bh.age / bh.duration);
      const pulse = p < 0.85 ? 1.0 + Math.sin(tNow * 3) * 0.12 : Math.max(0.15, (1 - p) * 6.5);
      const g = new THREE.Group();
      g.position.set(bh.x, bh.y, bh.z);

      const core = new THREE.Mesh(
        new THREE.SphereGeometry(0.62 * pulse, 12, 10),
        new THREE.MeshBasicMaterial({ color: 0x05020a }),
      );
      const eventHorizon = new THREE.Mesh(
        new THREE.TorusGeometry(1.18 * pulse, 0.09, 6, 20),
        new THREE.MeshBasicMaterial({ color: 0xa855f7 }),
      );
      eventHorizon.rotation.x = Math.PI * 0.35;
      eventHorizon.rotation.y = tNow;

      const outerDisk = new THREE.Mesh(
        new THREE.RingGeometry(1.4 * pulse, 2.35 * pulse, 22),
        new THREE.MeshBasicMaterial({
          color: 0xe879f9,
          transparent: true,
          opacity: 0.45,
          side: THREE.DoubleSide,
          depthWrite: false,
        }),
      );
      outerDisk.rotation.x = -Math.PI * 0.5 + 0.25;
      outerDisk.rotation.z = -tNow * 1.4;

      g.add(core, eventHorizon, outerDisk);
      this.specialFxGroup.add(g);
    }

    for (const sw of scytheWaves) {
      const g = new THREE.Group();
      g.position.set(sw.x, sw.y, sw.z);
      g.rotation.y = sw.spin;

      const blade = new THREE.Mesh(
        new THREE.RingGeometry(sw.radius * 0.52, sw.radius, 18, 1, 0, Math.PI * 1.35),
        new THREE.MeshBasicMaterial({
          color: 0xef4444,
          transparent: true,
          opacity: 0.86,
          side: THREE.DoubleSide,
          depthWrite: false,
        }),
      );
      blade.rotation.x = -Math.PI * 0.5;

      const innerEdge = new THREE.Mesh(
        new THREE.RingGeometry(sw.radius * 0.84, sw.radius * 1.06, 18, 1, 0, Math.PI * 1.25),
        new THREE.MeshBasicMaterial({
          color: 0xfef08a,
          transparent: true,
          opacity: 0.9,
          side: THREE.DoubleSide,
          depthWrite: false,
        }),
      );
      innerEdge.rotation.x = -Math.PI * 0.5;
      innerEdge.position.y = 0.03;

      g.add(blade, innerEdge);
      this.specialFxGroup.add(g);
    }
  }

  public syncProps(props: readonly PropItem[]): void {
    const aliveIds = new Set<string>();

    for (const p of props) {
      aliveIds.add(p.id);
      let mesh = this.propMeshes.get(p.id);
      if (!mesh) {
        mesh = this.createPropMesh(p);
        this.propMeshes.set(p.id, mesh);
        this.scene.add(mesh);
      }

      if (p.state === 'BROKEN') {
        mesh.visible = false;
        continue;
      }

      mesh.visible = true;
      mesh.scale.setScalar(p.state === 'HELD' ? 0.68 : 1.0);
      mesh.position.set(p.x, p.y + p.height * 0.5, p.z);
      if (p.state === 'THROWN' || p.state === 'HELD') {
        mesh.rotation.set(p.spinAngle * 0.6, p.spinAngle, 0);
      } else {
        mesh.rotation.set(0, 0, 0);
      }
    }

    for (const [id, mesh] of this.propMeshes.entries()) {
      if (!aliveIds.has(id)) {
        this.scene.remove(mesh);
        this.propMeshes.delete(id);
      }
    }
  }

  public syncProjectilesAndFx(
    bolts: readonly MagicBolt[],
    lightnings: readonly LightningEffect[],
    rings: readonly ShockwaveRing[],
    slashes: readonly SlashArcEffect[],
    sparks: readonly SparkBurst[],
  ): void {
    while (this.boltTrailGroup.children.length > 0) {
      const child = this.boltTrailGroup.children[0] as THREE.Line;
      child.geometry.dispose();
      (child.material as THREE.Material).dispose();
      this.boltTrailGroup.remove(child);
    }

    const aliveBoltIds = new Set<number>();
    for (const b of bolts) {
      aliveBoltIds.add(b.id);
      let mesh = this.boltVisualMap.get(b.id);
      if (!mesh) {
        mesh = this.createWorldBoltMesh(b.shape, b.color);
        this.boltVisualMap.set(b.id, mesh);
        this.scene.add(mesh);
      }

      mesh.position.set(b.x, b.y, b.z);
      mesh.lookAt(b.x + b.vx, b.y + b.vy, b.z + b.vz);
      mesh.scale.setScalar(b.isRicochet ? 1.45 : 1.0);

      if (b.trail.length >= 2) {
        const pts = b.trail.map(([tx, ty, tz]) => new THREE.Vector3(tx, ty, tz));
        const geo = new THREE.BufferGeometry().setFromPoints(pts);
        const mat = new THREE.LineBasicMaterial({
          color: b.isRicochet ? 0xbae6fd : b.trailColor,
        });
        this.boltTrailGroup.add(new THREE.Line(geo, mat));
      }
    }

    for (const [id, mesh] of this.boltVisualMap.entries()) {
      if (!aliveBoltIds.has(id)) {
        this.scene.remove(mesh);
        this.boltVisualMap.delete(id);
      }
    }

    while (this.fxGroup.children.length > 0) {
      const child = this.fxGroup.children[0] as THREE.Line;
      child.geometry.dispose();
      (child.material as THREE.Material).dispose();
      this.fxGroup.remove(child);
    }

    for (const fx of lightnings) {
      const lineMat = new THREE.LineBasicMaterial({ color: fx.color });
      const vectors: THREE.Vector3[] = [];
      for (let i = 0; i < fx.points.length - 1; i++) {
        const [x1, y1, z1] = fx.points[i];
        const [x2, y2, z2] = fx.points[i + 1];
        const segments = 5;
        for (let s = 0; s <= segments; s++) {
          const t = s / segments;
          const jitter = s === 0 || s === segments ? 0 : 0.24;
          vectors.push(
            new THREE.Vector3(
              x1 + (x2 - x1) * t + (Math.random() * 2 - 1) * jitter,
              y1 + (y2 - y1) * t + (Math.random() * 2 - 1) * jitter,
              z1 + (z2 - z1) * t + (Math.random() * 2 - 1) * jitter,
            ),
          );
        }
      }
      const geo = new THREE.BufferGeometry().setFromPoints(vectors);
      this.fxGroup.add(new THREE.Line(geo, lineMat));
    }

    while (this.ringGroup.children.length > 0) {
      const child = this.ringGroup.children[0] as THREE.Mesh;
      child.geometry.dispose();
      (child.material as THREE.Material).dispose();
      this.ringGroup.remove(child);
    }

    for (const r of rings) {
      const t = Math.min(1, r.age / r.duration);
      const radius = 0.4 + (r.maxRadius - 0.4) * (1 - Math.pow(1 - t, 2));
      const mesh = new THREE.Mesh(
        new THREE.RingGeometry(Math.max(0.08, radius - 0.48), radius, 26),
        new THREE.MeshBasicMaterial({
          color: r.color,
          transparent: true,
          opacity: (1 - t) * 0.88,
          side: THREE.DoubleSide,
        }),
      );
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.set(r.x, r.y, r.z);
      this.ringGroup.add(mesh);
    }

    while (this.slashGroup.children.length > 0) {
      const child = this.slashGroup.children[0] as THREE.Mesh;
      child.geometry.dispose();
      (child.material as THREE.Material).dispose();
      this.slashGroup.remove(child);
    }

    for (const s of slashes) {
      const t = Math.min(1, s.age / s.duration);
      const fade = Math.pow(1 - t, 1.4);
      const expand = 0.85 + t * 0.35;
      const arcSpan = s.vertical || s.upward ? Math.PI * 0.72 : Math.PI * 0.92;

      const layers: [number, number, number, number][] = [
        [s.radius * 0.45 * expand, s.radius * expand, 0.48 * fade, 0],
        [s.radius * 0.84 * expand, s.radius * 1.15 * expand, 0.3 * fade, 0.12],
      ];

      for (const [innerR, outerR, opacity, yOff] of layers) {
        const geo = new THREE.RingGeometry(innerR, outerR, 20, 1, 0, arcSpan);
        const mat = new THREE.MeshBasicMaterial({
          color: s.upward ? 0xfde68a : yOff === 0 ? 0xe2e8f0 : 0xbae6fd,
          transparent: true,
          opacity,
          side: THREE.DoubleSide,
          depthWrite: false,
        });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.rotation.order = 'YXZ';

        if (s.vertical) {
          mesh.position.set(s.x, s.y + 0.15, s.z);
          mesh.rotation.y = s.yaw + Math.PI * 0.5;
          mesh.rotation.z = -0.35 + t * 1.45;
        } else if (s.upward) {
          mesh.position.set(s.x, s.y - 0.1 + t * 0.35, s.z);
          mesh.rotation.y = s.yaw + Math.PI * 0.5 + 0.35;
          mesh.rotation.x = 0.42;
          mesh.rotation.z = 1.65 - t * 1.65;
        } else {
          mesh.position.set(s.x, s.y + yOff, s.z);
          const spinShift = s.dir * (-1.05 + t * 2.1);
          mesh.rotation.y = s.yaw + spinShift;
          mesh.rotation.x = -Math.PI * 0.5 + 0.08;
          mesh.rotation.z = s.tiltZ;
        }

        this.slashGroup.add(mesh);
      }
    }

    while (this.sparkGroup.children.length > 0) {
      const child = this.sparkGroup.children[0] as THREE.Line;
      child.geometry.dispose();
      (child.material as THREE.Material).dispose();
      this.sparkGroup.remove(child);
    }

    for (const sp of sparks) {
      const t = Math.min(1, sp.age / sp.duration);
      const travel = t * 1.45;
      const tail = Math.max(0, travel - 0.32);
      const mat = new THREE.LineBasicMaterial({
        color: sp.color,
        transparent: true,
        opacity: 1 - t,
      });

      for (const [dx, dy, dz] of sp.dirs) {
        const drop1 = -1.8 * t * t;
        const drop0 = -1.8 * Math.max(0, t - 0.08) * Math.max(0, t - 0.08);
        const pts = [
          new THREE.Vector3(sp.x + dx * tail, sp.y + dy * tail + drop0, sp.z + dz * tail),
          new THREE.Vector3(sp.x + dx * travel, sp.y + dy * travel + drop1, sp.z + dz * travel),
        ];
        const geo = new THREE.BufferGeometry().setFromPoints(pts);
        this.sparkGroup.add(new THREE.Line(geo, mat));
      }
    }
  }

  private createWorldBoltMesh(shape: BoltShape, color: number): THREE.Group {
    const g = new THREE.Group();
    const mat = new THREE.MeshBasicMaterial({ color });
    const coreMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe });

    switch (shape) {
      case 'needle': {
        const tip = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.52, 4), mat);
        tip.rotation.x = Math.PI * 0.5;
        g.add(tip);
        break;
      }
      case 'prism': {
        const body = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), mat);
        body.scale.set(0.7, 0.7, 1.9);
        g.add(body);
        break;
      }
      case 'ring_dart': {
        const dart = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.42, 5), coreMat);
        dart.rotation.x = Math.PI * 0.5;
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.03, 5, 10), mat);
        g.add(dart, ring);
        break;
      }
      case 'spear': {
        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.08, 0.55, 5), mat);
        shaft.rotation.x = Math.PI * 0.5;
        const fin = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.04, 0.14), coreMat);
        g.add(shaft, fin);
        break;
      }
      case 'star_lance': {
        const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.13, 0), coreMat);
        const w1 = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.05, 0.07), mat);
        const w2 = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.36, 0.07), mat);
        g.add(core, w1, w2);
        break;
      }
      case 'gemini_star': {
        const outerMat = new THREE.MeshBasicMaterial({ color: 0x818cf8 });
        const innerMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
        const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), innerMat);
        const rayGeo = new THREE.ConeGeometry(0.08, 0.36, 4);
        const rays: [number, number, number, number, number][] = [
          [0, 0.2, 0, 0, 0],
          [0, -0.2, 0, Math.PI, 0],
          [0.2, 0, 0, 0, -Math.PI * 0.5],
          [-0.2, 0, 0, 0, Math.PI * 0.5],
        ];
        for (const [rx, ry, rz, rotX, rotZ] of rays) {
          const cone = new THREE.Mesh(rayGeo, outerMat);
          cone.position.set(rx, ry, rz);
          cone.rotation.set(rotX, 0, rotZ);
          g.add(cone);
        }
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(0.22, 0.024, 5, 14),
          new THREE.MeshBasicMaterial({ color: 0x38bdf8 }),
        );
        ring.rotation.x = 0.55;
        g.add(core, ring);
        break;
      }
    }
    return g;
  }

  /**
   * 生物 × 機械融合實驗體（4 種截然不同的非方塊藝術外型）：
   * - harvester（收割者）：弧形外露金屬肋籠包覆脈動生化心、雙排氣管駝肩、單眼監視鏡顱骨、液壓融合巨型圓鋸臂
   * - bulwark（鎮暴盾甲體）：球面重肩甲、呼吸濾毒頭罩、弧面強化能源防爆隔板、高壓電弧雙叉棍
   * - stalker（獵犬雙刃刺客）：修長弧形脊椎與背生神經發光囊、無臉三光學縫獵手頭、反曲機械禽足、雙臂熱能鐮刃
   * - crusher（重錘長矛體）：巨大單肩液壓活塞動力背包、大型培養液圓桶、半肉半黃銅齒輪顱骨、1.7m 氣動打樁長矛
   */
  private createSpecimenNode(chassis: BodyChassis, toolType: LabToolType): SpecimenNode {
    const group = new THREE.Group();
    const fleshMat = new THREE.MeshLambertMaterial({ color: 0xb69289 });
    const muscleMat = new THREE.MeshLambertMaterial({ color: 0x5c181d });
    const boneMat = new THREE.MeshLambertMaterial({ color: 0xd1c7b7 });
    const cyberMat = new THREE.MeshLambertMaterial({ color: 0x25282e });
    const steelMat = new THREE.MeshLambertMaterial({ color: 0x4c5057 });
    const brassMat = new THREE.MeshLambertMaterial({ color: 0x52453b }); // 生鏽暗手術鐵
    const hazardMat = new THREE.MeshLambertMaterial({ color: 0x6b3c1b }); // 褪色鐵鏽警示帶
    const toolTipMat = new THREE.MeshBasicMaterial({ color: 0xb0b8c2 });
    const vialMat = new THREE.MeshBasicMaterial({ color: 0x9e1b20 }); // 暗紅跳動臟器／監視眼
    const shieldFrameMat = new THREE.MeshLambertMaterial({ color: 0x23262b });
    const shieldGlassMat = new THREE.MeshBasicMaterial({
      color: 0x64748b,
      transparent: true,
      opacity: 0.34,
      side: THREE.DoubleSide,
    });

    const isStalker = chassis === 'stalker';
    const isCrusher = chassis === 'crusher';
    const isBulwark = chassis === 'bulwark';

    const pelvis = new THREE.Group();
    pelvis.position.set(0, isStalker ? 0.88 : isCrusher ? 1.02 : 0.94, 0);

    // 有機弧形骨盆＋機械拘束環（取代方形方塊）
    const pelvisCore = new THREE.Mesh(
      new THREE.CylinderGeometry(isCrusher ? 0.26 : isStalker ? 0.16 : 0.21, isCrusher ? 0.22 : 0.17, 0.2, 9),
      cyberMat,
    );
    const hipRing = new THREE.Mesh(
      new THREE.TorusGeometry(isCrusher ? 0.26 : isStalker ? 0.18 : 0.22, 0.032, 6, 12),
      steelMat,
    );
    hipRing.rotation.x = Math.PI * 0.5;
    pelvis.add(pelvisCore, hipRing);

    const torso = new THREE.Group();
    torso.position.set(0, 0.14, 0);

    // 多節外露脊椎與腰腹肌腱束
    const abdomen = new THREE.Mesh(
      new THREE.CylinderGeometry(isStalker ? 0.11 : 0.15, isStalker ? 0.09 : 0.13, 0.26, 8),
      muscleMat,
    );
    abdomen.position.set(0, 0.13, 0);
    torso.add(abdomen);
    for (let v = 0; v < 4; v++) {
      const vertebra = new THREE.Mesh(new THREE.OctahedronGeometry(0.065, 0), boneMat);
      vertebra.position.set(0, 0.08 + v * 0.15, 0.17 + (v === 2 ? 0.04 : 0));
      torso.add(vertebra);
    }

    let heartCore: THREE.Mesh | null = null;

    if (isStalker) {
      // 獵犬刺客：修長流線生物胸廓 ＋ 三顆背生發光神經囊
      const chest = new THREE.Mesh(new THREE.IcosahedronGeometry(0.25, 1), fleshMat);
      chest.scale.set(0.95, 1.15, 0.85);
      chest.position.set(0, 0.42, -0.02);
      const collarRing = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.028, 6, 12), cyberMat);
      collarRing.rotation.x = Math.PI * 0.42;
      collarRing.position.set(0, 0.56, -0.04);
      heartCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), vialMat);
      heartCore.position.set(0, 0.44, -0.2);
      torso.add(chest, collarRing, heartCore);

      for (let p = 0; p < 3; p++) {
        const pod = new THREE.Mesh(new THREE.SphereGeometry(0.08 - p * 0.01, 7, 6), muscleMat);
        pod.position.set(0, 0.56 - p * 0.14, 0.22 - p * 0.02);
        const fin = new THREE.Mesh(new THREE.ConeGeometry(0.034, 0.24, 4), boneMat);
        fin.rotation.x = 0.72;
        fin.position.set(0, 0.62 - p * 0.14, 0.28 - p * 0.02);
        torso.add(pod, fin);
      }
    } else if (isCrusher) {
      // 重錘長矛體：厚實不對稱肉甲胸膛 ＋ 巨大背負高壓培養液桶與雙黃銅液壓活塞
      const chest = new THREE.Mesh(new THREE.DodecahedronGeometry(0.35, 0), fleshMat);
      chest.scale.set(1.15, 1.02, 0.92);
      chest.position.set(0, 0.46, 0);
      const shoulderDome = new THREE.Mesh(new THREE.SphereGeometry(0.22, 9, 7), brassMat);
      shoulderDome.position.set(0.36, 0.64, 0);
      const tankGlass = new THREE.Mesh(
        new THREE.CylinderGeometry(0.16, 0.16, 0.54, 10),
        new THREE.MeshLambertMaterial({ color: 0x6b1418, transparent: true, opacity: 0.68 }),
      );
      tankGlass.position.set(-0.08, 0.54, 0.28);
      const tankCapT = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.07, 10), cyberMat);
      tankCapT.position.set(-0.08, 0.82, 0.28);
      const tankCapB = tankCapT.clone();
      tankCapB.position.set(-0.08, 0.26, 0.28);
      const piston = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.62, 8), brassMat);
      piston.position.set(0.18, 0.62, 0.26);
      piston.rotation.z = -0.18;
      heartCore = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), vialMat);
      heartCore.position.set(0.04, 0.48, -0.28);
      torso.add(chest, shoulderDome, tankGlass, tankCapT, tankCapB, piston, heartCore);
    } else if (isBulwark) {
      // 鎮暴盾甲體：重型弧形肩甲殼 ＋ 壓縮背囊 ＋ 機械護胸板
      const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.24, 0.46, 10), fleshMat);
      chest.scale.set(1.12, 1.0, 0.78);
      chest.position.set(0, 0.44, 0);
      const chestArmor = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.28, 0.26, 10, 1, false, -1.1, 2.2), cyberMat);
      chestArmor.rotation.y = Math.PI;
      chestArmor.position.set(0, 0.46, -0.02);
      for (const side of [-1, 1]) {
        const pauldron = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.6), steelMat);
        pauldron.position.set(side * 0.37, 0.6, 0);
        torso.add(pauldron);
      }
      const pack = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.42, 8), cyberMat);
      pack.position.set(0, 0.48, 0.24);
      heartCore = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.28, 8), vialMat);
      heartCore.position.set(0, 0.48, 0.31);
      torso.add(chest, chestArmor, pack, heartCore);
    } else {
      // 收割者（harvester）：外露弧形金屬肋骨籠包覆發光生化心臟 ＋ 左肩雙管排氣煙囪
      const chest = new THREE.Mesh(new THREE.IcosahedronGeometry(0.28, 1), fleshMat);
      chest.scale.set(1.05, 1.05, 0.84);
      chest.position.set(0, 0.44, 0.02);
      heartCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.13, 0), vialMat);
      heartCore.position.set(0, 0.44, -0.18);
      torso.add(chest, heartCore);
      for (const ry of [0.34, 0.45, 0.56]) {
        const rib = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.024, 5, 12, Math.PI * 1.1), boneMat);
        rib.rotation.x = Math.PI * 0.5;
        rib.rotation.z = Math.PI * 0.95;
        rib.position.set(0, ry, -0.02);
        torso.add(rib);
      }
      // 外露肌肉瘤與生鏽手術排氣管（更有血有肉的實驗失敗體感）
      const fleshHump = new THREE.Mesh(new THREE.DodecahedronGeometry(0.19, 0), muscleMat);
      fleshHump.scale.set(1.1, 0.9, 1.0);
      fleshHump.position.set(-0.22, 0.62, 0.08);
      const collarBone = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.48, 6), boneMat);
      collarBone.rotation.z = Math.PI * 0.5;
      collarBone.position.set(0, 0.62, -0.15);
      torso.add(fleshHump, collarBone);
      for (const ox of [-0.26, -0.17]) {
        const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.038, 0.36, 7), cyberMat);
        pipe.rotation.z = 0.24;
        pipe.position.set(ox, 0.78, 0.14);
        torso.add(pipe);
      }
    }

    // ===== 頭部（依機體呈現截然不同的生物×機械頭顱）＋ 3D 搜索光錐 =====
    const headGroup = new THREE.Group();
    const headY = isCrusher ? 0.88 : isStalker ? 0.82 : 0.81;

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.13, 0.18, 7), muscleMat);
    neck.position.set(0, headY - 0.14, isStalker ? -0.1 : -0.02);
    headGroup.add(neck);

    if (isStalker) {
      // 獵犬無臉銳角獵手頭 ＋ 三道紅色光學縫 ＋ 雙金屬天線
      const skull = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.42, 5), cyberMat);
      skull.rotation.x = -Math.PI * 0.54;
      skull.position.set(0, headY, -0.18);
      const slit = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.018, 5, 10, Math.PI), vialMat);
      slit.rotation.x = Math.PI * 0.5;
      slit.rotation.z = Math.PI;
      slit.position.set(0, headY + 0.02, -0.24);
      for (const side of [-1, 1]) {
        const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.018, 0.34, 5), steelMat);
        ant.rotation.x = 0.7;
        ant.rotation.z = -side * 0.35;
        ant.position.set(side * 0.12, headY + 0.16, -0.02);
        headGroup.add(ant);
      }
      headGroup.add(skull, slit);
    } else if (isCrusher) {
      // 半肉半黃銅齒輪改造頭顱 ＋ 突兀單側義眼
      const skull = new THREE.Mesh(new THREE.DodecahedronGeometry(0.21, 0), fleshMat);
      skull.position.set(0, headY, -0.03);
      const brassHalf = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.24, 8), brassMat);
      brassHalf.position.set(0.08, headY + 0.02, -0.08);
      const optic = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 0.1, 8), vialMat);
      optic.rotation.x = Math.PI * 0.5;
      optic.position.set(0.08, headY + 0.04, -0.22);
      headGroup.add(skull, brassHalf, optic);
    } else if (isBulwark) {
      // 圓弧防毒面罩頭盔 ＋ 雙發光護目鏡
      const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), cyberMat);
      helmet.position.set(0, headY + 0.02, -0.02);
      const visor = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.08, 10, 1, false, -0.8, 1.6), vialMat);
      visor.rotation.y = Math.PI;
      visor.position.set(0, headY + 0.03, -0.06);
      const filter = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.12, 8), steelMat);
      filter.rotation.x = Math.PI * 0.5;
      filter.position.set(0, headY - 0.08, -0.2);
      headGroup.add(helmet, visor, filter);
    } else {
      // 收割者：斜歪單眼監控鏡頭融合於肉質顱骨＋外露下顎
      const skull = new THREE.Mesh(new THREE.IcosahedronGeometry(0.18, 0), fleshMat);
      skull.position.set(0, headY, -0.02);
      const lensHousing = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, 0.16, 8), cyberMat);
      lensHousing.rotation.x = Math.PI * 0.5;
      lensHousing.position.set(-0.04, headY + 0.03, -0.16);
      const eyeLens = new THREE.Mesh(new THREE.CircleGeometry(0.068, 8), vialMat);
      eyeLens.rotation.y = Math.PI;
      eyeLens.position.set(-0.04, headY + 0.03, -0.245);
      const jaw = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.03, 5, 8, Math.PI), muscleMat);
      jaw.rotation.x = Math.PI * 0.5;
      jaw.position.set(0, headY - 0.1, -0.11);
      headGroup.add(skull, lensHousing, eyeLens, jaw);
    }

    // 3D 半透明掃描搜索光錐（掛在頭部，脫離視野散開搜索時亮起橘光左右掃射！）
    const searchConeMat = new THREE.MeshBasicMaterial({
      color: 0xf59e0b,
      transparent: true,
      opacity: 0.18,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const searchCone = new THREE.Mesh(new THREE.ConeGeometry(1.45, 5.8, 12, 1, true), searchConeMat);
    searchCone.rotation.x = -Math.PI * 0.5;
    searchCone.position.set(0, headY, -3.15);
    searchCone.visible = false;
    headGroup.add(searchCone);
    torso.add(headGroup);

    let sawDisc: THREE.Mesh | null = null;

    // ===== 雙臂（融合各種特色實驗室改造武器）=====
    const makeArm = (side: -1 | 1): THREE.Group => {
      const armRoot = new THREE.Group();
      const shoulderX = isCrusher ? 0.42 : isStalker ? 0.3 : 0.36;
      armRoot.position.set(side * shoulderX, isCrusher ? 0.56 : 0.52, 0);

      const shoulder = new THREE.Mesh(
        new THREE.SphereGeometry(isCrusher ? 0.13 : isStalker ? 0.09 : 0.105, 8, 6),
        side === 1 && !isBulwark ? cyberMat : muscleMat,
      );
      const upper = new THREE.Mesh(
        new THREE.CylinderGeometry(isCrusher ? 0.09 : isStalker ? 0.052 : 0.072, isStalker ? 0.042 : 0.058, 0.36, 7),
        side === 1 && (chassis === 'harvester' || isCrusher) ? steelMat : fleshMat,
      );
      upper.position.set(0, -0.19, 0);
      const elbow = new THREE.Mesh(new THREE.SphereGeometry(isStalker ? 0.058 : 0.076, 7, 6), brassMat);
      elbow.position.set(0, -0.37, 0);
      const lower = new THREE.Mesh(
        new THREE.CylinderGeometry(isStalker ? 0.048 : 0.062, isStalker ? 0.036 : 0.052, 0.34, 7),
        side === 1 || isStalker ? cyberMat : fleshMat,
      );
      lower.position.set(0, -0.54, 0);
      armRoot.add(shoulder, upper, elbow, lower);

      if (isStalker) {
        // 獵犬雙臂：兩手都嫁接彎曲高頻熱能鐮刃！
        const bladeMount = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.042, 0.18, 6), steelMat);
        bladeMount.rotation.x = Math.PI * 0.5;
        bladeMount.position.set(0, -0.7, -0.1);
        const scythe = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.78, 4), toolTipMat);
        scythe.rotation.x = -Math.PI * 0.56;
        scythe.position.set(0, -0.74, -0.5);
        armRoot.add(bladeMount, scythe);
      } else if (side === 1) {
        if (toolType === 'saw') {
          // 液壓融合電動圓鋸義肢
          const housing = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.085, 0.44, 8), cyberMat);
          housing.rotation.x = Math.PI * 0.5;
          housing.position.set(0, -0.71, -0.24);
          const guard = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.035, 5, 10, Math.PI), hazardMat);
          guard.rotation.y = Math.PI * 0.5;
          guard.position.set(0, -0.68, -0.52);
          sawDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.032, 12), toolTipMat);
          sawDisc.rotation.z = Math.PI * 0.5;
          sawDisc.position.set(0, -0.71, -0.55);
          armRoot.add(housing, guard, sawDisc);
        } else if (toolType === 'lance' || toolType === 'wrench') {
          // 1.7m 氣動打樁長矛（重錘改造體專屬中長距離突刺武器）
          const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.075, 0.52, 8), brassMat);
          sleeve.rotation.x = Math.PI * 0.5;
          sleeve.position.set(0, -0.71, -0.22);
          const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.048, 1.05, 8), steelMat);
          rod.rotation.x = Math.PI * 0.5;
          rod.position.set(0, -0.71, -0.86);
          const spearTip = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.48, 5), toolTipMat);
          spearTip.rotation.x = -Math.PI * 0.5;
          spearTip.position.set(0, -0.71, -1.56);
          armRoot.add(sleeve, rod, spearTip);
        } else {
          // 高壓電弧雙叉鎮暴棍
          const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.032, 0.78, 7), cyberMat);
          shaft.rotation.x = Math.PI * 0.5;
          shaft.position.set(0, -0.71, -0.34);
          const emitterRing = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.018, 5, 10), brassMat);
          emitterRing.position.set(0, -0.71, -0.72);
          for (const px of [-0.055, 0.055]) {
            const prong = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.24, 5), toolTipMat);
            prong.rotation.x = -Math.PI * 0.5;
            prong.position.set(px, -0.71, -0.85);
            armRoot.add(prong);
          }
          armRoot.add(shaft, emitterRing);
        }
      } else {
        // 左手爪（收割者萎縮利爪 / 重錘鐵拳）
        const clawBase = new THREE.Mesh(new THREE.DodecahedronGeometry(isCrusher ? 0.1 : 0.068, 0), muscleMat);
        clawBase.position.set(0, -0.71, 0);
        armRoot.add(clawBase);
        for (const ox of [-0.04, 0, 0.04]) {
          const finger = new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.16, 4), steelMat);
          finger.rotation.x = Math.PI;
          finger.position.set(ox, -0.82, -0.02);
          armRoot.add(finger);
        }
      }
      return armRoot;
    };

    const leftArm = makeArm(-1);
    const rightArm = makeArm(1);

    // 弧面能源防爆隔板（使用弧形 CylinderGeometry，不再是扁平方塊！）
    const shieldMesh = new THREE.Group();
    const arcGlass = new THREE.Mesh(
      new THREE.CylinderGeometry(0.56, 0.56, 0.96, 10, 1, true, -0.78, 1.56),
      shieldGlassMat,
    );
    arcGlass.rotation.y = Math.PI;
    arcGlass.position.set(0, 0.04, 0.36);
    const arcTop = new THREE.Mesh(
      new THREE.CylinderGeometry(0.58, 0.58, 0.14, 10, 1, true, -0.82, 1.64),
      shieldFrameMat,
    );
    arcTop.rotation.y = Math.PI;
    arcTop.position.set(0, 0.52, 0.36);
    const arcBot = arcTop.clone();
    arcBot.position.set(0, -0.44, 0.36);
    const arcHazard = new THREE.Mesh(
      new THREE.CylinderGeometry(0.59, 0.59, 0.08, 10, 1, true, -0.8, 1.6),
      hazardMat,
    );
    arcHazard.rotation.y = Math.PI;
    arcHazard.position.set(0, -0.3, 0.36);
    shieldMesh.add(arcGlass, arcTop, arcBot, arcHazard);
    shieldMesh.position.set(-0.08, -0.58, -0.2);
    shieldMesh.visible = false;
    leftArm.add(shieldMesh);

    torso.add(leftArm, rightArm);
    pelvis.add(torso);

    // ===== 雙腿（獵犬採反曲機械禽足；其餘採血肉＋機械液壓護脛）=====
    const makeLeg = (side: -1 | 1) => {
      const legRoot = new THREE.Group();
      legRoot.position.set(side * (isCrusher ? 0.19 : 0.15), -0.05, 0);
      const hip = new THREE.Mesh(new THREE.SphereGeometry(isStalker ? 0.082 : 0.1, 7, 6), muscleMat);
      const thigh = new THREE.Mesh(
        new THREE.CylinderGeometry(isCrusher ? 0.105 : isStalker ? 0.072 : 0.088, isStalker ? 0.055 : 0.072, 0.42, 7),
        fleshMat,
      );
      thigh.position.set(0, -0.23, isStalker ? -0.05 : 0);
      if (isStalker) thigh.rotation.x = 0.24;
      legRoot.add(hip, thigh);

      const kneePivot = new THREE.Group();
      kneePivot.position.set(0, -0.44, isStalker ? -0.1 : 0);
      const knee = new THREE.Mesh(new THREE.OctahedronGeometry(0.08, 0), brassMat);
      const shin = new THREE.Mesh(
        new THREE.CylinderGeometry(isStalker ? 0.042 : 0.07, isStalker ? 0.032 : 0.055, 0.44, 7),
        isStalker || isBulwark ? cyberMat : steelMat,
      );
      shin.position.set(0, -0.22, isStalker ? 0.07 : 0);
      if (isStalker) shin.rotation.x = -0.32;
      kneePivot.add(knee, shin);

      if (isStalker) {
        for (const tx of [-0.045, 0.045]) {
          const talon = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.22, 4), steelMat);
          talon.rotation.x = -Math.PI * 0.46;
          talon.position.set(tx, -0.43, -0.05);
          kneePivot.add(talon);
        }
      } else {
        const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.11, 0.09, 7), cyberMat);
        foot.scale.set(0.9, 1, 1.45);
        foot.position.set(0, -0.43, -0.04);
        kneePivot.add(foot);
      }

      legRoot.add(kneePivot);
      return { legRoot, kneePivot };
    };

    const leftLegRig = makeLeg(-1);
    const rightLegRig = makeLeg(1);
    pelvis.add(leftLegRig.legRoot, rightLegRig.legRoot);
    group.add(pelvis);

    // 地面戰術環（顯示包圍／側翼／搜索／終局追獵角色，讓戰術一目了然！）
    const tacticalRingMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.55,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const tacticalRing = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.78, 16, 1, 0, Math.PI * 1.45), tacticalRingMat);
    tacticalRing.rotation.x = -Math.PI * 0.5;
    tacticalRing.position.y = 0.04;
    tacticalRing.visible = false;

    const alertMarker = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.18, 0),
      new THREE.MeshBasicMaterial({ color: 0xff2222 }),
    );
    alertMarker.position.set(0, 2.48, 0);
    alertMarker.visible = false;

    const spotSign = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.42, 0.12),
      new THREE.MeshBasicMaterial({ color: 0xfacc15 }),
    );
    spotSign.position.set(0, 2.55, 0);
    spotSign.visible = false;

    const hpHolder = new THREE.Group();
    hpHolder.position.set(0, isCrusher ? 2.42 : 2.26, 0);
    const hpBorder = new THREE.Mesh(
      new THREE.PlaneGeometry(1.06, 0.18),
      new THREE.MeshBasicMaterial({ color: 0xe2e8f0, side: THREE.DoubleSide }),
    );
    const hpBg = new THREE.Mesh(
      new THREE.PlaneGeometry(1.0, 0.13),
      new THREE.MeshBasicMaterial({ color: 0x1e1114, side: THREE.DoubleSide }),
    );
    hpBg.position.z = 0.005;
    const hpBarFill = new THREE.Mesh(
      new THREE.PlaneGeometry(0.96, 0.1),
      new THREE.MeshBasicMaterial({ color: 0xff3b3b, side: THREE.DoubleSide }),
    );
    hpBarFill.position.z = 0.012;
    hpHolder.add(hpBorder, hpBg, hpBarFill);

    const stunHalo = new THREE.Mesh(
      new THREE.TorusGeometry(0.28, 0.035, 5, 14),
      new THREE.MeshBasicMaterial({ color: 0xfacc15 }),
    );
    stunHalo.rotation.x = Math.PI * 0.5;
    stunHalo.position.set(0, 2.36, 0);
    stunHalo.visible = false;

    const evolveBeacon = new THREE.Group();
    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.42, 6.8, 8, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0xd946ef,
        transparent: true,
        opacity: 0.34,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    beam.position.y = 3.4;
    const evoRing1 = new THREE.Mesh(
      new THREE.TorusGeometry(0.82, 0.06, 6, 16),
      new THREE.MeshBasicMaterial({ color: 0x4ade80 }),
    );
    evoRing1.rotation.x = Math.PI * 0.5;
    evoRing1.position.y = 1.1;
    const evoRing2 = new THREE.Mesh(
      new THREE.TorusGeometry(0.62, 0.055, 6, 16),
      new THREE.MeshBasicMaterial({ color: 0xe879f9 }),
    );
    evoRing2.rotation.x = Math.PI * 0.5;
    evoRing2.position.y = 2.4;
    evolveBeacon.add(beam, evoRing1, evoRing2);
    evolveBeacon.visible = false;

    group.add(tacticalRing, alertMarker, spotSign, stunHalo, evolveBeacon, hpHolder);
    return {
      kind: 'grunt',
      chassis,
      group,
      pelvis,
      torso,
      headGroup,
      leftArm,
      rightArm,
      leftLeg: leftLegRig.legRoot,
      rightLeg: rightLegRig.legRoot,
      leftKnee: leftLegRig.kneePivot,
      rightKnee: rightLegRig.kneePivot,
      sawDisc,
      heartCore,
      shieldMesh,
      shieldFrameMat,
      fleshMat,
      muscleMat,
      vialMat,
      toolTipMat,
      searchCone,
      searchConeMat,
      tacticalRing,
      tacticalRingMat,
      hpBarFill,
      hpHolder,
      alertMarker,
      spotSign,
      stunHalo,
      evolveBeacon,
    };
  }

  /**
   * 實驗室四臂巨型生物機械變體菁英怪（APEX BIO-MECH）：
   * - 有機弧形猛獸胸腔 ＋ 外掛拘束金屬環 ＋ 胸口脈動生化爐心 ＋ 背部三根發光突變毒晶棘刺與能量導管
   * - 4 條非對稱生物機械手臂（上左骨質三爪 / 上右液壓融合巨型切骨刃 / 下雙肋生鐮刀骨刃副臂）
   */
  private createEliteMutantNode(): EliteMutantNode {
    const group = new THREE.Group();
    const fleshMat = new THREE.MeshLambertMaterial({ color: 0x7a383a }); // 剝皮深暗肌理
    const sinewMat = new THREE.MeshLambertMaterial({ color: 0x541316 }); // 凝血暗紅筋膜
    const armorMat = new THREE.MeshLambertMaterial({ color: 0x24272c }); // 暗啞手術黑鐵
    const brassMat = new THREE.MeshLambertMaterial({ color: 0x4d4138 }); // 生鏽拘束鋼
    const boneMat = new THREE.MeshLambertMaterial({ color: 0xd1c7b7 });  // 蒼白外露骨骼
    const spineMat = new THREE.MeshBasicMaterial({ color: 0xcbc0ae });   // 骨質背棘（非螢光）
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xb91c1c });     // 充血深紅獵眼
    const bladeEdgeMat = new THREE.MeshBasicMaterial({ color: 0x9ca3af });

    const pelvis = new THREE.Group();
    pelvis.position.set(0, 1.32, 0);
    const pelvisCore = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.28, 0.28, 9), armorMat);
    const pelvisRing = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.045, 6, 14), brassMat);
    pelvisRing.rotation.x = Math.PI * 0.5;
    pelvis.add(pelvisCore, pelvisRing);

    const torso = new THREE.Group();
    torso.position.set(0, 0.2, 0);

    // 粗壯腰腹與弧形猛獸胸腔（告別方盒）
    const waist = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.2, 0.34, 8), sinewMat);
    waist.position.y = 0.16;
    const chest = new THREE.Mesh(new THREE.IcosahedronGeometry(0.46, 1), fleshMat);
    chest.scale.set(1.12, 0.92, 0.82);
    chest.position.set(0, 0.6, -0.02);
    // 胸口外露跳動暗紅心臟 ＋ 四對骨白胸肋（血肉生物壓迫感）
    const heartCore = new THREE.Mesh(new THREE.DodecahedronGeometry(0.17, 0), new THREE.MeshLambertMaterial({ color: 0x8f181c }));
    heartCore.position.set(0, 0.62, -0.34);
    for (const ry of [0.42, 0.56, 0.7]) {
      const eRib = new THREE.Mesh(new THREE.TorusGeometry(0.41, 0.036, 5, 12, Math.PI * 1.15), boneMat);
      eRib.rotation.x = Math.PI * 0.5;
      eRib.rotation.z = Math.PI * 0.92;
      eRib.position.set(0, ry, -0.02);
      torso.add(eRib);
    }
    const cageRing = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.042, 6, 14), armorMat);
    cageRing.rotation.x = Math.PI * 0.45;
    cageRing.position.set(0, 0.62, -0.02);
    torso.add(waist, chest, heartCore, cageRing);

    // 背部三根發光突變毒晶棘刺 ＋ 兩側機械拘束肩架
    for (const [sx, sy, sz, rotX, len] of [
      [0, 0.96, 0.28, 0.48, 0.66],
      [-0.26, 0.88, 0.26, 0.58, 0.52],
      [0.26, 0.88, 0.26, 0.58, 0.52],
    ] as const) {
      const crystal = new THREE.Mesh(new THREE.ConeGeometry(0.1, len, 5), spineMat);
      crystal.position.set(sx, sy, sz);
      crystal.rotation.x = rotX;
      torso.add(crystal);
    }
    for (const side of [-1, 1]) {
      const shoulderArc = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.045, 6, 10, Math.PI), brassMat);
      shoulderArc.rotation.z = side * 0.4;
      shoulderArc.position.set(side * 0.46, 0.84, 0);
      torso.add(shoulderArc);
    }

    // 兇猛裂顎頭顱 ＋ 三顆發光獵手眼 ＋ 機械頭箍 ＋ 搜索光錐
    const headGroup = new THREE.Group();
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.2, 7), sinewMat);
    neck.position.set(0, 0.92, -0.06);
    const skull = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 0), fleshMat);
    skull.scale.set(1.05, 0.92, 1.25);
    skull.position.set(0, 1.12, -0.14);
    const headClamp = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.032, 6, 12), armorMat);
    headClamp.rotation.x = Math.PI * 0.42;
    headClamp.position.set(0, 1.15, -0.12);
    const crest = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.36, 4), armorMat);
    crest.rotation.x = -0.7;
    crest.position.set(0, 1.34, -0.02);

    const eyeC = new THREE.Mesh(new THREE.OctahedronGeometry(0.055, 0), eyeMat);
    eyeC.position.set(0, 1.18, -0.37);
    const eyeL = new THREE.Mesh(new THREE.OctahedronGeometry(0.048, 0), eyeMat);
    eyeL.position.set(-0.11, 1.13, -0.35);
    const eyeR = eyeL.clone();
    eyeR.position.x = 0.11;

    const lowerJaw = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.04, 5, 8, Math.PI), sinewMat);
    lowerJaw.rotation.x = Math.PI * 0.5;
    lowerJaw.position.set(0, 0.96, -0.22);
    const fangGeo = new THREE.ConeGeometry(0.026, 0.12, 4);
    for (const fx of [-0.09, -0.03, 0.03, 0.09]) {
      const fang = new THREE.Mesh(fangGeo, boneMat);
      fang.rotation.x = Math.PI;
      fang.position.set(fx, 1.03, -0.33);
      headGroup.add(fang);
    }

    const searchConeMat = new THREE.MeshBasicMaterial({
      color: 0xf97316,
      transparent: true,
      opacity: 0.2,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const searchCone = new THREE.Mesh(new THREE.ConeGeometry(1.85, 7.2, 12, 1, true), searchConeMat);
    searchCone.rotation.x = -Math.PI * 0.5;
    searchCone.position.set(0, 1.12, -3.9);
    searchCone.visible = false;

    headGroup.add(neck, skull, headClamp, crest, eyeC, eyeL, eyeR, lowerJaw, searchCone);
    torso.add(headGroup);

    const makeUpperArm = (side: -1 | 1): THREE.Group => {
      const arm = new THREE.Group();
      arm.position.set(side * 0.56, 0.78, -0.02);
      const shoulder = new THREE.Mesh(new THREE.DodecahedronGeometry(0.17, 0), armorMat);
      const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.095, 0.5, 7), fleshMat);
      upper.position.y = -0.28;
      const elbow = new THREE.Mesh(new THREE.SphereGeometry(0.11, 7, 6), brassMat);
      elbow.position.y = -0.54;
      const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.08, 0.48, 7), side === 1 ? armorMat : fleshMat);
      lower.position.y = -0.78;
      arm.add(shoulder, upper, elbow, lower);

      if (side === 1) {
        const piston = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.36, 8), brassMat);
        piston.rotation.x = Math.PI * 0.5;
        piston.position.set(0, -1.02, -0.2);
        const blade = new THREE.Mesh(new THREE.ConeGeometry(0.12, 1.15, 4), armorMat);
        blade.rotation.x = -Math.PI * 0.5;
        blade.scale.set(0.35, 1.0, 1.15);
        blade.position.set(0, -1.04, -0.84);
        const edge = new THREE.Mesh(new THREE.ConeGeometry(0.09, 1.18, 4), bladeEdgeMat);
        edge.rotation.x = -Math.PI * 0.5;
        edge.scale.set(0.22, 1.0, 0.7);
        edge.position.set(0, -1.14, -0.86);
        arm.add(piston, blade, edge);
      } else {
        const fist = new THREE.Mesh(new THREE.DodecahedronGeometry(0.14, 0), sinewMat);
        fist.position.y = -1.02;
        arm.add(fist);
        for (const ox of [-0.07, 0, 0.07]) {
          const claw = new THREE.Mesh(new THREE.ConeGeometry(0.034, 0.48, 4), boneMat);
          claw.rotation.x = -Math.PI * 0.58;
          claw.position.set(ox, -1.06, -0.26);
          arm.add(claw);
        }
      }
      return arm;
    };

    const makeLowerArm = (side: -1 | 1): THREE.Group => {
      const arm = new THREE.Group();
      arm.position.set(side * 0.44, 0.36, -0.06);
      const joint = new THREE.Mesh(new THREE.SphereGeometry(0.11, 7, 6), brassMat);
      const seg1 = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.055, 0.38, 6), armorMat);
      seg1.position.set(side * 0.12, -0.18, -0.05);
      seg1.rotation.z = side * 0.45;
      const scythe = new THREE.Mesh(new THREE.ConeGeometry(0.052, 0.62, 4), boneMat);
      scythe.rotation.x = -Math.PI * 0.55;
      scythe.position.set(side * 0.22, -0.36, -0.28);
      arm.add(joint, seg1, scythe);
      return arm;
    };

    const upperLeftArm = makeUpperArm(-1);
    const upperRightArm = makeUpperArm(1);
    const lowerLeftArm = makeLowerArm(-1);
    const lowerRightArm = makeLowerArm(1);
    torso.add(upperLeftArm, upperRightArm, lowerLeftArm, lowerRightArm);
    pelvis.add(torso);

    const makePredatorLeg = (side: -1 | 1) => {
      const legRoot = new THREE.Group();
      legRoot.position.set(side * 0.24, -0.06, 0);

      const hip = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), sinewMat);
      const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.105, 0.62, 7), fleshMat);
      thigh.position.y = -0.31;
      legRoot.add(hip, thigh);

      const kneePivot = new THREE.Group();
      kneePivot.position.set(0, -0.62, 0);
      const kneeCap = new THREE.Mesh(new THREE.DodecahedronGeometry(0.12, 0), brassMat);
      const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.075, 0.62, 7), armorMat);
      shin.position.y = -0.31;
      kneePivot.add(kneeCap, shin);

      const footPivot = new THREE.Group();
      footPivot.position.set(0, -0.62, 0);
      const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.17, 0.1, 7), armorMat);
      pad.scale.set(0.95, 1, 1.35);
      pad.position.set(0, -0.03, -0.08);
      footPivot.add(pad);
      for (const tx of [-0.08, 0, 0.08]) {
        const toeClaw = new THREE.Mesh(new THREE.ConeGeometry(0.034, 0.24, 4), boneMat);
        toeClaw.rotation.x = -Math.PI * 0.45;
        toeClaw.position.set(tx, -0.04, -0.3);
        footPivot.add(toeClaw);
      }

      kneePivot.add(footPivot);
      legRoot.add(kneePivot);
      return { legRoot, kneePivot, footPivot };
    };

    const leftLegRig = makePredatorLeg(-1);
    const rightLegRig = makePredatorLeg(1);
    pelvis.add(leftLegRig.legRoot, rightLegRig.legRoot);
    group.add(pelvis);

    const tacticalRingMat = new THREE.MeshBasicMaterial({
      color: 0xef4444,
      transparent: true,
      opacity: 0.55,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const tacticalRing = new THREE.Mesh(new THREE.RingGeometry(0.88, 1.08, 20, 1, 0, Math.PI * 1.6), tacticalRingMat);
    tacticalRing.rotation.x = -Math.PI * 0.5;
    tacticalRing.position.y = 0.04;
    tacticalRing.visible = false;

    const alertMarker = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.26, 0),
      new THREE.MeshBasicMaterial({ color: 0xff2222 }),
    );
    alertMarker.position.set(0, 3.32, 0);
    alertMarker.visible = false;

    const spotSign = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.56, 0.18),
      new THREE.MeshBasicMaterial({ color: 0xff3b30 }),
    );
    spotSign.position.set(0, 3.4, 0);
    spotSign.visible = false;

    const hpHolder = new THREE.Group();
    hpHolder.position.set(0, 3.05, 0);
    const hpBorder = new THREE.Mesh(
      new THREE.PlaneGeometry(1.66, 0.25),
      new THREE.MeshBasicMaterial({ color: 0xfde047, side: THREE.DoubleSide }),
    );
    const hpBg = new THREE.Mesh(
      new THREE.PlaneGeometry(1.58, 0.19),
      new THREE.MeshBasicMaterial({ color: 0x1e1114, side: THREE.DoubleSide }),
    );
    hpBg.position.z = 0.005;
    const hpBarFill = new THREE.Mesh(
      new THREE.PlaneGeometry(1.52, 0.15),
      new THREE.MeshBasicMaterial({ color: 0xff6b1a, side: THREE.DoubleSide }),
    );
    hpBarFill.position.z = 0.012;
    hpHolder.add(hpBorder, hpBg, hpBarFill);

    const stunHalo = new THREE.Mesh(
      new THREE.TorusGeometry(0.42, 0.045, 5, 16),
      new THREE.MeshBasicMaterial({ color: 0xfacc15 }),
    );
    stunHalo.rotation.x = Math.PI * 0.5;
    stunHalo.position.set(0, 3.15, 0);
    stunHalo.visible = false;

    group.add(tacticalRing, alertMarker, spotSign, stunHalo, hpHolder);
    return {
      kind: 'elite',
      group,
      pelvis,
      torso,
      headGroup,
      upperLeftArm,
      upperRightArm,
      lowerLeftArm,
      lowerRightArm,
      leftLeg: leftLegRig.legRoot,
      rightLeg: rightLegRig.legRoot,
      leftKnee: leftLegRig.kneePivot,
      rightKnee: rightLegRig.kneePivot,
      leftFoot: leftLegRig.footPivot,
      rightFoot: rightLegRig.footPivot,
      heartCore,
      fleshMat,
      armorMat,
      spineMat,
      eyeMat,
      bladeEdgeMat,
      searchCone,
      searchConeMat,
      tacticalRing,
      tacticalRingMat,
      hpBarFill,
      hpHolder,
      alertMarker,
      spotSign,
      stunHalo,
    };
  }

  /** 生化球形滾動幼體（從頂部管道滾出） */
  private createRollerNode(): RollerNode {
    const group = new THREE.Group();
    const spinner = new THREE.Group();
    spinner.position.y = 0.44;

    const shellMat = new THREE.MeshLambertMaterial({ color: 0x263238 });
    const coreMat = new THREE.MeshBasicMaterial({ color: 0x84cc16 });
    const glassMat = new THREE.MeshBasicMaterial({
      color: 0xa3e635,
      transparent: true,
      opacity: 0.32,
      wireframe: true,
    });

    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.26, 0), coreMat);
    const pod = new THREE.Mesh(new THREE.IcosahedronGeometry(0.42, 0), glassMat);
    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(0.43, 0.055, 6, 12), shellMat);
    ring1.rotation.y = Math.PI * 0.5;
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(0.43, 0.045, 6, 12), shellMat);
    spinner.add(core, pod, ring1, ring2);
    group.add(spinner);

    const hpHolder = new THREE.Group();
    hpHolder.position.set(0, 1.15, 0);
    const hpBorder = new THREE.Mesh(
      new THREE.PlaneGeometry(0.76, 0.14),
      new THREE.MeshBasicMaterial({ color: 0xd9f99d, side: THREE.DoubleSide }),
    );
    const hpBg = new THREE.Mesh(
      new THREE.PlaneGeometry(0.7, 0.1),
      new THREE.MeshBasicMaterial({ color: 0x111827, side: THREE.DoubleSide }),
    );
    hpBg.position.z = 0.005;
    const hpBarFill = new THREE.Mesh(
      new THREE.PlaneGeometry(0.66, 0.075),
      new THREE.MeshBasicMaterial({ color: 0xa3e635, side: THREE.DoubleSide }),
    );
    hpBarFill.position.z = 0.012;
    hpHolder.add(hpBorder, hpBg, hpBarFill);
    group.add(hpHolder);

    return { kind: 'roller', group, spinner, shellMat, coreMat, hpBarFill };
  }

  private createWorldWarhammer(): THREE.Group {
    const g = new THREE.Group();
    const shaftMat = new THREE.MeshLambertMaterial({ color: 0x452b19 });
    const steelMat = new THREE.MeshLambertMaterial({ color: 0x94a3b8 });
    const darkMat = new THREE.MeshLambertMaterial({ color: 0x334155 });

    const body = new THREE.Group();
    body.rotation.z = Math.PI * 0.5;

    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 1.65, 8), shaftMat);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.26, 0.38), steelMat);
    head.position.set(0, 0.68, -0.1);
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.36, 4), darkMat);
    beak.rotation.x = Math.PI * 0.5;
    beak.position.set(0, 0.68, 0.24);

    body.add(shaft, head, beak);
    g.add(body);
    return g;
  }

  private createPropMesh(p: PropItem): THREE.Group {
    const g = new THREE.Group();

    // 1. 實驗室光學顯微鏡（可抓取投擲！）
    if (p.id.startsWith('microscope-')) {
      const bodyMat = new THREE.MeshLambertMaterial({ color: 0xe2e8f0 });
      const darkMat = new THREE.MeshLambertMaterial({ color: 0x1e293b });
      const brassMat = new THREE.MeshLambertMaterial({ color: 0xd4a437 });
      const lensMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });

      const base = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.09, 0.48), darkMat);
      base.position.y = -0.295;
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.44, 0.13), bodyMat);
      arm.position.set(0, -0.04, 0.14);
      const stage = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.05, 0.32), darkMat);
      stage.position.set(0, -0.08, -0.03);
      const neck = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.11, 0.26), bodyMat);
      neck.position.set(0, 0.18, 0.03);
      const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.064, 0.34, 8), darkMat);
      tube.rotation.x = 0.42;
      tube.position.set(0, 0.24, -0.06);
      const objective = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.036, 0.11, 7), brassMat);
      objective.position.set(0, 0.06, -0.05);
      const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.05, 8), lensMat);
      lamp.position.set(0, -0.22, -0.04);
      g.add(base, arm, stage, neck, tube, objective, lamp);
      return g;
    }

    // 2. 餐廳大型不鏽鋼湯鍋（可抓取投擲！）
    if (p.id.startsWith('pot-')) {
      const steelMat = new THREE.MeshLambertMaterial({ color: 0x94a3b8 });
      const rimMat = new THREE.MeshLambertMaterial({ color: 0xe2e8f0 });
      const handleMat = new THREE.MeshLambertMaterial({ color: 0x1e293b });

      const potBody = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.27, 0.4, 10), steelMat);
      potBody.position.y = -0.08;
      const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.32, 0.07, 10), rimMat);
      lid.position.y = 0.15;
      const knob = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.07, 0.07), handleMat);
      knob.position.y = 0.22;
      for (const side of [-1, 1]) {
        const ear = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.07, 0.13), handleMat);
        ear.position.set(side * 0.33, 0.04, 0);
        g.add(ear);
      }
      g.add(potBody, lid, knob);
      return g;
    }

    // 3. 發光生化標本玻璃瓶（可抓取投擲！）
    if (p.id.startsWith('jar-')) {
      const capMat = new THREE.MeshLambertMaterial({ color: 0x1e293b });
      const glassMat = new THREE.MeshBasicMaterial({
        color: 0x7dd3fc,
        transparent: true,
        opacity: 0.42,
      });
      const sampleMat = new THREE.MeshBasicMaterial({
        color: p.colorVariant % 2 === 0 ? 0x4ade80 : 0xf472b6,
      });
      const bot = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.1, 10), capMat);
      bot.position.y = -0.31;
      const top = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.11, 10), capMat);
      top.position.y = 0.3;
      const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.52, 10), glassMat);
      const specimen = new THREE.Mesh(new THREE.OctahedronGeometry(0.13, 0), sampleMat);
      g.add(bot, top, glass, specimen);
      return g;
    }

    // 4. 冷凍庫液氮高壓鋼瓶（可抓取投擲！）
    if (p.id.startsWith('cryocan-')) {
      const tankMat = new THREE.MeshLambertMaterial({ color: 0x0284c7 });
      const bandMat = new THREE.MeshBasicMaterial({ color: 0xbae6fd });
      const valveMat = new THREE.MeshLambertMaterial({ color: 0x334155 });
      const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.32, 0.88, 10), tankMat);
      cyl.position.y = -0.08;
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.3, 10, 6), tankMat);
      dome.position.y = 0.34;
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.315, 0.315, 0.12, 10), bandMat);
      band.position.y = 0.08;
      const valve = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.18, 8), valveMat);
      valve.position.y = 0.56;
      g.add(cyl, dome, band, valve);
      return g;
    }

    // 5. 反應廳高壓電池桶（可抓取投擲！）
    if (p.id.startsWith('battery-')) {
      const caseMat = new THREE.MeshLambertMaterial({ color: 0x27272a });
      const glowMat = new THREE.MeshBasicMaterial({ color: 0xf97316 });
      const hazardMat = new THREE.MeshLambertMaterial({ color: 0xeab308 });
      const box = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.86, 0.84), caseMat);
      const core = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.24, 0.88), glowMat);
      const top = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.1, 0.76), hazardMat);
      top.position.y = 0.44;
      g.add(box, core, top);
      return g;
    }

    if (p.kind === 'crate') {
      const bodyMat = new THREE.MeshLambertMaterial({ color: 0xb2824b });
      const trimMat = new THREE.MeshLambertMaterial({ color: 0x5c3a1b });
      const body = new THREE.Mesh(
        new THREE.BoxGeometry(p.width * 0.94, p.height * 0.94, p.depth * 0.94),
        bodyMat,
      );
      const topBand = new THREE.Mesh(new THREE.BoxGeometry(p.width, 0.12, p.depth), trimMat);
      topBand.position.y = p.height * 0.5 - 0.06;
      const botBand = new THREE.Mesh(new THREE.BoxGeometry(p.width, 0.12, p.depth), trimMat);
      botBand.position.y = -p.height * 0.5 + 0.06;
      g.add(body, topBand, botBand);
    } else {
      const r = Math.min(p.width, p.depth) * 0.48;
      const bodyMat = new THREE.MeshLambertMaterial({
        color: p.colorVariant % 2 === 0 ? 0xa63a32 : 0x3b5b7a,
      });
      const rimMat = new THREE.MeshLambertMaterial({ color: 0x2f3742 });
      const body = new THREE.Mesh(new THREE.CylinderGeometry(r, r, p.height, 8), bodyMat);
      const rimGeo = new THREE.CylinderGeometry(r * 1.04, r * 1.04, 0.08, 8);
      const rim1 = new THREE.Mesh(rimGeo, rimMat);
      rim1.position.y = -p.height * 0.2;
      const rim2 = new THREE.Mesh(rimGeo, rimMat);
      rim2.position.y = p.height * 0.22;
      g.add(body, rim1, rim2);
    }
    return g;
  }
}
