import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  getSickSisterSceneCandles,
  type SickSisterBranch,
  type SickSisterCandle,
} from './sickSisterMath';

export type SickSisterCameraMode = 'cinema' | 'ruler';

export interface SickSisterSceneLabels {
  rangeHigh: string;
  eqMid: string;
  discountZone: string;
  stopLine: string;
}

export interface SickSisterSceneState {
  branch: SickSisterBranch;
  stepIndex: number;
  cameraMode: SickSisterCameraMode;
  darkTheme: boolean;
  reducedMotion: boolean;
  labels: SickSisterSceneLabels;
}

const PRICE_MIN = 93.5;
const PRICE_MAX = 114.5;
const WORLD_Y_SPAN = 6.2;

const _camTargetPos = new THREE.Vector3();
const _camTargetLook = new THREE.Vector3();
const _camCurrentLook = new THREE.Vector3(0, 0, 0);
const _projVec = new THREE.Vector3();

function priceToY(price: number): number {
  return ((price - PRICE_MIN) / (PRICE_MAX - PRICE_MIN) - 0.5) * WORLD_Y_SPAN;
}

function indexToX(idx: number): number {
  return (idx - 4.5) * 0.92;
}

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

interface CandleGroupEntry {
  group: THREE.Group;
  body: THREE.Mesh;
  wick: THREE.Mesh;
  capTop: THREE.Mesh;
  capBot: THREE.Mesh;
}

export class SickSisterSceneRenderer {
  private container: HTMLElement;
  private labelLayer: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private isSoftwareGl: boolean;
  private state: SickSisterSceneState;
  private candleGroup: THREE.Group;
  private levelGroup: THREE.Group;
  private entries: CandleGroupEntry[] = [];
  private tagElements: Map<string, HTMLDivElement> = new Map();
  private frameId = 0;
  private disposed = false;
  private lastTime = performance.now();
  private renderBusy = false;
  private renderDirty = false;
  private resizeObserver: ResizeObserver | null = null;
  private pmremTex: THREE.Texture | null = null;

  constructor(container: HTMLElement, labelLayer: HTMLElement, initialState: SickSisterSceneState) {
    this.container = container;
    this.labelLayer = labelLayer;
    this.state = initialState;
    this.isSoftwareGl = detectSoftwareWebGL();

    this.scene = new THREE.Scene();
    const width = Math.max(300, container.clientWidth || 640);
    const height = Math.max(240, container.clientHeight || 340);

    this.camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 120);
    this.camera.position.set(2.4, 1.35, 11.4);
    this.camera.lookAt(0, 0, 0);

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      alpha: false,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(width, height, false);
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.style.display = 'block';
    this.container.appendChild(this.renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const rt = pmrem.fromScene(new RoomEnvironment(), 0.04);
    this.pmremTex = rt.texture;
    this.scene.environment = this.pmremTex;
    pmrem.dispose();

    const hemi = new THREE.HemisphereLight(0xdbeafe, 0x334155, 0.72);
    this.scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff7ed, 1.35);
    keyLight.position.set(5.5, 8.2, 7.5);
    keyLight.castShadow = !this.isSoftwareGl;
    if (keyLight.castShadow) {
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.left = -7;
      keyLight.shadow.camera.right = 7;
      keyLight.shadow.camera.top = 6;
      keyLight.shadow.camera.bottom = -6;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    this.scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x93c5fd, 0.55);
    rimLight.position.set(-6.0, 3.0, -5.0);
    this.scene.add(rimLight);

    // Subtle grounded stage floor plane
    const floorGeo = new THREE.PlaneGeometry(16, 8);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.85,
      metalness: 0.05,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -WORLD_Y_SPAN * 0.5 - 0.12;
    floor.receiveShadow = !this.isSoftwareGl;
    floor.name = 'stage-floor';
    this.scene.add(floor);

    this.candleGroup = new THREE.Group();
    this.levelGroup = new THREE.Group();
    this.scene.add(this.levelGroup);
    this.scene.add(this.candleGroup);

    this.applyTheme();
    this.rebuildGeometry();
    this.syncCameraTarget(true);

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(this.container);
    this.requestRender();
  }

  private applyTheme() {
    const bgHex = this.state.darkTheme ? 0x0b1220 : 0xf4f7fb;
    this.scene.background = new THREE.Color(bgHex);
    this.scene.fog = new THREE.Fog(bgHex, 16, 36);
    const floor = this.scene.getObjectByName('stage-floor') as THREE.Mesh | undefined;
    if (floor && floor.material instanceof THREE.MeshStandardMaterial) {
      floor.material.color.setHex(this.state.darkTheme ? 0x1e293b : 0xcbd5e1);
    }
  }

  private clearGroup(group: THREE.Group) {
    while (group.children.length > 0) {
      const obj = group.children[0];
      group.remove(obj);
      obj.traverse((child) => {
        if ((child as THREE.Mesh).isMesh || (child as THREE.Line).isLine) {
          const mesh = child as THREE.Mesh;
          mesh.geometry?.dispose();
          if (Array.isArray(mesh.material)) {
            mesh.material.forEach((m) => m.dispose());
          } else if (mesh.material) {
            mesh.material.dispose();
          }
        }
      });
    }
  }

  private rebuildGeometry() {
    this.clearGroup(this.candleGroup);
    this.clearGroup(this.levelGroup);
    this.entries = [];

    const candles = getSickSisterSceneCandles(this.state.branch);
    const visibleCount = Math.min(candles.length, Math.max(2, this.state.stepIndex + 2));

    // Reference horizontal planes & crisp price rails
    const addBand = (lowPrice: number, highPrice: number, colorHex: number, opacity: number) => {
      const y1 = priceToY(lowPrice);
      const y2 = priceToY(highPrice);
      const bandGeo = new THREE.PlaneGeometry(9.6, Math.max(0.06, Math.abs(y2 - y1)));
      const bandMat = new THREE.MeshBasicMaterial({
        color: colorHex,
        transparent: true,
        opacity,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      const band = new THREE.Mesh(bandGeo, bandMat);
      band.position.set(0, (y1 + y2) / 2, -0.42);
      this.levelGroup.add(band);
    };

    const addRail = (price: number, colorHex: number, opacity = 0.82) => {
      const y = priceToY(price);
      const geo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(-4.85, y, -0.35),
        new THREE.Vector3(4.85, y, -0.35),
      ]);
      const mat = new THREE.LineBasicMaterial({ color: colorHex, transparent: true, opacity });
      this.levelGroup.add(new THREE.Line(geo, mat));
    };

    // Consolidation box band (100.0 - 110.0) and Discount OB+FVG band (100.8 - 103.2)
    addBand(100.0, 110.0, this.state.darkTheme ? 0x3b82f6 : 0x1d4ed8, this.state.darkTheme ? 0.08 : 0.06);
    addBand(100.8, 103.2, this.state.darkTheme ? 0x2dd4bf : 0x0f766e, this.state.darkTheme ? 0.18 : 0.14);

    addRail(110.0, this.state.darkTheme ? 0x60a5fa : 0x1d4ed8, 0.9);
    addRail(105.0, this.state.darkTheme ? 0xfbbf24 : 0xb45309, 0.75);
    addRail(102.0, this.state.darkTheme ? 0x2dd4bf : 0x0f766e, 0.9);
    addRail(98.5, this.state.darkTheme ? 0xfb7185 : 0xbe123c, 0.88);

    // Composite 4-part physical 3D candlesticks (beveled-look body + brushed metal caps + central wick)
    for (let i = 0; i < candles.length; i++) {
      const c: SickSisterCandle = candles[i];
      const bull = c.close >= c.open;
      const isHighlight = c.role === 'sweep' || c.role === 'discount' || c.role === 'displacement';

      const bodyColor = bull
        ? c.role === 'displacement' || c.role === 'outcome'
          ? 0x0f766e
          : 0x1d4ed8
        : c.role === 'sweep'
          ? 0xbe123c
          : 0xd97706;

      const x = indexToX(c.index);
      const yOpen = priceToY(c.open);
      const yClose = priceToY(c.close);
      const yHigh = priceToY(c.high);
      const yLow = priceToY(c.low);
      const bodyH = Math.max(0.08, Math.abs(yClose - yOpen));
      const bodyMidY = (yOpen + yClose) / 2;
      const wickH = Math.max(0.12, yHigh - yLow);
      const wickMidY = (yHigh + yLow) / 2;

      const candleObj = new THREE.Group();
      candleObj.position.set(x, 0, 0);
      candleObj.visible = i < visibleCount;

      const bodyGeo = new THREE.BoxGeometry(0.46, bodyH, 0.34);
      const bodyMat = new THREE.MeshStandardMaterial({
        color: bodyColor,
        roughness: isHighlight ? 0.28 : 0.48,
        metalness: isHighlight ? 0.22 : 0.1,
      });
      const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
      bodyMesh.position.y = bodyMidY;
      bodyMesh.castShadow = !this.isSoftwareGl;
      bodyMesh.receiveShadow = !this.isSoftwareGl;

      const capGeo = new THREE.BoxGeometry(0.48, 0.035, 0.36);
      const capMat = new THREE.MeshStandardMaterial({
        color: this.state.darkTheme ? 0xe2e8f0 : 0x334155,
        roughness: 0.22,
        metalness: 0.72,
      });
      const capTop = new THREE.Mesh(capGeo, capMat);
      capTop.position.y = bodyMidY + bodyH / 2 + 0.015;
      const capBot = new THREE.Mesh(capGeo, capMat);
      capBot.position.y = bodyMidY - bodyH / 2 - 0.015;

      const wickGeo = new THREE.CylinderGeometry(0.032, 0.032, wickH, 10);
      const wickMat = new THREE.MeshStandardMaterial({
        color: this.state.darkTheme ? 0x94a3b8 : 0x475569,
        roughness: 0.35,
        metalness: 0.65,
      });
      const wickMesh = new THREE.Mesh(wickGeo, wickMat);
      wickMesh.position.y = wickMidY;

      candleObj.add(wickMesh, bodyMesh, capTop, capBot);
      this.candleGroup.add(candleObj);
      this.entries.push({ group: candleObj, body: bodyMesh, wick: wickMesh, capTop, capBot });
    }
  }

  private syncCameraTarget(immediate = false) {
    if (this.state.cameraMode === 'ruler') {
      _camTargetPos.set(0, 0.05, 11.8);
      _camTargetLook.set(0, 0, 0);
    } else {
      const progress = Math.min(1, Math.max(0, this.state.stepIndex / 8));
      _camTargetPos.set(2.5 - progress * 3.8, 1.35 - progress * 0.45, 11.2 - progress * 0.8);
      _camTargetLook.set(-0.2 + progress * 0.6, -0.08 + progress * 0.16, 0);
    }
    if (immediate || this.state.reducedMotion) {
      this.camera.position.copy(_camTargetPos);
      _camCurrentLook.copy(_camTargetLook);
      this.camera.lookAt(_camCurrentLook);
    }
  }

  private updateProjectedLabels() {
    const width = this.container.clientWidth || 640;
    const height = this.container.clientHeight || 340;
    const specs: Array<{ id: string; text: string; price: number; x: number; tone: string }> = [
      { id: 'high', text: this.state.labels.rangeHigh, price: 110.0, x: -4.4, tone: 'indigo' },
      { id: 'eq', text: this.state.labels.eqMid, price: 105.0, x: 3.4, tone: 'amber' },
      { id: 'disc', text: this.state.labels.discountZone, price: 102.0, x: -4.3, tone: 'teal' },
      { id: 'stop', text: this.state.labels.stopLine, price: 98.5, x: 3.3, tone: 'coral' },
    ];

    for (const spec of specs) {
      let el = this.tagElements.get(spec.id);
      if (!el) {
        el = document.createElement('div');
        el.className = `ss71-3d-tag is-${spec.tone}`;
        this.labelLayer.appendChild(el);
        this.tagElements.set(spec.id, el);
      }
      el.textContent = spec.text;
      _projVec.set(spec.x, priceToY(spec.price), 0).project(this.camera);
      const px = Math.min(width - 140, Math.max(8, (_projVec.x * 0.5 + 0.5) * width));
      const py = Math.min(height - 28, Math.max(8, (-_projVec.y * 0.5 + 0.5) * height - 12));
      el.style.transform = `translate3d(${Math.round(px)}px, ${Math.round(py)}px, 0)`;
    }
  }

  private afterDraw(cb: () => void) {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (typeof gl.fenceSync === 'function') {
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (this.disposed) return;
        const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (status === gl.UNSIGNALED) {
          this.frameId = window.setTimeout(poll, 6);
        } else {
          if (sync) gl.deleteSync(sync);
          this.frameId = window.setTimeout(cb, 80);
        }
      };
      this.frameId = window.setTimeout(poll, 6);
      return;
    }
    this.frameId = window.setTimeout(cb, 80);
  }

  private requestRender() {
    if (this.disposed) return;
    if (this.renderBusy) {
      this.renderDirty = true;
      return;
    }
    this.renderBusy = true;
    this.frameId = window.requestAnimationFrame(() => {
      if (this.disposed) return;
      this.renderDirty = false;
      const now = performance.now();
      const dt = Math.min(0.1, (now - this.lastTime) / 1000);
      this.lastTime = now;

      let moving = false;
      if (!this.state.reducedMotion) {
        const lambda = 7.5;
        this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, _camTargetPos.x, lambda, dt);
        this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, _camTargetPos.y, lambda, dt);
        this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, _camTargetPos.z, lambda, dt);
        _camCurrentLook.x = THREE.MathUtils.damp(_camCurrentLook.x, _camTargetLook.x, lambda, dt);
        _camCurrentLook.y = THREE.MathUtils.damp(_camCurrentLook.y, _camTargetLook.y, lambda, dt);
        _camCurrentLook.z = THREE.MathUtils.damp(_camCurrentLook.z, _camTargetLook.z, lambda, dt);
        if (this.camera.position.distanceToSquared(_camTargetPos) > 0.0005) {
          moving = true;
        }
      } else {
        this.camera.position.copy(_camTargetPos);
        _camCurrentLook.copy(_camTargetLook);
      }

      this.camera.lookAt(_camCurrentLook);
      this.renderer.render(this.scene, this.camera);
      this.updateProjectedLabels();

      const done = () => {
        this.renderBusy = false;
        if (!this.disposed && (this.renderDirty || moving)) {
          this.requestRender();
        }
      };
      if (this.isSoftwareGl) {
        this.afterDraw(done);
      } else {
        done();
      }
    });
  }

  public update(next: SickSisterSceneState) {
    const branchChanged = next.branch !== this.state.branch;
    const stepChanged = next.stepIndex !== this.state.stepIndex;
    const themeChanged = next.darkTheme !== this.state.darkTheme;
    this.state = next;

    if (themeChanged) {
      this.applyTheme();
    }
    if (branchChanged || stepChanged || themeChanged) {
      this.rebuildGeometry();
    }
    this.syncCameraTarget(false);
    this.requestRender();
  }

  private handleResize() {
    if (this.disposed) return;
    const width = Math.max(300, this.container.clientWidth || 640);
    const height = Math.max(240, this.container.clientHeight || 340);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
    this.requestRender();
  }

  public dispose() {
    this.disposed = true;
    window.cancelAnimationFrame(this.frameId);
    window.clearTimeout(this.frameId);
    this.resizeObserver?.disconnect();
    this.clearGroup(this.candleGroup);
    this.clearGroup(this.levelGroup);
    this.pmremTex?.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
    this.tagElements.forEach((el) => el.remove());
    this.tagElements.clear();
  }
}
