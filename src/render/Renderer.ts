import * as THREE from 'three';
import type { RoomLightingConfig } from '../world/RoomTemplates';

/** 480p 垂直解析度：兼具低畫素銳利邊緣與室內外細節可讀性 */
const LOW_RES_HEIGHT = 480;

export type SceneEnvironment = 'hub' | 'arena';

export class Renderer {
  public readonly scene: THREE.Scene;
  public readonly camera: THREE.PerspectiveCamera;
  public readonly webgl: THREE.WebGLRenderer;

  private readonly hemiLight: THREE.HemisphereLight;
  private readonly sunLight: THREE.DirectionalLight;

  constructor(container: HTMLElement) {
    this.scene = new THREE.Scene();

    this.camera = new THREE.PerspectiveCamera(90, window.innerWidth / window.innerHeight, 0.1, 220);
    this.camera.rotation.order = 'YXZ';
    this.scene.add(this.camera);

    this.webgl = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
    this.webgl.setPixelRatio(1);
    container.appendChild(this.webgl.domElement);

    this.hemiLight = new THREE.HemisphereLight(0xd9ecff, 0x3b3832, 0.92);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xfff1d6, 1.18);
    this.sunLight.position.set(22, 38, 16);
    this.scene.add(this.sunLight);

    this.setEnvironment('hub');
    this.handleResize();
    window.addEventListener('resize', this.handleResize);
  }

  /** 切換「核心升級房」與預設「戰鬥中庭」光照氛圍 */
  public setEnvironment(env: SceneEnvironment): void {
    if (env === 'hub') {
      this.applyLighting({
        bgHex: 0x11161f,
        fogHex: 0x131924,
        fogDensity: 0.015,
        hemiSky: 0xcbe6ff,
        hemiGround: 0x3a2c22,
        hemiIntensity: 0.85,
        sunColor: 0xffe7c2,
        sunIntensity: 0.72,
        sunPos: [8, 12, 4],
      });
    } else {
      this.applyLighting({
        bgHex: 0x82a6c4,
        fogHex: 0x82a6c4,
        fogDensity: 0.0082,
        hemiSky: 0xd9ecff,
        hemiGround: 0x3b3832,
        hemiIntensity: 0.92,
        sunColor: 0xfff1d6,
        sunIntensity: 1.18,
        sunPos: [22, 38, 16],
      });
    }
  }

  /** 套用房間專屬光照、霧氣與主光源配置 */
  public applyLighting(cfg: RoomLightingConfig): void {
    this.scene.background = new THREE.Color(cfg.bgHex);
    this.scene.fog = new THREE.FogExp2(cfg.fogHex, cfg.fogDensity);
    this.hemiLight.color.setHex(cfg.hemiSky);
    this.hemiLight.groundColor.setHex(cfg.hemiGround);
    this.hemiLight.intensity = cfg.hemiIntensity;
    this.sunLight.color.setHex(cfg.sunColor);
    this.sunLight.intensity = cfg.sunIntensity;
    this.sunLight.position.set(cfg.sunPos[0], cfg.sunPos[1], cfg.sunPos[2]);
  }

  public syncCamera(
    x: number,
    y: number,
    z: number,
    yaw: number,
    pitch: number,
    roll: number,
    fov: number,
  ): void {
    this.camera.position.set(x, y, z);
    this.camera.rotation.set(pitch, yaw, roll);
    if (Math.abs(this.camera.fov - fov) > 0.05) {
      this.camera.fov = fov;
      this.camera.updateProjectionMatrix();
    }
  }

  public render(): void {
    this.webgl.render(this.scene, this.camera);
  }

  private readonly handleResize = (): void => {
    const aspect = window.innerWidth / window.innerHeight;
    const internalWidth = Math.max(320, Math.round(LOW_RES_HEIGHT * aspect));

    this.camera.aspect = aspect;
    this.camera.updateProjectionMatrix();
    this.webgl.setSize(internalWidth, LOW_RES_HEIGHT, false);
  };
}
