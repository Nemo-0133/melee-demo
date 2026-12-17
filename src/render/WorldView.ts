import * as THREE from 'three';
import type { ColliderBox, CollisionWorld } from '../world/CollisionWorld';
import type { FloorStyle, ResearcherCorpseSpec, RoomVisualMeta, WallPosterSpec } from '../world/RoomTemplates';
import type { SpawnerVent } from '../ai/AIDirector';

export interface DoorVisualConfig {
  x: number;
  z: number;
  width: number;
  height: number;
}

export class WorldView {
  private readonly group = new THREE.Group();
  private doorLeftMesh: THREE.Mesh | null = null;
  private doorRightMesh: THREE.Mesh | null = null;
  private doorStatusMat: THREE.MeshBasicMaterial | null = null;
  private readonly ventLightMats = new Map<string, THREE.MeshBasicMaterial>();
  private doorSlideDistance = 2.6;
  private doorBaseLeftX = -1.3;
  private doorBaseRightX = 1.3;

  constructor(scene: THREE.Scene) {
    scene.add(this.group);
  }

  public buildFromWorld(
    world: CollisionWorld,
    roomWidth: number,
    roomDepth: number,
    wallHeight: number,
    doorConfig: DoorVisualConfig,
    vents: readonly SpawnerVent[] = [],
    hasGlassDome = true,
    visualMeta?: RoomVisualMeta,
  ): void {
    this.clear();

    const floorStyle: FloorStyle = visualMeta?.floorStyle ?? 'courtyard_grid';
    const wallA = visualMeta?.wallColorA ?? '#6b7280';
    const wallB = visualMeta?.wallColorB ?? '#535966';
    const useGlassDome = visualMeta ? visualMeta.hasGlassDome : hasGlassDome;

    // 1. 主地板與主題地磚裝飾
    this.buildFloor(roomWidth, roomDepth, floorStyle, visualMeta?.isCircularHall ?? false);

    // 2. 無玻璃頂房間：搭建密閉室內天花板、結構橫樑與 LED 燈條；有玻璃頂則搭建高空玻璃穹頂
    if (useGlassDome) {
      this.buildGlassDome(roomWidth, roomDepth, wallHeight);
    } else {
      this.buildIndoorCeiling(
        roomWidth,
        roomDepth,
        wallHeight,
        visualMeta?.ceilingColor ?? 0x1e2530,
        visualMeta?.lightStripColor ?? 0x93c5fd,
      );
    }

    // 3. 房間點光源
    if (visualMeta?.pointLights) {
      for (const pl of visualMeta.pointLights) {
        const light = new THREE.PointLight(pl.color, pl.intensity, pl.distance, 1.35);
        light.position.set(pl.x, pl.y, pl.z);
        this.group.add(light);
      }
    }

    const wallTex = this.createGridTexture(wallA, wallB, 16);
    const mats = {
      wall: new THREE.MeshLambertMaterial({ map: wallTex }),
      innerWall: new THREE.MeshLambertMaterial({ color: 0x475569 }),
      pillar: new THREE.MeshLambertMaterial({ color: 0x475569 }),
      pillarTrim: new THREE.MeshLambertMaterial({ color: 0x334155 }),
      woodDark: new THREE.MeshLambertMaterial({ color: 0x7c4f26 }),
      woodLight: new THREE.MeshLambertMaterial({ color: 0xb2824b }),
      metalDark: new THREE.MeshLambertMaterial({ color: 0x2f3742 }),
      metalLight: new THREE.MeshLambertMaterial({ color: 0x94a3b8 }),
      concrete: new THREE.MeshLambertMaterial({ color: 0x808791 }),
      hazard: new THREE.MeshLambertMaterial({ color: 0xd99b26 }),
      boxClutter: new THREE.MeshLambertMaterial({ color: 0x947452 }),
    };

    // 4. 依物件 ID 前綴與 ColliderTag 渲染豐富的主題家具與結構
    for (const box of world.getColliders()) {
      if (box.tag === 'door' || box.tag === 'exit' || box.tag === 'crate' || box.tag === 'barrel') {
        continue;
      }

      const w = box.maxX - box.minX;
      const d = box.maxZ - box.minZ;
      const h = box.height;
      const cx = (box.minX + box.maxX) * 0.5;
      const cz = (box.minZ + box.maxZ) * 0.5;

      if (box.id.startsWith('labtable-')) {
        this.buildLabTable(cx, cz, w, d, h);
        continue;
      }
      if (box.id.startsWith('bookshelf-')) {
        this.buildBookshelf(cx, cz, w, d, h);
        continue;
      }
      if (box.id.startsWith('glassbox-')) {
        this.buildGlassTerrarium(cx, cz, w, d, h);
        continue;
      }
      if (box.id.startsWith('cafetable-')) {
        this.buildCafeteriaTable(cx, cz, w, d, h);
        continue;
      }
      if (box.id.startsWith('kitchencounter-')) {
        this.buildKitchenCounter(cx, cz, w, d, h);
        continue;
      }
      if (box.id.startsWith('cryopod-')) {
        this.buildCryoPod(cx, cz, w, d, h);
        continue;
      }
      if (box.id.startsWith('reactor-')) {
        this.buildReactorPylon(cx, cz, w, d, h);
        continue;
      }
      if (box.id.startsWith('planter-')) {
        this.buildBotanicalPlanter(cx, cz, w, d, h);
        continue;
      }
      if (box.id.startsWith('innerwall-')) {
        this.buildInteriorPartitionWall(cx, cz, w, d, h, mats.wall, mats.pillarTrim);
        continue;
      }

      switch (box.tag) {
        case 'wall': {
          const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats.wall);
          mesh.position.set(cx, h * 0.5, cz);
          this.group.add(mesh);
          break;
        }
        case 'pillar':
          this.buildPillar(cx, cz, w, d, h, mats.pillar, mats.pillarTrim);
          break;
        case 'table':
          this.buildTable(cx, cz, w, d, h, mats.woodDark, mats.metalDark);
          break;
        case 'barricade':
          this.buildBarricade(cx, cz, w, d, h, mats.concrete, mats.hazard);
          break;
        case 'shelf':
          this.buildShelf(box, mats.metalDark, mats.woodDark, mats.boxClutter);
          break;
        case 'bench':
          this.buildBench(cx, cz, w, d, h, mats.woodLight, mats.metalDark);
          break;
      }
    }

    // 5. 張貼於牆面的簡報、解剖圖與設施海報
    if (visualMeta?.posters) {
      for (const poster of visualMeta.posters) {
        this.buildWallPoster(poster);
      }
    }

    if (visualMeta?.corpses) {
      for (const corpse of visualMeta.corpses) {
        this.buildResearcherCorpse(corpse);
      }
    }

    this.buildAnimatedDoor(doorConfig, wallHeight);
    this.buildSpawnerVents(vents);
  }

  public clear(): void {
    this.doorLeftMesh = null;
    this.doorRightMesh = null;
    this.doorStatusMat = null;
    this.ventLightMats.clear();
    while (this.group.children.length > 0) {
      this.group.remove(this.group.children[0]);
    }
  }

  public updateDoorAnimation(openProgress: number, isOpenTarget: boolean): void {
    if (!this.doorLeftMesh || !this.doorRightMesh || !this.doorStatusMat) return;
    const t = Math.max(0, Math.min(1, openProgress));
    const eased = t * t * (3 - 2 * t);
    this.doorLeftMesh.position.x = this.doorBaseLeftX - this.doorSlideDistance * eased;
    this.doorRightMesh.position.x = this.doorBaseRightX + this.doorSlideDistance * eased;
    this.doorStatusMat.color.setHex(isOpenTarget ? 0x34d399 : 0xef4444);
  }

  public updateVentLights(vents: readonly SpawnerVent[]): void {
    for (const v of vents) {
      const mat = this.ventLightMats.get(v.id);
      if (!mat) continue;
      mat.color.setHex(v.flashTimer > 0 ? 0xf97316 : 0x334155);
    }
  }

  private buildFloor(roomWidth: number, roomDepth: number, style: FloorStyle, isCircular: boolean): void {
    let floorTex: THREE.CanvasTexture;
    if (style === 'cafeteria_check') {
      floorTex = this.createCheckerTexture('#d8ceb8', '#686d76', 32);
      floorTex.repeat.set(roomWidth / 3.0, (roomDepth + 8) / 3.0);
    } else if (style === 'lab_clean') {
      floorTex = this.createGridTexture('#cbd5e1', '#94a3b8', 16);
      floorTex.repeat.set(roomWidth / 2.0, (roomDepth + 8) / 2.0);
    } else if (style === 'cryo_metal') {
      floorTex = this.createGridTexture('#29384a', '#1b2636', 16);
      floorTex.repeat.set(roomWidth / 2.2, (roomDepth + 8) / 2.2);
    } else if (style === 'reactor_plate') {
      floorTex = this.createGridTexture('#3b3a3d', '#242326', 16);
      floorTex.repeat.set(roomWidth / 2.4, (roomDepth + 8) / 2.4);
    } else if (style === 'rotunda_radial') {
      floorTex = this.createCheckerTexture('#3f4856', '#2e3642', 32);
      floorTex.repeat.set(roomWidth / 4.0, (roomDepth + 8) / 4.0);
    } else if (style === 'botanical_stone') {
      floorTex = this.createGridTexture('#57605a', '#434b46', 16);
      floorTex.repeat.set(roomWidth / 2.4, (roomDepth + 8) / 2.4);
    } else {
      floorTex = this.createGridTexture('#4a4d52', '#3c3f45', 16);
      floorTex.repeat.set(roomWidth / 2.2, (roomDepth + 8) / 2.2);
    }

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(roomWidth, roomDepth + 8),
      new THREE.MeshLambertMaterial({ map: floorTex }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.z = -4;
    this.group.add(floor);

    if (style === 'rotunda_radial' || isCircular) {
      // 圓形大廳專屬「同心幾何放射地磚紋飾」
      const ringSpecs: [number, number, number][] = [
        [24.5, 25.6, style === 'rotunda_radial' ? 0xd4a437 : 0x64748b],
        [15.6, 17.2, style === 'rotunda_radial' ? 0x1e293b : 0x334155],
        [7.2, 8.2, style === 'rotunda_radial' ? 0xd4a437 : 0x475569],
        [0.4, 3.6, style === 'rotunda_radial' ? 0x1e293b : 0x262f3b],
      ];
      for (const [innerR, outerR, col] of ringSpecs) {
        const ring = new THREE.Mesh(
          new THREE.RingGeometry(innerR, outerR, 32),
          new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide }),
        );
        ring.rotation.x = -Math.PI / 2;
        ring.position.set(0, 0.022, 0);
        this.group.add(ring);
      }

      // 八道放射地磚引導線
      const spokeMat = new THREE.MeshBasicMaterial({
        color: style === 'rotunda_radial' ? 0x94a3b8 : 0x64748b,
      });
      for (let i = 0; i < 4; i++) {
        const spoke = new THREE.Mesh(new THREE.PlaneGeometry(0.45, roomWidth * 0.78), spokeMat);
        spoke.rotation.x = -Math.PI / 2;
        spoke.rotation.z = (i * Math.PI) / 4;
        spoke.position.set(0, 0.018, 0);
        this.group.add(spoke);
      }
    } else {
      const laneW = 6.0;
      const laneColor =
        style === 'lab_clean'
          ? 0x94a3b8
          : style === 'cafeteria_check'
            ? 0x854d27
            : style === 'cryo_metal'
              ? 0x1e3a5f
              : 0x595e66;
      const lane = new THREE.Mesh(
        new THREE.PlaneGeometry(laneW, roomDepth + 5),
        new THREE.MeshLambertMaterial({ color: laneColor }),
      );
      lane.rotation.x = -Math.PI / 2;
      lane.position.set(0, 0.015, -2.5);
      this.group.add(lane);

      const stripeCol =
        style === 'reactor_plate' ? 0xf59e0b : style === 'cryo_metal' ? 0x38bdf8 : 0x94a3b8;
      const stripeMat = new THREE.MeshBasicMaterial({ color: stripeCol });
      const stripeGeo = new THREE.PlaneGeometry(0.16, roomDepth + 2);
      for (const side of [-1, 1]) {
        const stripe = new THREE.Mesh(stripeGeo, stripeMat);
        stripe.rotation.x = -Math.PI / 2;
        stripe.position.set(side * (laneW * 0.5 - 0.25), 0.02, -1);
        this.group.add(stripe);
      }
    }
  }

  private buildIndoorCeiling(
    roomWidth: number,
    roomDepth: number,
    wallHeight: number,
    ceilColor: number,
    stripColor: number,
  ): void {
    const ceiling = new THREE.Mesh(
      new THREE.PlaneGeometry(roomWidth + 2, roomDepth + 10),
      new THREE.MeshLambertMaterial({ color: ceilColor }),
    );
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.set(0, wallHeight, -4);
    this.group.add(ceiling);

    const beamMat = new THREE.MeshLambertMaterial({ color: 0x2a3342 });
    const stripMat = new THREE.MeshBasicMaterial({ color: stripColor });
    const rows = Math.max(3, Math.floor(roomDepth / 12));
    for (let i = 0; i < rows; i++) {
      const bz = -roomDepth * 0.4 + (i / Math.max(1, rows - 1)) * (roomDepth * 0.8);
      const beam = new THREE.Mesh(new THREE.BoxGeometry(roomWidth - 1.5, 0.36, 0.5), beamMat);
      beam.position.set(0, wallHeight - 0.18, bz);
      this.group.add(beam);

      for (const side of [-1, 1]) {
        const strip = new THREE.Mesh(new THREE.BoxGeometry(roomWidth * 0.28, 0.12, 0.35), stripMat);
        strip.position.set(side * roomWidth * 0.22, wallHeight - 0.1, bz + 2.8);
        this.group.add(strip);
      }
    }
  }

  /** 實驗室實驗桌（白鋼檯面 ＋ 桌上固定顯微鏡 ＋ 彩色試管架） */
  private buildLabTable(cx: number, cz: number, w: number, d: number, h: number): void {
    const topMat = new THREE.MeshLambertMaterial({ color: 0xe2e8f0 });
    const baseMat = new THREE.MeshLambertMaterial({ color: 0x334155 });
    const scopeMat = new THREE.MeshLambertMaterial({ color: 0x1e293b });
    const lensMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });

    const top = new THREE.Mesh(new THREE.BoxGeometry(w, 0.12, d), topMat);
    top.position.set(cx, h - 0.06, cz);
    const cabinet = new THREE.Mesh(new THREE.BoxGeometry(w * 0.88, h - 0.14, d * 0.84), baseMat);
    cabinet.position.set(cx, (h - 0.14) * 0.5, cz);
    this.group.add(top, cabinet);

    // 桌上裝飾：白板檢體盤（另一側預留給可抓取的真實 3D 顯微鏡，避免重疊穿模）
    const tray = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.03, 0.32), lensMat);
    tray.position.set(cx + (w > d ? w * 0.1 : 0), h + 0.015, cz + (d >= w ? d * 0.1 : 0));
    this.group.add(tray);

    // 桌上發光試管架
    const rack = new THREE.Group();
    const rBase = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.06, 0.12), scopeMat);
    rack.add(rBase);
    const vialCols = [0x4ade80, 0x38bdf8, 0xfacc15, 0xef4444];
    for (let i = 0; i < 4; i++) {
      const v = new THREE.Mesh(
        new THREE.CylinderGeometry(0.022, 0.022, 0.22, 6),
        new THREE.MeshBasicMaterial({ color: vialCols[i] }),
      );
      v.position.set(-0.12 + i * 0.08, 0.12, 0);
      rack.add(v);
    }
    rack.position.set(cx + (w > d ? w * 0.24 : 0), h + 0.03, cz + (d >= w ? d * 0.22 : 0));
    this.group.add(rack);
  }

  /** 實驗室書櫃（多層滿排彩色研究報告與檔案夾） */
  private buildBookshelf(cx: number, cz: number, w: number, d: number, h: number): void {
    const frameMat = new THREE.MeshLambertMaterial({ color: 0x3b2a1e });
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), frameMat);
    body.position.set(cx, h * 0.5, cz);
    this.group.add(body);

    const bookColors = [0xb91c1c, 0x1d4ed8, 0x15803d, 0xd97706, 0xe2e8f0, 0x6d28d9];
    const isLongZ = d > w;
    const span = isLongZ ? d - 0.5 : w - 0.5;
    const slots = Math.max(4, Math.floor(span / 0.55));
    const faceOffset = (isLongZ ? w : d) * 0.5 + 0.03;

    for (const ly of [0.65, 1.4, 2.15, 2.75]) {
      for (let i = 0; i < slots; i++) {
        const offset = -span * 0.46 + (i / Math.max(1, slots - 1)) * span * 0.92;
        const bh = 0.34 + ((i * 7 + Math.round(ly * 10)) % 3) * 0.06;
        const bMat = new THREE.MeshLambertMaterial({
          color: bookColors[(i + Math.round(ly * 3)) % bookColors.length],
        });
        const book = new THREE.Mesh(
          new THREE.BoxGeometry(isLongZ ? 0.24 : 0.36, bh, isLongZ ? 0.36 : 0.24),
          bMat,
        );
        const sideSign = cx < 0 ? 1 : -1;
        if (isLongZ) {
          book.position.set(cx + sideSign * (faceOffset - 0.14), ly, cz + offset);
        } else {
          book.position.set(cx + offset, ly, cz + faceOffset - 0.14);
        }
        this.group.add(book);
      }
    }
  }

  /** 發光玻璃生態／生物培養箱（Glass Terrarium / Containment Box） */
  private buildGlassTerrarium(cx: number, cz: number, w: number, d: number, h: number): void {
    const baseMat = new THREE.MeshLambertMaterial({ color: 0x1e293b });
    const glassMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.26,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const specimenMat = new THREE.MeshBasicMaterial({ color: 0x4ade80, wireframe: true });
    const soilMat = new THREE.MeshLambertMaterial({ color: 0x3f2e21 });

    const ped = new THREE.Mesh(new THREE.BoxGeometry(w, 0.52, d), baseMat);
    ped.position.set(cx, 0.26, cz);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(w + 0.06, 0.2, d + 0.06), baseMat);
    cap.position.set(cx, h - 0.1, cz);

    const glassH = h - 0.72;
    const glass = new THREE.Mesh(new THREE.BoxGeometry(w * 0.94, glassH, d * 0.94), glassMat);
    glass.position.set(cx, 0.52 + glassH * 0.5, cz);

    // 四角金屬邊柱
    const postGeo = new THREE.BoxGeometry(0.1, glassH, 0.1);
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const post = new THREE.Mesh(postGeo, baseMat);
        post.position.set(cx + sx * (w * 0.47), 0.52 + glassH * 0.5, cz + sz * (d * 0.47));
        this.group.add(post);
      }
    }

    // 箱內培養基質與發光標本株
    const bed = new THREE.Mesh(new THREE.BoxGeometry(w * 0.82, 0.18, d * 0.82), soilMat);
    bed.position.set(cx, 0.61, cz);
    const bioCore = new THREE.Mesh(new THREE.DodecahedronGeometry(Math.min(w, d) * 0.24, 0), specimenMat);
    bioCore.position.set(cx, 0.52 + glassH * 0.5, cz);

    this.group.add(ped, cap, glass, bed, bioCore);
  }

  /** 鎖死於地面的美式高校長條餐廳餐桌（含雙側連體長凳、地面鋼座與桌上鍋具餐盤） */
  private buildCafeteriaTable(cx: number, cz: number, w: number, d: number, h: number): void {
    const isLongZ = d >= w;
    const tableLen = isLongZ ? d : w;
    const totalW = isLongZ ? w : d;

    const topMat = new THREE.MeshLambertMaterial({ color: 0xe5e0d5 });
    const edgeMat = new THREE.MeshLambertMaterial({ color: 0x334155 });
    const benchMat = new THREE.MeshLambertMaterial({ color: 0xb91c1c });
    const steelMat = new THREE.MeshLambertMaterial({ color: 0x94a3b8 });

    const g = new THREE.Group();
    g.position.set(cx, 0, cz);
    if (!isLongZ) g.rotation.y = Math.PI * 0.5;

    // 桌面（佔中央約 54% 寬度，兩側留給連體固定長凳）
    const tableW = totalW * 0.52;
    const top = new THREE.Mesh(new THREE.BoxGeometry(tableW, 0.1, tableLen), topMat);
    top.position.y = h - 0.05;
    g.add(top);

    // 兩側與桌面剛性相連並鎖死於地面的高校長條凳
    const benchOffset = totalW * 0.39;
    for (const side of [-1, 1]) {
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.08, tableLen * 0.96), benchMat);
      seat.position.set(side * benchOffset, 0.46, 0);
      g.add(seat);
    }

    // 地面螺栓鋼座 ＋ 貫穿桌與雙凳的鋼管支撐架
    const legCount = Math.max(2, Math.round(tableLen / 3.0));
    for (let i = 0; i < legCount; i++) {
      const lz = -tableLen * 0.38 + (i / Math.max(1, legCount - 1)) * (tableLen * 0.76);
      const anchorPlate = new THREE.Mesh(new THREE.BoxGeometry(totalW * 0.86, 0.05, 0.28), edgeMat);
      anchorPlate.position.set(0, 0.025, lz);
      const centerPost = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, h - 0.1, 7), edgeMat);
      centerPost.position.set(0, (h - 0.1) * 0.5, lz);
      const crossBar = new THREE.Mesh(new THREE.BoxGeometry(totalW * 0.82, 0.08, 0.08), edgeMat);
      crossBar.position.set(0, 0.38, lz);
      g.add(anchorPlate, centerPost, crossBar);
    }

    // 桌上裝飾：兩組不鏽鋼餐盤（中央與另一端留給可抓取投擲的真實湯鍋）
    const tray1 = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.03, 0.56), steelMat);
    tray1.position.set(0.14, h + 0.015, tableLen * 0.36);
    const tray2 = tray1.clone();
    tray2.position.set(-0.14, h + 0.015, -tableLen * 0.38);
    g.add(tray1, tray2);

    this.group.add(g);
  }

  /** 餐廳不鏽鋼取餐檯與大湯鍋 */
  private buildKitchenCounter(cx: number, cz: number, w: number, d: number, h: number): void {
    const bodyMat = new THREE.MeshLambertMaterial({ color: 0x475569 });
    const topMat = new THREE.MeshLambertMaterial({ color: 0xcbd5e1 });
    const potMat = new THREE.MeshLambertMaterial({ color: 0x94a3b8 });
    const glassMat = new THREE.MeshBasicMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.25 });

    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h - 0.1, d), bodyMat);
    body.position.set(cx, (h - 0.1) * 0.5, cz);
    const top = new THREE.Mesh(new THREE.BoxGeometry(w + 0.1, 0.1, d + 0.1), topMat);
    top.position.set(cx, h - 0.05, cz);
    const sneezeGuard = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.55, d * 0.92), glassMat);
    sneezeGuard.position.set(cx + (cx < 0 ? w * 0.45 : -w * 0.45), h + 0.28, cz);
    this.group.add(body, top, sneezeGuard);

    // 兩端保溫槽（中段檯面留給可抓取的不鏽鋼鍋具）
    for (const oz of [-d * 0.4, d * 0.4]) {
      const warmer = new THREE.Mesh(new THREE.BoxGeometry(w * 0.55, 0.08, 1.1), potMat);
      warmer.position.set(cx, h + 0.04, cz + oz);
      this.group.add(warmer);
    }
  }

  /** 低溫冷凍液氮封存槽 */
  private buildCryoPod(cx: number, cz: number, w: number, d: number, h: number): void {
    const r = Math.min(w, d) * 0.46;
    const capMat = new THREE.MeshLambertMaterial({ color: 0x1e293b });
    const glassMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
    });
    const coreMat = new THREE.MeshBasicMaterial({ color: 0x7dd3fc, wireframe: true });

    const bot = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.06, r * 1.12, 0.55, 12), capMat);
    bot.position.set(cx, 0.275, cz);
    const top = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.08, r * 1.06, 0.55, 12), capMat);
    top.position.set(cx, h - 0.275, cz);
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.9, r * 0.9, h - 1.1, 12), glassMat);
    cyl.position.set(cx, h * 0.5, cz);
    const core = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.36, r * 0.36, h - 1.5, 8), coreMat);
    core.position.set(cx, h * 0.5, cz);
    this.group.add(bot, top, cyl, core);
  }

  /** 工業反應核心高塔 */
  private buildReactorPylon(cx: number, cz: number, w: number, d: number, h: number): void {
    const steelMat = new THREE.MeshLambertMaterial({ color: 0x27272a });
    const glowMat = new THREE.MeshBasicMaterial({ color: 0xf97316 });

    const core = new THREE.Mesh(new THREE.BoxGeometry(w * 0.88, h, d * 0.88), steelMat);
    core.position.set(cx, h * 0.5, cz);
    this.group.add(core);

    for (const ry of [1.4, 3.2, 5.2, 7.0]) {
      if (ry >= h - 0.5) continue;
      const ring = new THREE.Mesh(new THREE.BoxGeometry(w, 0.32, d), glowMat);
      ring.position.set(cx, ry, cz);
      this.group.add(ring);
    }
  }

  /** 溫室巨型綠植培養槽 */
  private buildBotanicalPlanter(cx: number, cz: number, w: number, d: number, h: number): void {
    const concreteMat = new THREE.MeshLambertMaterial({ color: 0x64748b });
    const soilMat = new THREE.MeshLambertMaterial({ color: 0x3b2a1e });
    const leafMat = new THREE.MeshLambertMaterial({ color: 0x2f855a });
    const brightLeafMat = new THREE.MeshLambertMaterial({ color: 0x48bb78 });

    const wall = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), concreteMat);
    wall.position.set(cx, h * 0.5, cz);
    const soil = new THREE.Mesh(new THREE.BoxGeometry(w - 0.3, 0.14, d - 0.3), soilMat);
    soil.position.set(cx, h - 0.04, cz);
    this.group.add(wall, soil);

    const isLongZ = d > w;
    const count = Math.max(2, Math.floor((isLongZ ? d : w) / 2.2));
    for (let i = 0; i < count; i++) {
      const off = -((isLongZ ? d : w) * 0.38) + (i / Math.max(1, count - 1)) * ((isLongZ ? d : w) * 0.76);
      const bush = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.75 + (i % 2) * 0.22, 0),
        i % 2 === 0 ? leafMat : brightLeafMat,
      );
      bush.position.set(cx + (isLongZ ? 0 : off), h + 0.52, cz + (isLongZ ? off : 0));
      this.group.add(bush);
    }
  }

  /** 室內可蹬牆隔牆（帶踢腳線與頂緣收邊） */
  private buildInteriorPartitionWall(
    cx: number,
    cz: number,
    w: number,
    d: number,
    h: number,
    wallMat: THREE.Material,
    trimMat: THREE.Material,
  ): void {
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat);
    body.position.set(cx, h * 0.5, cz);
    const base = new THREE.Mesh(new THREE.BoxGeometry(w + 0.08, 0.36, d + 0.08), trimMat);
    base.position.set(cx, 0.18, cz);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(w + 0.1, 0.22, d + 0.1), trimMat);
    cap.position.set(cx, h + 0.06, cz);
    this.group.add(body, base, cap);
  }

  /** 張貼於牆面的研究簡報／解剖圖／建築藍圖／警示海報 */

  /** 繪製遇難實驗室研究員屍體（染血白袍、傾倒肢體、血泊、散落紀錄板與胸牌） */
  private buildResearcherCorpse(spec: ResearcherCorpseSpec): void {
    const g = new THREE.Group();
    const coatMat = new THREE.MeshLambertMaterial({ color: 0xd8dce0 });
    const stainedCoatMat = new THREE.MeshLambertMaterial({ color: 0x993338 });
    const pantsMat = new THREE.MeshLambertMaterial({ color: 0x2c3340 });
    const skinMat = new THREE.MeshLambertMaterial({ color: 0xc4a495 });
    const hairMat = new THREE.MeshLambertMaterial({ color: 0x1f1b1a });
    const shoeMat = new THREE.MeshLambertMaterial({ color: 0x16181d });
    const bloodPoolMat = new THREE.MeshBasicMaterial({
      color: 0x5c0c10,
      transparent: true,
      opacity: 0.86,
      depthWrite: false,
    });
    const boardMat = new THREE.MeshLambertMaterial({ color: 0x5a3e28 });
    const paperMat = new THREE.MeshLambertMaterial({ color: 0xe2e8f0 });
    const badgeMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });

    // 地面暗紅血泊與噴濺點
    const pool = new THREE.Mesh(new THREE.CircleGeometry(0.88, 12), bloodPoolMat);
    pool.rotation.x = -Math.PI * 0.5;
    pool.position.set(0.08, 0.022, -0.05);
    g.add(pool);
    for (let i = 0; i < 4; i++) {
      const a = i * 1.65 + spec.yaw;
      const dot = new THREE.Mesh(new THREE.CircleGeometry(0.16 + (i % 2) * 0.1, 7), bloodPoolMat);
      dot.rotation.x = -Math.PI * 0.5;
      dot.position.set(Math.cos(a) * 0.92, 0.023, Math.sin(a) * 0.85);
      g.add(dot);
    }

    const faceDown = spec.pose === 'face_down';
    // 白袍軀幹（胸口沾染大片血跡）
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.2, 0.62), coatMat);
    torso.position.set(0, 0.11, -0.14);
    const bloodPatch = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.21, 0.34), stainedCoatMat);
    bloodPatch.position.set(0.04, 0.115, -0.12);
    const coatTail = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.15, 0.32), coatMat);
    coatTail.position.set(0, 0.085, 0.28);

    // 頭顱與黑髮
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.145, 8, 7), skinMat);
    head.position.set(faceDown ? 0.04 : -0.04, 0.135, -0.58);
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.58), hairMat);
    hair.position.set(head.position.x, 0.15, -0.59);
    hair.rotation.x = faceDown ? 0.3 : -0.6;

    // 散落手臂
    const armL = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.045, 0.62, 6), coatMat);
    armL.rotation.x = Math.PI * 0.5;
    armL.rotation.z = spec.pose === 'slumped' ? 0.95 : 0.55;
    armL.position.set(-0.36, 0.08, -0.26);
    const armR = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.045, 0.62, 6), stainedCoatMat);
    armR.rotation.x = Math.PI * 0.5;
    armR.rotation.z = -0.82;
    armR.position.set(0.38, 0.08, -0.18);

    // 雙腿與皮鞋
    const legL = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.055, 0.78, 7), pantsMat);
    legL.rotation.x = Math.PI * 0.5;
    legL.rotation.z = 0.16;
    legL.position.set(-0.15, 0.08, 0.66);
    const legR = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.055, 0.78, 7), pantsMat);
    legR.rotation.x = Math.PI * 0.5;
    legR.rotation.z = -0.24;
    legR.position.set(0.18, 0.08, 0.64);
    const shoeL = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.09, 0.2), shoeMat);
    shoeL.position.set(-0.22, 0.06, 1.06);
    const shoeR = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.09, 0.2), shoeMat);
    shoeR.position.set(0.28, 0.06, 1.02);

    // 胸前識別證與掉在一旁的實驗紀錄夾
    const badge = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.02, 0.11), badgeMat);
    badge.position.set(-0.12, 0.22, -0.26);
    const clipboard = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.025, 0.34), boardMat);
    clipboard.position.set(0.62, 0.02, -0.42);
    clipboard.rotation.y = 0.45;
    const paper = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.03, 0.28), paperMat);
    paper.position.set(0.62, 0.025, -0.42);
    paper.rotation.y = 0.45;

    g.add(torso, bloodPatch, coatTail, head, hair, armL, armR, legL, legR, shoeL, shoeR, badge, clipboard, paper);
    g.position.set(spec.x, 0, spec.z);
    g.rotation.y = spec.yaw;
    this.group.add(g);
  }

  private buildWallPoster(spec: WallPosterSpec): void {
    const frameMat = new THREE.MeshLambertMaterial({ color: 0x1e293b });
    const tex = this.createPosterTexture(spec.title, spec.accent, spec.kind);
    const g = new THREE.Group();
    g.position.set(spec.x, spec.y, spec.z);
    g.rotation.y = spec.rotY;

    const frame = new THREE.Mesh(new THREE.BoxGeometry(spec.width + 0.18, spec.height + 0.18, 0.08), frameMat);
    const board = new THREE.Mesh(
      new THREE.PlaneGeometry(spec.width, spec.height),
      new THREE.MeshBasicMaterial({ map: tex }),
    );
    board.position.z = 0.05;
    g.add(frame, board);
    this.group.add(g);
  }

  private buildSpawnerVents(vents: readonly SpawnerVent[]): void {
    const chuteMat = new THREE.MeshLambertMaterial({ color: 0x1e293b });
    const holeMat = new THREE.MeshBasicMaterial({ color: 0x090d14 });

    for (const v of vents) {
      const ventGroup = new THREE.Group();
      ventGroup.position.set(v.x, v.y, v.z);

      const frame = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.5, 2.0), chuteMat);
      const hole = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.9, 1.4), holeMat);
      hole.position.set(v.inwardX * 0.45, -0.15, v.inwardZ * 0.45);

      const lightMat = new THREE.MeshBasicMaterial({ color: 0x334155 });
      const beacon = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.22, 1.5), lightMat);
      beacon.position.set(v.inwardX * 0.35, -0.82, v.inwardZ * 0.35);

      this.ventLightMats.set(v.id, lightMat);
      ventGroup.add(frame, hole, beacon);
      this.group.add(ventGroup);
    }
  }

  private buildPillar(
    cx: number,
    cz: number,
    w: number,
    d: number,
    h: number,
    bodyMat: THREE.Material,
    trimMat: THREE.Material,
  ): void {
    const body = new THREE.Mesh(new THREE.BoxGeometry(w * 0.9, h, d * 0.9), bodyMat);
    body.position.set(cx, h * 0.5, cz);
    const base = new THREE.Mesh(new THREE.BoxGeometry(w, 0.5, d), trimMat);
    base.position.set(cx, 0.25, cz);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(w, 0.45, d), trimMat);
    cap.position.set(cx, h - 0.225, cz);
    this.group.add(body, base, cap);
  }

  private buildTable(
    cx: number,
    cz: number,
    w: number,
    d: number,
    h: number,
    topMat: THREE.Material,
    legMat: THREE.Material,
  ): void {
    const topThick = 0.14;
    const top = new THREE.Mesh(new THREE.BoxGeometry(w, topThick, d), topMat);
    top.position.set(cx, h - topThick * 0.5, cz);
    this.group.add(top);

    const legH = h - topThick;
    const legGeo = new THREE.BoxGeometry(0.14, legH, 0.14);
    const ox = w * 0.5 - 0.15;
    const oz = d * 0.5 - 0.15;
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const leg = new THREE.Mesh(legGeo, legMat);
        leg.position.set(cx + sx * ox, legH * 0.5, cz + sz * oz);
        this.group.add(leg);
      }
    }
  }

  private buildBarricade(
    cx: number,
    cz: number,
    w: number,
    d: number,
    h: number,
    concreteMat: THREE.Material,
    hazardMat: THREE.Material,
  ): void {
    const base = new THREE.Mesh(new THREE.BoxGeometry(w, h * 0.45, d), concreteMat);
    base.position.set(cx, h * 0.225, cz);
    const upper = new THREE.Mesh(new THREE.BoxGeometry(w * 0.98, h * 0.45, d * 0.65), concreteMat);
    upper.position.set(cx, h * 0.675, cz);
    const strip = new THREE.Mesh(new THREE.BoxGeometry(w * 0.98, h * 0.12, d * 0.68), hazardMat);
    strip.position.set(cx, h * 0.94, cz);
    this.group.add(base, upper, strip);
  }

  private buildShelf(
    box: ColliderBox,
    frameMat: THREE.Material,
    plankMat: THREE.Material,
    clutterMat: THREE.Material,
  ): void {
    const w = box.maxX - box.minX;
    const d = box.maxZ - box.minZ;
    const h = box.height;
    const cx = (box.minX + box.maxX) * 0.5;
    const cz = (box.minZ + box.maxZ) * 0.5;

    const postGeo = new THREE.BoxGeometry(0.14, h, 0.14);
    const ox = w * 0.5 - 0.08;
    const oz = d * 0.5 - 0.08;
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const post = new THREE.Mesh(postGeo, frameMat);
        post.position.set(cx + sx * ox, h * 0.5, cz + sz * oz);
        this.group.add(post);
      }
    }

    const levels = [0.65, 1.55, h - 0.1];
    const plankGeo = new THREE.BoxGeometry(w, 0.1, d);
    for (const ly of levels) {
      const plank = new THREE.Mesh(plankGeo, plankMat);
      plank.position.set(cx, ly, cz);
      this.group.add(plank);
    }

    const clutter1 = new THREE.Mesh(new THREE.BoxGeometry(w * 0.65, 0.55, d * 0.26), clutterMat);
    clutter1.position.set(cx, 0.98, cz - d * 0.22);
    const clutter2 = new THREE.Mesh(new THREE.BoxGeometry(w * 0.6, 0.65, d * 0.3), clutterMat);
    clutter2.position.set(cx, 1.92, cz + d * 0.18);
    this.group.add(clutter1, clutter2);
  }

  private buildBench(
    cx: number,
    cz: number,
    w: number,
    d: number,
    h: number,
    seatMat: THREE.Material,
    legMat: THREE.Material,
  ): void {
    const seat = new THREE.Mesh(new THREE.BoxGeometry(w, 0.12, d), seatMat);
    seat.position.set(cx, h - 0.06, cz);
    this.group.add(seat);

    const legH = h - 0.12;
    const isLongZ = d > w;
    const legGeo = isLongZ
      ? new THREE.BoxGeometry(w * 0.78, legH, 0.14)
      : new THREE.BoxGeometry(0.14, legH, d * 0.78);

    for (const side of [-1, 1]) {
      const leg = new THREE.Mesh(legGeo, legMat);
      if (isLongZ) {
        leg.position.set(cx, legH * 0.5, cz + side * (d * 0.5 - 0.28));
      } else {
        leg.position.set(cx + side * (w * 0.5 - 0.28), legH * 0.5, cz);
      }
      this.group.add(leg);
    }
  }

  private buildAnimatedDoor(cfg: DoorVisualConfig, wallHeight: number): void {
    const frameMat = new THREE.MeshLambertMaterial({ color: 0x262b33 });
    const leafMat = new THREE.MeshLambertMaterial({ color: 0x3b4452 });
    const trimMat = new THREE.MeshLambertMaterial({ color: 0x64748b });

    const lintelH = Math.max(0.5, wallHeight - cfg.height);
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(cfg.width + 1.4, lintelH, 1.15), frameMat);
    lintel.position.set(cfg.x, cfg.height + lintelH * 0.5, cfg.z);
    this.group.add(lintel);

    const jambGeo = new THREE.BoxGeometry(0.5, cfg.height, 1.3);
    const leftJamb = new THREE.Mesh(jambGeo, frameMat);
    leftJamb.position.set(cfg.x - cfg.width * 0.5 - 0.22, cfg.height * 0.5, cfg.z);
    const rightJamb = new THREE.Mesh(jambGeo, frameMat);
    rightJamb.position.set(cfg.x + cfg.width * 0.5 + 0.22, cfg.height * 0.5, cfg.z);
    this.group.add(leftJamb, rightJamb);

    this.doorStatusMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    const statusBar = new THREE.Mesh(
      new THREE.BoxGeometry(cfg.width - 0.5, 0.34, 1.38),
      this.doorStatusMat,
    );
    statusBar.position.set(cfg.x, cfg.height + 0.42, cfg.z);
    this.group.add(statusBar);

    const halfW = cfg.width * 0.5;
    const leafGeo = new THREE.BoxGeometry(halfW - 0.04, cfg.height, 0.48);
    const stripeGeo = new THREE.BoxGeometry(halfW - 0.45, 0.34, 0.54);

    this.doorLeftMesh = new THREE.Mesh(leafGeo, leafMat);
    const leftStripe = new THREE.Mesh(stripeGeo, trimMat);
    leftStripe.position.y = 0.2;
    this.doorLeftMesh.add(leftStripe);

    this.doorRightMesh = new THREE.Mesh(leafGeo, leafMat);
    const rightStripe = new THREE.Mesh(stripeGeo, trimMat);
    rightStripe.position.y = 0.2;
    this.doorRightMesh.add(rightStripe);

    this.doorBaseLeftX = cfg.x - halfW * 0.5;
    this.doorBaseRightX = cfg.x + halfW * 0.5;
    this.doorSlideDistance = halfW + 0.18;

    this.doorLeftMesh.position.set(this.doorBaseLeftX, cfg.height * 0.5, cfg.z);
    this.doorRightMesh.position.set(this.doorBaseRightX, cfg.height * 0.5, cfg.z);

    this.group.add(this.doorLeftMesh, this.doorRightMesh);
  }

  private buildGlassDome(roomWidth: number, roomDepth: number, wallHeight: number): void {
    const domeGeo = new THREE.SphereGeometry(1, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.5);
    const scaleX = roomWidth * 0.58;
    const scaleY = 16.0;
    const scaleZ = roomDepth * 0.58;

    const glassMat = new THREE.MeshBasicMaterial({
      color: 0xaad8ff,
      transparent: true,
      opacity: 0.16,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const glassDome = new THREE.Mesh(domeGeo, glassMat);
    glassDome.scale.set(scaleX, scaleY, scaleZ);
    glassDome.position.set(0, wallHeight - 0.8, 0);
    this.group.add(glassDome);

    const ribMat = new THREE.MeshBasicMaterial({
      color: 0x334155,
      wireframe: true,
      transparent: true,
      opacity: 0.45,
    });
    const ribCage = new THREE.Mesh(domeGeo, ribMat);
    ribCage.scale.set(scaleX * 0.996, scaleY * 0.996, scaleZ * 0.996);
    ribCage.position.set(0, wallHeight - 0.8, 0);
    this.group.add(ribCage);
  }

  private createGridTexture(fill: string, border: string, size: number): THREE.CanvasTexture {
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

  private createCheckerTexture(colA: string, colB: string, size: number): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d')!;
    const half = size / 2;
    ctx.fillStyle = colA;
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = colB;
    ctx.fillRect(0, 0, half, half);
    ctx.fillRect(half, half, half, half);

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.magFilter = THREE.NearestFilter;
    tex.minFilter = THREE.NearestFilter;
    return tex;
  }

  private createPosterTexture(
    title: string,
    accent: string,
    kind: WallPosterSpec['kind'],
  ): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 128;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, 256, 128);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 4;
    ctx.strokeRect(3, 3, 250, 122);

    // 標題列
    ctx.fillStyle = accent;
    ctx.fillRect(6, 6, 244, 22);
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 12px Consolas, monospace';
    ctx.fillText(title.slice(0, 32), 12, 21);

    // 內容圖表／簡報示意
    ctx.strokeStyle = accent;
    ctx.fillStyle = accent;
    if (kind === 'chart') {
      const bars = [26, 48, 36, 62, 54, 72];
      bars.forEach((bh, i) => {
        ctx.fillRect(20 + i * 22, 110 - bh, 14, bh);
      });
      ctx.fillStyle = '#cbd5e1';
      for (let r = 0; r < 4; r++) {
        ctx.fillRect(162, 42 + r * 16, 76 - r * 8, 6);
      }
    } else if (kind === 'anatomy') {
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(64, 54, 12, 0, Math.PI * 2);
      ctx.moveTo(64, 66);
      ctx.lineTo(64, 102);
      ctx.moveTo(40, 74);
      ctx.lineTo(88, 74);
      ctx.moveTo(44, 84);
      ctx.lineTo(84, 84);
      ctx.stroke();
      ctx.fillStyle = '#94a3b8';
      for (let r = 0; r < 5; r++) {
        ctx.fillRect(116, 40 + r * 14, 120, 5);
      }
    } else if (kind === 'blueprint') {
      ctx.strokeStyle = '#1e3a5f';
      ctx.lineWidth = 1;
      for (let gx = 16; gx < 240; gx += 16) {
        ctx.beginPath();
        ctx.moveTo(gx, 34);
        ctx.lineTo(gx, 118);
        ctx.stroke();
      }
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2;
      ctx.strokeRect(28, 44, 96, 64);
      ctx.beginPath();
      ctx.arc(182, 76, 28, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      // warning
      ctx.beginPath();
      ctx.moveTo(64, 40);
      ctx.lineTo(96, 106);
      ctx.lineTo(32, 106);
      ctx.closePath();
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.font = 'bold 34px Consolas, monospace';
      ctx.fillText('!', 55, 96);
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 14px Consolas, monospace';
      ctx.fillText('CAUTION // LEVEL 5', 112, 68);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '11px Consolas, monospace';
      ctx.fillText('AUTHORIZED STAFF ONLY', 112, 90);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.magFilter = THREE.NearestFilter;
    tex.minFilter = THREE.NearestFilter;
    return tex;
  }
}
