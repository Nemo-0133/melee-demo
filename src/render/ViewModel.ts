import * as THREE from 'three';
import {
  FLOATING_BOLT_SLOTS,
  type AttackKind,
  type BoltShape,
  type ExecutionType,
  type SpellId,
  type SwingPattern,
  type WeaponId,
} from '../data/weapons';

export type MeleePhase = 'IDLE' | 'CHARGING' | 'WINDUP' | 'ACTIVE' | 'CLEAVE' | 'RECOIL' | 'RECOVERY';

export interface ViewModelState {
  weaponId: WeaponId;
  activeSpell: SpellId;
  meleePhase: MeleePhase;
  attackKind: AttackKind;
  swingPattern: SwingPattern;
  phaseProgress: number;
  impactActiveT: number;
  cleaveDepth?: number;
  chargeRatio?: number;
  isWeaponThrown: boolean;
  isHoldingProp: boolean;
  isExecuting: boolean;
  execType?: ExecutionType | null;
  execWallSide?: -1 | 0 | 1;
  execProgress?: number;
  boltSlotsActive: readonly boolean[];
  snapAnimProgress: number;
  lightningFlash: number;
  isLightningChanneling?: boolean;
  voltVisualTier?: 0 | 1 | 2;
  boltVenomActive?: boolean;
  boltFrostActive?: boolean;
  geminiStarTier?: number;
  reaperScytheActive?: boolean;
  isAerialDiving?: boolean;
  fieldCastMode?: 'embrace_barrage' | 'singularity_orb' | 'orbital_rail_lance' | 'zero_g_rupture' | null;
  fieldCastProgress?: number;
  moveSpeed: number;
  playerVy: number;
  lookDX: number;
  lookDY: number;
  isSliding: boolean;
  dt: number;
}

interface Pose {
  x: number;
  y: number;
  z: number;
  rx: number;
  ry: number;
  rz: number;
  headTwist: number;
}

interface IkArmRig {
  root: THREE.Group;
  upperArm: THREE.Group;
  forearm: THREE.Group;
  elbowJoint: THREE.Mesh;
  pauldron: THREE.Group;
  upperLen: number;
  foreLen: number;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpPose(a: Pose, b: Pose, t: number): Pose {
  return {
    x: lerp(a.x, b.x, t),
    y: lerp(a.y, b.y, t),
    z: lerp(a.z, b.z, t),
    rx: lerp(a.rx, b.rx, t),
    ry: lerp(a.ry, b.ry, t),
    rz: lerp(a.rz, b.rz, t),
    headTwist: lerp(a.headTwist, b.headTwist, t),
  };
}

export class ViewModel {
  private readonly root = new THREE.Group();
  private readonly rightHandRig = new THREE.Group();
  private readonly warhammerRoot: THREE.Group;
  private readonly warhammerWeaponBody: THREE.Group;
  private readonly warhammerLeftGripHand: THREE.Group;
  private readonly warhammerRightWrist: THREE.Object3D;
  private readonly warhammerLeftWrist: THREE.Object3D;
  private readonly warhammerChargeMat: THREE.MeshLambertMaterial;
  private readonly axeMesh: THREE.Group;
  private readonly axeRightWrist: THREE.Object3D;
  private readonly axeChargeMat: THREE.MeshLambertMaterial;
  private readonly reaperScytheRoot: THREE.Group;
  private readonly reaperScytheLeftHand: THREE.Group;
  private readonly reaperScytheRightWrist: THREE.Object3D;
  private readonly reaperScytheLeftWrist: THREE.Object3D;

  // 相機空間雙骨解析 IK 手臂系統（肩膀永遠錨定在玩家軀幹兩側，揮舞 160° 絕不飛上天、絕不露斷口！）
  private readonly rightIkArm: IkArmRig;
  private readonly leftIkArm: IkArmRig;
  private readonly tmpVecA = new THREE.Vector3();
  private readonly tmpVecB = new THREE.Vector3();
  private readonly tmpVecC = new THREE.Vector3();
  private readonly tmpVecD = new THREE.Vector3();
  private readonly tmpVecE = new THREE.Vector3();
  private readonly tmpMat4 = new THREE.Matrix4();
  private readonly tmpQuat = new THREE.Quaternion();
  private readonly unitNegY = new THREE.Vector3(0, -1, 0);

  // 場地一次性強力卡雙手施法組（武器收回、雙手環抱爆裂彈幕／手搓黑洞／電磁軌道槍）
  private readonly cardCastRig = new THREE.Group();
  private readonly castLeftHand: THREE.Group;
  private readonly castRightHand: THREE.Group;
  private readonly castEmbraceShells = new THREE.Group();
  private readonly castBlackHoleOrb = new THREE.Group();
  private readonly castEnergyCore: THREE.Mesh;
  private readonly castEnergyCoreMat: THREE.MeshBasicMaterial;

  private readonly leftHandRig = new THREE.Group();
  private readonly leftArmMesh: THREE.Group;
  private readonly boltSlotGroups: THREE.Group[] = [];
  private readonly boltSlotGeminiGroups: THREE.Group[] = [];
  private readonly boltSlotScales: number[] = FLOATING_BOLT_SLOTS.map(() => 0);
  private readonly lightningCore: THREE.Mesh;
  private readonly lightningCoreMat: THREE.MeshBasicMaterial;
  private readonly armLightningGroup = new THREE.Group();
  private readonly armLightningLines: THREE.Line[] = [];
  private readonly armLightningRings: THREE.Mesh[] = [];
  private readonly palmAuraRing: THREE.Mesh;
  private readonly palmAuraMat: THREE.MeshBasicMaterial;
  private arcJitterAccum = 0;

  private swayTime = 0;
  private leftMagicVisibility = 0;
  private oneHandBlend = 0;
  private lagX = 0;
  private lagY = 0;
  private vertLag = 0;

  constructor(camera: THREE.PerspectiveCamera) {
    camera.add(this.root);
    this.rightHandRig.rotation.order = 'YXZ';

    const hammerBuild = this.createWarhammerMesh();
    this.warhammerRoot = hammerBuild.root;
    this.warhammerWeaponBody = hammerBuild.weaponBody;
    this.warhammerLeftGripHand = hammerBuild.leftGripHand;
    this.warhammerRightWrist = hammerBuild.rightWrist;
    this.warhammerLeftWrist = hammerBuild.leftWrist;
    this.warhammerChargeMat = hammerBuild.chargeMat;

    const axeBuild = this.createAxeMesh();
    this.axeMesh = axeBuild.group;
    this.axeRightWrist = axeBuild.rightWrist;
    this.axeChargeMat = axeBuild.chargeMat;

    const scytheBuild = this.createReaperScytheMesh();
    this.reaperScytheRoot = scytheBuild.root;
    this.reaperScytheLeftHand = scytheBuild.leftHand;
    this.reaperScytheRightWrist = scytheBuild.rightWrist;
    this.reaperScytheLeftWrist = scytheBuild.leftWrist;
    this.reaperScytheRoot.visible = false;

    this.rightHandRig.add(this.warhammerRoot, this.axeMesh, this.reaperScytheRoot);
    this.root.add(this.rightHandRig);

    this.rightIkArm = this.createIkArmRig(true);
    this.leftIkArm = this.createIkArmRig(false);
    this.root.add(this.rightIkArm.root, this.leftIkArm.root);

    // 雙手施放場地卡骨架（雙手環抱／手搓奇點黑洞／蓄能光束）
    this.castLeftHand = this.createLeftHandMesh();
    this.castRightHand = this.createLeftHandMesh();
    this.castRightHand.scale.x = -1;
    this.cardCastRig.add(this.castLeftHand, this.castRightHand);

    // 環抱爆裂彈幕：7 枚懸浮高爆橘紅遺物彈排成扇弧
    const shellMat = new THREE.MeshBasicMaterial({ color: 0xf97316 });
    const shellTipMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
    for (let i = 0; i < 7; i++) {
      const u = (i - 3) / 3;
      const sh = new THREE.Group();
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.14, 6), shellMat);
      body.rotation.x = Math.PI * 0.5;
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.06, 6), shellTipMat);
      tip.rotation.x = -Math.PI * 0.5;
      tip.position.z = -0.1;
      sh.add(body, tip);
      sh.position.set(u * 0.34, Math.cos(u * 1.2) * 0.11 + 0.02, -0.08 - Math.abs(u) * 0.05);
      this.castEmbraceShells.add(sh);
    }
    this.castEmbraceShells.visible = false;

    // 手搓奇點黑洞：掌心中央旋轉黑洞核與紫紅吸積環
    const bhCore = new THREE.Mesh(
      new THREE.SphereGeometry(0.075, 10, 8),
      new THREE.MeshBasicMaterial({ color: 0x05020a }),
    );
    const bhRing1 = new THREE.Mesh(
      new THREE.TorusGeometry(0.115, 0.011, 5, 16),
      new THREE.MeshBasicMaterial({ color: 0xa855f7 }),
    );
    const bhRing2 = new THREE.Mesh(
      new THREE.TorusGeometry(0.145, 0.008, 5, 16),
      new THREE.MeshBasicMaterial({ color: 0xf472b6 }),
    );
    bhRing2.rotation.x = Math.PI * 0.45;
    this.castBlackHoleOrb.add(bhCore, bhRing1, bhRing2);
    this.castBlackHoleOrb.visible = false;

    this.castEnergyCoreMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, wireframe: true });
    this.castEnergyCore = new THREE.Mesh(new THREE.IcosahedronGeometry(0.1, 0), this.castEnergyCoreMat);
    this.castEnergyCore.visible = false;

    this.cardCastRig.add(this.castEmbraceShells, this.castBlackHoleOrb, this.castEnergyCore);
    this.cardCastRig.visible = false;
    this.root.add(this.cardCastRig);

    this.leftArmMesh = this.createLeftHandMesh();
    this.leftArmMesh.scale.setScalar(1.16);
    this.leftHandRig.add(this.leftArmMesh);

    for (const slot of FLOATING_BOLT_SLOTS) {
      const boltMesh = this.createFloatingBoltMesh(slot.shape, slot.color);
      boltMesh.visible = false;
      this.leftHandRig.add(boltMesh);
      this.boltSlotGroups.push(boltMesh);

      const gemMesh = this.createFloatingBoltMesh('gemini_star', slot.color);
      gemMesh.visible = false;
      this.leftHandRig.add(gemMesh);
      this.boltSlotGeminiGroups.push(gemMesh);
    }

    this.lightningCoreMat = new THREE.MeshBasicMaterial({ color: 0x7dd3fc, wireframe: true });
    this.lightningCore = new THREE.Mesh(new THREE.IcosahedronGeometry(0.068, 0), this.lightningCoreMat);
    this.lightningCore.position.set(0.04, 0.12, -0.1);
    this.leftHandRig.add(this.lightningCore);

    // 掌心元素光環（反映劇毒／緩速／雙子星進化）
    this.palmAuraMat = new THREE.MeshBasicMaterial({
      color: 0x4ade80,
      transparent: true,
      opacity: 0.65,
      side: THREE.DoubleSide,
    });
    this.palmAuraRing = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.008, 5, 16), this.palmAuraMat);
    this.palmAuraRing.position.set(0.02, 0.08, -0.08);
    this.palmAuraRing.visible = false;
    this.leftHandRig.add(this.palmAuraRing);

    // 纏繞整條壯碩左手前臂的 4 股高壓閃電電弧與雙脈衝電環
    const arcColors = [0x7dd3fc, 0xfef08a, 0xc084fc, 0xe0f2fe];
    for (let i = 0; i < 4; i++) {
      const pts: THREE.Vector3[] = [];
      for (let s = 0; s < 14; s++) pts.push(new THREE.Vector3());
      const geo = new THREE.BufferGeometry().setFromPoints(pts);
      const mat = new THREE.LineBasicMaterial({ color: arcColors[i] });
      const line = new THREE.Line(geo, mat);
      this.armLightningLines.push(line);
      this.armLightningGroup.add(line);
    }
    for (let r = 0; r < 2; r++) {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.125 + r * 0.025, 0.008, 5, 18),
        new THREE.MeshBasicMaterial({ color: r === 0 ? 0x38bdf8 : 0xfde047 }),
      );
      ring.position.set(-0.04 - r * 0.03, -0.05 - r * 0.04, 0.22 + r * 0.22);
      this.armLightningRings.push(ring);
      this.armLightningGroup.add(ring);
    }
    this.armLightningGroup.visible = false;
    this.leftHandRig.add(this.armLightningGroup);

    this.root.add(this.leftHandRig);
  }

  public getBoltSlotWorldPos(slotIndex: number): THREE.Vector3 | null {
    const gem = this.boltSlotGeminiGroups[slotIndex];
    const base = this.boltSlotGroups[slotIndex];
    const group = gem && gem.visible ? gem : base;
    if (!group || !this.leftHandRig.visible) return null;
    const out = new THREE.Vector3();
    group.getWorldPosition(out);
    return out;
  }

  /** 取得可見左手掌心／電核的真實世界座標，讓雷電精準從掌心噴出而非從空氣亂冒 */
  public getLeftPalmWorldPos(): THREE.Vector3 | null {
    if (!this.leftHandRig.visible) return null;
    const out = new THREE.Vector3();
    this.lightningCore.getWorldPosition(out);
    return out;
  }

  public update(state: ViewModelState): void {
    const isHeavyWeapon = state.weaponId === 'warhammer';
    const charge = Math.max(0, Math.min(1, state.chargeRatio ?? 0));

    const lagWeight = isHeavyWeapon ? 1.0 : 0.45;
    const targetLagX = Math.max(-0.14, Math.min(0.14, -state.lookDX * 0.0022 * lagWeight));
    const targetLagY = Math.max(-0.1, Math.min(0.1, state.lookDY * 0.0018 * lagWeight));
    const targetVert = Math.max(-0.14, Math.min(0.1, -state.playerVy * 0.015 * lagWeight));

    const lagRate = isHeavyWeapon ? 6.5 : 14.0;
    const blend = Math.min(1, lagRate * state.dt);
    this.lagX += (targetLagX - this.lagX) * blend;
    this.lagY += (targetLagY - this.lagY) * blend;
    this.vertLag += (targetVert - this.vertLag) * blend;

    this.swayTime += state.dt * (state.moveSpeed > 0.6 ? 6.6 : 1.5);
    const bobAmp = state.isSliding ? 0.008 : Math.min(0.03, state.moveSpeed * 0.0028);
    const bobX = Math.cos(this.swayTime * 0.5) * bobAmp;
    const bobY = Math.abs(Math.sin(this.swayTime)) * bobAmp * 0.85;

    const fieldCasting = Boolean(state.fieldCastMode);
    if (fieldCasting && state.fieldCastMode) {
      this.leftHandRig.visible = false;
      this.rightHandRig.visible = false;
      this.rightIkArm.root.visible = false;
      this.leftIkArm.root.visible = false;
      this.updateFieldCardCastPose(state.fieldCastMode, state.fieldCastProgress ?? 0);
      return;
    }
    this.cardCastRig.visible = false;

    const scytheOn = Boolean(state.reaperScytheActive);
    const useTwoHandedPose = isHeavyWeapon || scytheOn;
    const leftMagicEngaged = this.updateLeftHandMagic(state, bobX, bobY);

    const showLeftGripOnHammer =
      !leftMagicEngaged &&
      !this.leftHandRig.visible &&
      !state.isHoldingProp &&
      !state.isWeaponThrown;
    this.warhammerLeftGripHand.visible = showLeftGripOnHammer;
    this.reaperScytheLeftHand.visible = showLeftGripOnHammer;

    const targetOneHand = !showLeftGripOnHammer && state.meleePhase === 'IDLE' && !scytheOn ? 1 : 0;
    this.oneHandBlend += (targetOneHand - this.oneHandBlend) * Math.min(1, 12 * state.dt);

    const hideWeapon = state.isHoldingProp || (state.isWeaponThrown && !scytheOn);
    this.rightHandRig.visible = !hideWeapon;

    this.reaperScytheRoot.visible = scytheOn;
    this.warhammerRoot.visible = !scytheOn && isHeavyWeapon;
    this.axeMesh.visible = !scytheOn && !isHeavyWeapon;

    const execGlow =
      state.isExecuting && (state.execProgress ?? 0) > 0.3 && (state.execProgress ?? 0) < 0.78
        ? Math.min(1, ((state.execProgress ?? 0) - 0.3) * 2.5)
        : state.isAerialDiving
          ? 1.0
          : charge;
    this.updateChargeGlow(state.meleePhase, execGlow);

    if (!hideWeapon) {
      const pose = state.isAerialDiving
        ? {
            x: 0.08,
            y: -0.34,
            z: -0.96,
            rx: 0.68,
            ry: 0.04,
            rz: 0.05,
            headTwist: 0,
          }
        : useTwoHandedPose
          ? this.computeWarhammerPose(state, bobX, bobY, charge)
          : this.computeAxePose(state, bobX, bobY, charge);

      const inertiaScale = state.isExecuting ? 0.0 : state.meleePhase === 'IDLE' ? 1.0 : 0.24;
      this.rightHandRig.position.set(
        pose.x + this.lagX * inertiaScale,
        pose.y + (this.lagY + this.vertLag) * inertiaScale,
        pose.z,
      );
      this.rightHandRig.rotation.set(
        pose.rx + this.vertLag * 0.75 * inertiaScale,
        pose.ry + this.lagX * 1.35 * inertiaScale,
        pose.rz - this.lagX * 0.85 * inertiaScale,
      );
      this.warhammerWeaponBody.rotation.y = pose.headTwist;
    }

    // 即時解算相機空間雙骨手臂 IK（肩膀固定於軀幹兩側 → 肘部外彎 → 精準接上武器握把護腕！）
    if (hideWeapon) {
      this.rightIkArm.root.visible = false;
      this.leftIkArm.root.visible = false;
    } else {
      this.rightHandRig.updateMatrix();
      this.rightHandRig.updateMatrixWorld(true);
      this.root.updateMatrixWorld(true);

      const activeRightWrist = scytheOn
        ? this.reaperScytheRightWrist
        : isHeavyWeapon
          ? this.warhammerRightWrist
          : this.axeRightWrist;
      this.solveIkArmToSocket(this.rightIkArm, activeRightWrist, true);

      if (useTwoHandedPose && showLeftGripOnHammer) {
        const activeLeftWrist = scytheOn ? this.reaperScytheLeftWrist : this.warhammerLeftWrist;
        this.solveIkArmToSocket(this.leftIkArm, activeLeftWrist, false);
      } else {
        this.leftIkArm.root.visible = false;
      }
    }
  }

  private createIkArmRig(isRight: boolean): IkArmRig {
    const side = isRight ? 1 : -1;
    const root = new THREE.Group();
    const undersuitMat = new THREE.MeshLambertMaterial({ color: 0x191f28 });
    const plateMat = new THREE.MeshLambertMaterial({ color: 0x2d3748 });
    const fingerArmorMat = new THREE.MeshLambertMaterial({ color: 0x5c6b80 });
    const goldTrimMat = new THREE.MeshLambertMaterial({ color: 0xc99c3e });
    const relicGlowMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });

    const upperLen = 0.64;
    const foreLen = 0.64;

    // 上臂（沿 -Y 軸由 0 延伸至 -upperLen）
    const upperArm = new THREE.Group();
    const bicep = new THREE.Mesh(new THREE.CylinderGeometry(0.118, 0.102, upperLen, 10), undersuitMat);
    bicep.position.y = -upperLen * 0.5;
    const bicepPlate = new THREE.Mesh(
      new THREE.CylinderGeometry(0.128, 0.114, upperLen * 0.58, 8, 1, false, -1.0, 2.0),
      plateMat,
    );
    bicepPlate.rotation.y = side > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
    bicepPlate.position.set(side * 0.015, -upperLen * 0.45, 0);
    upperArm.add(bicep, bicepPlate);

    // 鎮壓特工雕花重鋼肩甲（固定錨定於肩關節外側）
    const pauldron = new THREE.Group();
    const pCore = new THREE.Mesh(new THREE.SphereGeometry(0.19, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.68), plateMat);
    pCore.rotation.z = -side * 0.55;
    const pGoldArch = new THREE.Mesh(new THREE.TorusGeometry(0.186, 0.016, 5, 14, Math.PI * 1.15), goldTrimMat);
    pGoldArch.rotation.y = Math.PI * 0.5;
    pGoldArch.rotation.z = -side * 0.3;
    const pTier2 = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.175, 0.12, 10, 1, false, -1.1, 2.2), fingerArmorMat);
    pTier2.rotation.y = side > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
    pTier2.position.set(side * 0.025, 0.05, 0);
    pauldron.add(pCore, pGoldArch, pTier2);

    // 裝甲護肘
    const elbowJoint = new THREE.Mesh(new THREE.DodecahedronGeometry(0.112, 0), plateMat);

    // 前臂（沿 -Y 軸由肘部 0 延伸至手腕 -foreLen，外側鑲嵌雕花金條護臂與青藍遺物導能環）
    const forearm = new THREE.Group();
    const foreCore = new THREE.Mesh(new THREE.CylinderGeometry(0.104, 0.082, foreLen, 10), undersuitMat);
    foreCore.position.y = -foreLen * 0.5;
    const bracerMain = new THREE.Mesh(new THREE.BoxGeometry(0.128, foreLen * 0.72, 0.145), plateMat);
    bracerMain.position.set(side * 0.036, -foreLen * 0.52, 0);
    const bracerGoldRib = new THREE.Mesh(new THREE.BoxGeometry(0.022, foreLen * 0.68, 0.155), goldTrimMat);
    bracerGoldRib.position.set(side * 0.095, -foreLen * 0.52, 0);
    const bracerConduit = new THREE.Mesh(new THREE.BoxGeometry(0.016, foreLen * 0.58, 0.024), relicGlowMat);
    bracerConduit.position.set(side * 0.102, -foreLen * 0.52, -0.04);
    const wristBand = new THREE.Mesh(new THREE.CylinderGeometry(0.086, 0.092, 0.095, 10), plateMat);
    wristBand.position.y = -foreLen + 0.055;
    const wristGlow = new THREE.Mesh(new THREE.TorusGeometry(0.091, 0.01, 5, 14), relicGlowMat);
    wristGlow.rotation.x = Math.PI * 0.5;
    wristGlow.position.y = -foreLen + 0.04;
    const wristGold = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.011, 5, 12), goldTrimMat);
    wristGold.rotation.x = Math.PI * 0.5;
    wristGold.position.y = -foreLen + 0.09;
    forearm.add(foreCore, bracerMain, bracerGoldRib, bracerConduit, wristBand, wristGlow, wristGold);

    root.add(pauldron, upperArm, elbowJoint, forearm);
    return { root, upperArm, forearm, elbowJoint, pauldron, upperLen, foreLen };
  }

  /**
   * 雙骨解析 IK 解算（Law of Cosines）：
   * 確保肩部始終固定於玩家身體兩側，肘部自然外屈向下，前臂精準連接至武器握把手腕插槽
   */
  private solveIkArmToSocket(rig: IkArmRig, wristSocket: THREE.Object3D, isRight: boolean): void {
    const side = isRight ? 1 : -1;
    rig.root.visible = true;

    // 取得手腕插槽在相機根節點（this.root）下的局部座標
    wristSocket.getWorldPosition(this.tmpVecA);
    this.tmpMat4.copy(this.root.matrixWorld).invert();
    this.tmpVecA.applyMatrix4(this.tmpMat4);
    const wrist = this.tmpVecA;

    // 肩部錨點（跟隨揮擊方向微幅轉肩，模擬自然胸廓扭轉同時永不進入視野中央！）
    const torsoTwistX = Math.max(-0.22, Math.min(0.22, wrist.x * 0.2));
    const shoulder = this.tmpVecB.set(side * 0.38 + torsoTwistX, -0.38, 0.16);

    const diff = this.tmpVecC.copy(wrist).sub(shoulder);
    const dist = Math.max(0.12, diff.length());
    const dir = this.tmpVecD.copy(diff).divideScalar(dist);

    const maxReach = rig.upperLen + rig.foreLen - 0.01;
    const stretch = dist > maxReach ? dist / maxReach : 1.0;
    const uLen = rig.upperLen * stretch;
    const fLen = rig.foreLen * stretch;

    const effD = Math.min(dist, uLen + fLen - 0.005);
    const cosA = Math.max(-1, Math.min(1, (uLen * uLen + effD * effD - fLen * fLen) / (2 * uLen * effD)));
    const sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));

    // 肘部極向量：往外側且略向下自然彎曲
    const pole = this.tmpVecE.set(side * 0.86, -0.62, 0.04).normalize();
    const proj = pole.dot(dir);
    pole.addScaledVector(dir, -proj);
    if (pole.lengthSq() < 1e-5) {
      pole.set(side, -0.5, 0);
    }
    pole.normalize();

    // 計算肘部精確座標
    const elbowX = shoulder.x + dir.x * (uLen * cosA) + pole.x * (uLen * sinA);
    const elbowY = shoulder.y + dir.y * (uLen * cosA) + pole.y * (uLen * sinA);
    const elbowZ = shoulder.z + dir.z * (uLen * cosA) + pole.z * (uLen * sinA);

    rig.pauldron.position.copy(shoulder);
    rig.elbowJoint.position.set(elbowX, elbowY, elbowZ);

    // 定位並對齊上臂（肩 → 肘）
    rig.upperArm.position.copy(shoulder);
    const uDir = this.tmpVecC.set(elbowX - shoulder.x, elbowY - shoulder.y, elbowZ - shoulder.z);
    const uDist = Math.max(0.05, uDir.length());
    uDir.divideScalar(uDist);
    this.tmpQuat.setFromUnitVectors(this.unitNegY, uDir);
    rig.upperArm.quaternion.copy(this.tmpQuat);
    rig.upperArm.scale.set(1, uDist / rig.upperLen, 1);

    // 定位並對齊前臂（肘 → 手腕）
    rig.forearm.position.set(elbowX, elbowY, elbowZ);
    const fDir = this.tmpVecC.set(wrist.x - elbowX, wrist.y - elbowY, wrist.z - elbowZ);
    const fDist = Math.max(0.05, fDir.length());
    fDir.divideScalar(fDist);
    this.tmpQuat.setFromUnitVectors(this.unitNegY, fDir);
    rig.forearm.quaternion.copy(this.tmpQuat);
    rig.forearm.scale.set(1, fDist / rig.foreLen, 1);
  }

  private updateChargeGlow(phase: MeleePhase, charge: number): void {
    const isChargingOrBurst =
      phase === 'CHARGING' || ((phase === 'ACTIVE' || phase === 'WINDUP') && charge > 0.15) || charge > 0.25;

    if (!isChargingOrBurst || charge <= 0.02) {
      this.warhammerChargeMat.emissive.setHex(0x000000);
      this.axeChargeMat.emissive.setHex(0x000000);
      return;
    }

    const pulse = charge >= 0.98 ? 0.82 + Math.sin(performance.now() * 0.028) * 0.18 : charge;
    const r = Math.min(1, pulse * 1.0);
    const g = Math.min(1, pulse * 0.56);
    const b = Math.min(1, pulse * 0.1);
    this.warhammerChargeMat.emissive.setRGB(r, g, b);
    this.axeChargeMat.emissive.setRGB(r * 0.85, g * 0.45, b * 0.2);
  }

  private computeWarhammerPose(s: ViewModelState, bobX: number, bobY: number, charge: number): Pose {
    const twoHandIdle: Pose = {
      x: 0.28 + bobX,
      y: -0.56 - bobY - (s.isSliding ? 0.1 : 0),
      z: -0.82,
      rx: -0.24,
      ry: 0.14,
      rz: -0.34,
      headTwist: 0.24, // 寬大鍛鋼撞擊面正朝前方略偏內對準敵人，後側尖喙朝後右，視野中央完全通透！
    };

    const oneHandIdle: Pose = {
      x: 0.52 + bobX,
      y: -0.64 - bobY - (s.isSliding ? 0.1 : 0),
      z: -0.86,
      rx: -0.18,
      ry: 0.14,
      rz: -0.16,
      headTwist: 0.22,
    };

    const idle = lerpPose(twoHandIdle, oneHandIdle, this.oneHandBlend);

    if (s.isExecuting && s.execType) {
      return this.computeWarhammerExecutionPose(s.execType, s.execProgress ?? 0, twoHandIdle, s.execWallSide ?? -1);
    }

    if (s.meleePhase === 'IDLE') return idle;

    switch (s.swingPattern) {
      case 'OVERHEAD_SLAM':
        return this.computeWarhammerHeavyPose(s, twoHandIdle);
      case 'DIAG_DOWN_L2R':
        return this.computeWarhammerDiagonalPose(s, twoHandIdle, -1, charge);
      case 'DIAG_DOWN_R2L':
        return this.computeWarhammerDiagonalPose(s, twoHandIdle, 1, charge);
      case 'FLIP_UPPERCUT':
        return this.computeWarhammerFlipUppercutPose(s, twoHandIdle, charge);
      case 'SWEEP_R2L':
      default:
        return this.computeWarhammerSweepPose(s, twoHandIdle, charge);
    }
  }

  /**
   * 雙手長柄戰錘 6 種專屬第一人稱處決動畫關鍵幀（經 3D 前向運動學精準校準）：
   * - 每個 Beat 1 / Beat 2 撞擊點均讓「戰錘打擊面（impactPlate）」以 0cm 誤差直接貼平敵方指定部位
   * - 採用「深度蓄力停頓 → 3.5 次方暴力加速砸落 → 貼面下壓碾壓震動停頓」節奏，徹底消除肌無力與揮空感
   */
  private computeWarhammerExecutionPose(
    type: ExecutionType,
    rawP: number,
    idle: Pose,
    wallSide: -1 | 0 | 1 = -1,
  ): Pose {
    const p = Math.max(0, Math.min(1, rawP));
    const easeOut = (t: number) => 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3.2);
    const snapWhip = (t: number) => 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 4.2);
    const snapSlam = (t: number) => Math.pow(Math.max(0, Math.min(1, t)), 3.2);
    const easeInOut = (t: number) => {
      const c = Math.max(0, Math.min(1, t));
      return c * c * (3 - 2 * c);
    };
    const seg = (a: number, b: number) => Math.max(0, Math.min(1, (p - a) / Math.max(0.001, b - a)));

    // 1. 正面胸腔處決（FRONT）：低位狠掃斷雙腿 → 高舉重錘 → 錘面實打實前伸壓在敵人頭頂砸入胸腔
    if (type === 'FRONT') {
      const legWind: Pose = { x: 0.92, y: -0.78, z: -0.44, rx: -1.36, ry: -1.55, rz: -0.18, headTwist: Math.PI * 0.5 };
      const legContact: Pose = { x: 0.42, y: -0.72, z: -0.82, rx: -1.50, ry: 0.16, rz: 0.0, headTwist: Math.PI * 0.5 };
      const legFollow: Pose = { x: -0.58, y: -0.76, z: -0.64, rx: -1.52, ry: 1.28, rz: 0.18, headTwist: Math.PI * 0.5 };
      const highApex: Pose = { x: 0.04, y: -0.14, z: -0.84, rx: 0.92, ry: 0.0, rz: 0.02, headTwist: 0 };
      const headContact: Pose = { x: 0.0, y: -0.16, z: -0.68, rx: -1.56, ry: 0.0, rz: 0.0, headTwist: 0 };
      const chestDrive: Pose = { x: 0.0, y: -0.34, z: -0.86, rx: -1.78, ry: 0.0, rz: 0.0, headTwist: 0 };

      if (p < 0.17) return lerpPose(idle, legWind, easeOut(seg(0, 0.17)));
      if (p < 0.25) return lerpPose(legWind, legContact, snapWhip(seg(0.17, 0.25)));
      if (p < 0.34) return lerpPose(legContact, legFollow, easeOut(seg(0.25, 0.34)));
      if (p < 0.61) {
        const cur = lerpPose(legFollow, highApex, easeInOut(seg(0.34, 0.56)));
        if (p > 0.52) {
          cur.x += Math.sin(p * 260) * 0.008;
          cur.y += 0.04 * seg(0.52, 0.61);
        }
        return cur;
      }
      if (p < 0.70) return lerpPose(highApex, headContact, snapSlam(seg(0.61, 0.70)));
      if (p < 0.85) {
        const cur = lerpPose(headContact, chestDrive, easeOut(seg(0.70, 0.80)));
        cur.x += Math.sin(p * 320) * 0.01;
        cur.y += Math.cos(p * 280) * 0.008;
        return cur;
      }
      return lerpPose(chestDrive, idle, easeInOut(seg(0.85, 1.0)));
    }

    // 2. 腿部處決（LEG）：垂直重砸腳趾（錘面直壓地腳）→ 沉底翻錘 180° → 錘面實貼下巴轟飛頭顱
    if (type === 'LEG') {
      const toeWind: Pose = { x: 0.16, y: -0.16, z: -0.88, rx: 0.62, ry: -0.04, rz: -0.04, headTwist: 0 };
      const toeContact: Pose = { x: 0.0, y: -0.22, z: -1.04, rx: -1.62, ry: 0.0, rz: 0.0, headTwist: 0 };
      const toeCrush: Pose = { x: 0.0, y: -0.32, z: -1.12, rx: -1.72, ry: 0.0, rz: 0.0, headTwist: 0 };
      const lowScoop: Pose = { x: 0.06, y: -1.22, z: -0.44, rx: -2.18, ry: -0.1, rz: -0.1, headTwist: Math.PI };
      const chinContact: Pose = { x: 0.0, y: -0.82, z: -0.58, rx: -1.35, ry: 0.0, rz: 0.0, headTwist: Math.PI };
      const skyLaunch: Pose = { x: -0.06, y: -0.06, z: -0.84, rx: 0.42, ry: 0.18, rz: 0.16, headTwist: Math.PI };

      if (p < 0.17) return lerpPose(idle, toeWind, easeOut(seg(0, 0.17)));
      if (p < 0.25) return lerpPose(toeWind, toeContact, snapSlam(seg(0.17, 0.25)));
      if (p < 0.34) {
        const cur = lerpPose(toeContact, toeCrush, easeOut(seg(0.25, 0.34)));
        cur.x += Math.sin(p * 300) * 0.008;
        return cur;
      }
      if (p < 0.59) {
        const cur = lerpPose(toeCrush, lowScoop, easeInOut(seg(0.34, 0.56)));
        cur.headTwist = Math.PI * Math.min(1, seg(0.34, 0.50));
        return cur;
      }
      if (p < 0.68) return lerpPose(lowScoop, chinContact, snapSlam(seg(0.59, 0.68)));
      if (p < 0.80) {
        const cur = lerpPose(chinContact, skyLaunch, easeOut(seg(0.68, 0.78)));
        cur.z -= Math.sin(seg(0.68, 0.78) * Math.PI) * 0.18;
        return cur;
      }
      return lerpPose(skyLaunch, idle, easeInOut(seg(0.80, 1.0)));
    }

    // 3. 頭部處決（HEAD）：右側橫劈實擊太陽穴 → 高舉重錘 → 錘面直砸壓碎頭顱貼地
    if (type === 'HEAD') {
      const rightWind: Pose = { x: 0.94, y: -0.34, z: -0.34, rx: -1.24, ry: -1.48, rz: -0.26, headTwist: Math.PI * 0.5 };
      const headHit: Pose = { x: 0.48, y: -0.34, z: -0.68, rx: -1.46, ry: 0.14, rz: 0.12, headTwist: Math.PI * 0.5 };
      const leftFollow: Pose = { x: -0.62, y: -0.58, z: -0.56, rx: -1.52, ry: 1.24, rz: 0.36, headTwist: Math.PI * 0.5 };
      const overheadApex: Pose = { x: 0.04, y: -0.14, z: -0.84, rx: 0.92, ry: 0.0, rz: 0.02, headTwist: 0 };
      const skullContact: Pose = { x: 0.0, y: -0.24, z: -0.66, rx: -1.62, ry: 0.0, rz: 0.0, headTwist: 0 };
      const skullFlatten: Pose = { x: 0.0, y: -0.40, z: -0.88, rx: -1.82, ry: 0.0, rz: 0.0, headTwist: 0 };

      if (p < 0.17) return lerpPose(idle, rightWind, easeOut(seg(0, 0.17)));
      if (p < 0.25) return lerpPose(rightWind, headHit, snapWhip(seg(0.17, 0.25)));
      if (p < 0.35) return lerpPose(headHit, leftFollow, easeOut(seg(0.25, 0.35)));
      if (p < 0.61) {
        const cur = lerpPose(leftFollow, overheadApex, easeInOut(seg(0.35, 0.56)));
        if (p > 0.52) cur.x += Math.sin(p * 260) * 0.008;
        return cur;
      }
      if (p < 0.70) return lerpPose(overheadApex, skullContact, snapSlam(seg(0.61, 0.70)));
      if (p < 0.85) {
        const cur = lerpPose(skullContact, skullFlatten, easeOut(seg(0.70, 0.80)));
        cur.x += Math.sin(p * 330) * 0.011;
        cur.y += Math.cos(p * 290) * 0.008;
        return cur;
      }
      return lerpPose(skullFlatten, idle, easeInOut(seg(0.85, 1.0)));
    }

    // 4. 背部處決（BACK）：砸斷後膝蓋令趴地 → 右側全壘打蓄滿 → 錘面實貼背脊轟飛出場
    if (type === 'BACK') {
      const kneeWind: Pose = { x: 0.22, y: -0.22, z: -0.82, rx: 0.52, ry: -0.1, rz: -0.12, headTwist: 0 };
      const kneeContact: Pose = { x: 0.0, y: -0.34, z: -0.84, rx: -1.62, ry: 0.0, rz: 0.0, headTwist: 0 };
      const homerunBack: Pose = { x: 0.96, y: -0.62, z: -0.34, rx: -1.36, ry: -1.68, rz: -0.16, headTwist: Math.PI * 0.5 };
      const homerunContact: Pose = { x: 0.42, y: -0.60, z: -0.78, rx: -1.52, ry: 0.14, rz: 0.04, headTwist: Math.PI * 0.5 };
      const homerunFollow: Pose = { x: -0.94, y: -0.48, z: -0.48, rx: -1.42, ry: 1.66, rz: 0.24, headTwist: Math.PI * 0.5 };

      if (p < 0.17) return lerpPose(idle, kneeWind, easeOut(seg(0, 0.17)));
      if (p < 0.25) return lerpPose(kneeWind, kneeContact, snapSlam(seg(0.17, 0.25)));
      if (p < 0.34) return kneeContact;
      if (p < 0.61) {
        const cur = lerpPose(kneeContact, homerunBack, easeInOut(seg(0.34, 0.56)));
        if (p > 0.52) cur.y += Math.sin(p * 260) * 0.008;
        return cur;
      }
      if (p < 0.70) return lerpPose(homerunBack, homerunContact, snapWhip(seg(0.61, 0.70)));
      if (p < 0.83) {
        const cur = lerpPose(homerunContact, homerunFollow, easeOut(seg(0.70, 0.80)));
        cur.z -= Math.sin(seg(0.70, 0.80) * Math.PI) * 0.24;
        return cur;
      }
      return lerpPose(homerunFollow, idle, easeInOut(seg(0.83, 1.0)));
    }

    // 5. 靠牆處決（WALL — 雙向牆面自動鏡像！wallSide = -1 牆在左由右砸左；wallSide = +1 牆在右由左砸右！）
    if (type === 'WALL') {
      const dir = wallSide === 1 ? -1 : 1; // +1 = 右往左砸向「左側牆」; -1 = 左往右砸向「右側牆」
      const pullWide: Pose = {
        x: dir * 0.90,
        y: -0.36,
        z: -0.32,
        rx: -1.32,
        ry: -dir * 1.52,
        rz: -dir * 0.16,
        headTwist: dir * Math.PI * 0.5,
      };
      const wallPin1: Pose = {
        x: dir * 0.36,
        y: -0.36,
        z: -0.58,
        rx: -1.46,
        ry: dir * 0.18,
        rz: 0.0,
        headTwist: dir * Math.PI * 0.5,
      };
      const wallChamber: Pose = {
        x: dir * 0.78,
        y: -0.35,
        z: -0.38,
        rx: -1.38,
        ry: -dir * 1.08,
        rz: -dir * 0.1,
        headTwist: dir * Math.PI * 0.5,
      };
      const wallCrush2: Pose = {
        x: dir * 0.28,
        y: -0.36,
        z: -0.68,
        rx: -1.48,
        ry: dir * 0.34,
        rz: 0.0,
        headTwist: dir * Math.PI * 0.5,
      };

      if (p < 0.23) return lerpPose(idle, pullWide, easeOut(seg(0, 0.23)));
      if (p < 0.32) return lerpPose(pullWide, wallPin1, snapWhip(seg(0.23, 0.32)));
      if (p < 0.42) {
        const cur = { ...wallPin1 };
        cur.x += Math.sin(p * 300) * 0.01;
        return cur;
      }
      if (p < 0.59) return lerpPose(wallPin1, wallChamber, easeInOut(seg(0.42, 0.56)));
      if (p < 0.68) return lerpPose(wallChamber, wallCrush2, snapWhip(seg(0.59, 0.68)));
      if (p < 0.84) {
        const cur = { ...wallCrush2 };
        cur.x += Math.sin(p * 340) * 0.012;
        cur.y += Math.cos(p * 290) * 0.008;
        return cur;
      }
      return lerpPose(wallCrush2, idle, easeInOut(seg(0.84, 1.0)));
    }

    // 6. 靠桌處決（TABLE）：重壓上桌 → 高舉重錘 → 錘面直砸碎頭
    const pressDown: Pose = { x: 0.14, y: -0.40, z: -0.78, rx: -1.46, ry: 0.04, rz: -0.06, headTwist: 0 };
    const tableApex: Pose = { x: 0.04, y: -0.14, z: -0.84, rx: 0.90, ry: 0.0, rz: 0.02, headTwist: 0 };
    const tableContact: Pose = { x: 0.0, y: -0.22, z: -0.68, rx: -1.60, ry: 0.0, rz: 0.0, headTwist: 0 };
    const tableCrush: Pose = { x: 0.0, y: -0.36, z: -0.84, rx: -1.80, ry: 0.0, rz: 0.0, headTwist: 0 };
    if (p < 0.26) return lerpPose(idle, pressDown, easeOut(seg(0, 0.26)));
    if (p < 0.61) return lerpPose(pressDown, tableApex, easeInOut(seg(0.26, 0.56)));
    if (p < 0.70) return lerpPose(tableApex, tableContact, snapSlam(seg(0.61, 0.70)));
    if (p < 0.85) {
      const cur = lerpPose(tableContact, tableCrush, easeOut(seg(0.70, 0.80)));
      cur.x += Math.sin(p * 320) * 0.01;
      return cur;
    }
    return lerpPose(tableCrush, idle, easeInOut(seg(0.85, 1.0)));
  }

  /**
   * 第 1 段：右往左 160° 爆發水平大橫掃
   * 專屬前景蓄力姿態（chargePose）：把金色雕花尖刺錘柄穩穩框在畫面右側視野內劇烈抖動，絕不消失出畫面
   */
  private computeWarhammerSweepPose(s: ViewModelState, idle: Pose, charge: number): Pose {
    const twist = Math.PI * 0.5;
    const chargePose: Pose = {
      x: 0.46 + charge * 0.1,
      y: -0.62 - charge * 0.07,
      z: -0.76 + charge * 0.08,
      rx: -0.52 - charge * 0.24,
      ry: -0.54 - charge * 0.26,
      rz: -0.68 - charge * 0.18,
      headTwist: twist * 0.65,
    };
    const windupEnd: Pose = {
      x: 0.76,
      y: -0.76,
      z: -0.56,
      rx: -1.32,
      ry: -1.38,
      rz: -0.24,
      headTwist: twist,
    };
    const activeEnd: Pose = {
      x: -0.92,
      y: -0.72,
      z: -0.48,
      rx: -1.48,
      ry: 1.52,
      rz: 0.28,
      headTwist: twist,
    };

    const startPose = charge > 0.05 ? lerpPose(chargePose, windupEnd, 0.35) : windupEnd;
    const sampleWhip = (t: number): Pose => {
      const whip = 1 - Math.pow(1 - t, 3.6);
      const cur = lerpPose(startPose, activeEnd, whip);
      const arc = Math.sin(whip * Math.PI);
      cur.y += arc * 0.3;
      cur.z -= arc * 0.28;
      cur.rx -= arc * 0.1;
      return cur;
    };

    return this.resolveStandardPhases(s, idle, chargePose, windupEnd, activeEnd, sampleWhip, 1, charge);
  }

  /** 第 2 / 4 段：45° 爆發斜下劈（蓄力時金色尖刺錘柄清楚斜架在視野前景蓄勢抖動） */
  private computeWarhammerDiagonalPose(
    s: ViewModelState,
    idle: Pose,
    startSide: 1 | -1,
    charge: number,
  ): Pose {
    const twist = startSide * 0.72;
    const chargePose: Pose = {
      x: startSide * (0.4 + charge * 0.06),
      y: -0.44 + charge * 0.04,
      z: -0.86 + charge * 0.04,
      rx: 0.14 + charge * 0.16,
      ry: -startSide * (0.48 + charge * 0.16),
      rz: -startSide * (0.64 + charge * 0.1),
      headTwist: twist,
    };
    const windupEnd: Pose = {
      x: startSide * 0.62,
      y: -0.42,
      z: -0.88,
      rx: 0.3,
      ry: -startSide * 0.76,
      rz: -startSide * 0.76,
      headTwist: twist,
    };
    const activeEnd: Pose = {
      x: -startSide * 0.74,
      y: -0.98,
      z: -0.72,
      rx: -1.68,
      ry: startSide * 1.04,
      rz: startSide * 0.76,
      headTwist: twist,
    };

    const startPose = charge > 0.05 ? chargePose : windupEnd;
    const sampleWhip = (t: number): Pose => {
      const whip = 1 - Math.pow(1 - t, 3.4);
      const cur = lerpPose(startPose, activeEnd, whip);
      cur.z -= Math.sin(whip * Math.PI) * 0.28;
      return cur;
    };

    return this.resolveStandardPhases(s, idle, chargePose, windupEnd, activeEnd, sampleWhip, startSide, charge);
  }

  /** 第 3 段：翻轉長柄 180° 反手爆發上挑（蓄力時翻轉的金色雕花柄與尖刺配重清楚呈現在右下方抖動） */
  private computeWarhammerFlipUppercutPose(s: ViewModelState, idle: Pose, charge: number): Pose {
    const chargePose: Pose = {
      x: 0.36 + charge * 0.06,
      y: -0.74 - charge * 0.08,
      z: -0.82 + charge * 0.04,
      rx: -1.32 - charge * 0.18,
      ry: -0.38 - charge * 0.12,
      rz: -0.48 - charge * 0.08,
      headTwist: Math.PI,
    };
    const windupEnd: Pose = {
      x: 0.44,
      y: -1.04,
      z: -0.64,
      rx: -1.88,
      ry: -0.58,
      rz: -0.54,
      headTwist: Math.PI,
    };
    const activeEnd: Pose = {
      x: -0.38,
      y: -0.26,
      z: -0.98,
      rx: -0.14,
      ry: 0.58,
      rz: 0.52,
      headTwist: Math.PI,
    };

    const startPose = charge > 0.05 ? chargePose : windupEnd;
    const sampleWhip = (t: number): Pose => {
      const surge = 1 - Math.pow(1 - t, 3.5);
      const cur = lerpPose(startPose, activeEnd, surge);
      cur.z -= Math.sin(surge * Math.PI) * 0.26;
      return cur;
    };

    const p = Math.max(0, Math.min(1, s.phaseProgress));

    if (s.meleePhase === 'CHARGING') {
      // 沉穩漸進後拉壓沉 ＋ 滿蓄時僅極微幅鍛鐵張力微震（杜絕誇張手抖）
      const pullT = Math.min(1, charge * 1.35);
      const ease = 1 - Math.pow(1 - pullT, 3);
      const cur = lerpPose(idle, chargePose, ease);
      cur.headTwist = Math.PI * Math.min(1, pullT * 1.15);
      const now = performance.now() * 0.001;
      cur.y += Math.sin(now * 2.6) * 0.004;
      if (charge > 0.65) {
        const micro = (charge - 0.65) * 0.0065;
        cur.x += Math.sin(now * 44) * micro;
        cur.y += Math.cos(now * 51) * micro * 0.7;
      }
      return cur;
    }

    if (s.meleePhase === 'WINDUP') {
      const ease = 1 - Math.pow(1 - p, 2.2);
      const cur = lerpPose(idle, windupEnd, ease);
      cur.headTwist = Math.PI * Math.min(1, p * 1.3);
      cur.y -= Math.sin(p * Math.PI) * 0.12;
      return cur;
    }

    if (s.meleePhase === 'ACTIVE') {
      return sampleWhip(p);
    }

    if (s.meleePhase === 'CLEAVE') {
      const depth = s.cleaveDepth ?? 0.6;
      const biteEnd = Math.min(1, s.impactActiveT + 0.16 + depth * 0.26);
      const contact = sampleWhip(s.impactActiveT);
      const sunk = sampleWhip(biteEnd);
      sunk.z -= depth * 0.16;
      sunk.y += depth * 0.06;
      if (p < 0.45) {
        const dtC = p / 0.45;
        const drag = 1 - Math.pow(1 - dtC, 1.45);
        const cur = lerpPose(contact, sunk, drag);
        cur.x += Math.sin(dtC * Math.PI * 3) * 0.014 * depth;
        return cur;
      }
      const rt = (p - 0.45) / 0.55;
      return lerpPose(sunk, idle, rt * rt * (3 - 2 * rt));
    }

    if (s.meleePhase === 'RECOIL') {
      const contact = sampleWhip(s.impactActiveT);
      const bounce: Pose = {
        ...contact,
        x: contact.x + 0.16,
        y: contact.y - 0.18,
        z: contact.z + 0.2,
        rx: contact.rx - 0.36,
      };
      if (p < 0.34) {
        const bt = p / 0.34;
        const vib = Math.sin(bt * Math.PI * 6) * 0.032 * (1 - bt);
        const cur = lerpPose(contact, bounce, 1 - Math.pow(1 - bt, 2));
        cur.x += vib;
        return cur;
      }
      const rt = (p - 0.34) / 0.66;
      return lerpPose(bounce, idle, rt * rt * (3 - 2 * rt));
    }

    const ease = p * p * (3 - 2 * p);
    return lerpPose(activeEnd, idle, ease);
  }

  private resolveStandardPhases(
    s: ViewModelState,
    idle: Pose,
    chargePose: Pose,
    windupEnd: Pose,
    activeEnd: Pose,
    sampleActive: (t: number) => Pose,
    dir: 1 | -1,
    charge: number,
  ): Pose {
    const p = Math.max(0, Math.min(1, s.phaseProgress));

    if (s.meleePhase === 'CHARGING') {
      // 沉穩蓄勢後拉：隨蓄力比例越拉越深，配慢速蓄勁呼吸起伏與極細微高張力微震，不產生誇張手抖
      const pullT = Math.min(1, charge * 1.35);
      const ease = 1 - Math.pow(1 - pullT, 3);
      const cur = lerpPose(idle, chargePose, ease);
      const now = performance.now() * 0.001;
      cur.y += Math.sin(now * 2.6) * 0.0045;
      cur.z += Math.sin(now * 2.6) * 0.003;
      if (charge > 0.65) {
        const micro = (charge - 0.65) * 0.0065;
        cur.x += Math.sin(now * 46) * micro;
        cur.y += Math.cos(now * 53) * micro * 0.7;
      }
      return cur;
    }

    if (s.meleePhase === 'WINDUP') {
      const ease = 1 - Math.pow(1 - p, 2.2);
      const cur = lerpPose(idle, windupEnd, ease);
      cur.y -= Math.sin(p * Math.PI) * 0.1;
      return cur;
    }

    if (s.meleePhase === 'ACTIVE') {
      return sampleActive(p);
    }

    if (s.meleePhase === 'CLEAVE') {
      // 擊中肉體×機械時的「沉重阻尼貫穿」：依部位決定砸入深淺（腿部最深、胸軀次之、手臂較淺），絕不像砸牆反彈！
      const depth = s.cleaveDepth ?? 0.6;
      const biteEnd = Math.min(1, s.impactActiveT + 0.15 + depth * 0.30);
      const contact = sampleActive(s.impactActiveT);
      const sunk = sampleActive(biteEnd);
      sunk.z -= depth * 0.18;
      sunk.y -= depth * 0.14;
      sunk.rx -= depth * 0.12;
      if (p < 0.46) {
        const bt = p / 0.46;
        // 黏稠阻尼減速貫穿（前半壓進去、後半沉重切穿）
        const drag = 1 - Math.pow(1 - bt, 1.45);
        const cur = lerpPose(contact, sunk, drag);
        const crunch = Math.sin(bt * Math.PI * 4) * 0.014 * (1 - bt);
        cur.y += crunch;
        cur.x -= dir * crunch * 0.8;
        return cur;
      }
      const rt = (p - 0.46) / 0.54;
      return lerpPose(sunk, idle, rt * rt * (3 - 2 * rt));
    }

    if (s.meleePhase === 'RECOIL') {
      const contact = sampleActive(s.impactActiveT);
      const bounce: Pose = {
        x: contact.x + dir * 0.25,
        y: contact.y - 0.08,
        z: contact.z + 0.22,
        rx: contact.rx + 0.18,
        ry: contact.ry - dir * 0.46,
        rz: contact.rz - dir * 0.16,
        headTwist: contact.headTwist,
      };
      if (p < 0.34) {
        const bt = p / 0.34;
        const vib = Math.sin(bt * Math.PI * 7) * 0.038 * (1 - bt);
        const cur = lerpPose(contact, bounce, 1 - Math.pow(1 - bt, 2));
        cur.x += vib;
        cur.ry += vib * 2.6;
        return cur;
      }
      const rt = (p - 0.34) / 0.66;
      return lerpPose(bounce, idle, rt * rt * (3 - 2 * rt));
    }

    if (p < 0.28) {
      const sink = 1 - Math.pow(1 - p / 0.28, 2);
      return {
        ...activeEnd,
        x: activeEnd.x - dir * 0.06 * sink,
        y: activeEnd.y - 0.24 * sink,
        rx: activeEnd.rx - 0.14 * sink,
      };
    }

    const liftStart: Pose = {
      ...activeEnd,
      x: activeEnd.x - dir * 0.06,
      y: activeEnd.y - 0.24,
      rx: activeEnd.rx - 0.14,
    };
    const liftT = (p - 0.28) / 0.72;
    return lerpPose(liftStart, idle, liftT * liftT * (3 - 2 * liftT));
  }

  /** 右鍵：雙手高舉過頭 → 極速震地衝擊波重砸 */
  private computeWarhammerHeavyPose(s: ViewModelState, idle: Pose): Pose {
    const preDip: Pose = {
      x: 0.3,
      y: -0.94,
      z: -0.78,
      rx: -0.35,
      ry: 0.08,
      rz: -0.18,
      headTwist: 0,
    };
    const overheadPeak: Pose = {
      x: 0.14,
      y: -0.54,
      z: -1.04,
      rx: 0.52,
      ry: 0.04,
      rz: 0.06,
      headTwist: 0,
    };
    const slamBottom: Pose = {
      x: 0.02,
      y: -0.86,
      z: -0.82,
      rx: -1.66,
      ry: 0.0,
      rz: 0.0,
      headTwist: 0,
    };

    const p = Math.max(0, Math.min(1, s.phaseProgress));

    if (s.meleePhase === 'WINDUP') {
      if (p < 0.22) return lerpPose(idle, preDip, p / 0.22);
      const liftT = (p - 0.22) / 0.78;
      const cur = lerpPose(preDip, overheadPeak, 1 - Math.pow(1 - liftT, 2.2));
      if (p > 0.7) {
        const tension = (p - 0.7) / 0.3;
        cur.x += Math.sin(p * 58) * 0.018 * tension;
        cur.y += Math.cos(p * 48) * 0.014 * tension;
      }
      return cur;
    }

    if (s.meleePhase === 'ACTIVE') {
      const fall = 1 - Math.pow(1 - p, 3.2);
      const cur = lerpPose(overheadPeak, slamBottom, fall);
      cur.z -= Math.sin(p * Math.PI) * 0.22;
      return cur;
    }

    if (s.meleePhase === 'CLEAVE') {
      const depth = s.cleaveDepth ?? 0.8;
      const contact = lerpPose(overheadPeak, slamBottom, s.impactActiveT);
      const sunk: Pose = {
        ...slamBottom,
        y: slamBottom.y - 0.14 * depth,
        z: slamBottom.z - 0.16 * depth,
        rx: slamBottom.rx - 0.16 * depth,
      };
      if (p < 0.42) return lerpPose(contact, sunk, 1 - Math.pow(1 - p / 0.42, 1.6));
      const rt = (p - 0.42) / 0.58;
      return lerpPose(sunk, idle, rt * rt * (3 - 2 * rt));
    }

    if (s.meleePhase === 'RECOIL') {
      const contact = lerpPose(overheadPeak, slamBottom, s.impactActiveT);
      const rebound: Pose = {
        ...contact,
        y: contact.y + 0.22,
        z: contact.z + 0.2,
        rx: contact.rx + 0.45,
      };
      if (p < 0.35) return lerpPose(contact, rebound, p / 0.35);
      return lerpPose(rebound, idle, (p - 0.35) / 0.65);
    }

    if (p < 0.28) {
      const settle = p / 0.28;
      const cur = { ...slamBottom };
      cur.y -= Math.sin(settle * Math.PI) * 0.09;
      cur.rx -= Math.sin(settle * Math.PI) * 0.1;
      return cur;
    }

    const liftT = (p - 0.28) / 0.72;
    return lerpPose(slamBottom, idle, liftT * liftT * (3 - 2 * liftT));
  }

  private computeAxePose(s: ViewModelState, bobX: number, bobY: number, charge: number): Pose {
    const idle: Pose = {
      x: 0.44 + bobX,
      y: -0.4 - bobY - (s.isSliding ? 0.08 : 0),
      z: -0.64,
      rx: 0.1,
      ry: -0.18,
      rz: 0.12,
      headTwist: 0,
    };

    if (s.isExecuting && s.execType) {
      const p = Math.max(0, Math.min(1, s.execProgress ?? 0));
      const chop1: Pose = { x: -0.25, y: -0.58, z: -0.82, rx: -1.15, ry: 0.55, rz: -0.7, headTwist: 0 };
      const high: Pose = { x: 0.24, y: 0.12, z: -0.74, rx: 0.85, ry: -0.15, rz: 0.2, headTwist: 0 };
      const finish: Pose = { x: -0.12, y: -0.72, z: -0.86, rx: -1.62, ry: 0.2, rz: -0.25, headTwist: 0 };
      if (p < 0.28) return lerpPose(idle, chop1, p / 0.28);
      if (p < 0.64) return lerpPose(chop1, high, (p - 0.28) / 0.36);
      if (p < 0.78) return lerpPose(high, finish, (p - 0.64) / 0.14);
      return lerpPose(finish, idle, Math.min(1, (p - 0.78) / 0.22));
    }

    if (s.meleePhase === 'IDLE') return idle;

    const isHeavy = s.attackKind === 'heavy';
    const isUppercut = s.swingPattern === 'FLIP_UPPERCUT';
    const dir = s.swingPattern === 'DIAG_DOWN_L2R' ? -1 : 1;

    const windupEnd: Pose = isHeavy
      ? { x: 0.26, y: -0.02, z: -0.72, rx: 0.72, ry: -0.1, rz: 0.18, headTwist: 0 }
      : isUppercut
        ? { x: 0.38, y: -0.64 - charge * 0.06, z: -0.64, rx: -1.15, ry: -0.32, rz: -0.32, headTwist: 0 }
        : {
            x: (0.48 + charge * 0.06) * dir,
            y: -0.18 + charge * 0.05,
            z: -0.64 + charge * 0.04,
            rx: 0.44 + charge * 0.18,
            ry: -0.42 * dir,
            rz: 0.44 * dir,
            headTwist: 0,
          };

    const activeEnd: Pose = isHeavy
      ? { x: -0.06, y: -0.7, z: -0.82, rx: -1.52, ry: 0.12, rz: -0.22, headTwist: 0 }
      : isUppercut
        ? { x: -0.2, y: 0.1, z: -0.82, rx: 0.56, ry: 0.48, rz: 0.44, headTwist: 0 }
        : { x: -0.32 * dir, y: -0.58, z: -0.78, rx: -1.06, ry: 0.62 * dir, rz: -0.72 * dir, headTwist: 0 };

    const p = Math.max(0, Math.min(1, s.phaseProgress));

    if (s.meleePhase === 'CHARGING') {
      const pullT = Math.min(1, charge * 1.4);
      const cur = lerpPose(idle, windupEnd, 1 - Math.pow(1 - pullT, 3));
      const now = performance.now() * 0.001;
      if (charge > 0.65) {
        const micro = (charge - 0.65) * 0.005;
        cur.x += Math.sin(now * 45) * micro;
      }
      return cur;
    }

    if (s.meleePhase === 'WINDUP') return lerpPose(idle, windupEnd, p);
    if (s.meleePhase === 'ACTIVE') return lerpPose(windupEnd, activeEnd, 1 - Math.pow(1 - p, 3.4));
    if (s.meleePhase === 'CLEAVE') {
      const depth = s.cleaveDepth ?? 0.6;
      const biteEnd = Math.min(1, s.impactActiveT + 0.18 + depth * 0.25);
      const contact = lerpPose(windupEnd, activeEnd, s.impactActiveT);
      const sunk = lerpPose(windupEnd, activeEnd, biteEnd);
      sunk.z -= depth * 0.12;
      sunk.y -= depth * 0.08;
      if (p < 0.42) return lerpPose(contact, sunk, p / 0.42);
      return lerpPose(sunk, idle, (p - 0.42) / 0.58);
    }
    if (s.meleePhase === 'RECOIL') {
      const contact = lerpPose(windupEnd, activeEnd, s.impactActiveT);
      const back = lerpPose(contact, windupEnd, 0.32);
      return p < 0.35 ? lerpPose(contact, back, p / 0.35) : lerpPose(back, idle, (p - 0.35) / 0.65);
    }
    return lerpPose(activeEnd, idle, p);
  }

  private updateLeftHandMagic(s: ViewModelState, bobX: number, bobY: number): boolean {
    const isActivelySwinging =
      s.meleePhase === 'WINDUP' ||
      s.meleePhase === 'ACTIVE' ||
      s.meleePhase === 'CLEAVE' ||
      s.meleePhase === 'RECOIL' ||
      s.meleePhase === 'RECOVERY';
    const suppressedByTwoHand =
      s.isHoldingProp ||
      s.isExecuting ||
      (s.weaponId === 'warhammer' && !s.isWeaponThrown && isActivelySwinging);

    const anySlotActive = s.boltSlotsActive.some(Boolean);
    const channeling = Boolean(s.isLightningChanneling);
    const hasActiveLeftVisual =
      anySlotActive ||
      s.snapAnimProgress > 0 ||
      s.lightningFlash > 0 ||
      channeling ||
      s.activeSpell === 'chain_lightning';

    const engaged = !suppressedByTwoHand && hasActiveLeftVisual;
    const targetVis = engaged ? 1 : 0;
    const rate = targetVis > this.leftMagicVisibility ? 16 : 26;
    this.leftMagicVisibility += (targetVis - this.leftMagicVisibility) * Math.min(1, rate * s.dt);

    if (this.leftMagicVisibility < 0.03) {
      this.leftHandRig.visible = false;
      return engaged;
    }

    this.leftHandRig.visible = true;
    const dropOffset = (1 - this.leftMagicVisibility) * -0.45;
    const snapKick = s.snapAnimProgress > 0 ? Math.sin(s.snapAnimProgress * Math.PI) * 0.14 : 0;
    const chanShakeX = channeling ? (Math.random() - 0.5) * 0.022 : 0;
    const chanShakeY = channeling ? (Math.random() - 0.5) * 0.022 : 0;
    const chanForward = channeling ? -0.1 : 0;

    this.leftHandRig.position.set(
      -0.54 - bobX * 0.8 + chanShakeX,
      -0.37 - bobY + dropOffset + snapKick + chanShakeY + (channeling ? 0.05 : 0),
      -0.66 - snapKick * 0.55 + chanForward,
    );
    this.leftHandRig.rotation.set(
      0.14 + snapKick * 2.1 + (channeling ? 0.2 : 0),
      0.2,
      -0.16 + snapKick * 1.3,
    );

    const tNow = performance.now() * 0.004;
    const gemTier = s.geminiStarTier ?? 0;

    for (let i = 0; i < FLOATING_BOLT_SLOTS.length; i++) {
      const slot = FLOATING_BOLT_SLOTS[i];
      const baseMesh = this.boltSlotGroups[i];
      const gemMesh = this.boltSlotGeminiGroups[i];
      const active = Boolean(s.boltSlotsActive[i]);

      const targetScale = active ? 1 : 0;
      const scaleRate = active ? 14 : 26;
      this.boltSlotScales[i] += (targetScale - this.boltSlotScales[i]) * Math.min(1, scaleRate * s.dt);

      if (this.boltSlotScales[i] < 0.03) {
        baseMesh.visible = false;
        gemMesh.visible = false;
        continue;
      }

      const useGemini =
        slot.shape === 'gemini_star' || gemTier >= 2 || (gemTier === 1 && i % 2 === 0);
      const mesh = useGemini ? gemMesh : baseMesh;
      const hiddenMesh = useGemini ? baseMesh : gemMesh;
      hiddenMesh.visible = false;
      mesh.visible = true;

      const scaleBoost = useGemini && gemTier > 0 ? 1.18 : 1.0;
      mesh.scale.setScalar(this.boltSlotScales[i] * scaleBoost);

      const hoverY = Math.sin(tNow * 1.15 + slot.bobPhase) * 0.022;
      const hoverX = Math.cos(tNow * 0.85 + slot.bobPhase) * 0.014;
      const spread = 0.65 + 0.35 * this.boltSlotScales[i];

      mesh.position.set(
        slot.offsetX * spread + hoverX,
        slot.offsetY * spread + hoverY,
        slot.offsetZ,
      );
      mesh.rotation.set(
        Math.sin(tNow + slot.bobPhase) * 0.18,
        Math.cos(tNow * 0.7 + slot.bobPhase) * 0.2,
        tNow * (i % 2 === 0 ? 2.1 : -2.1) + slot.bobPhase,
      );
    }

    // 蜉蝣遺物毒／冰升級掌心元素環
    const showBoltAura =
      s.activeSpell === 'snap_bolts' && (anySlotActive || s.snapAnimProgress > 0) &&
      (Boolean(s.boltVenomActive) || Boolean(s.boltFrostActive) || gemTier > 0);
    this.palmAuraRing.visible = showBoltAura;
    if (showBoltAura) {
      if (gemTier >= 2) this.palmAuraMat.color.setHex(0xc084fc);
      else if (s.boltVenomActive && s.boltFrostActive) this.palmAuraMat.color.setHex(0x2dd4bf);
      else if (s.boltVenomActive) this.palmAuraMat.color.setHex(0x4ade80);
      else this.palmAuraMat.color.setHex(0x7dd3fc);
      this.palmAuraRing.rotation.z = tNow * 2.5;
      this.palmAuraRing.rotation.x = Math.sin(tNow) * 0.4;
    }

    // 雷霆擊：華麗電弧纏繞整個壯碩左手前臂！
    const showLightning = s.activeSpell === 'chain_lightning' || s.lightningFlash > 0.01 || channeling;
    this.lightningCore.visible = showLightning;
    this.armLightningGroup.visible = showLightning;

    if (showLightning) {
      const tier = s.voltVisualTier ?? 0;
      const intensity = channeling ? 1.55 : 0.88 + s.lightningFlash * 0.85;
      const coreColor = tier >= 2 ? 0xd8b4fe : tier === 1 ? 0xfef08a : 0x7dd3fc;
      this.lightningCoreMat.color.setHex(coreColor);
      this.lightningCore.scale.setScalar(intensity + Math.sin(tNow * 6) * 0.12);
      this.lightningCore.rotation.x += s.dt * (channeling ? 18 : 8);
      this.lightningCore.rotation.y += s.dt * (channeling ? 22 : 10);

      // 每 0.035s 刷新一次纏繞在手臂上的鋸齒閃電螺旋折線，展現狂暴高壓電流感
      this.arcJitterAccum += s.dt;
      const activeArcCount = channeling ? 4 : tier === 2 ? 4 : tier === 1 ? 3 : 2;
      if (this.arcJitterAccum >= 0.032) {
        this.arcJitterAccum = 0;
        for (let i = 0; i < this.armLightningLines.length; i++) {
          const line = this.armLightningLines[i];
          line.visible = i < activeArcCount;
          if (!line.visible) continue;

          const mat = line.material as THREE.LineBasicMaterial;
          if (tier >= 2) {
            mat.color.setHex(i % 2 === 0 ? 0xe879f9 : 0xfef08a);
          } else if (tier === 1) {
            mat.color.setHex(i % 2 === 0 ? 0x38bdf8 : 0xfde047);
          } else {
            mat.color.setHex(i === 0 ? 0x7dd3fc : 0xe0f2fe);
          }

          const posAttr = line.geometry.getAttribute('position') as THREE.BufferAttribute;
          const basePhase = tNow * 3.8 + i * (Math.PI * 0.5);
          const jitterAmp = channeling ? 0.052 : 0.026 + tier * 0.008;
          for (let sIdx = 0; sIdx < 14; sIdx++) {
            const u = sIdx / 13; // 0 = 手肘後方, 1 = 掌心電核前方
            const armX = -0.1 + u * 0.13;
            const armY = -0.17 + u * 0.27;
            const armZ = 0.72 - u * 0.84;
            const spiralAngle = basePhase + u * Math.PI * 3.4;
            const radius = (0.125 - u * 0.03) * (channeling ? 1.24 : 1.0);
            const px = armX + Math.cos(spiralAngle) * radius + (Math.random() - 0.5) * jitterAmp;
            const py = armY + Math.sin(spiralAngle) * radius + (Math.random() - 0.5) * jitterAmp;
            const pz = armZ + (Math.random() - 0.5) * jitterAmp;
            posAttr.setXYZ(sIdx, px, py, pz);
          }
          posAttr.needsUpdate = true;
        }
      }

      for (let r = 0; r < this.armLightningRings.length; r++) {
        const ring = this.armLightningRings[r];
        ring.visible = tier >= 1 || channeling;
        if (ring.visible) {
          ring.rotation.z = tNow * (r === 0 ? 5.5 : -6.5);
          const rScale = (channeling ? 1.28 : 1.0) + Math.sin(tNow * 8 + r) * 0.08;
          ring.scale.setScalar(rScale);
          (ring.material as THREE.MeshBasicMaterial).color.setHex(
            tier >= 2 ? (r === 0 ? 0xc084fc : 0xfef08a) : r === 0 ? 0x38bdf8 : 0xfde047,
          );
        }
      }
    }

    return engaged;
  }

  /**
   * 精細化大尺寸實握裝甲護手拳掌（專責貼死於武器皮革握把上，並提供 wristSocket 讓雙骨 IK 前臂無縫接合！）
   */
  private createGauntletFist(isRight: boolean): { hand: THREE.Group; wristSocket: THREE.Object3D } {
    const hand = new THREE.Group();
    const gloveMat = new THREE.MeshLambertMaterial({ color: 0x262d38 });
    const fingerArmorMat = new THREE.MeshLambertMaterial({ color: 0x5c6b80 });
    const plateMat = new THREE.MeshLambertMaterial({ color: 0x2d3748 });
    const goldTrimMat = new THREE.MeshLambertMaterial({ color: 0xc99c3e });

    const side = isRight ? 1 : -1;

    // 寬厚實握拳掌（掌心包覆握把外側／後側，掌背鑲嵌鍛金紋板）
    const palmCore = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.185, 0.145), gloveMat);
    palmCore.position.set(side * 0.068, 0, 0.032);
    const dorsalPlate = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.165, 0.142), plateMat);
    dorsalPlate.position.set(side * 0.125, 0.005, 0.035);
    const dorsalGold = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.135, 0.092), goldTrimMat);
    dorsalGold.position.set(side * 0.142, 0.005, 0.035);

    // 四根獨立裝甲指節（沿 Y 軸排開，正面與內側確實包緊長柄）
    const fingerHeights = [0.064, 0.022, -0.022, -0.064];
    for (let f = 0; f < 4; f++) {
      const fy = fingerHeights[f];
      const fFront = new THREE.Mesh(new THREE.BoxGeometry(0.142, 0.036, 0.056), fingerArmorMat);
      fFront.position.set(side * 0.005, fy, -0.062);
      const fWrap = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.035, 0.105), gloveMat);
      fWrap.position.set(-side * 0.056, fy, -0.02);
      const fKnuckle = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.032, 0.042), plateMat);
      fKnuckle.position.set(side * 0.072, fy, -0.052);
      hand.add(fFront, fWrap, fKnuckle);
    }

    // 大拇指反扣鎖緊於食指上方
    const thumbBase = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.066, 0.088), gloveMat);
    thumbBase.position.set(side * 0.045, 0.082, -0.01);
    const thumbTip = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.052, 0.054), fingerArmorMat);
    thumbTip.position.set(-side * 0.01, 0.095, -0.052);
    thumbTip.rotation.z = side * 0.18;

    const wristSocket = new THREE.Object3D();
    wristSocket.position.set(side * 0.072, -0.02, 0.088);

    hand.add(palmCore, dorsalPlate, dorsalGold, thumbBase, thumbTip, wristSocket);
    return { hand, wristSocket };
  }

  private createFloatingBoltMesh(shape: BoltShape, color: number): THREE.Group {
    const g = new THREE.Group();
    const mat = new THREE.MeshBasicMaterial({ color });
    const coreMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe });

    switch (shape) {
      case 'needle': {
        const tip = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.13, 4), mat);
        tip.rotation.x = -Math.PI * 0.5;
        tip.position.z = -0.05;
        const tail = new THREE.Mesh(new THREE.ConeGeometry(0.014, 0.07, 4), coreMat);
        tail.rotation.x = Math.PI * 0.5;
        tail.position.z = 0.04;
        g.add(tip, tail);
        break;
      }
      case 'prism': {
        const body = new THREE.Mesh(new THREE.OctahedronGeometry(0.036, 0), mat);
        body.scale.set(0.65, 0.65, 1.85);
        const halo = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.046, 0),
          new THREE.MeshBasicMaterial({ color: 0xe0f2fe, wireframe: true }),
        );
        g.add(body, halo);
        break;
      }
      case 'ring_dart': {
        const dart = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.12, 5), coreMat);
        dart.rotation.x = -Math.PI * 0.5;
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.008, 5, 10), mat);
        ring.rotation.y = 0.35;
        g.add(dart, ring);
        break;
      }
      case 'spear': {
        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.018, 0.15, 5), mat);
        shaft.rotation.x = Math.PI * 0.5;
        const fin = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.01, 0.035), coreMat);
        fin.position.z = 0.02;
        g.add(shaft, fin);
        break;
      }
      case 'star_lance': {
        const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.032, 0), coreMat);
        const wing1 = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.012, 0.016), mat);
        const wing2 = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.095, 0.016), mat);
        g.add(core, wing1, wing2);
        break;
      }
      case 'gemini_star': {
        // 雙子四芒星（Gemini 造型：四向尖銳星芒 ＋ 內核發光星鑽 ＋ 傾斜星環）
        const gemOuterMat = new THREE.MeshBasicMaterial({ color: 0x818cf8 });
        const gemInnerMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
        const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.028, 0), gemInnerMat);
        const rayGeo = new THREE.ConeGeometry(0.016, 0.072, 4);
        const rays: [number, number, number, number, number][] = [
          [0, 0.042, 0, 0, 0],
          [0, -0.042, 0, Math.PI, 0],
          [0.042, 0, 0, 0, -Math.PI * 0.5],
          [-0.042, 0, 0, 0, Math.PI * 0.5],
        ];
        for (const [rx, ry, rz, rotX, rotZ] of rays) {
          const cone = new THREE.Mesh(rayGeo, gemOuterMat);
          cone.position.set(rx, ry, rz);
          cone.rotation.set(rotX, 0, rotZ);
          g.add(cone);
        }
        const halo = new THREE.Mesh(
          new THREE.TorusGeometry(0.046, 0.0045, 5, 12),
          new THREE.MeshBasicMaterial({ color: 0x38bdf8 }),
        );
        halo.rotation.x = 0.65;
        halo.rotation.y = 0.45;
        g.add(core, halo);
        break;
      }
    }

    return g;
  }

  /**
   * 華麗鍛造版「加長雙手長柄戰錘」（全長 2.04m，雙手寬距 0.68m 實握）：
   * 金色雕花束環、柄身四向尖刺護套、加厚鍛鋼重錘頭與尾錘配重
   */
  private createWarhammerMesh(): {
    root: THREE.Group;
    weaponBody: THREE.Group;
    leftGripHand: THREE.Group;
    rightWrist: THREE.Object3D;
    leftWrist: THREE.Object3D;
    chargeMat: THREE.MeshLambertMaterial;
  } {
    const root = new THREE.Group();
    const weaponBody = new THREE.Group();

    const shaftMat = new THREE.MeshLambertMaterial({ color: 0x3a2214 });
    const gripMat = new THREE.MeshLambertMaterial({ color: 0x1b1512 });
    const steelMat = new THREE.MeshLambertMaterial({ color: 0x94a3b8 });
    const darkSteelMat = new THREE.MeshLambertMaterial({ color: 0x2d3748 });
    const chargeMat = new THREE.MeshLambertMaterial({ color: 0xd4a437 });
    const goldBrightMat = new THREE.MeshLambertMaterial({ color: 0xeab308 });

    // 1. 加長胡桃木雙手長柄（2.04m：由 y = -0.82 延伸至 y = +1.22）
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.041, 2.04, 8), shaftMat);
    shaft.position.set(0, 0.2, 0);
    weaponBody.add(shaft);

    // 2. 寬距雙手皮革纏帶握把（左手下握 y = -0.34，右手上握 y = +0.34，距 0.68m 真雙手架勢）
    const gripLower = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.3, 8), gripMat);
    gripLower.position.set(0, -0.34, 0);
    const gripUpper = new THREE.Mesh(new THREE.CylinderGeometry(0.043, 0.043, 0.3, 8), gripMat);
    gripUpper.position.set(0, 0.34, 0);
    weaponBody.add(gripLower, gripUpper);

    // 3. 金色雕花束環 ＋ 菱形浮雕 ＋ 環狀放射尖刺
    const addFiligreeSpikeRing = (yPos: number, ringRadius: number, spikeLen: number, count: number): void => {
      const band = new THREE.Mesh(new THREE.CylinderGeometry(ringRadius, ringRadius * 1.04, 0.072, 8), chargeMat);
      band.position.set(0, yPos, 0);
      weaponBody.add(band);

      const trimTop = new THREE.Mesh(new THREE.TorusGeometry(ringRadius * 1.03, 0.012, 5, 10), goldBrightMat);
      trimTop.rotation.x = Math.PI * 0.5;
      trimTop.position.set(0, yPos + 0.036, 0);
      const trimBot = trimTop.clone();
      trimBot.position.set(0, yPos - 0.036, 0);
      weaponBody.add(trimTop, trimBot);

      const spikeGeo = new THREE.ConeGeometry(0.019, spikeLen, 4);
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2 + Math.PI * 0.25;
        const sp = new THREE.Mesh(spikeGeo, chargeMat);
        sp.position.set(Math.cos(a) * (ringRadius + spikeLen * 0.38), yPos, Math.sin(a) * (ringRadius + spikeLen * 0.38));
        sp.rotation.z = -Math.PI * 0.5;
        sp.rotation.y = -a;
        weaponBody.add(sp);
      }
    };

    addFiligreeSpikeRing(-0.14, 0.048, 0.068, 4);
    addFiligreeSpikeRing(0.08, 0.05, 0.088, 4);
    addFiligreeSpikeRing(0.62, 0.052, 0.098, 6);
    addFiligreeSpikeRing(0.88, 0.056, 0.11, 4);

    const diamondGeo = new THREE.OctahedronGeometry(0.028, 0);
    for (const yD of [-0.03, 0.18, 0.52, 0.75]) {
      for (let side = 0; side < 4; side++) {
        const a = (side * Math.PI) / 2;
        const gem = new THREE.Mesh(diamondGeo, goldBrightMat);
        gem.scale.set(0.55, 1.35, 0.55);
        gem.position.set(Math.cos(a) * 0.043, yD, Math.sin(a) * 0.043);
        weaponBody.add(gem);
      }
    }

    // 4. 加長柄底金色雕花尖刺尾錘（Pommel）
    const pommelCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.044, 0.14, 6), chargeMat);
    pommelCrown.position.set(0, -0.78, 0);
    const pommelSpike = new THREE.Mesh(new THREE.ConeGeometry(0.038, 0.18, 4), goldBrightMat);
    pommelSpike.rotation.x = Math.PI;
    pommelSpike.position.set(0, -0.92, 0);
    weaponBody.add(pommelCrown, pommelSpike);
    addFiligreeSpikeRing(-0.78, 0.058, 0.078, 4);

    // 5. 錘頸鐵甲護套 ＋ 厚重鍛鋼雙手戰錘頭（位於 y = 1.18，視覺份量更足）
    const collar = new THREE.Mesh(new THREE.BoxGeometry(0.125, 0.38, 0.125), darkSteelMat);
    collar.position.set(0, 1.08, 0);
    const headBody = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.26, 0.38), steelMat);
    headBody.position.set(0, 1.18, -0.17);
    const impactPlate = new THREE.Mesh(new THREE.BoxGeometry(0.29, 0.3, 0.072), chargeMat);
    impactPlate.position.set(0, 1.18, -0.37);
    const flange = new THREE.Mesh(new THREE.BoxGeometry(0.31, 0.082, 0.19), chargeMat);
    flange.position.set(0, 1.18, -0.22);
    const crestBar = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.3, 0.2), goldBrightMat);
    crestBar.position.set(0, 1.18, -0.2);
    weaponBody.add(collar, headBody, impactPlate, flange, crestBar);

    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.082, 0.38, 4), steelMat);
    beak.rotation.x = Math.PI * 0.56;
    beak.position.set(0, 1.16, 0.24);
    const topSpike = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.34, 4), chargeMat);
    topSpike.position.set(0, 1.48, 0);
    weaponBody.add(beak, topSpike);

    // 6. 大尺寸雙手實握拳掌（掛在握把上，由相機空間雙骨 IK 手臂無縫接上兩側手腕！）
    const rightFist = this.createGauntletFist(true);
    rightFist.hand.position.set(0.01, 0.28, 0.01);
    const leftFist = this.createGauntletFist(false);
    leftFist.hand.position.set(-0.01, -0.34, 0.01);

    root.add(weaponBody, rightFist.hand, leftFist.hand);
    return {
      root,
      weaponBody,
      leftGripHand: leftFist.hand,
      rightWrist: rightFist.wristSocket,
      leftWrist: leftFist.wristSocket,
      chargeMat,
    };
  }

  private createAxeMesh(): {
    group: THREE.Group;
    rightWrist: THREE.Object3D;
    chargeMat: THREE.MeshLambertMaterial;
  } {
    const g = new THREE.Group();
    const woodMat = new THREE.MeshLambertMaterial({ color: 0x633c20 });
    const bladeMat = new THREE.MeshLambertMaterial({ color: 0x9aa6b5 });
    const chargeMat = new THREE.MeshLambertMaterial({ color: 0xdbeafe });

    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 0.72, 7), woodMat);
    handle.position.set(0, 0.16, 0);
    g.add(handle);

    const rightFist = this.createGauntletFist(true);
    rightFist.hand.scale.setScalar(0.86);
    rightFist.hand.position.set(0.01, -0.02, 0.01);
    g.add(rightFist.hand);

    const headBase = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.15, 0.15), bladeMat);
    headBase.position.set(0, 0.44, -0.04);
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.28, 0.2), bladeMat);
    blade.position.set(0, 0.43, -0.18);
    const edge = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.29, 0.05), chargeMat);
    edge.position.set(0, 0.43, -0.29);
    g.add(headBase, blade, edge);

    return { group: g, rightWrist: rightFist.wristSocket, chargeMat };
  }

  /** 場地一次性強力卡雙手演出（收回武器 → 雙手環抱彈幕／掌心搓黑洞／聚能前推） */
  private updateFieldCardCastPose(
    mode: 'embrace_barrage' | 'singularity_orb' | 'orbital_rail_lance' | 'zero_g_rupture',
    rawP: number,
  ): void {
    const p = Math.max(0, Math.min(1, rawP));
    const tNow = performance.now() * 0.012;
    this.cardCastRig.visible = true;
    this.cardCastRig.position.set(0, -0.26, -0.68);

    this.castEmbraceShells.visible = mode === 'embrace_barrage';
    this.castBlackHoleOrb.visible = mode === 'singularity_orb';
    this.castEnergyCore.visible = mode === 'orbital_rail_lance' || mode === 'zero_g_rupture';

    if (mode === 'embrace_barrage') {
      // 雙手從外側向胸前環抱凝聚一排高爆彈，接著猛然向前一劈推出齊射！
      const gather = Math.min(1, p / 0.55);
      const thrust = p > 0.55 ? (p - 0.55) / 0.45 : 0;
      const spreadX = 0.52 - gather * 0.22 + thrust * 0.28;
      const pushZ = -thrust * 0.32;
      this.castLeftHand.position.set(-spreadX, -0.05 + gather * 0.08, pushZ);
      this.castLeftHand.rotation.set(0.18, 0.55 * gather - 0.4 * thrust, -0.25);
      this.castRightHand.position.set(spreadX, -0.05 + gather * 0.08, pushZ);
      this.castRightHand.rotation.set(0.18, -0.55 * gather + 0.4 * thrust, 0.25);

      this.castEmbraceShells.position.set(0, 0.06, -0.14 - thrust * 0.85);
      this.castEmbraceShells.scale.setScalar(0.35 + gather * 0.75);
      this.castEmbraceShells.visible = p < 0.78;
    } else if (mode === 'singularity_orb') {
      // 雙掌於胸前高速揉搓壓縮微型黑洞，最後雙掌前推拋出！
      const roll = Math.min(1, p / 0.65);
      const throwT = p > 0.65 ? (p - 0.65) / 0.35 : 0;
      const rub = Math.sin(p * 38) * 0.045 * (1 - throwT);
      this.castLeftHand.position.set(-0.2 + rub, 0.02 + rub * 0.6, -0.06 - throwT * 0.32);
      this.castLeftHand.rotation.set(0.1, 0.72, -0.35);
      this.castRightHand.position.set(0.2 - rub, 0.02 - rub * 0.6, -0.06 - throwT * 0.32);
      this.castRightHand.rotation.set(0.1, -0.72, 0.35);

      this.castBlackHoleOrb.position.set(0, 0.05, -0.18 - throwT * 0.95);
      this.castBlackHoleOrb.scale.setScalar(0.3 + roll * 0.95);
      this.castBlackHoleOrb.rotation.y = tNow * 4.5;
      this.castBlackHoleOrb.rotation.z = tNow * 3.2;
      this.castBlackHoleOrb.visible = p < 0.82;
    } else {
      const chargeT = Math.min(1, p / 0.55);
      const fireT = p > 0.55 ? (p - 0.55) / 0.45 : 0;
      this.castEnergyCoreMat.color.setHex(mode === 'orbital_rail_lance' ? 0x38bdf8 : 0x2dd4bf);
      this.castLeftHand.position.set(-0.26, 0.04 + (mode === 'zero_g_rupture' ? fireT * 0.24 : 0), -0.08 - fireT * 0.25);
      this.castLeftHand.rotation.set(0.15 + fireT * 0.4, 0.5, -0.2);
      this.castRightHand.position.set(0.26, 0.04 + (mode === 'zero_g_rupture' ? fireT * 0.24 : 0), -0.08 - fireT * 0.25);
      this.castRightHand.rotation.set(0.15 + fireT * 0.4, -0.5, 0.2);

      this.castEnergyCore.position.set(0, 0.08, -0.22 - fireT * 0.4);
      this.castEnergyCore.scale.setScalar(0.35 + chargeT * 1.15);
      this.castEnergyCore.rotation.x = tNow * 5;
      this.castEnergyCore.rotation.y = tNow * 6;
    }
  }

  /** 場地強力卡限時變身：暗紅血刃死神巨鐮（無縫銜接弧刃＋左手跟隨左手施法自動收放） */
  private createReaperScytheMesh(): {
    root: THREE.Group;
    leftHand: THREE.Group;
    rightWrist: THREE.Object3D;
    leftWrist: THREE.Object3D;
  } {
    const root = new THREE.Group();
    const poleMat = new THREE.MeshLambertMaterial({ color: 0x1b1418 });
    const collarMat = new THREE.MeshLambertMaterial({ color: 0x3f2428 });
    const bladeMat = new THREE.MeshLambertMaterial({ color: 0x7f1d1d, emissive: 0x3b0808 });
    const edgeMat = new THREE.MeshBasicMaterial({ color: 0xff3b3b });
    const gemMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });

    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.036, 1.82, 8), poleMat);
    pole.position.set(0, 0.34, 0);
    const guard = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.052, 0.22, 7), collarMat);
    guard.position.set(0, 1.18, -0.02);
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.052, 0), gemMat);
    gem.position.set(0, 1.18, -0.09);

    // 三段緊密接合的彎月鐮刀本體＋貼合血紅發光刃口（徹底消除浮空脫節）
    const bladeGroup = new THREE.Group();
    bladeGroup.position.set(0, 1.18, -0.04);

    const seg1 = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.14, 0.36), bladeMat);
    seg1.position.set(0, 0.02, -0.18);
    seg1.rotation.x = 0.08;
    const edge1 = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.03, 0.36), edgeMat);
    edge1.position.set(0, -0.055, -0.18);
    edge1.rotation.x = 0.08;

    const seg2 = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.11, 0.34), bladeMat);
    seg2.position.set(0, -0.03, -0.49);
    seg2.rotation.x = -0.32;
    const edge2 = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.026, 0.34), edgeMat);
    edge2.position.set(0, -0.09, -0.47);
    edge2.rotation.x = -0.32;

    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.058, 0.34, 4), edgeMat);
    tip.scale.set(0.28, 1.0, 1.0);
    tip.rotation.x = -Math.PI * 0.72;
    tip.position.set(0, -0.18, -0.74);

    bladeGroup.add(seg1, edge1, seg2, edge2, tip);

    const rightFist = this.createGauntletFist(true);
    rightFist.hand.position.set(0.01, 0.28, 0.01);
    const leftFist = this.createGauntletFist(false);
    leftFist.hand.position.set(-0.01, -0.34, 0.01);

    root.add(pole, guard, gem, bladeGroup, rightFist.hand, leftFist.hand);
    return {
      root,
      leftHand: leftFist.hand,
      rightWrist: rightFist.wristSocket,
      leftWrist: leftFist.wristSocket,
    };
  }

  private createLeftHandMesh(): THREE.Group {
    const g = new THREE.Group();
    const undersuitMat = new THREE.MeshLambertMaterial({ color: 0x191f28 });
    const plateMat = new THREE.MeshLambertMaterial({ color: 0x2d3748 });
    const knuckleMat = new THREE.MeshLambertMaterial({ color: 0x566478 });
    const gloveMat = new THREE.MeshLambertMaterial({ color: 0x262d38 });
    const goldTrimMat = new THREE.MeshLambertMaterial({ color: 0xc99c3e });
    const relicGlowMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });

    // 精細左手裝甲手套＋掌背金紋遺物紋章
    const palm = new THREE.Mesh(new THREE.BoxGeometry(0.138, 0.112, 0.165), gloveMat);
    palm.position.set(0, 0.01, -0.045);
    const palmPlate = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.025, 0.12), plateMat);
    palmPlate.position.set(0, 0.064, -0.04);
    const palmRune = new THREE.Mesh(new THREE.OctahedronGeometry(0.028, 0), relicGlowMat);
    palmRune.position.set(0, 0.075, -0.04);
    const thumb = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.055, 0.105), gloveMat);
    thumb.position.set(0.08, 0.025, -0.05);

    // 腕部導能環＋雕花護腕
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.084, 0.096, 0.12, 10), plateMat);
    cuff.rotation.x = Math.PI * 0.5;
    cuff.position.set(-0.015, -0.015, 0.085);
    const cuffGlow = new THREE.Mesh(new THREE.TorusGeometry(0.092, 0.01, 5, 14), relicGlowMat);
    cuffGlow.position.set(-0.015, -0.015, 0.105);
    const cuffGold = new THREE.Mesh(new THREE.TorusGeometry(0.098, 0.011, 5, 12), goldTrimMat);
    cuffGold.position.set(-0.015, -0.015, 0.14);

    // 飽滿前臂＋雕花護臂甲＋能量導管
    const forearmFront = new THREE.Mesh(new THREE.CylinderGeometry(0.092, 0.116, 0.44, 10), undersuitMat);
    forearmFront.rotation.x = Math.PI * 0.5 + 0.16;
    forearmFront.rotation.z = 0.13;
    forearmFront.position.set(-0.055, -0.075, 0.34);

    const bracer = new THREE.Mesh(new THREE.BoxGeometry(0.134, 0.155, 0.38), plateMat);
    bracer.rotation.x = 0.16;
    bracer.rotation.y = -0.12;
    bracer.position.set(-0.095, -0.055, 0.36);
    const bracerGold = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.165, 0.36), goldTrimMat);
    bracerGold.rotation.x = 0.16;
    bracerGold.rotation.y = -0.12;
    bracerGold.position.set(-0.16, -0.05, 0.36);
    const bracerGlow = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.024, 0.34), relicGlowMat);
    bracerGlow.rotation.x = 0.16;
    bracerGlow.rotation.y = -0.12;
    bracerGlow.position.set(-0.165, -0.02, 0.36);

    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.118, 0.118, 0.042, 10), goldTrimMat);
    band.rotation.x = Math.PI * 0.5 + 0.17;
    band.position.set(-0.08, -0.11, 0.5);

    // 延伸護肘 → 飽滿上臂 → 雕花特工左肩甲（延伸至視錐後方，永不見空斷口！）
    const elbowCap = new THREE.Mesh(new THREE.DodecahedronGeometry(0.124, 0), knuckleMat);
    elbowCap.position.set(-0.115, -0.15, 0.64);
    const upperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.62, 10), undersuitMat);
    upperArm.rotation.x = Math.PI * 0.5 + 0.22;
    upperArm.rotation.z = 0.18;
    upperArm.position.set(-0.17, -0.22, 0.94);
    const pauldron = new THREE.Mesh(new THREE.SphereGeometry(0.21, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.68), plateMat);
    pauldron.rotation.x = 0.4;
    pauldron.rotation.z = 0.5;
    pauldron.position.set(-0.24, -0.26, 1.24);
    const pGold = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.018, 5, 14, Math.PI * 1.1), goldTrimMat);
    pGold.rotation.y = Math.PI * 0.5;
    pGold.position.set(-0.24, -0.26, 1.22);

    g.add(
      palm,
      palmPlate,
      palmRune,
      thumb,
      cuff,
      cuffGlow,
      cuffGold,
      forearmFront,
      bracer,
      bracerGold,
      bracerGlow,
      band,
      elbowCap,
      upperArm,
      pauldron,
      pGold,
    );
    return g;
  }
}
