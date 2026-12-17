import * as THREE from 'three';
import type { CollisionWorld } from '../world/CollisionWorld';

export type HubStationId = 'armory' | 'skills' | 'bar' | 'vending' | 'mission_gate' | 'range_console';

export interface HubInteractable {
  id: HubStationId;
  x: number;
  z: number;
  radius: number;
  label: string;
}

export const HUB_DIMENSIONS = {
  width: 22,
  depth: 24,
  height: 6.2,
  spawnX: 0,
  spawnZ: 12.15, // 出生於嵌入南牆內的圓形甦醒艙內
  gateZ: -12.0,
} as const;

/**
 * 核心升級房（Lab × Bar Hub）：
 * - 實驗室外型（金屬隔間、頂燈帶、生化培養柱、監控螢幕）混搭酒吧機能
 * - 南牆內嵌圓形甦醒艙（玩家走出後弧形玻璃門自動閉合鎖定）
 * - 西側武器與法術整備檯（實體陳列戰錘與單手斧）
 * - 東側酒吧吧檯 ＋ 天花板懸吊機械手臂動態擦拭高腳杯（核心升級站）
 * - 西北角飲料販賣機 ＋ 休息區地毯桌椅 ＋ 北側通往戰鬥關卡的厚重機械大門
 */
export class HubView {
  private readonly group = new THREE.Group();

  // 圓形甦醒艙雙開弧形玻璃門
  private podDoorLeft: THREE.Group | null = null;
  private podDoorRight: THREE.Group | null = null;
  private podStatusMat: THREE.MeshBasicMaterial | null = null;

  // 北側關卡出發大門
  private gateLeft: THREE.Mesh | null = null;
  private gateRight: THREE.Mesh | null = null;
  private gateStatusMat: THREE.MeshBasicMaterial | null = null;

  // 天花板懸吊機械手臂（擦拭酒杯動畫節點）
  private roboTurret: THREE.Group | null = null;
  private roboArmUpper: THREE.Group | null = null;
  private roboGlassHand: THREE.Group | null = null;
  private roboClothHand: THREE.Group | null = null;
  private clothMesh: THREE.Mesh | null = null;

  // 生化培養柱核心與魔法水晶懸浮動畫
  private readonly floatingProps: THREE.Object3D[] = [];
  private animTime = 0;

  public readonly stations: HubInteractable[] = [
    { id: 'armory', x: -6.4, z: -1.8, radius: 3.1, label: '[E] 武器檯（更換武器與能力）' },
    { id: 'skills', x: -6.4, z: 1.9, radius: 2.7, label: '[E] 技能樹與創造模式（亦可按 [K] 開啟）' },
    { id: 'bar', x: 5.5, z: -0.2, radius: 3.6, label: '[E] 吧檯（消耗金幣強化基礎屬性）' },
    { id: 'vending', x: -8.0, z: -8.8, radius: 2.8, label: '[E] 飲料販賣機（15G 回血並附帶護盾）' },
    { id: 'mission_gate', x: 0.0, z: -10.8, radius: 3.8, label: '[E] 區域大門（選擇房間出擊）' },
    { id: 'range_console', x: -14.2, z: 8.6, radius: 3.4, label: '[E] 靶場控制檯（切換 Lv.1~3 難度 / 木樁或實戰 / 刷新）' },
  ];

  constructor(scene: THREE.Scene) {
    scene.add(this.group);
  }

  public clear(): void {
    this.podDoorLeft = null;
    this.podDoorRight = null;
    this.podStatusMat = null;
    this.gateLeft = null;
    this.gateRight = null;
    this.gateStatusMat = null;
    this.roboTurret = null;
    this.roboArmUpper = null;
    this.roboGlassHand = null;
    this.roboClothHand = null;
    this.clothMesh = null;
    this.floatingProps.length = 0;

    while (this.group.children.length > 0) {
      this.group.remove(this.group.children[0]);
    }
  }

  public build(world: CollisionWorld): void {
    this.clear();
    world.clear();

    const W = HUB_DIMENSIONS.width; // 22 (-11 .. +11)
    const D = HUB_DIMENSIONS.depth; // 24 (-12 .. +12)
    const H = HUB_DIMENSIONS.height; // 6.2
    const t = 1.0;

    // ===== 1. 建築碰撞與結構外殼 =====
    // 北牆（中央留 4.8m 關卡大門）
    const gateW = 4.8;
    const northSeg = (W - gateW) * 0.5;
    world.addBoxCenter('hub-wall-nl', 'wall', -(gateW * 0.5 + northSeg * 0.5), -D / 2, northSeg, t, H);
    world.addBoxCenter('hub-wall-nr', 'wall', gateW * 0.5 + northSeg * 0.5, -D / 2, northSeg, t, H);
    world.addBoxCenter('hub-gate', 'door', 0, -D / 2, gateW, 0.8, 4.4, true);

    // 門後發光通道緩衝室
    world.addBoxCenter('hub-airlock-l', 'wall', -3.2, -D / 2 - 3.2, t, 6.4, H);
    world.addBoxCenter('hub-airlock-r', 'wall', 3.2, -D / 2 - 3.2, t, 6.4, H);
    world.addBoxCenter('hub-airlock-b', 'wall', 0, -D / 2 - 6.4, 7.4, t, H);

    // 東側實牆；西側牆於 z = +3.0 ~ +7.4 開啟 4.4m 拱門直通獨立試煉靶場
    world.addBoxCenter('hub-wall-wn', 'wall', -W / 2, -4.5, t, 15.0, H);
    world.addBoxCenter('hub-wall-ws', 'wall', -W / 2, 9.7, t, 4.6, H);
    world.addBoxCenter('hub-wall-e', 'wall', W / 2, 0, t, D, H);

    // 獨立試煉靶場碰撞外殼（x: -37 .. -11, z: -6 .. +11）與內部練習柱、控制台
    world.addBoxCenter('range-wall-w', 'wall', -37.0, 2.5, t, 17.0, H);
    world.addBoxCenter('range-wall-n', 'wall', -24.0, -6.0, 26.0, t, H);
    world.addBoxCenter('range-wall-s', 'wall', -24.0, 11.0, 26.0, t, H);
    world.addBoxCenter('range-pillar-n', 'pillar', -22.5, -1.2, 1.6, 1.6, H);
    world.addBoxCenter('range-pillar-s', 'pillar', -22.5, 6.6, 1.6, 1.6, H);
    world.addBoxCenter('range-console-desk', 'table', -14.2, 9.6, 2.2, 1.2, 1.05);

    // 南牆（中央留出 3.2m 寬缺口給嵌入牆內的圓形甦醒艙）
    const podGap = 3.2;
    const southSeg = (W - podGap) * 0.5;
    world.addBoxCenter('hub-wall-sl', 'wall', -(podGap * 0.5 + southSeg * 0.5), D / 2, southSeg, t, H);
    world.addBoxCenter('hub-wall-sr', 'wall', podGap * 0.5 + southSeg * 0.5, D / 2, southSeg, t, H);

    // 圓形艙室後壁與左右弧壁圍欄（確保玩家在艙內不會穿出南牆）
    world.addBoxCenter('hub-pod-back', 'wall', 0, D / 2 + 2.1, 3.8, 0.8, 3.6);
    world.addBoxCenter('hub-pod-left', 'wall', -1.85, D / 2 + 1.0, 0.6, 2.2, 3.6);
    world.addBoxCenter('hub-pod-right', 'wall', 1.85, D / 2 + 1.0, 0.6, 2.2, 3.6);
    // 圓形艙門碰撞盒：出生時開啟（solid=false），走出後關閉（solid=true）
    world.addBoxCenter('hub-pod-door', 'door', 0, D / 2 - 0.1, podGap, 0.45, 3.2, false);

    // 內部家具碰撞體
    world.addBoxCenter('hub-armory-table', 'table', -8.0, -1.5, 2.0, 5.4, 0.96);
    world.addBoxCenter('hub-bar-counter', 'table', 7.3, -0.2, 1.5, 7.6, 1.08);
    world.addBoxCenter('hub-bar-return-n', 'table', 8.9, -3.6, 2.6, 0.9, 1.08);
    world.addBoxCenter('hub-bar-return-s', 'table', 8.9, 3.2, 2.6, 0.9, 1.08);
    world.addBoxCenter('hub-vending', 'shelf', -9.2, -9.2, 1.6, 1.4, 2.6);
    world.addBoxCenter('hub-bio-l', 'pillar', -4.8, -10.4, 1.3, 1.3, 4.6);
    world.addBoxCenter('hub-bio-r', 'pillar', 4.8, -10.4, 1.3, 1.3, 4.6);
    world.addBoxCenter('hub-lounge-table-w', 'table', -5.4, 9.2, 1.5, 1.5, 0.78);
    world.addBoxCenter('hub-lounge-table-e', 'table', 6.8, 7.8, 1.5, 1.5, 0.78);

    // ===== 2. 3D 場景建構（實驗室結構 × 溫潤酒吧氛圍）=====
    this.buildLabShell(W, D, H);
    this.buildLighting(W, D, H);
    this.buildCarpets();
    this.buildRecessedSpawnPod(D / 2);
    this.buildMissionGate(0, -D / 2, gateW, 4.4, H);
    this.buildWeaponWorkbench(-8.0, -1.5);
    this.buildBarAndRoboticArm(7.3, -0.2, H);
    this.buildVendingMachine(-9.2, -9.2);
    this.buildLoungeFurniture();
    this.buildLabDecorations(W, D, H);
    this.buildFiringRange(H);

    this.updatePodDoor(1.0);
    this.updateMissionGate(0.0, false);
  }

  /** podOpenProgress: 1=開啟（可進出），0=關閉（密封） */
  public updatePodDoor(podOpenProgress: number): void {
    if (!this.podDoorLeft || !this.podDoorRight || !this.podStatusMat) return;
    const t = Math.max(0, Math.min(1, podOpenProgress));
    const eased = t * t * (3 - 2 * t);
    // 兩片弧形玻璃門沿圓柱圓心向外旋開 ±62°
    this.podDoorLeft.rotation.y = -eased * 1.08;
    this.podDoorRight.rotation.y = eased * 1.08;
    this.podStatusMat.color.setHex(t > 0.5 ? 0x38bdf8 : 0xf59e0b);
  }

  /** gateOpenProgress: 0=關閉，1=開啟 */
  public updateMissionGate(gateOpenProgress: number, isOpenTarget: boolean): void {
    if (!this.gateLeft || !this.gateRight || !this.gateStatusMat) return;
    const t = Math.max(0, Math.min(1, gateOpenProgress));
    const eased = t * t * (3 - 2 * t);
    this.gateLeft.position.x = -1.2 - 2.35 * eased;
    this.gateRight.position.x = 1.2 + 2.35 * eased;
    this.gateStatusMat.color.setHex(isOpenTarget ? 0x34d399 : 0x38bdf8);
  }

  /** 推進天花板機械手臂擦拭杯子與室內懸浮裝潢動畫 */
  public updateAnimations(dt: number): void {
    this.animTime += dt;
    const t = this.animTime;

    // 1. 天花板機械手臂「握杯＋畫圈擦拭」動態
    if (this.roboTurret && this.roboArmUpper && this.roboGlassHand && this.roboClothHand && this.clothMesh) {
      // 底座緩慢掃視吧檯，營造活著的服務機械感
      this.roboTurret.rotation.y = Math.sin(t * 0.42) * 0.22;
      this.roboArmUpper.rotation.z = 0.08 + Math.sin(t * 0.84) * 0.035;

      // 左機械爪穩握玻璃杯並微微傾斜旋轉讓抹布擦過每一面
      this.roboGlassHand.rotation.y = t * 0.9;
      this.roboGlassHand.rotation.z = 0.24 + Math.sin(t * 1.6) * 0.08;

      // 右機械爪拿著白布在杯口與杯壁做高速畫圈擦拭
      const wipeSpeed = 5.4;
      this.roboClothHand.position.x = -0.06 + Math.cos(t * wipeSpeed) * 0.075;
      this.roboClothHand.position.y = -0.3 + Math.sin(t * wipeSpeed * 2) * 0.04;
      this.roboClothHand.position.z = 0.02 + Math.sin(t * wipeSpeed) * 0.075;
      this.roboClothHand.rotation.z = -0.45 + Math.cos(t * wipeSpeed) * 0.28;
      this.clothMesh.rotation.y = t * 3.5;
    }

    // 2. 生化培養柱核心與整備檯法術球體懸浮自轉
    for (let i = 0; i < this.floatingProps.length; i++) {
      const obj = this.floatingProps[i];
      obj.rotation.y += dt * (i % 2 === 0 ? 1.1 : -1.3);
      obj.position.y += Math.sin(t * 2.2 + i * 1.7) * dt * 0.08;
    }
  }

  private buildLabShell(W: number, D: number, H: number): void {
    // 實驗室深灰地磚地板
    const floorTex = this.createTileTexture('#2a313c', '#1e242d', 16);
    floorTex.repeat.set(W / 1.8, (D + 8) / 1.8);
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(W + 2, D + 9),
      new THREE.MeshLambertMaterial({ map: floorTex }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, 0, -2.5);
    this.group.add(floor);

    // 實驗室天花板與金屬結構橫樑
    const ceilMat = new THREE.MeshLambertMaterial({ color: 0x1b212b });
    const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(W + 2, D + 9), ceilMat);
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.set(0, H, -2.5);
    this.group.add(ceiling);

    const beamMat = new THREE.MeshLambertMaterial({ color: 0x2c3545 });
    for (const bz of [-8, -2, 4, 9]) {
      const beam = new THREE.Mesh(new THREE.BoxGeometry(W, 0.32, 0.45), beamMat);
      beam.position.set(0, H - 0.16, bz);
      this.group.add(beam);
    }

    // 牆面採潔淨實驗室淺灰金屬板 ＋ 深色踢腳線 ＋ 青色腰線
    const wallTex = this.createLabPanelTexture();
    wallTex.repeat.set(6, 2);
    const labWallMat = new THREE.MeshLambertMaterial({ map: wallTex });
    const trimMat = new THREE.MeshLambertMaterial({ color: 0x26303d });
    const accentMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });

    const addWallPanel = (cx: number, cz: number, w: number, d: number, h: number) => {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), labWallMat);
      wall.position.set(cx, h * 0.5, cz);
      this.group.add(wall);
    };

    const gateW = 4.8;
    const northSeg = (W - gateW) * 0.5;
    addWallPanel(-(gateW * 0.5 + northSeg * 0.5), -D / 2, northSeg, 1.0, H);
    addWallPanel(gateW * 0.5 + northSeg * 0.5, -D / 2, northSeg, 1.0, H);
    addWallPanel(-W / 2, -4.5, 1.0, 15.0, H);
    addWallPanel(-W / 2, 9.7, 1.0, 4.6, H);
    // 靶場入口拱門上方門楣
    const rangeLintel = new THREE.Mesh(new THREE.BoxGeometry(1.0, H - 3.9, 4.6), labWallMat);
    rangeLintel.position.set(-W / 2, 3.9 + (H - 3.9) * 0.5, 5.2);
    this.group.add(rangeLintel);
    addWallPanel(W / 2, 0, 1.0, D, H);

    const podGap = 3.2;
    const southSeg = (W - podGap) * 0.5;
    addWallPanel(-(podGap * 0.5 + southSeg * 0.5), D / 2, southSeg, 1.0, H);
    addWallPanel(podGap * 0.5 + southSeg * 0.5, D / 2, southSeg, 1.0, H);
    // 甦醒艙上方門楣填平至天花板
    addWallPanel(0, D / 2, podGap + 0.8, 1.0, H - 3.3);
    const podLintel = this.group.children[this.group.children.length - 1];
    podLintel.position.y = 3.3 + (H - 3.3) * 0.5;

    // 門後緩衝室牆壁與天花板發光條
    addWallPanel(-3.2, -D / 2 - 3.2, 1.0, 6.4, H);
    addWallPanel(3.2, -D / 2 - 3.2, 1.0, 6.4, H);
    addWallPanel(0, -D / 2 - 6.4, 7.4, 1.0, H);
    const airlockGlow = new THREE.Mesh(
      new THREE.PlaneGeometry(4.4, 3.6),
      new THREE.MeshBasicMaterial({ color: 0x0ea5e9 }),
    );
    airlockGlow.position.set(0, 2.2, -D / 2 - 5.85);
    this.group.add(airlockGlow);

    // 東牆踢腳與暖光腰帶
    const eastBase = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.45, D - 1.2), trimMat);
    eastBase.position.set(W / 2 - 0.54, 0.225, 0);
    const eastLine = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.08, D - 1.4),
      new THREE.MeshBasicMaterial({ color: 0xf59e0b }),
    );
    eastLine.position.set(W / 2 - 0.52, 3.65, 0);
    // 西牆北段青色腰帶（避開靶場拱門）
    const westLine = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 14.0), accentMat);
    westLine.position.set(-W / 2 + 0.52, 3.65, -4.5);
    this.group.add(eastBase, eastLine, westLine);

    // 天花板 LED 燈條（西側實驗室冷白光 / 東側酒吧暖琥珀光）
    const coldStripMat = new THREE.MeshBasicMaterial({ color: 0xdbeafe });
    const warmStripMat = new THREE.MeshBasicMaterial({ color: 0xfde68a });
    for (const lz of [-7.5, -1.5, 4.5]) {
      const leftStrip = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.1, 0.32), coldStripMat);
      leftStrip.position.set(-5.0, H - 0.08, lz);
      const rightStrip = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.1, 0.32), warmStripMat);
      rightStrip.position.set(5.0, H - 0.08, lz);
      this.group.add(leftStrip, rightStrip);
    }
  }

  private buildLighting(_W: number, _D: number, H: number): void {
    // 酒吧暖光點光源
    const barLight = new THREE.PointLight(0xffb86c, 2.4, 18, 1.4);
    barLight.position.set(6.4, H - 1.5, -0.2);
    // 武器整備檯冷白聚光
    const armoryLight = new THREE.PointLight(0x93c5fd, 2.0, 16, 1.5);
    armoryLight.position.set(-6.4, H - 1.4, -1.5);
    // 甦醒艙青色內部冷光
    const podLight = new THREE.PointLight(0x38bdf8, 1.8, 9, 1.6);
    podLight.position.set(0, 2.7, 12.2);
    // 北側大門前照明
    const gateLight = new THREE.PointLight(0x6ee7b7, 1.5, 14, 1.5);
    gateLight.position.set(0, 4.5, -9.2);

    this.group.add(barLight, armoryLight, podLight, gateLight);
  }

  private buildCarpets(): void {
    // 中央大型波斯酒紅鑲金地毯（銜接休憩區、酒吧與武器檯）
    const rugOuter = new THREE.Mesh(
      new THREE.PlaneGeometry(7.6, 9.6),
      new THREE.MeshLambertMaterial({ color: 0x9a732a }),
    );
    rugOuter.rotation.x = -Math.PI / 2;
    rugOuter.position.set(0, 0.014, 2.6);

    const rugInner = new THREE.Mesh(
      new THREE.PlaneGeometry(7.0, 9.0),
      new THREE.MeshLambertMaterial({ color: 0x5c1d24 }),
    );
    rugInner.rotation.x = -Math.PI / 2;
    rugInner.position.set(0, 0.018, 2.6);

    // 地毯中央幾何菱形紋樣
    const rugPattern = new THREE.Mesh(
      new THREE.PlaneGeometry(3.2, 3.2),
      new THREE.MeshLambertMaterial({ color: 0x7c2d36 }),
    );
    rugPattern.rotation.x = -Math.PI / 2;
    rugPattern.rotation.z = Math.PI / 4;
    rugPattern.position.set(0, 0.021, 2.6);

    // 通往北側關卡大門的深藍科技地毯走道
    const runner = new THREE.Mesh(
      new THREE.PlaneGeometry(3.4, 8.8),
      new THREE.MeshLambertMaterial({ color: 0x1e293b }),
    );
    runner.rotation.x = -Math.PI / 2;
    runner.position.set(0, 0.015, -6.8);

    const runnerTrimL = new THREE.Mesh(
      new THREE.PlaneGeometry(0.12, 8.8),
      new THREE.MeshBasicMaterial({ color: 0xd4a437 }),
    );
    runnerTrimL.rotation.x = -Math.PI / 2;
    runnerTrimL.position.set(-1.6, 0.019, -6.8);
    const runnerTrimR = runnerTrimL.clone();
    runnerTrimR.position.x = 1.6;

    this.group.add(rugOuter, rugInner, rugPattern, runner, runnerTrimL, runnerTrimR);
  }

  /**
   * 嵌入南牆內的圓形甦醒艙（Cylindrical Wall-Embedded Pod）
   * 玩家出生在 (0, 0, 12.15)，正對北側走出來後弧形玻璃門自動關閉！
   */
  private buildRecessedSpawnPod(wallZ: number): void {
    const podCenterZ = wallZ + 0.55;
    const radius = 1.68;
    const podH = 3.25;

    const shellMat = new THREE.MeshLambertMaterial({ color: 0x2a3444, side: THREE.DoubleSide });
    const trimMat = new THREE.MeshLambertMaterial({ color: 0x64748b });
    const glowMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });

    // 圓柱後半部金屬內壁（嵌入牆內約 220° 弧形艙體）
    const backArc = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius, podH, 18, 1, true, -Math.PI * 0.62, Math.PI * 1.24),
      shellMat,
    );
    backArc.position.set(0, podH * 0.5, podCenterZ);
    this.group.add(backArc);

    // 圓形艙底與頂蓋環
    const floorDisc = new THREE.Mesh(
      new THREE.CylinderGeometry(radius + 0.08, radius + 0.14, 0.14, 18),
      trimMat,
    );
    floorDisc.position.set(0, 0.07, podCenterZ);
    const floorGlow = new THREE.Mesh(
      new THREE.RingGeometry(1.15, 1.38, 18),
      glowMat,
    );
    floorGlow.rotation.x = -Math.PI / 2;
    floorGlow.position.set(0, 0.148, podCenterZ);

    const roofDisc = new THREE.Mesh(
      new THREE.CylinderGeometry(radius + 0.12, radius + 0.12, 0.24, 18),
      trimMat,
    );
    roofDisc.position.set(0, podH + 0.08, podCenterZ);
    this.group.add(floorDisc, floorGlow, roofDisc);

    // 艙內三道發光生命維持光柱
    for (const a of [-0.7, 0, 0.7]) {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.08, podH - 0.5, 0.08), glowMat);
      strip.position.set(
        Math.sin(a) * (radius - 0.1),
        podH * 0.5,
        podCenterZ + Math.cos(a) * (radius - 0.1),
      );
      this.group.add(strip);
    }

    // 外部嵌牆厚重門框與狀態指示燈
    const frameMat = new THREE.MeshLambertMaterial({ color: 0x1e2530 });
    const jambL = new THREE.Mesh(new THREE.BoxGeometry(0.35, podH + 0.2, 0.9), frameMat);
    jambL.position.set(-1.62, podH * 0.5, wallZ - 0.1);
    const jambR = jambL.clone();
    jambR.position.x = 1.62;
    this.podStatusMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const statusLamp = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.18, 0.35), this.podStatusMat);
    statusLamp.position.set(0, podH + 0.22, wallZ - 0.45);
    this.group.add(jambL, jambR, statusLamp);

    // 雙開弧形透明玻璃門（以圓柱中心為旋轉軸，開啟時向左右滑收進牆內）
    const glassMat = new THREE.MeshBasicMaterial({
      color: 0x7dd3fc,
      transparent: true,
      opacity: 0.34,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const ribMat = new THREE.MeshLambertMaterial({ color: 0x475569 });

    const makeCurvedDoor = (startAngle: number, sweepAngle: number): THREE.Group => {
      const pivot = new THREE.Group();
      pivot.position.set(0, 0, podCenterZ);

      const glass = new THREE.Mesh(
        new THREE.CylinderGeometry(radius - 0.05, radius - 0.05, podH - 0.24, 10, 1, true, startAngle, sweepAngle),
        glassMat,
      );
      glass.position.y = podH * 0.5;
      pivot.add(glass);

      // 門片上下金屬弧框
      for (const yPos of [0.22, podH - 0.18]) {
        const arcBar = new THREE.Mesh(
          new THREE.CylinderGeometry(radius - 0.02, radius - 0.02, 0.12, 10, 1, true, startAngle, sweepAngle),
          ribMat,
        );
        arcBar.position.y = yPos;
        pivot.add(arcBar);
      }

      // 中縫警示邊條
      const seamAngle = startAngle < Math.PI ? startAngle + sweepAngle : startAngle;
      const seam = new THREE.Mesh(new THREE.BoxGeometry(0.08, podH - 0.2, 0.1), ribMat);
      seam.position.set(Math.sin(seamAngle) * (radius - 0.04), podH * 0.5, Math.cos(seamAngle) * (radius - 0.04));
      pivot.add(seam);

      return pivot;
    };

    // CylinderGeometry 角度 0 在 +Z，PI 在 -Z（面向房間北側）
    this.podDoorLeft = makeCurvedDoor(Math.PI, 0.85);
    this.podDoorRight = makeCurvedDoor(Math.PI - 0.85, 0.85);
    this.group.add(this.podDoorLeft, this.podDoorRight);
  }

  /** 北側通往戰鬥關卡的厚重機械大門 */
  private buildMissionGate(x: number, z: number, width: number, height: number, wallH: number): void {
    const frameMat = new THREE.MeshLambertMaterial({ color: 0x1e2530 });
    const leafMat = new THREE.MeshLambertMaterial({ color: 0x334155 });
    const hazardMat = new THREE.MeshLambertMaterial({ color: 0xd97706 });

    const lintelH = Math.max(0.5, wallH - height);
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(width + 1.4, lintelH, 1.2), frameMat);
    lintel.position.set(x, height + lintelH * 0.5, z);
    const jambGeo = new THREE.BoxGeometry(0.5, height, 1.35);
    const leftJamb = new THREE.Mesh(jambGeo, frameMat);
    leftJamb.position.set(x - width * 0.5 - 0.22, height * 0.5, z);
    const rightJamb = new THREE.Mesh(jambGeo, frameMat);
    rightJamb.position.set(x + width * 0.5 + 0.22, height * 0.5, z);
    this.group.add(lintel, leftJamb, rightJamb);

    // 頂部燈條與「ARENA GATE」標牌
    this.gateStatusMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const statusBar = new THREE.Mesh(new THREE.BoxGeometry(width - 0.6, 0.28, 1.4), this.gateStatusMat);
    statusBar.position.set(x, height + 0.32, z);
    this.group.add(statusBar);

    const signTex = this.createSignTexture('ARENA GATE // SECTOR 01', '#0f172a', '#38bdf8');
    const signBoard = new THREE.Mesh(
      new THREE.PlaneGeometry(4.0, 0.72),
      new THREE.MeshBasicMaterial({ map: signTex }),
    );
    signBoard.position.set(x, height + 1.02, z + 0.65);
    this.group.add(signBoard);

    const halfW = width * 0.5;
    const leafGeo = new THREE.BoxGeometry(halfW - 0.04, height, 0.48);
    const stripeGeo = new THREE.BoxGeometry(halfW - 0.3, 0.26, 0.54);

    this.gateLeft = new THREE.Mesh(leafGeo, leafMat);
    const ls = new THREE.Mesh(stripeGeo, hazardMat);
    ls.position.y = -0.5;
    this.gateLeft.add(ls);

    this.gateRight = new THREE.Mesh(leafGeo, leafMat);
    const rs = new THREE.Mesh(stripeGeo, hazardMat);
    rs.position.y = -0.5;
    this.gateRight.add(rs);

    this.gateLeft.position.set(-halfW * 0.5, height * 0.5, z);
    this.gateRight.position.set(halfW * 0.5, height * 0.5, z);
    this.group.add(this.gateLeft, this.gateRight);
  }

  /** 西側武器陳列檯（實際掛載戰錘與單手斧＋法術魔導球座） */
  private buildWeaponWorkbench(cx: number, cz: number): void {
    const g = new THREE.Group();
    g.position.set(cx, 0, cz);

    const metalMat = new THREE.MeshLambertMaterial({ color: 0x2b3442 });
    const topMat = new THREE.MeshLambertMaterial({ color: 0x475569 });
    const goldMat = new THREE.MeshLambertMaterial({ color: 0xd4a437 });

    // 厚重金屬整備桌本體
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.86, 5.2), metalMat);
    base.position.y = 0.43;
    const top = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.1, 5.4), topMat);
    top.position.y = 0.91;
    g.add(base, top);

    // 後方立式掛架背板
    const pegboard = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.85, 5.0), metalMat);
    pegboard.position.set(-0.78, 1.88, 0);
    g.add(pegboard);

    const signTex = this.createSignTexture('ARMORY // LOADOUT', '#111827', '#fde047');
    const sign = new THREE.Mesh(
      new THREE.PlaneGeometry(2.6, 0.48),
      new THREE.MeshBasicMaterial({ map: signTex }),
    );
    sign.rotation.y = Math.PI * 0.5;
    sign.position.set(-0.68, 2.55, 0);
    g.add(sign);

    // 1. 陳列於掛架上的雙手金色雕花戰錘
    const hammerDisplay = new THREE.Group();
    const shaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.032, 0.036, 1.65, 8),
      new THREE.MeshLambertMaterial({ color: 0x3a2214 }),
    );
    const head = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.26, 0.36),
      new THREE.MeshLambertMaterial({ color: 0x94a3b8 }),
    );
    head.position.set(0, 0.66, -0.1);
    const band1 = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.08, 8), goldMat);
    band1.position.y = 0.25;
    const band2 = band1.clone();
    band2.position.y = -0.2;
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.3, 4), goldMat);
    spike.position.y = 0.92;
    hammerDisplay.add(shaft, head, band1, band2, spike);
    hammerDisplay.rotation.x = Math.PI * 0.5 - 0.18;
    hammerDisplay.position.set(-0.52, 1.65, -0.95);
    g.add(hammerDisplay);

    // 2. 陳列於掛架上的單手戰斧
    const axeDisplay = new THREE.Group();
    const aHandle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025, 0.028, 0.82, 7),
      new THREE.MeshLambertMaterial({ color: 0x633c20 }),
    );
    const aBlade = new THREE.Mesh(
      new THREE.BoxGeometry(0.04, 0.32, 0.24),
      new THREE.MeshLambertMaterial({ color: 0xbfdbfe }),
    );
    aBlade.position.set(0, 0.28, -0.14);
    axeDisplay.add(aHandle, aBlade);
    axeDisplay.rotation.x = Math.PI * 0.5 + 0.25;
    axeDisplay.position.set(-0.52, 1.58, 1.1);
    g.add(axeDisplay);

    // 3. 桌面右側懸浮法術核心（象徵魔法整備）
    const orbBase = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.34, 0.12, 8), metalMat);
    orbBase.position.set(0.1, 1.02, 1.85);
    const arcaneOrb = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.22, 0),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, wireframe: true }),
    );
    arcaneOrb.position.set(0.1, 1.42, 1.85);
    this.floatingProps.push(arcaneOrb);
    g.add(orbBase, arcaneOrb);

    // 桌面額外放幾個裝飾零件箱與工具
    const ammoBox = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.3, 0.85),
      new THREE.MeshLambertMaterial({ color: 0x3b4d3b }),
    );
    ammoBox.position.set(0.15, 1.11, -1.75);
    g.add(ammoBox);

    this.group.add(g);
  }

  /**
   * 東側酒吧吧檯 ＋ 天花板懸吊機械手臂擦拭杯子
   */
  private buildBarAndRoboticArm(cx: number, cz: number, ceilH: number): void {
    const g = new THREE.Group();
    g.position.set(cx, 0, cz);

    const woodDarkMat = new THREE.MeshLambertMaterial({ color: 0x4a2c1a });
    const counterTopMat = new THREE.MeshLambertMaterial({ color: 0x262b36 });
    const brassMat = new THREE.MeshLambertMaterial({ color: 0xd4a437 });
    const metalMat = new THREE.MeshLambertMaterial({ color: 0x334155 });
    const amberGlowMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });

    // 主吧檯與南北回折邊
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.0, 7.4), woodDarkMat);
    body.position.y = 0.5;
    const top = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.1, 7.65), counterTopMat);
    top.position.y = 1.05;
    const underStrip = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 7.2), amberGlowMat);
    underStrip.position.set(-0.7, 0.96, 0);
    const footRail = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 7.2, 8), brassMat);
    footRail.rotation.x = Math.PI * 0.5;
    footRail.position.set(-0.82, 0.22, 0);
    g.add(body, top, underStrip, footRail);

    // 南北回折檯面
    for (const zSide of [-3.4, 3.4]) {
      const retBody = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.0, 0.8), woodDarkMat);
      retBody.position.set(1.6, 0.5, zSide);
      const retTop = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.1, 0.95), counterTopMat);
      retTop.position.set(1.6, 1.05, zSide);
      g.add(retBody, retTop);
    }

    // 4 張吧檯高腳椅
    const seatMat = new THREE.MeshLambertMaterial({ color: 0x7c2d36 });
    for (const sz of [-2.4, -0.8, 0.8, 2.4]) {
      const stool = new THREE.Group();
      stool.position.set(-1.35, 0, sz);
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.72, 7), metalMat);
      stem.position.y = 0.36;
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.06, 8), metalMat);
      base.position.y = 0.03;
      const cushion = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.24, 0.1, 10), seatMat);
      cushion.position.y = 0.76;
      stool.add(stem, base, cushion);
      g.add(stool);
    }

    // 吧檯後方靠牆酒櫃、發光背板與多色酒瓶
    const backWallX = 2.95;
    const shelfBack = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.9, 6.6), woodDarkMat);
    shelfBack.position.set(backWallX, 2.05, 0);
    const barNeon = new THREE.Mesh(
      new THREE.PlaneGeometry(3.4, 0.62),
      new THREE.MeshBasicMaterial({
        map: this.createSignTexture('CYBER BAR // UPGRADES', '#1c120d', '#fbbf24'),
      }),
    );
    barNeon.rotation.y = -Math.PI * 0.5;
    barNeon.position.set(backWallX - 0.14, 3.85, 0);
    g.add(shelfBack, barNeon);

    const bottleColors = [0x22c55e, 0xf59e0b, 0x38bdf8, 0xef4444, 0xa855f7, 0xfde047];
    for (const shelfY of [1.45, 2.25, 3.0]) {
      const plank = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.08, 6.2), metalMat);
      plank.position.set(backWallX - 0.35, shelfY, 0);
      const lightLine = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 6.0), amberGlowMat);
      lightLine.position.set(backWallX - 0.12, shelfY + 0.08, 0);
      g.add(plank, lightLine);

      for (let i = 0; i < 9; i++) {
        const bz = -2.6 + i * 0.64;
        const bMat = new THREE.MeshLambertMaterial({ color: bottleColors[(i + Math.round(shelfY)) % bottleColors.length] });
        const bBody = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.34, 7), bMat);
        bBody.position.set(backWallX - 0.35, shelfY + 0.21, bz);
        const bNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.04, 0.14, 6), bMat);
        bNeck.position.set(backWallX - 0.35, shelfY + 0.44, bz);
        g.add(bBody, bNeck);
      }
    }

    // 吧檯面上幾個已擦亮的高腳杯
    const glassMat = new THREE.MeshBasicMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.55,
      side: THREE.DoubleSide,
    });
    for (const gz of [-2.2, -1.75, 1.9, 2.3]) {
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.05, 0.2, 8), glassMat);
      cup.position.set(-0.2, 1.2, gz);
      g.add(cup);
    }

    // ===== 天花板伸下來的多節機械手臂（正在擦拭玻璃杯！）=====
    const ceilingMount = new THREE.Group();
    ceilingMount.position.set(1.1, ceilH, 0.0);

    const mountRing = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.45, 0.28, 12), metalMat);
    mountRing.position.y = -0.14;
    const mountGlow = new THREE.Mesh(
      new THREE.TorusGeometry(0.46, 0.035, 6, 14),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 }),
    );
    mountGlow.rotation.x = Math.PI * 0.5;
    mountGlow.position.y = -0.28;
    ceilingMount.add(mountRing, mountGlow);

    this.roboTurret = new THREE.Group();
    this.roboTurret.position.y = -0.3;

    const turretCore = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.4, 10), brassMat);
    turretCore.position.y = -0.2;
    this.roboTurret.add(turretCore);

    // 上臂從天花板垂下並向吧檯方向前伸
    this.roboArmUpper = new THREE.Group();
    this.roboArmUpper.position.set(0, -0.35, 0);

    const boom1 = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 2.15, 8), metalMat);
    boom1.position.set(-0.22, -1.05, 0);
    boom1.rotation.z = -0.18;
    const elbowJoint = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), brassMat);
    elbowJoint.position.set(-0.44, -2.08, 0);

    // 下臂前伸至吧檯正上方 (y ≈ 2.2)
    const boom2 = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 1.85, 8), metalMat);
    boom2.position.set(-0.74, -2.92, 0);
    boom2.rotation.z = -0.32;
    const wristHub = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.14, 0.22, 10), brassMat);
    wristHub.position.set(-1.05, -3.76, 0);
    const eyeLens = new THREE.Mesh(
      new THREE.SphereGeometry(0.08, 8, 6),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 }),
    );
    eyeLens.position.set(-1.18, -3.76, 0);

    this.roboArmUpper.add(boom1, elbowJoint, boom2, wristHub, eyeLens);

    // 雙副爪組樞紐（位於吧檯上方約 1.75m 高度，玩家走近吧檯視線正中央清楚看見擦杯子！）
    const handsPivot = new THREE.Group();
    handsPivot.position.set(-1.08, -3.86, 0);

    // 左機械爪：握住一隻發光透明調酒高腳杯
    this.roboGlassHand = new THREE.Group();
    this.roboGlassHand.position.set(-0.14, -0.34, 0.24);
    const lArm = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.42, 6), metalMat);
    lArm.position.y = 0.22;
    const lClaw = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.14), brassMat);
    const wineStem = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.18, 6), glassMat);
    wineStem.position.y = -0.14;
    const wineBase = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.02, 8), glassMat);
    wineBase.position.y = -0.23;
    const wineBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.04, 0.22, 10, 1, true), glassMat);
    wineBowl.position.y = 0.04;
    const wineRim = new THREE.Mesh(
      new THREE.TorusGeometry(0.11, 0.012, 5, 12),
      new THREE.MeshBasicMaterial({ color: 0xffffff }),
    );
    wineRim.rotation.x = Math.PI * 0.5;
    wineRim.position.y = 0.15;
    this.roboGlassHand.add(lArm, lClaw, wineStem, wineBase, wineBowl, wineRim);

    // 右機械爪：抓著白色擦杯布在杯口畫圈擦拭
    this.roboClothHand = new THREE.Group();
    this.roboClothHand.position.set(-0.08, -0.3, 0.04);
    const rArm = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.44, 6), metalMat);
    rArm.position.y = 0.22;
    const rClaw = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.07, 0.13), brassMat);
    this.clothMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.16, 0.22),
      new THREE.MeshLambertMaterial({ color: 0xf8fafc }),
    );
    this.clothMesh.position.set(-0.05, -0.06, 0.14);
    this.roboClothHand.add(rArm, rClaw, this.clothMesh);

    handsPivot.add(this.roboGlassHand, this.roboClothHand);
    this.roboArmUpper.add(handsPivot);
    this.roboTurret.add(this.roboArmUpper);
    ceilingMount.add(this.roboTurret);
    g.add(ceilingMount);

    this.group.add(g);
  }

  /** 西北角發光飲料販賣機 */
  private buildVendingMachine(cx: number, cz: number): void {
    const g = new THREE.Group();
    g.position.set(cx, 0, cz);
    // 面向房間內斜角 35°
    g.rotation.y = Math.PI * 0.22;

    const bodyMat = new THREE.MeshLambertMaterial({ color: 0x1e293b });
    const trimMat = new THREE.MeshLambertMaterial({ color: 0x0ea5e9 });
    const darkMat = new THREE.MeshBasicMaterial({ color: 0x090d14 });

    const body = new THREE.Mesh(new THREE.BoxGeometry(1.45, 2.45, 1.05), bodyMat);
    body.position.y = 1.225;
    const header = new THREE.Mesh(
      new THREE.PlaneGeometry(1.25, 0.34),
      new THREE.MeshBasicMaterial({
        map: this.createSignTexture('BIO-SODA // 15G', '#0c4a6e', '#7dd3fc'),
      }),
    );
    header.position.set(0, 2.2, 0.54);

    // 透明冷藏玻璃櫥窗 ＋ 內部彩色飲料罐排
    const windowBack = new THREE.Mesh(new THREE.BoxGeometry(0.92, 1.18, 0.12), darkMat);
    windowBack.position.set(-0.14, 1.38, 0.48);

    const canColors = [0xef4444, 0x22c55e, 0x38bdf8, 0xfacc15];
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 4; col++) {
        const can = new THREE.Mesh(
          new THREE.CylinderGeometry(0.055, 0.055, 0.16, 6),
          new THREE.MeshBasicMaterial({ color: canColors[(row + col) % canColors.length] }),
        );
        can.position.set(-0.46 + col * 0.21, 0.96 + row * 0.28, 0.52);
        g.add(can);
      }
    }

    // 右側按鈕燈板與底部取物口
    const keypad = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.65, 0.06), trimMat);
    keypad.position.set(0.48, 1.4, 0.53);
    const chute = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.36, 0.14), darkMat);
    chute.position.set(0, 0.38, 0.5);

    g.add(body, header, windowBack, keypad, chute);
    this.group.add(g);
  }

  /** 休憩區桌椅與檯燈 */
  private buildLoungeFurniture(): void {
    const metalMat = new THREE.MeshLambertMaterial({ color: 0x334155 });
    const tableMat = new THREE.MeshLambertMaterial({ color: 0x5c3a21 });
    const chairMat = new THREE.MeshLambertMaterial({ color: 0x475569 });
    const lampMat = new THREE.MeshBasicMaterial({ color: 0xfde68a });

    const spots: [number, number][] = [
      [-5.4, 9.2],
      [6.8, 7.8],
    ];

    for (const [tx, tz] of spots) {
      const set = new THREE.Group();
      set.position.set(tx, 0, tz);

      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 0.72, 8), metalMat);
      leg.position.y = 0.36;
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.06, 10), metalMat);
      base.position.y = 0.03;
      const top = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.08, 12), tableMat);
      top.position.y = 0.76;
      const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 0.24, 8), lampMat);
      lamp.position.y = 0.92;
      set.add(leg, base, top, lamp);

      // 每桌配兩張帶靠背現代椅
      for (const side of [-1, 1]) {
        const chair = new THREE.Group();
        chair.position.set(side * 1.15, 0, 0);
        chair.rotation.y = side === 1 ? -Math.PI * 0.5 : Math.PI * 0.5;
        const cSeat = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.08, 0.54), chairMat);
        cSeat.position.y = 0.46;
        const cBack = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.52, 0.08), chairMat);
        cBack.position.set(0, 0.74, -0.24);
        const cLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.44, 6), metalMat);
        cLeg.position.y = 0.22;
        chair.add(cSeat, cBack, cLeg);
        set.add(chair);
      }

      this.group.add(set);
    }
  }

  /** 實驗室裝飾：生化培養柱、牆面監控儀表板與幾何綠植 */
  private buildLabDecorations(W: number, D: number, _H: number): void {
    const capMat = new THREE.MeshLambertMaterial({ color: 0x2a3444 });
    const glassMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.26,
      depthWrite: false,
    });
    const coreMat = new THREE.MeshBasicMaterial({ color: 0x7dd3fc, wireframe: true });

    // 北側大門左右兩座發光生化培養柱
    for (const bx of [-4.8, 4.8]) {
      const tube = new THREE.Group();
      tube.position.set(bx, 0, -10.4);
      const bot = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.72, 0.45, 12), capMat);
      bot.position.y = 0.225;
      const top = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.42, 12), capMat);
      top.position.y = 4.35;
      const cylinder = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 3.8, 12), glassMat);
      cylinder.position.y = 2.3;
      const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), coreMat);
      core.position.y = 2.3;
      this.floatingProps.push(core);
      tube.add(bot, top, cylinder, core);
      this.group.add(tube);
    }

    // 西牆與南牆科技監控螢幕
    const screenTex = this.createMonitorTexture();
    const screenMat = new THREE.MeshBasicMaterial({ map: screenTex });
    const frameMat = new THREE.MeshLambertMaterial({ color: 0x1e293b });

    const addMonitor = (x: number, y: number, z: number, rotY: number) => {
      const mon = new THREE.Group();
      mon.position.set(x, y, z);
      mon.rotation.y = rotY;
      const frame = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.35, 0.14), frameMat);
      const disp = new THREE.Mesh(new THREE.PlaneGeometry(2.15, 1.12), screenMat);
      disp.position.z = 0.08;
      mon.add(frame, disp);
      this.group.add(mon);
    };

    addMonitor(-W / 2 + 0.56, 2.75, -6.2, Math.PI * 0.5);
    addMonitor(-5.8, 2.75, D / 2 - 0.56, Math.PI);
    addMonitor(5.8, 2.75, D / 2 - 0.56, Math.PI);

    // 角落極簡幾何盆栽綠植（中和實驗室冷硬感）
    const potMat = new THREE.MeshLambertMaterial({ color: 0x334155 });
    const leafMat = new THREE.MeshLambertMaterial({ color: 0x2f855a });
    for (const [px, pz] of [
      [-9.6, 10.6],
      [9.6, 10.6],
      [-9.6, 3.5],
    ]) {
      const plant = new THREE.Group();
      plant.position.set(px, 0, pz);
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.24, 0.56, 8), potMat);
      pot.position.y = 0.28;
      const foliage1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42, 0), leafMat);
      foliage1.position.y = 0.88;
      const foliage2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 0), leafMat);
      foliage2.position.set(0.16, 1.25, -0.08);
      plant.add(pot, foliage1, foliage2);
      this.group.add(plant);
    }
  }

  /**
   * 獨立附屬試煉靶場（直連整備室西側拱門，內含 5/10/15/20m 射線地標、練習柱與難度控制台）
   */
  private buildFiringRange(H: number): void {
    const g = new THREE.Group();
    const rangeW = 26;
    const rangeD = 17;
    const cx = -24.0;
    const cz = 2.5;

    // 入口門框與發光招牌
    const frameMat = new THREE.MeshLambertMaterial({ color: 0x1e293b });
    const jambL = new THREE.Mesh(new THREE.BoxGeometry(1.2, 3.9, 0.32), frameMat);
    jambL.position.set(-11.0, 1.95, 3.0);
    const jambR = jambL.clone();
    jambR.position.z = 7.4;
    const archSign = new THREE.Mesh(
      new THREE.PlaneGeometry(3.8, 0.62),
      new THREE.MeshBasicMaterial({
        map: this.createSignTexture('TRAINING RANGE // 試煉靶場', '#0f172a', '#4ade80'),
      }),
    );
    archSign.rotation.y = Math.PI * 0.5;
    archSign.position.set(-10.42, 4.35, 5.2);
    g.add(jambL, jambR, archSign);

    // 技能樹與創造模式獨立小終端（武器檯南端旁）
    const skPed = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.15, 0.9), frameMat);
    skPed.position.set(-7.6, 0.575, 2.0);
    const skScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(1.1, 0.65),
      new THREE.MeshBasicMaterial({
        map: this.createSignTexture('SKILL TREE [K]', '#1e1b4b', '#c084fc'),
      }),
    );
    skScreen.rotation.y = Math.PI * 0.5;
    skScreen.position.set(-7.1, 1.48, 2.0);
    const skOrb = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.22, 0),
      new THREE.MeshBasicMaterial({ color: 0xc084fc, wireframe: true }),
    );
    skOrb.position.set(-7.6, 1.65, 2.0);
    this.floatingProps.push(skOrb);
    g.add(skPed, skScreen, skOrb);

    // 靶場地板與天花板
    const floorTex = this.createTileTexture('#27303a', '#1b222a', 16);
    floorTex.repeat.set(rangeW / 2.0, rangeD / 2.0);
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(rangeW, rangeD),
      new THREE.MeshLambertMaterial({ map: floorTex }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(cx, 0.004, cz);

    const ceiling = new THREE.Mesh(
      new THREE.PlaneGeometry(rangeW, rangeD),
      new THREE.MeshLambertMaterial({ color: 0x161d26 }),
    );
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.set(cx, H, cz);
    g.add(floor, ceiling);

    // 靶場三面防彈牆面
    const wallTex = this.createLabPanelTexture();
    wallTex.repeat.set(6, 2);
    const wallMat = new THREE.MeshLambertMaterial({ map: wallTex });
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(1.0, H, rangeD), wallMat);
    backWall.position.set(-37.0, H * 0.5, cz);
    const northWall = new THREE.Mesh(new THREE.BoxGeometry(rangeW, H, 1.0), wallMat);
    northWall.position.set(cx, H * 0.5, -6.0);
    const southWall = new THREE.Mesh(new THREE.BoxGeometry(rangeW, H, 1.0), wallMat);
    southWall.position.set(cx, H * 0.5, 11.0);
    g.add(backWall, northWall, southWall);

    // 靶場距離標線（5m / 10m / 15m / 20m）與警示線
    const lineMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
    const greenLineMat = new THREE.MeshBasicMaterial({ color: 0x4ade80 });
    for (const [lx, isWarn] of [
      [-15.5, true],
      [-20.5, false],
      [-25.5, false],
      [-30.5, false],
      [-34.5, true],
    ] as const) {
      const strip = new THREE.Mesh(
        new THREE.PlaneGeometry(0.18, rangeD - 2.4),
        isWarn ? lineMat : greenLineMat,
      );
      strip.rotation.x = -Math.PI / 2;
      strip.position.set(lx, 0.02, cz);
      g.add(strip);
    }

    // 兩根戰術練習柱（可練兩段蹬牆跳、撞牆處決與飛錘折射）
    const pillarMat = new THREE.MeshLambertMaterial({ color: 0x475569 });
    const trimMat = new THREE.MeshLambertMaterial({ color: 0x334155 });
    for (const pz of [-1.2, 6.6]) {
      const pBody = new THREE.Mesh(new THREE.BoxGeometry(1.5, H, 1.5), pillarMat);
      pBody.position.set(-22.5, H * 0.5, pz);
      const pBase = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.45, 1.68), trimMat);
      pBase.position.set(-22.5, 0.225, pz);
      g.add(pBody, pBase);
    }

    // 靶場控制檯（位於入口左內側 (-14.2, 9.6)）
    const desk = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.05, 1.2), frameMat);
    desk.position.set(-14.2, 0.525, 9.6);
    const consoleScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(1.9, 0.65),
      new THREE.MeshBasicMaterial({
        map: this.createSignTexture('RANGE CTRL // Lv.1-3', '#052e16', '#4ade80'),
      }),
    );
    consoleScreen.rotation.y = Math.PI;
    consoleScreen.position.set(-14.2, 1.48, 9.05);
    g.add(desk, consoleScreen);

    // 靶場頂燈條與主點光源（明亮清晰方便看清粒子與傷害測試）
    const stripMat = new THREE.MeshBasicMaterial({ color: 0xdbeafe });
    for (const lx of [-17.5, -24.5, -31.5]) {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.12, rangeD - 4.0), stripMat);
      strip.position.set(lx, H - 0.1, cz);
      g.add(strip);
    }
    const rLight1 = new THREE.PointLight(0xe0f2fe, 2.2, 26, 1.35);
    rLight1.position.set(-19.0, H - 1.1, cz);
    const rLight2 = new THREE.PointLight(0xe0f2fe, 2.2, 26, 1.35);
    rLight2.position.set(-31.0, H - 1.1, cz);
    g.add(rLight1, rLight2);

    this.group.add(g);
  }

  private createTileTexture(fill: string, border: string, size: number): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = fill;
    ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = border;
    ctx.lineWidth = 2;
    ctx.strokeRect(0, 0, size, size);
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.magFilter = THREE.NearestFilter;
    tex.minFilter = THREE.NearestFilter;
    return tex;
  }

  private createLabPanelTexture(): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#5c6674';
    ctx.fillRect(0, 0, 64, 64);
    ctx.strokeStyle = '#3f4754';
    ctx.lineWidth = 3;
    ctx.strokeRect(2, 2, 60, 60);
    ctx.fillStyle = '#4a5362';
    ctx.fillRect(6, 42, 52, 16);
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.magFilter = THREE.NearestFilter;
    tex.minFilter = THREE.NearestFilter;
    return tex;
  }

  private createSignTexture(text: string, bg: string, fg: string): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 64;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 256, 64);
    ctx.strokeStyle = fg;
    ctx.lineWidth = 4;
    ctx.strokeRect(3, 3, 250, 58);
    ctx.fillStyle = fg;
    ctx.font = 'bold 18px Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 128, 33);
    const tex = new THREE.CanvasTexture(canvas);
    tex.magFilter = THREE.NearestFilter;
    tex.minFilter = THREE.NearestFilter;
    return tex;
  }

  private createMonitorTexture(): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 64;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#0b1220';
    ctx.fillRect(0, 0, 128, 64);
    ctx.strokeStyle = '#1e3a5f';
    ctx.lineWidth = 1;
    for (let x = 0; x < 128; x += 16) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 64);
      ctx.stroke();
    }
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(6, 44);
    ctx.lineTo(28, 30);
    ctx.lineTo(48, 38);
    ctx.lineTo(72, 18);
    ctx.lineTo(96, 26);
    ctx.lineTo(120, 14);
    ctx.stroke();
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(8, 8, 36, 5);
    const tex = new THREE.CanvasTexture(canvas);
    tex.magFilter = THREE.NearestFilter;
    tex.minFilter = THREE.NearestFilter;
    return tex;
  }
}
