import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { DragonSpec } from '../data/dragons';
import { getDragonCompendium } from '../data/dragonCompendium';
import {
  POSITIVE_MOODS,
  type DragonFieldInteraction,
  type DragonMood,
  type ReactionPoseId,
} from '../data/dragonInteractions';
import { BreathWeaponSystem } from './breathEffects';
import { buildDragon3D, type DragonRig } from './dragonBuilder';
import { createDragonLair, type LairAssembly } from './lairBuilder';
import { ReactionAuraSystem } from './reactionEffects';
import { SignaturePowerSystem } from './signaturePowerEffects';

export type CameraPresetId = 'hero' | 'lair' | 'head' | 'wings' | 'profile' | 'top';
export type RestState = 'dais' | 'to-rest' | 'resting' | 'to-dais';

export interface RestHoverInfo {
  hovered: boolean;
  label: string;
  screenX: number;
  screenY: number;
}

export interface DragonStageCallbacks {
  onContextStateChange?: (lost: boolean) => void;
  onRestStateChange?: (state: RestState, restLabel: string) => void;
  onRestHoverChange?: (info: RestHoverInfo) => void;
}

interface CameraPreset {
  pos: THREE.Vector3;
  target: THREE.Vector3;
}

const CAMERA_PRESETS: Record<CameraPresetId, CameraPreset> = {
  hero: {
    pos: new THREE.Vector3(5.6, 3.7, 7.1),
    target: new THREE.Vector3(0.05, 1.9, 0.2),
  },
  lair: {
    pos: new THREE.Vector3(9.4, 5.8, 10.6),
    target: new THREE.Vector3(0, 1.85, -0.6),
  },
  head: {
    pos: new THREE.Vector3(1.85, 3.55, 4.15),
    target: new THREE.Vector3(0, 3.1, 1.95),
  },
  wings: {
    pos: new THREE.Vector3(-4.8, 4.4, -6.2),
    target: new THREE.Vector3(0, 2.25, 0.1),
  },
  profile: {
    pos: new THREE.Vector3(8.2, 2.5, 0.6),
    target: new THREE.Vector3(0.2, 1.9, 0.35),
  },
  top: {
    pos: new THREE.Vector3(0.6, 11.4, 3.6),
    target: new THREE.Vector3(0, 1.4, 0.15),
  },
};

// Module-scope reusable math helpers (zero GC inside animation loop)
const _mouthWorldPos = new THREE.Vector3();
const _mouthWorldDir = new THREE.Vector3();
const _headWorldQuat = new THREE.Quaternion();
const _localForward = new THREE.Vector3(0, -0.06, 1);
const _bgColor = new THREE.Color();
const _targetBgColor = new THREE.Color();
const _targetRimColor = new THREE.Color();
const _moodRimTint = new THREE.Color();
const _blendedRimColor = new THREE.Color();
const _rayMouse = new THREE.Vector2();
const _projVec = new THREE.Vector3();
const _travelStart = new THREE.Vector3();
const _travelEnd = new THREE.Vector3();
const _dragonWorldPos = new THREE.Vector3();
const _bodyWorldQuat = new THREE.Quaternion();
const _flatForward = new THREE.Vector3(0, 0, 1);

function lerpAngle(a: number, b: number, t: number): number {
  let diff = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return a + diff * t;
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

export class DragonStage {
  private readonly container: HTMLElement;
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene: THREE.Scene;
  private readonly camera: THREE.PerspectiveCamera;
  private readonly controls: OrbitControls;
  private readonly isSoftwareGl: boolean;
  private readonly maxAnisotropy: number;
  private readonly envRT: THREE.WebGLRenderTarget;

  private readonly rimLight: THREE.DirectionalLight;
  private readonly breathSystem: BreathWeaponSystem;
  private readonly signatureSystem: SignaturePowerSystem;
  private readonly reactionSystem: ReactionAuraSystem;
  private readonly dragonPivot = new THREE.Group();

  private currentRig: DragonRig | null = null;
  private currentLair: LairAssembly | null = null;
  private currentSpec: DragonSpec | null = null;

  private frameId = 0;
  private disposed = false;
  private contextLost = false;
  private lastTime = performance.now();
  private elapsed = 0;

  // Interactive animation & camera transition states
  private turntable = false;
  private wingSpreadTarget = 0; // 0 = poised, 1 = full dramatic spread
  private wingSpreadCurrent = 0;
  private drawerOffsetTarget = 0;
  private drawerOffsetCurrent = 0;

  private transitionActive = false;
  private transitionGoalPos = new THREE.Vector3();
  private transitionGoalTarget = new THREE.Vector3();

  // Resting object interaction & flight kinematics
  private readonly raycaster = new THREE.Raycaster();
  private restState: RestState = 'dais';
  private travelProgress = 0;
  private restPoseAlpha = 0;
  private restHovered = false;
  private lastRaycastMs = 0;
  private pointerDownX = 0;
  private pointerDownY = 0;
  private travelFromPos = new THREE.Vector3();
  private travelToPos = new THREE.Vector3();
  private travelFromYaw = 0;
  private travelToYaw = 0;

  // Behavioral Do/Don't reaction choreography & persistent mood states
  private currentMood: DragonMood = 'Neutral';
  private activeReactionPose: ReactionPoseId | null = null;
  private reactionElapsed = 0;
  private reactionDuration = 2.8;
  private rxBodyY = 0;
  private rxBodyX = 0;
  private rxNeckX = 0;
  private rxNeckY = 0;
  private rxHeadX = 0;
  private rxHeadY = 0;
  private rxHeadZ = 0;
  private rxJawX = 0;
  private rxWingLift = 0;
  private rxWingSweep = 0;
  private rxTailY = 0;
  private rxThroat = 0;

  private readonly onResizeBound: () => void;
  private readonly onContextLostBound: (e: Event) => void;
  private readonly onContextRestoredBound: () => void;
  private readonly onPointerMoveBound: (e: PointerEvent) => void;
  private readonly onPointerDownBound: (e: PointerEvent) => void;
  private readonly onPointerUpBound: (e: PointerEvent) => void;
  private readonly callbacks: DragonStageCallbacks;

  constructor(container: HTMLElement, callbacks: DragonStageCallbacks = {}) {
    this.container = container;
    this.callbacks = callbacks;
    this.isSoftwareGl = detectSoftwareWebGL();
    this.raycaster.layers.set(1);

    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(width, height);
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.maxAnisotropy = this.renderer.capabilities.getMaxAnisotropy();

    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    _bgColor.set('#0d0f14');
    _targetBgColor.set('#0d0f14');
    this.scene.background = _bgColor.clone();
    this.scene.fog = new THREE.FogExp2('#0d0f14', 0.024);

    // Mandatory studio environment map so metallic & gem scales gleam authentically
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const roomEnv = new RoomEnvironment();
    this.envRT = pmrem.fromScene(roomEnv, 0.04);
    this.scene.environment = this.envRT.texture;
    roomEnv.dispose();
    pmrem.dispose();

    this.camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 140);
    this.camera.position.copy(CAMERA_PRESETS.hero.pos);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.target.copy(CAMERA_PRESETS.hero.target);
    this.controls.enableDamping = !this.isSoftwareGl;
    this.controls.dampingFactor = 0.065;
    this.controls.minDistance = 2.6;
    this.controls.maxDistance = 22.0;
    this.controls.maxPolarAngle = Math.PI * 0.495; // Prevent dipping beneath lair floor
    this.controls.enablePan = false;
    this.controls.update();

    // Cancel scripted camera glide immediately when the user grabs the viewport
    this.controls.addEventListener('start', () => {
      this.transitionActive = false;
    });

    // Balanced 3-point lighting rig (Warm Key, Cool Hemisphere Fill, Elemental Rim)
    const keyLight = new THREE.DirectionalLight('#fff2dc', 2.4);
    keyLight.position.set(7, 11, 8);
    keyLight.castShadow = !this.isSoftwareGl;
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 30;
    const d = 7;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.025;
    this.scene.add(keyLight);

    const hemiFill = new THREE.HemisphereLight('#9ec5fe', '#261e1b', 0.85);
    this.scene.add(hemiFill);

    this.rimLight = new THREE.DirectionalLight('#ff7a3b', 1.65);
    this.rimLight.position.set(-7, 6.5, -7.5);
    this.scene.add(this.rimLight);

    // Subtle front-low underfill so belly scutes and jaw stay legible
    const underFill = new THREE.DirectionalLight('#cbd5e1', 0.45);
    underFill.position.set(-3, 1.5, 6);
    this.scene.add(underFill);

    this.scene.add(this.dragonPivot);

    this.breathSystem = new BreathWeaponSystem();
    this.scene.add(this.breathSystem.group);

    this.signatureSystem = new SignaturePowerSystem();
    this.scene.add(this.signatureSystem.group);

    this.reactionSystem = new ReactionAuraSystem();
    this.scene.add(this.reactionSystem.group);

    // Event listeners
    this.onResizeBound = () => this.handleResize();
    window.addEventListener('resize', this.onResizeBound);

    this.onContextLostBound = (e: Event) => {
      e.preventDefault();
      this.contextLost = true;
      this.callbacks.onContextStateChange?.(true);
    };
    this.onContextRestoredBound = () => {
      this.contextLost = false;
      this.callbacks.onContextStateChange?.(false);
    };
    this.onPointerMoveBound = (e: PointerEvent) => this.handlePointerMove(e);
    this.onPointerDownBound = (e: PointerEvent) => {
      this.pointerDownX = e.clientX;
      this.pointerDownY = e.clientY;
    };
    this.onPointerUpBound = (e: PointerEvent) => this.handlePointerUp(e);

    const dom = this.renderer.domElement;
    dom.addEventListener('webglcontextlost', this.onContextLostBound);
    dom.addEventListener('webglcontextrestored', this.onContextRestoredBound);
    dom.addEventListener('pointermove', this.onPointerMoveBound);
    dom.addEventListener('pointerdown', this.onPointerDownBound);
    dom.addEventListener('pointerup', this.onPointerUpBound);

    this.startLoop();
  }

  public setDragon(spec: DragonSpec) {
    if (this.currentSpec?.id === spec.id) return;
    this.currentSpec = spec;

    // Cleanly dispose previous dragon & lair environment
    if (this.currentRig) {
      this.dragonPivot.remove(this.currentRig.root);
      this.currentRig.dispose();
      this.currentRig = null;
    }
    if (this.currentLair) {
      this.dragonPivot.remove(this.currentLair.group);
      this.currentLair.dispose();
      this.currentLair = null;
    }

    this.currentLair = createDragonLair(spec, this.maxAnisotropy);
    this.dragonPivot.add(this.currentLair.group);

    this.currentRig = buildDragon3D(spec, this.maxAnisotropy);
    this.dragonPivot.add(this.currentRig.root);

    // Reset resting & behavioral mood state cleanly when switching dragons
    this.restState = 'dais';
    this.travelProgress = 0;
    this.restPoseAlpha = 0;
    this.restHovered = false;
    this.currentMood = 'Neutral';
    this.activeReactionPose = null;
    this.reactionElapsed = 0;
    this.rxBodyY = 0;
    this.rxBodyX = 0;
    this.rxNeckX = 0;
    this.rxNeckY = 0;
    this.rxHeadX = 0;
    this.rxHeadY = 0;
    this.rxHeadZ = 0;
    this.rxJawX = 0;
    this.rxWingLift = 0;
    this.rxWingSweep = 0;
    this.rxTailY = 0;
    this.rxThroat = 0;
    this.reactionSystem.reset();
    this.renderer.domElement.style.cursor = '';
    this.callbacks.onRestHoverChange?.({
      hovered: false,
      label: this.currentLair.restingObject.label,
      screenX: 0,
      screenY: 0,
    });
    this.callbacks.onRestStateChange?.('dais', this.currentLair.restingObject.label);

    this.breathSystem.configure(spec.visual);
    this.signatureSystem.configure(getDragonCompendium(spec.id).signaturePower);
    _targetBgColor.set(spec.visual.bgTint);
    _targetRimColor.set(spec.visual.rimLightColor);

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }
  }

  public toggleRest() {
    if (!this.currentRig || !this.currentLair) return;
    const ro = this.currentLair.restingObject;

    if (this.restState === 'dais' || this.restState === 'to-dais') {
      this.travelFromPos.copy(this.currentRig.root.position);
      this.travelToPos.copy(ro.restWorldPos);
      this.travelFromYaw = this.currentRig.root.rotation.y;
      this.travelToYaw = ro.restYaw;
      this.travelProgress = 0;
      this.restState = 'to-rest';
      this.callbacks.onRestStateChange?.('to-rest', ro.label);

      // Gently frame both the dragon and resting perch unless user manually takes control
      this.transitionGoalTarget.set(ro.restWorldPos.x * 0.72, 1.75, ro.restWorldPos.z * 0.72);
      this.transitionGoalPos.set(3.2, 4.1, 8.6);
      this.transitionActive = true;
    } else {
      this.travelFromPos.copy(this.currentRig.root.position);
      this.travelToPos.set(0, 0, 0);
      this.travelFromYaw = this.currentRig.root.rotation.y;
      this.travelToYaw = 0;
      this.travelProgress = 0;
      this.restState = 'to-dais';
      this.callbacks.onRestStateChange?.('to-dais', ro.label);

      this.transitionGoalPos.copy(CAMERA_PRESETS.hero.pos);
      this.transitionGoalTarget.copy(CAMERA_PRESETS.hero.target);
      this.transitionActive = true;
    }
  }

  public goToRest() {
    if (this.restState === 'dais' || this.restState === 'to-dais') {
      this.toggleRest();
    }
  }

  public returnToDais() {
    if (this.restState === 'resting' || this.restState === 'to-rest') {
      this.toggleRest();
    }
  }

  public triggerFieldInteraction(interaction: DragonFieldInteraction) {
    if (!this.currentRig) return;

    this.currentMood = interaction.mood;
    this.activeReactionPose = interaction.pose;
    this.reactionElapsed = 0;
    this.reactionDuration =
      interaction.pose === 'roar-breath' || interaction.pose === 'arcane-backlash' ? 3.0 : 2.6;

    // Coordinate resting perch state with the behavioral reaction
    if (interaction.perchAction === 'rest') {
      this.goToRest();
    } else if (interaction.perchAction === 'wake') {
      this.returnToDais();
    }

    // Trigger tailored 3D VFX
    if (interaction.vfx === 'breath') {
      this.triggerBreathWeapon();
    } else if (interaction.vfx === 'signature-power') {
      this.triggerSignaturePower();
    } else if (interaction.vfx === 'approval-shimmer' || interaction.vfx === 'warning-pulse') {
      this.currentRig.root.getWorldPosition(_dragonWorldPos);
      this.reactionSystem.trigger(interaction.vfx, _dragonWorldPos);
    }
  }

  public resetMood() {
    this.currentMood = 'Neutral';
    this.activeReactionPose = null;
    this.reactionElapsed = 0;
  }

  private raycastRestProxy(clientX: number, clientY: number): boolean {
    if (!this.currentLair) return false;
    const rect = this.renderer.domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return false;
    _rayMouse.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    _rayMouse.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(_rayMouse, this.camera);
    const hits = this.raycaster.intersectObject(this.currentLair.restingObject.hitProxy, false);
    return hits.length > 0;
  }

  private handlePointerMove(e: PointerEvent) {
    const now = performance.now();
    if (now - this.lastRaycastMs < 50) return;
    this.lastRaycastMs = now;
    if (!this.currentLair) return;

    const hit = this.raycastRestProxy(e.clientX, e.clientY);
    const ro = this.currentLair.restingObject;

    if (hit !== this.restHovered) {
      this.restHovered = hit;
      this.renderer.domElement.style.cursor = hit ? 'pointer' : '';
    }

    if (hit) {
      ro.group.getWorldPosition(_projVec);
      _projVec.y += ro.restWorldPos.y + 1.15;
      _projVec.project(this.camera);
      const rect = this.renderer.domElement.getBoundingClientRect();
      const sx = rect.left + ((_projVec.x + 1) * 0.5) * rect.width;
      const sy = rect.top + ((-_projVec.y + 1) * 0.5) * rect.height;
      this.callbacks.onRestHoverChange?.({
        hovered: true,
        label: ro.label,
        screenX: sx,
        screenY: sy,
      });
    } else {
      this.callbacks.onRestHoverChange?.({
        hovered: false,
        label: ro.label,
        screenX: 0,
        screenY: 0,
      });
    }
  }

  private handlePointerUp(e: PointerEvent) {
    const dx = e.clientX - this.pointerDownX;
    const dy = e.clientY - this.pointerDownY;
    // Only treat as a click if pointer did not drag OrbitControls
    if (dx * dx + dy * dy > 36) return;
    if (this.raycastRestProxy(e.clientX, e.clientY)) {
      this.toggleRest();
    }
  }

  public setCameraPreset(presetId: CameraPresetId) {
    const preset = CAMERA_PRESETS[presetId];
    if (!preset) return;
    this.transitionGoalPos.copy(preset.pos);
    this.transitionGoalTarget.copy(preset.target);
    // Adjust head target slightly for taller/shorter necks
    if (presetId === 'head' && this.currentSpec) {
      const nl = this.currentSpec.visual.neckLength;
      this.transitionGoalTarget.set(0, 2.0 + 1.15 * nl, 1.0 + 1.05 * nl);
      this.transitionGoalPos.set(1.9, 2.35 + 1.15 * nl, 3.1 + 1.1 * nl);
    }
    this.transitionActive = true;
  }

  public setTurntable(enabled: boolean) {
    this.turntable = enabled;
  }

  public setWingSpread(spread: boolean) {
    this.wingSpreadTarget = spread ? 1 : 0;
  }

  public triggerBreathWeapon() {
    this.breathSystem.trigger(2.8);
  }

  public triggerSignaturePower() {
    if (!this.currentRig) return;
    this.currentRig.mouthAnchor.getWorldPosition(_mouthWorldPos);
    this.currentRig.root.getWorldQuaternion(_bodyWorldQuat);
    _mouthWorldDir.copy(_flatForward).applyQuaternion(_bodyWorldQuat).normalize();
    this.signatureSystem.trigger(_mouthWorldPos, _mouthWorldDir, 3.0);
  }

  /**
   * Smoothly offsets the camera framing to the left when the right-hand
   * Stat Block Drawer opens on desktop so the 3D dragon stays centered in the open canvas.
   */
  public setDrawerOffset(pixels: number) {
    this.drawerOffsetTarget = pixels;
  }

  private handleResize() {
    if (this.disposed) return;
    const width = Math.max(this.container.clientWidth, 1);
    const height = Math.max(this.container.clientHeight, 1);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
    this.applyCameraOffset(width, height);
  }

  private applyCameraOffset(width: number, height: number) {
    if (Math.abs(this.drawerOffsetCurrent) > 0.5 && width >= 1024) {
      this.camera.setViewOffset(width, height, this.drawerOffsetCurrent * 0.48, 0, width, height);
    } else {
      this.camera.clearViewOffset();
    }
  }

  private afterDraw(cb: () => void) {
    if (this.disposed) return;
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (typeof gl.fenceSync === 'function') {
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (this.disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          this.frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          this.frameId = window.setTimeout(cb, 80);
        }
      };
      this.frameId = window.setTimeout(poll, 5);
    } else {
      this.frameId = window.setTimeout(cb, 80);
    }
  }

  private startLoop() {
    const tick = () => {
      if (this.disposed) return;

      const now = performance.now();
      const rawDelta = (now - this.lastTime) / 1000;
      this.lastTime = now;
      const delta = Math.min(Math.max(rawDelta, 0.001), 0.08);
      this.elapsed += delta;

      if (!this.contextLost) {
        this.update(delta);
        this.renderer.render(this.scene, this.camera);
      }

      if (this.isSoftwareGl) {
        this.afterDraw(tick);
      } else {
        this.frameId = requestAnimationFrame(tick);
      }
    };

    if (this.isSoftwareGl) {
      this.frameId = requestAnimationFrame(tick);
    } else {
      this.frameId = requestAnimationFrame(tick);
    }
  }

  private update(delta: number) {
    // 1. Smoothly blend scene atmosphere & mood-tinted rim light to active dragon
    const bg = this.scene.background as THREE.Color;
    bg.lerp(_targetBgColor, 1 - Math.exp(-4.5 * delta));
    if (this.scene.fog instanceof THREE.FogExp2) {
      this.scene.fog.color.copy(bg);
    }

    _blendedRimColor.copy(_targetRimColor);
    const isPositiveMood = POSITIVE_MOODS.has(this.currentMood);
    const isNegativeMood = this.currentMood !== 'Neutral' && !isPositiveMood;
    if (isPositiveMood) {
      _moodRimTint.set('#6ee7b7');
      _blendedRimColor.lerp(_moodRimTint, 0.3);
    } else if (isNegativeMood) {
      _moodRimTint.set(this.currentMood === 'Enraged' ? '#ef4444' : '#fb923c');
      _blendedRimColor.lerp(_moodRimTint, this.currentMood === 'Enraged' ? 0.45 : 0.34);
    }
    this.rimLight.color.lerp(_blendedRimColor, 1 - Math.exp(-4.8 * delta));
    const targetRimIntensity =
      this.activeReactionPose !== null
        ? 2.2
        : isNegativeMood
          ? 1.9
          : isPositiveMood
            ? 1.78
            : 1.65;
    this.rimLight.intensity = THREE.MathUtils.damp(
      this.rimLight.intensity,
      targetRimIntensity,
      5.0,
      delta,
    );

    // 2. Smoothly damp drawer viewport offset
    const prevOffset = this.drawerOffsetCurrent;
    this.drawerOffsetCurrent = THREE.MathUtils.damp(
      this.drawerOffsetCurrent,
      this.drawerOffsetTarget,
      7.5,
      delta,
    );
    if (Math.abs(this.drawerOffsetCurrent - prevOffset) > 0.05) {
      const w = Math.max(this.container.clientWidth, 1);
      const h = Math.max(this.container.clientHeight, 1);
      this.applyCameraOffset(w, h);
    }

    // 3. Smooth damped camera preset transitions
    if (this.transitionActive) {
      this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, this.transitionGoalPos.x, 5.5, delta);
      this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, this.transitionGoalPos.y, 5.5, delta);
      this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, this.transitionGoalPos.z, 5.5, delta);

      this.controls.target.x = THREE.MathUtils.damp(this.controls.target.x, this.transitionGoalTarget.x, 5.5, delta);
      this.controls.target.y = THREE.MathUtils.damp(this.controls.target.y, this.transitionGoalTarget.y, 5.5, delta);
      this.controls.target.z = THREE.MathUtils.damp(this.controls.target.z, this.transitionGoalTarget.z, 5.5, delta);

      if (
        this.camera.position.distanceToSquared(this.transitionGoalPos) < 0.002 &&
        this.controls.target.distanceToSquared(this.transitionGoalTarget) < 0.002
      ) {
        this.camera.position.copy(this.transitionGoalPos);
        this.controls.target.copy(this.transitionGoalTarget);
        this.transitionActive = false;
      }
    }

    this.controls.update();

    // 4. Optional slow turntable rotation & lair ambient atmosphere animation
    if (this.turntable) {
      this.dragonPivot.rotation.y += delta * 0.32;
    }
    const isRestingNow = this.restState === 'resting' || this.restState === 'to-rest';
    if (this.currentLair) {
      this.currentLair.update(this.elapsed, delta, this.restHovered, isRestingNow);
    }

    // 5. Dragon travel flight arc, cozy resting kinematics, breathing & breath weapon
    if (this.currentRig) {
      const rig = this.currentRig;
      const t = this.elapsed;
      const breathPower = this.breathSystem.getIntensity();
      const powerSurge = this.signatureSystem.getIntensity();
      const activeCast = Math.max(breathPower, powerSurge * 0.72);

      let flightArcFactor = 0;
      let flightFlap = 0;

      if (this.restState === 'to-rest' || this.restState === 'to-dais') {
        const travelDuration = 1.55;
        this.travelProgress = Math.min(1, this.travelProgress + delta / travelDuration);
        const u = this.travelProgress;
        // Smoothstep horizontal ease
        const s = u * u * (3 - 2 * u);

        // Keep destination synced if floating gem slab bobs slightly
        if (this.restState === 'to-rest' && this.currentLair) {
          this.travelToPos.copy(this.currentLair.restingObject.restWorldPos);
        }

        _travelStart.copy(this.travelFromPos);
        _travelEnd.copy(this.travelToPos);
        rig.root.position.lerpVectors(_travelStart, _travelEnd, s);

        // Graceful soaring parabolic leap arc
        flightArcFactor = Math.sin(s * Math.PI);
        rig.root.position.y += flightArcFactor * 1.95;

        // Smooth heading turn toward destination, then settle to final facing yaw
        const travelYaw = Math.atan2(
          _travelEnd.x - _travelStart.x,
          _travelEnd.z - _travelStart.z,
        );
        if (u < 0.7) {
          rig.root.rotation.y = lerpAngle(this.travelFromYaw, travelYaw, Math.min(1, u / 0.28));
        } else {
          rig.root.rotation.y = lerpAngle(travelYaw, this.travelToYaw, (u - 0.7) / 0.3);
        }

        // Energetic wingbeats during transit
        flightFlap = Math.sin(u * Math.PI * 6) * flightArcFactor * 0.62;

        if (this.travelProgress >= 1) {
          rig.root.position.copy(this.travelToPos);
          rig.root.rotation.y = this.travelToYaw;
          this.restState = this.restState === 'to-rest' ? 'resting' : 'dais';
          if (this.currentLair) {
            this.callbacks.onRestStateChange?.(
              this.restState,
              this.currentLair.restingObject.label,
            );
          }
        }
      } else if (this.restState === 'resting' && this.currentLair) {
        // Track gentle vertical hover if resting on a levitating Gem dragon slab
        rig.root.position.copy(this.currentLair.restingObject.restWorldPos);
      }

      // Smoothly damp cozy curled resting posture (wakes slightly while firing breath, power, or hostile reaction)
      const hostileReactionActive =
        this.activeReactionPose === 'roar-breath' ||
        this.activeReactionPose === 'arcane-backlash' ||
        this.activeReactionPose === 'snarl-snap';
      const targetRestPose =
        this.restState === 'resting'
          ? Math.max(0, 1 - activeCast * 0.75 - (hostileReactionActive ? 0.55 : 0))
          : 0;
      this.restPoseAlpha = THREE.MathUtils.damp(this.restPoseAlpha, targetRestPose, 4.5, delta);
      const rPose = this.restPoseAlpha;

      // Compute smooth behavioral reaction choreography targets
      let tgtBodyY = 0;
      let tgtBodyX = 0;
      let tgtNeckX = 0;
      let tgtNeckY = 0;
      let tgtHeadX = 0;
      let tgtHeadY = 0;
      let tgtHeadZ = 0;
      let tgtJawX = 0;
      let tgtWingLift = 0;
      let tgtWingSweep = 0;
      let tgtTailY = 0;
      let tgtThroat = 0;

      if (this.activeReactionPose !== null) {
        this.reactionElapsed += delta;
        const u = Math.min(1, this.reactionElapsed / this.reactionDuration);
        if (u >= 1) {
          this.activeReactionPose = null;
        } else {
          // Crisp ramp-in, expressive hold, graceful ease-out
          const env =
            u < 0.16
              ? u / 0.16
              : u > 0.68
                ? (1 - u) / 0.32
                : 1;
          const smoothEnv = env * env * (3 - 2 * env);

          switch (this.activeReactionPose) {
            case 'gracious-bow':
              tgtBodyY = -0.1 * smoothEnv;
              tgtBodyX = 0.06 * smoothEnv;
              tgtNeckX = 0.34 * smoothEnv;
              tgtHeadX = 0.2 * smoothEnv;
              tgtWingLift = 0.12 * smoothEnv;
              tgtWingSweep = 0.18 * smoothEnv;
              break;
            case 'attentive-tilt':
              tgtNeckX = -0.13 * smoothEnv;
              tgtNeckY = 0.16 * smoothEnv;
              tgtHeadX = -0.06 * smoothEnv;
              tgtHeadY = 0.22 * smoothEnv;
              tgtHeadZ = 0.26 * smoothEnv;
              tgtWingLift = 0.1 * smoothEnv;
              break;
            case 'serene-settle':
              tgtBodyY = -0.09 * smoothEnv;
              tgtNeckX = 0.14 * smoothEnv;
              tgtHeadX = 0.08 * smoothEnv;
              tgtWingLift = -0.12 * smoothEnv;
              tgtWingSweep = -0.14 * smoothEnv;
              break;
            case 'proud-flourish':
              tgtBodyY = 0.09 * smoothEnv;
              tgtBodyX = -0.12 * smoothEnv;
              tgtNeckX = -0.22 * smoothEnv;
              tgtHeadX = -0.08 * smoothEnv;
              tgtJawX = 0.14 * smoothEnv;
              tgtWingLift = 0.42 * smoothEnv;
              tgtWingSweep = 0.4 * smoothEnv;
              break;
            case 'roar-breath':
              tgtBodyY = 0.12 * smoothEnv;
              tgtBodyX = -0.16 * smoothEnv;
              tgtNeckX = -0.24 * smoothEnv;
              tgtHeadX = 0.12 * smoothEnv;
              tgtJawX = 0.48 * smoothEnv;
              tgtWingLift = 0.46 * smoothEnv;
              tgtWingSweep = 0.44 * smoothEnv;
              tgtTailY = Math.sin(t * 10.5) * 0.24 * smoothEnv;
              tgtThroat = 0.72 * smoothEnv;
              break;
            case 'arcane-backlash':
              tgtBodyY = 0.16 * smoothEnv;
              tgtBodyX = -0.11 * smoothEnv;
              tgtNeckX = -0.18 * smoothEnv;
              tgtHeadX = -0.05 * smoothEnv;
              tgtJawX = 0.26 * smoothEnv;
              tgtWingLift = 0.4 * smoothEnv;
              tgtWingSweep = 0.36 * smoothEnv;
              tgtTailY = Math.sin(t * 8.5) * 0.18 * smoothEnv;
              tgtThroat = 0.65 * smoothEnv;
              break;
            case 'snarl-snap': {
              const snapPulse = Math.max(0, Math.sin(u * Math.PI * 3.5));
              tgtBodyY = -0.16 * smoothEnv;
              tgtBodyX = 0.13 * smoothEnv;
              tgtNeckX = 0.18 * smoothEnv;
              tgtHeadX = -0.12 * smoothEnv;
              tgtJawX = (0.22 + snapPulse * 0.34) * smoothEnv;
              tgtWingLift = 0.28 * smoothEnv;
              tgtWingSweep = 0.22 * smoothEnv;
              tgtTailY = Math.sin(t * 12.0) * 0.28 * smoothEnv;
              tgtThroat = 0.68 * smoothEnv;
              break;
            }
            case 'aloof-withdrawal':
              tgtBodyX = -0.06 * smoothEnv;
              tgtNeckX = -0.18 * smoothEnv;
              tgtNeckY = -0.28 * smoothEnv;
              tgtHeadX = -0.14 * smoothEnv;
              tgtHeadY = -0.26 * smoothEnv;
              tgtHeadZ = -0.1 * smoothEnv;
              tgtWingLift = -0.24 * smoothEnv;
              tgtWingSweep = -0.32 * smoothEnv;
              break;
          }
        }
      }

      // Subtle persistent mood posture bias when idle
      if (isNegativeMood) {
        tgtNeckX -= 0.05;
        tgtWingLift += 0.06;
        tgtJawX += 0.04;
      } else if (isPositiveMood) {
        tgtNeckX += 0.04;
      }

      // Frame-rate-independent damping on all reaction channels
      const dampRate = 7.5;
      this.rxBodyY = THREE.MathUtils.damp(this.rxBodyY, tgtBodyY, dampRate, delta);
      this.rxBodyX = THREE.MathUtils.damp(this.rxBodyX, tgtBodyX, dampRate, delta);
      this.rxNeckX = THREE.MathUtils.damp(this.rxNeckX, tgtNeckX, dampRate, delta);
      this.rxNeckY = THREE.MathUtils.damp(this.rxNeckY, tgtNeckY, dampRate, delta);
      this.rxHeadX = THREE.MathUtils.damp(this.rxHeadX, tgtHeadX, dampRate, delta);
      this.rxHeadY = THREE.MathUtils.damp(this.rxHeadY, tgtHeadY, dampRate, delta);
      this.rxHeadZ = THREE.MathUtils.damp(this.rxHeadZ, tgtHeadZ, dampRate, delta);
      this.rxJawX = THREE.MathUtils.damp(this.rxJawX, tgtJawX, dampRate, delta);
      this.rxWingLift = THREE.MathUtils.damp(this.rxWingLift, tgtWingLift, dampRate, delta);
      this.rxWingSweep = THREE.MathUtils.damp(this.rxWingSweep, tgtWingSweep, dampRate, delta);
      this.rxTailY = THREE.MathUtils.damp(this.rxTailY, tgtTailY, dampRate, delta);
      this.rxThroat = THREE.MathUtils.damp(this.rxThroat, tgtThroat, dampRate, delta);

      // Settle body snugly down onto the resting perch & pitch gently forward in flight
      rig.bodyGroup.position.y = -0.34 * rPose + this.rxBodyY;
      rig.bodyGroup.rotation.x =
        flightArcFactor * 0.16 + rPose * 0.08 - powerSurge * 0.05 + this.rxBodyX;

      // Slower serene breathing when resting/positive, brisker tense cadence when provoked
      const moodFreqBias = isNegativeMood ? 0.35 : isPositiveMood ? -0.15 : 0;
      const breathFreq = THREE.MathUtils.lerp(1.65 + moodFreqBias, 0.95, rPose);
      const breathCycle = Math.sin(t * breathFreq);

      rig.neckGroup.rotation.x =
        breathCycle * (0.032 + rPose * 0.015) +
        rPose * 0.34 -
        breathPower * 0.24 -
        powerSurge * 0.18 -
        flightArcFactor * 0.14 +
        this.rxNeckX;
      rig.neckGroup.rotation.y =
        Math.sin(t * 0.72) * 0.055 * (1 - activeCast * 0.8) * (1 - rPose * 0.55) +
        rPose * 0.12 +
        this.rxNeckY;

      rig.headGroup.rotation.x =
        0.14 -
        breathCycle * 0.025 +
        rPose * 0.22 +
        breathPower * 0.14 +
        powerSurge * 0.08 +
        this.rxHeadX;
      rig.headGroup.rotation.y =
        Math.sin(t * 0.85 + 0.6) * 0.06 * (1 - activeCast * 0.85) * (1 - rPose * 0.6) -
        rPose * 0.1 +
        this.rxHeadY;
      rig.headGroup.rotation.z = this.rxHeadZ;

      // Articulated jaw opens wide during Breath Weapon, Signature Power, or snarling reactions
      rig.jawGroup.rotation.x = Math.min(
        0.78,
        0.06 * (1 - rPose * 0.65) +
          Math.max(0, breathCycle * 0.025) +
          breathPower * 0.62 +
          powerSurge * 0.28 +
          this.rxJawX,
      );
      (rig.throatGlow.material as THREE.MeshBasicMaterial).opacity = Math.max(
        breathPower * 0.85,
        powerSurge * 0.58,
        this.rxThroat,
      );

      // Wing spread damping + flight wingbeats + cozy folded resting wings + reaction flourish
      this.wingSpreadCurrent = THREE.MathUtils.damp(
        this.wingSpreadCurrent,
        this.restState === 'resting' ? 0 : this.wingSpreadTarget,
        5.0,
        delta,
      );
      const wingBreath = Math.sin(t * breathFreq - 0.5) * (0.045 - rPose * 0.02);
      const spreadLift =
        this.wingSpreadCurrent * 0.28 +
        breathPower * 0.14 +
        powerSurge * 0.22 +
        flightFlap -
        rPose * 0.36 +
        this.rxWingLift;
      const spreadSweep =
        this.wingSpreadCurrent * 0.34 +
        breathPower * 0.18 +
        powerSurge * 0.24 +
        flightArcFactor * 0.28 -
        rPose * 0.52 +
        this.rxWingSweep;

      rig.rightWingGroup.rotation.y = rig.baseWingRotY + spreadSweep + wingBreath * 0.6;
      rig.rightWingGroup.rotation.z = rig.baseWingRotZ + spreadLift + wingBreath;
      rig.leftWingGroup.rotation.y = -(rig.baseWingRotY + spreadSweep + wingBreath * 0.6);
      rig.leftWingGroup.rotation.z = -(rig.baseWingRotZ + spreadLift + wingBreath);

      // Tail curls snugly when resting, streams in flight, and lashes when provoked
      const tailTension = isNegativeMood ? 1.55 : 1.0;
      rig.tailGroup.rotation.y =
        Math.sin(t * 1.1 * tailTension) * 0.045 * tailTension * (1 - rPose * 0.65) +
        rPose * 0.26 +
        this.rxTailY;
      rig.tailGroup.rotation.x =
        Math.cos(t * 0.9) * 0.015 - flightArcFactor * 0.22 - rPose * 0.08;

      // Levitating Gem & Legendary crystal shards orbit faster when channeling or agitated
      const shardBoost = 1 + powerSurge * 1.4 + (isNegativeMood ? 0.45 : 0);
      for (let i = 0; i < rig.floatingShards.length; i++) {
        const s = rig.floatingShards[i];
        const wave = Math.sin(t * s.speed * shardBoost + s.phase);
        s.mesh.position.y = s.basePos.y + wave * s.amplitude * (1 + powerSurge * 0.85);
        s.mesh.rotation.y = s.baseRot.y + Math.sin(t * 1.2 + s.phase) * (0.16 + powerSurge * 0.45);
      }

      // Update Breath Weapon particle stream from world-space mouth anchor
      if (this.breathSystem.isFiring()) {
        rig.mouthAnchor.getWorldPosition(_mouthWorldPos);
        rig.headGroup.getWorldQuaternion(_headWorldQuat);
        _mouthWorldDir.copy(_localForward).applyQuaternion(_headWorldQuat).normalize();
        this.breathSystem.update(delta, _mouthWorldPos, _mouthWorldDir);
      }

      // Update Signature Power 3D VFX around the dragon
      if (this.signatureSystem.isActive()) {
        rig.root.getWorldPosition(_dragonWorldPos);
        this.signatureSystem.update(delta, _dragonWorldPos);
      }

      // Update pooled Do/Don't Reaction Aura VFX around the dragon
      if (this.reactionSystem.isActive()) {
        rig.root.getWorldPosition(_dragonWorldPos);
        this.reactionSystem.update(delta, _dragonWorldPos);
      }
    }
  }

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);

    window.removeEventListener('resize', this.onResizeBound);
    const dom = this.renderer.domElement;
    dom.removeEventListener('webglcontextlost', this.onContextLostBound);
    dom.removeEventListener('webglcontextrestored', this.onContextRestoredBound);
    dom.removeEventListener('pointermove', this.onPointerMoveBound);
    dom.removeEventListener('pointerdown', this.onPointerDownBound);
    dom.removeEventListener('pointerup', this.onPointerUpBound);

    if (this.currentRig) this.currentRig.dispose();
    if (this.currentLair) this.currentLair.dispose();
    this.breathSystem.dispose();
    this.signatureSystem.dispose();
    this.reactionSystem.dispose();
    this.controls.dispose();
    this.envRT.dispose();
    this.renderer.dispose();

    if (this.renderer.domElement.parentElement === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
