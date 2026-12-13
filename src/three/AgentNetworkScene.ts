import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  AGENT_NODES,
  AgentNodeSpec,
  CAMERA_PRESETS,
  CameraPresetKey,
  FlowModeKey,
  PIPELINE_LINKS,
} from '../data/portfolioData';

export interface SceneCallbacks {
  onSelectNode: (nodeId: string | null) => void;
  onHoverNode: (nodeId: string | null) => void;
  onContextLost?: () => void;
  onContextRestored?: () => void;
}

interface NodeAssembly {
  spec: AgentNodeSpec;
  group: THREE.Group;
  hitProxy: THREE.Mesh;
  chassisMat: THREE.MeshStandardMaterial;
  accentMat: THREE.MeshStandardMaterial;
  screenMat: THREE.MeshStandardMaterial;
  bladeMeshes: THREE.Mesh[];
  labelSprite: THREE.Sprite;
  labelCanvas: HTMLCanvasElement;
  labelTex: THREE.CanvasTexture;
  portY: number;
}

interface PipelineShaderUniforms {
  uTime: { value: number };
  uHighlight: { value: number };
  uPulseColor: { value: THREE.Color };
}

interface PipelineAssembly {
  id: string;
  from: string;
  to: string;
  category: 'agents' | 'inference';
  curve: THREE.CatmullRomCurve3;
  tubeMesh: THREE.Mesh;
  tubeMat: THREE.MeshStandardMaterial;
  uniforms: PipelineShaderUniforms;
}

interface PacketState {
  linkIndex: number;
  t: number;
  speed: number;
}

// Reusable math objects at module scope (zero per-frame GC allocations)
const _vec3A = new THREE.Vector3();
const _vec3B = new THREE.Vector3();
const _quat = new THREE.Quaternion();
const _scaleVec = new THREE.Vector3();
const _mat4 = new THREE.Matrix4();
const _up = new THREE.Vector3(0, 1, 0);
const _tangent = new THREE.Vector3();
const _color = new THREE.Color();

const AMBER_PRIMARY = new THREE.Color(0xf59e0b);
const AMBER_BRIGHT = new THREE.Color(0xfbbf24);
const STEEL_MUTED = new THREE.Color(0x475569);
const CYAN_COOL = new THREE.Color(0x38bdf8);

export function detectSoftwareWebGL(): boolean {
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

/** Raised data-center tile floor with under-floor cable trench grid */
function createServerFloorTexture(): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#090A0E';
    ctx.fillRect(0, 0, size, size);

    const tileCount = 16;
    const step = size / tileCount;

    // Subtle alternating matte server tiles
    for (let x = 0; x < tileCount; x++) {
      for (let y = 0; y < tileCount; y++) {
        ctx.fillStyle = (x + y) % 2 === 0 ? '#0C0E14' : '#0A0C11';
        ctx.fillRect(x * step + 1, y * step + 1, step - 2, step - 2);

        // Micro airflow perforations in center of alternating tiles
        if ((x + y) % 2 === 0) {
          ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
          for (let px = 14; px < step - 12; px += 8) {
            for (let py = 14; py < step - 12; py += 8) {
              ctx.fillRect(x * step + px, y * step + py, 2, 2);
            }
          }
        }
      }
    }

    // Tile seam lines
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.09)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i <= tileCount; i++) {
      const p = i * step;
      ctx.beginPath();
      ctx.moveTo(p, 0);
      ctx.lineTo(p, size);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, p);
      ctx.lineTo(size, p);
      ctx.stroke();
    }

    // Center rack bay amber floor perimeter
    const c = size / 2;
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.35)';
    ctx.lineWidth = 3;
    ctx.strokeRect(c - step * 1.5, c - step * 1.5, step * 3, step * 3);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** High-DPI procedural server rack blade faceplate texture */
function createServerBladeTexture(isHub: boolean): THREE.CanvasTexture {
  const w = 512;
  const h = 128;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#11151E';
    ctx.fillRect(0, 0, w, h);

    // Metallic bezel frame
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, w - 4, h - 4);

    // Left drive / heatsink ventilation bays
    for (let i = 0; i < 6; i++) {
      const bx = 18 + i * 44;
      ctx.fillStyle = '#07090D';
      ctx.fillRect(bx, 22, 34, 84);
      ctx.strokeStyle = '#1E293B';
      ctx.lineWidth = 2;
      ctx.strokeRect(bx, 22, 34, 84);

      // Horizontal cooling fins
      ctx.fillStyle = '#1E293B';
      for (let fy = 30; fy < 100; fy += 10) {
        ctx.fillRect(bx + 4, fy, 26, 3);
      }

      // Crisp small status indicator bar
      ctx.fillStyle = isHub ? (i % 2 === 0 ? '#F59E0B' : '#38BDF8') : '#F59E0B';
      ctx.fillRect(bx + 6, 94, 22, 4);
    }

    // Right network transceiver ports + status LEDs
    ctx.fillStyle = '#090B10';
    ctx.fillRect(298, 22, 194, 84);
    ctx.strokeStyle = '#334155';
    ctx.strokeRect(298, 22, 194, 84);

    for (let p = 0; p < 4; p++) {
      const px = 312 + p * 44;
      ctx.fillStyle = '#1E293B';
      ctx.fillRect(px, 34, 32, 28);
      ctx.fillStyle = p < 3 ? '#38BDF8' : '#F59E0B';
      ctx.fillRect(px + 4, 72, 24, 5);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Crisp procedural terminal code/telemetry display tailored to each tech node */
function createTerminalScreenTexture(spec: AgentNodeSpec): THREE.CanvasTexture {
  const w = 512;
  const h = 320;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#07090F';
    ctx.fillRect(0, 0, w, h);

    // Top terminal title bar
    ctx.fillStyle = '#121622';
    ctx.fillRect(0, 0, w, 42);
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 42);
    ctx.lineTo(w, 42);
    ctx.stroke();

    ctx.fillStyle = '#F59E0B';
    ctx.font = '600 18px "JetBrains Mono", monospace';
    ctx.fillText(spec.shortLabel.toUpperCase(), 18, 27);

    ctx.fillStyle = '#38BDF8';
    ctx.font = '500 16px "JetBrains Mono", monospace';
    ctx.fillText(spec.layer, 330, 27);

    const linesByNode: Record<string, string[]> = {
      orchestrator: [
        'from langchain.agents import AgentExecutor',
        'router = ToolRouter(tools=[ml, retrieval, pos])',
        'state = await executor.ainvoke({',
        '  "task": "orchestrate_pipeline",',
        '  "mode": "deterministic_schema"',
        '})',
        'STATUS: ACTIVE · TOOLS: 5 BOUND',
      ],
      fastapi: [
        '@app.post("/v1/agent/stream")',
        'async def run_agent(payload: QuerySchema):',
        '  validated = payload.model_validate()',
        '  return StreamingResponse(',
        '    orchestrator.stream(validated)',
        '  )',
        'HTTP/2 · PYDANTIC V2 · ASYNC I/O',
      ],
      procurement: [
        'pipeline = ProcurementMLPipeline()',
        'scores = pipeline.detect_anomalies(df)',
        'risk_flags = rank_vendors(scores)',
        'return {"flags": len(risk_flags),',
        '        "confidence": 0.94}',
        'NATIONAL PROGRAM · ML SCORING ENGINE',
      ],
      memarai: [
        'graph = ObjectiveLearningGraph(syllabus)',
        'next_unit = graph.assess_mastery(student)',
        'prompt = build_guided_explanation(next_unit)',
        'response = await llm_chain.arun(prompt)',
        'HIGHER ED STUDIO · IN ACTIVE TESTING',
      ],
      efoypos: [
        '@router.post("/pos/checkout")',
        'async def record_sale(tx: PosTransaction):',
        '  ledger.commit(tx.items, tx.total)',
        '  inventory.sync_stock(tx.sku_deltas)',
        '  return {"receipt_id": tx.id}',
        'FINWISE ACCELERATOR · LOCAL MARKET POS',
      ],
      memory: [
        'index = VectorStore.from_documents(',
        '  chunks=split_syllabus_and_docs(),',
        '  embeddings=EncoderModel()',
        ')',
        'docs = index.similarity_search(query, k=6)',
        'GROUNDED CONTEXT · SEMANTIC INDEX',
      ],
    };

    const lines = linesByNode[spec.id] || [spec.stack, spec.description.slice(0, 44)];
    lines.forEach((line, idx) => {
      const y = 80 + idx * 34;
      const isLast = idx === lines.length - 1;
      ctx.fillStyle = isLast ? '#FBBF24' : idx % 2 === 0 ? '#E2E8F0' : '#94A3B8';
      ctx.font = isLast
        ? '600 17px "JetBrains Mono", monospace'
        : '400 18px "JetBrains Mono", monospace';
      ctx.fillText(line, 18, y);
    });
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Fiber-optic bundled cable jacket texture */
function createConduitSheathTexture(): THREE.CanvasTexture {
  const width = 256;
  const height = 64;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#141923';
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = '#1E293B';
    for (let y = 0; y < height; y += 8) {
      ctx.fillRect(0, y, width, 3);
    }
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = 2;
    for (let x = -height; x < width + height; x += 24) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + height, height);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(12, 1);
  return tex;
}

function drawNodePlaque(
  canvas: HTMLCanvasElement,
  spec: AgentNodeSpec,
  active: boolean,
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  ctx.fillStyle = active ? 'rgba(20, 24, 33, 0.96)' : 'rgba(11, 13, 19, 0.92)';
  ctx.strokeStyle = active ? 'rgba(245, 158, 11, 0.95)' : 'rgba(148, 163, 184, 0.28)';
  ctx.lineWidth = active ? 3 : 2;

  const r = 10;
  ctx.beginPath();
  ctx.moveTo(r, 4);
  ctx.lineTo(w - r, 4);
  ctx.quadraticCurveTo(w - 4, 4, w - 4, r);
  ctx.lineTo(w - 4, h - r);
  ctx.quadraticCurveTo(w - 4, h - 4, w - r, h - 4);
  ctx.lineTo(r, h - 4);
  ctx.quadraticCurveTo(4, h - 4, 4, h - r);
  ctx.lineTo(4, r);
  ctx.quadraticCurveTo(4, 4, r, 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = active ? '#FBBF24' : '#F59E0B';
  ctx.font = '600 21px "JetBrains Mono", monospace';
  ctx.fillText(spec.layer.toUpperCase(), 22, 40);

  ctx.fillStyle = '#F4F4F6';
  ctx.font = '600 30px "Outfit", system-ui, sans-serif';
  ctx.fillText(spec.shortLabel, 22, 82);

  ctx.fillStyle = '#9CA3AF';
  ctx.font = '400 19px "JetBrains Mono", monospace';
  ctx.fillText(spec.stack.split('·').slice(0, 2).join('·').trim(), 22, 114);
}

export class AgentNetworkSceneController {
  private container: HTMLElement;
  private callbacks: SceneCallbacks;
  private isSoftwareGl: boolean;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;
  private raycaster: THREE.Raycaster;
  private pointer = new THREE.Vector2(-99, -99);

  private disposables: { dispose: () => void }[] = [];
  private nodes: NodeAssembly[] = [];
  private nodeMap = new Map<string, NodeAssembly>();
  private pipelines: PipelineAssembly[] = [];
  private packetMesh!: THREE.InstancedMesh;
  private couplerMesh!: THREE.InstancedMesh;
  private packets: PacketState[] = [];

  private clock = new THREE.Clock();
  private frameId = 0;
  private destroyed = false;
  private lastRaycastTime = 0;

  private selectedNodeId: string | null = null;
  private hoveredNodeId: string | null = null;
  private flowMode: FlowModeKey = 'all';
  private paused = false;
  private speedMultiplier = 1.0;

  private cameraTransitioning = false;
  private targetCamPos = new THREE.Vector3(...CAMERA_PRESETS.overview.position);
  private targetCamLook = new THREE.Vector3(...CAMERA_PRESETS.overview.target);

  private resizeObserver: ResizeObserver;
  private handlePointerMoveBound: (e: PointerEvent) => void;
  private handlePointerDownBound: (e: PointerEvent) => void;
  private handlePointerUpBound: (e: PointerEvent) => void;
  private handleContextLostBound: (e: Event) => void;
  private handleContextRestoredBound: () => void;
  private pointerDownPos = new THREE.Vector2();

  constructor(container: HTMLElement, callbacks: SceneCallbacks) {
    this.container = container;
    this.callbacks = callbacks;
    this.isSoftwareGl = detectSoftwareWebGL();

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 320);

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
      alpha: false,
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.18;
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2),
    );
    this.renderer.setSize(width, height);
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.style.outline = 'none';

    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x090a0e);
    this.scene.fog = new THREE.FogExp2(0x090a0e, 0.032);

    this.camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    this.camera.position.set(...CAMERA_PRESETS.overview.position);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.target.set(...CAMERA_PRESETS.overview.target);
    this.controls.enableDamping = !this.isSoftwareGl;
    this.controls.dampingFactor = 0.06;
    this.controls.enablePan = false;
    this.controls.minDistance = 4.4;
    this.controls.maxDistance = 16;
    this.controls.minPolarAngle = 0.25;
    this.controls.maxPolarAngle = Math.PI / 2 - 0.08;
    this.controls.autoRotate = !this.isSoftwareGl;
    this.controls.autoRotateSpeed = 0.28;

    this.controls.addEventListener('start', () => {
      this.cameraTransitioning = false;
    });

    this.raycaster = new THREE.Raycaster();
    this.raycaster.layers.set(1);

    this.setupEnvironmentAndLights();
    this.buildServerFloorAndCableTrays();
    this.buildTechInfrastructureNodes();
    this.buildFiberPipelines();

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.handlePointerMoveBound = this.onPointerMove.bind(this);
    this.handlePointerDownBound = this.onPointerDown.bind(this);
    this.handlePointerUpBound = this.onPointerUp.bind(this);
    this.handleContextLostBound = (e: Event) => {
      e.preventDefault();
      this.callbacks.onContextLost?.();
    };
    this.handleContextRestoredBound = () => {
      this.callbacks.onContextRestored?.();
    };

    const dom = this.renderer.domElement;
    dom.addEventListener('pointermove', this.handlePointerMoveBound);
    dom.addEventListener('pointerdown', this.handlePointerDownBound);
    dom.addEventListener('pointerup', this.handlePointerUpBound);
    dom.addEventListener('webglcontextlost', this.handleContextLostBound);
    dom.addEventListener('webglcontextrestored', this.handleContextRestoredBound);

    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(this.container);

    this.tick();
  }

  private setupEnvironmentAndLights() {
    const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    this.scene.environment = envTarget.texture;
    this.disposables.push(envTarget);
    roomEnv.dispose();
    pmremGenerator.dispose();

    const keyLight = new THREE.DirectionalLight(0xfff1e0, 2.2);
    keyLight.position.set(6, 11, 7);
    keyLight.castShadow = !this.isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 28;
    const d = 8;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    this.scene.add(keyLight);

    const hemiLight = new THREE.HemisphereLight(0x64748b, 0x090a0e, 0.9);
    this.scene.add(hemiLight);

    const rimLight = new THREE.DirectionalLight(0xf59e0b, 1.1);
    rimLight.position.set(-6, 6, -7);
    this.scene.add(rimLight);

    const techFill = new THREE.DirectionalLight(0x38bdf8, 0.65);
    techFill.position.set(6, 4, -6);
    this.scene.add(techFill);
  }

  private buildServerFloorAndCableTrays() {
    const floorTex = createServerFloorTexture();
    floorTex.anisotropy = this.renderer.capabilities.getMaxAnisotropy();
    this.disposables.push(floorTex);

    const floorGeo = new THREE.PlaneGeometry(24, 24);
    floorGeo.rotateX(-Math.PI / 2);
    const floorMat = new THREE.MeshStandardMaterial({
      map: floorTex,
      roughness: 0.82,
      metalness: 0.22,
      polygonOffset: true,
      polygonOffsetFactor: 2,
      polygonOffsetUnits: 2,
    });
    this.disposables.push(floorGeo, floorMat);

    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.position.y = 0;
    floor.receiveShadow = !this.isSoftwareGl;
    this.scene.add(floor);

    // Steel floor cable tray conduits physically bridging the center rack bay to each node
    const trayMat = new THREE.MeshStandardMaterial({
      color: 0x1e2533,
      roughness: 0.45,
      metalness: 0.82,
    });
    const amberBusMat = new THREE.MeshStandardMaterial({
      color: 0xb45309,
      roughness: 0.28,
      metalness: 0.9,
      emissive: 0x78350f,
      emissiveIntensity: 0.35,
    });
    this.disposables.push(trayMat, amberBusMat);

    AGENT_NODES.filter((n) => !n.isHub).forEach((node) => {
      const start = new THREE.Vector3(0, 0.025, 0);
      const elbow = new THREE.Vector3(node.position[0], 0.025, 0);
      const end = new THREE.Vector3(node.position[0], 0.025, node.position[2]);

      const curve = new THREE.CatmullRomCurve3([start, elbow, end], false, 'catmullrom', 0.15);
      const trayGeo = new THREE.TubeGeometry(curve, 24, 0.09, 4, false);
      trayGeo.scale(1, 0.25, 1);
      const wireGeo = new THREE.TubeGeometry(curve, 24, 0.022, 6, false);

      this.disposables.push(trayGeo, wireGeo);

      const tray = new THREE.Mesh(trayGeo, trayMat);
      tray.position.y = 0.02;
      this.scene.add(tray);

      const wire = new THREE.Mesh(wireGeo, amberBusMat);
      wire.position.y = 0.045;
      this.scene.add(wire);
    });
  }

  private buildTechInfrastructureNodes() {
    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    const hubBladeTex = createServerBladeTexture(true);
    hubBladeTex.anisotropy = maxAniso;
    const edgeBladeTex = createServerBladeTexture(false);
    edgeBladeTex.anisotropy = maxAniso;
    this.disposables.push(hubBladeTex, edgeBladeTex);

    const frameRailMat = new THREE.MeshStandardMaterial({
      color: 0x1c222e,
      roughness: 0.35,
      metalness: 0.85,
    });
    const brushedSteelMat = new THREE.MeshStandardMaterial({
      color: 0x64748b,
      roughness: 0.25,
      metalness: 0.92,
    });
    const copperPipeMat = new THREE.MeshStandardMaterial({
      color: 0xc2852c,
      roughness: 0.22,
      metalness: 0.94,
    });
    const hubBladeMat = new THREE.MeshStandardMaterial({
      map: hubBladeTex,
      roughness: 0.42,
      metalness: 0.6,
    });
    const edgeBladeMat = new THREE.MeshStandardMaterial({
      map: edgeBladeTex,
      roughness: 0.44,
      metalness: 0.58,
    });
    const darkDeckMat = new THREE.MeshStandardMaterial({
      color: 0x0b0e14,
      roughness: 0.78,
      metalness: 0.28,
    });
    const proxyMat = new THREE.MeshBasicMaterial({ visible: false });

    this.disposables.push(
      frameRailMat,
      brushedSteelMat,
      copperPipeMat,
      hubBladeMat,
      edgeBladeMat,
      darkDeckMat,
      proxyMat,
    );

    // Shared hardware geometries
    const basePlinthGeo = new THREE.BoxGeometry(1.5, 0.12, 1.2);
    const hubPlinthGeo = new THREE.BoxGeometry(1.9, 0.14, 1.5);
    const railPostGeo = new THREE.BoxGeometry(0.08, 1.0, 0.08);
    const bladeGeo = new THREE.BoxGeometry(1.12, 0.22, 0.88);
    const hubBladeGeo = new THREE.BoxGeometry(1.48, 0.26, 1.08);
    const manifoldGeo = new THREE.BoxGeometry(1.25, 0.14, 0.95);
    const hubManifoldGeo = new THREE.BoxGeometry(1.62, 0.18, 1.15);
    const transceiverGeo = new THREE.CylinderGeometry(0.06, 0.07, 0.14, 8);
    const heatpipeGeo = new THREE.CylinderGeometry(0.025, 0.025, 1.0, 8);
    const screenFrameGeo = new THREE.BoxGeometry(1.18, 0.76, 0.05);
    const screenGlassGeo = new THREE.PlaneGeometry(1.08, 0.66);
    const proxyGeo = new THREE.BoxGeometry(1.75, 2.2, 1.55);

    this.disposables.push(
      basePlinthGeo,
      hubPlinthGeo,
      railPostGeo,
      bladeGeo,
      hubBladeGeo,
      manifoldGeo,
      hubManifoldGeo,
      transceiverGeo,
      heatpipeGeo,
      screenFrameGeo,
      screenGlassGeo,
      proxyGeo,
    );

    AGENT_NODES.forEach((spec) => {
      const rootGroup = new THREE.Group();
      rootGroup.position.set(spec.position[0], 0, spec.position[2]);

      const isHub = !!spec.isHub;
      const bladeCount = isHub ? 5 : 3;
      const rackHeight = isHub ? 2.15 : 1.35;
      const rackW = isHub ? 1.58 : 1.2;
      const rackD = isHub ? 1.16 : 0.94;

      // Per-node dynamic accent & chassis materials
      const chassisMat = frameRailMat.clone();
      const accentMat = new THREE.MeshStandardMaterial({
        color: isHub ? 0xf59e0b : 0x475569,
        roughness: 0.24,
        metalness: 0.9,
        emissive: isHub ? 0xb45309 : 0x0f172a,
        emissiveIntensity: isHub ? 0.65 : 0.2,
      });

      const screenTex = createTerminalScreenTexture(spec);
      screenTex.anisotropy = maxAniso;
      const screenMat = new THREE.MeshStandardMaterial({
        map: screenTex,
        emissiveMap: screenTex,
        emissive: 0xffffff,
        emissiveIntensity: isHub ? 0.95 : 0.72,
        roughness: 0.14,
        metalness: 0.1,
      });
      this.disposables.push(chassisMat, accentMat, screenTex, screenMat);

      // 1. Grounded equipment floor skid / plinth (y = 0)
      const plinth = new THREE.Mesh(isHub ? hubPlinthGeo : basePlinthGeo, darkDeckMat);
      plinth.position.y = isHub ? 0.07 : 0.06;
      plinth.castShadow = !this.isSoftwareGl;
      plinth.receiveShadow = !this.isSoftwareGl;
      rootGroup.add(plinth);

      // 2. 4 Corner Server Rack Upright Posts
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          const post = new THREE.Mesh(railPostGeo, chassisMat);
          post.scale.y = rackHeight;
          post.position.set(
            sx * (rackW / 2),
            0.12 + rackHeight / 2,
            sz * (rackD / 2),
          );
          post.castShadow = !this.isSoftwareGl;
          rootGroup.add(post);
        }
      }

      // 3. Stacked Compute / Server Blades with front I/O faceplates
      const bladeMeshes: THREE.Mesh[] = [];
      for (let b = 0; b < bladeCount; b++) {
        const blade = new THREE.Mesh(
          isHub ? hubBladeGeo : bladeGeo,
          isHub ? hubBladeMat : edgeBladeMat,
        );
        const yPos = 0.28 + b * (isHub ? 0.34 : 0.32);
        blade.position.y = yPos;
        blade.castShadow = !this.isSoftwareGl;
        blade.receiveShadow = !this.isSoftwareGl;
        rootGroup.add(blade);
        bladeMeshes.push(blade);
      }

      // 4. Twin vertical copper cooling/bus heatpipes on the side flanks
      for (const side of [-1, 1]) {
        const pipe = new THREE.Mesh(heatpipeGeo, copperPipeMat);
        pipe.scale.y = rackHeight * 0.85;
        pipe.position.set(
          side * (rackW / 2 + 0.06),
          0.16 + (rackHeight * 0.85) / 2,
          0,
        );
        rootGroup.add(pipe);
      }

      // 5. Top Patch-Panel Manifold & Fiber Transceiver Turret
      const topY = 0.14 + rackHeight;
      const manifold = new THREE.Mesh(
        isHub ? hubManifoldGeo : manifoldGeo,
        accentMat,
      );
      manifold.position.y = topY;
      manifold.castShadow = !this.isSoftwareGl;
      rootGroup.add(manifold);

      const transceiver = new THREE.Mesh(transceiverGeo, brushedSteelMat);
      transceiver.position.y = topY + 0.12;
      rootGroup.add(transceiver);

      const portY = topY + 0.16;

      // 6. Angled Front Developer Terminal Screen displaying node's Python/FastAPI/LangChain code
      const screenGroup = new THREE.Group();
      screenGroup.position.set(0, topY + (isHub ? 0.54 : 0.46), rackD / 2 + 0.12);
      screenGroup.rotation.x = -0.22;

      const bezel = new THREE.Mesh(screenFrameGeo, chassisMat);
      bezel.scale.setScalar(isHub ? 1.15 : 0.95);
      screenGroup.add(bezel);

      const glass = new THREE.Mesh(screenGlassGeo, screenMat);
      glass.scale.setScalar(isHub ? 1.15 : 0.95);
      glass.position.z = 0.03;
      screenGroup.add(glass);

      rootGroup.add(screenGroup);

      // 7. Crisp Floating Tech Plaque Sprite above the unit
      const labelCanvas = document.createElement('canvas');
      labelCanvas.width = 420;
      labelCanvas.height = 136;
      drawNodePlaque(labelCanvas, spec, isHub);

      const labelTex = new THREE.CanvasTexture(labelCanvas);
      labelTex.colorSpace = THREE.SRGBColorSpace;
      labelTex.anisotropy = maxAniso;
      const labelMat = new THREE.SpriteMaterial({
        map: labelTex,
        transparent: true,
        depthWrite: false,
      });
      this.disposables.push(labelTex, labelMat);

      const labelSprite = new THREE.Sprite(labelMat);
      labelSprite.position.set(0, topY + (isHub ? 1.25 : 1.12), 0);
      labelSprite.scale.set(1.65, 0.54, 1);
      rootGroup.add(labelSprite);

      // 8. Invisible raycast hit proxy on layer 1
      const hitProxy = new THREE.Mesh(proxyGeo, proxyMat);
      hitProxy.position.y = topY * 0.65;
      hitProxy.layers.set(1);
      hitProxy.userData.nodeId = spec.id;
      rootGroup.add(hitProxy);

      this.scene.add(rootGroup);

      const assembly: NodeAssembly = {
        spec,
        group: rootGroup,
        hitProxy,
        chassisMat,
        accentMat,
        screenMat,
        bladeMeshes,
        labelSprite,
        labelCanvas,
        labelTex,
        portY,
      };
      this.nodes.push(assembly);
      this.nodeMap.set(spec.id, assembly);
    });
  }

  private buildFiberPipelines() {
    const sheathTex = createConduitSheathTexture();
    sheathTex.anisotropy = this.renderer.capabilities.getMaxAnisotropy();
    this.disposables.push(sheathTex);

    // Instanced machined cable clamps / signal repeaters along every overhead fiber conduit
    const couplerCount = PIPELINE_LINKS.length * 3;
    const couplerGeo = new THREE.BoxGeometry(0.11, 0.11, 0.09);
    const couplerMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      roughness: 0.25,
      metalness: 0.92,
    });
    this.disposables.push(couplerGeo, couplerMat);
    this.couplerMesh = new THREE.InstancedMesh(couplerGeo, couplerMat, couplerCount);
    this.couplerMesh.frustumCulled = false;

    let couplerIdx = 0;

    PIPELINE_LINKS.forEach((link) => {
      const fromNode = this.nodeMap.get(link.from);
      const toNode = this.nodeMap.get(link.to);
      if (!fromNode || !toNode) return;

      const p0 = new THREE.Vector3(
        fromNode.spec.position[0],
        fromNode.portY,
        fromNode.spec.position[2],
      );
      const p3 = new THREE.Vector3(
        toNode.spec.position[0],
        toNode.portY,
        toNode.spec.position[2],
      );

      // Structured overhead rack-bridge spline (rises cleanly from patch panel)
      const apexY = Math.max(p0.y, p3.y) + link.archHeight * 0.72;
      const p1 = new THREE.Vector3(p0.x, apexY, p0.z).lerp(
        new THREE.Vector3(p3.x, apexY, p3.z),
        0.22,
      );
      const p2 = new THREE.Vector3(p0.x, apexY, p0.z).lerp(
        new THREE.Vector3(p3.x, apexY, p3.z),
        0.78,
      );

      const curve = new THREE.CatmullRomCurve3([p0, p1, p2, p3]);
      const tubeGeo = new THREE.TubeGeometry(curve, 48, 0.036, 8, false);

      const pulseColor =
        link.category === 'agents' ? AMBER_PRIMARY.clone() : CYAN_COOL.clone();

      const uniforms: PipelineShaderUniforms = {
        uTime: { value: 0 },
        uHighlight: { value: 0.35 },
        uPulseColor: { value: pulseColor },
      };

      const tubeMat = new THREE.MeshStandardMaterial({
        map: sheathTex,
        color: 0x334155,
        roughness: 0.32,
        metalness: 0.8,
        emissive: 0x0f172a,
        emissiveIntensity: 0.4,
        transparent: true,
        opacity: 0.94,
      });

      tubeMat.onBeforeCompile = (shader) => {
        shader.uniforms.uTime = uniforms.uTime;
        shader.uniforms.uHighlight = uniforms.uHighlight;
        shader.uniforms.uPulseColor = uniforms.uPulseColor;

        shader.fragmentShader =
          `
          uniform float uTime;
          uniform float uHighlight;
          uniform vec3 uPulseColor;
          ` + shader.fragmentShader;

        shader.fragmentShader = shader.fragmentShader.replace(
          '#include <emissivemap_fragment>',
          `#include <emissivemap_fragment>
          float packetPulse = pow(0.5 + 0.5 * sin(vMapUv.x * 28.0 - uTime * 4.8), 6.0);
          float busGlow = 0.14 + uHighlight * 0.22;
          totalEmissiveRadiance += uPulseColor * (busGlow + packetPulse * (0.75 + uHighlight * 1.4));
          `,
        );
      };

      this.disposables.push(tubeGeo, tubeMat);
      const tubeMesh = new THREE.Mesh(tubeGeo, tubeMat);
      this.scene.add(tubeMesh);

      // 3 machined cable clamps along each conduit
      [0.25, 0.5, 0.75].forEach((tPos) => {
        curve.getPointAt(tPos, _vec3A);
        curve.getTangentAt(tPos, _tangent);
        _quat.setFromUnitVectors(_up, _tangent.normalize());
        _scaleVec.set(1, 1, 1);
        _mat4.compose(_vec3A, _quat, _scaleVec);
        this.couplerMesh.setMatrixAt(couplerIdx++, _mat4);
      });

      this.pipelines.push({
        id: link.id,
        from: link.from,
        to: link.to,
        category: link.category,
        curve,
        tubeMesh,
        tubeMat,
        uniforms,
      });
    });

    this.couplerMesh.instanceMatrix.needsUpdate = true;
    this.scene.add(this.couplerMesh);

    // Instanced data packets gliding along the fiber conduits
    const packetsPerLink = 5;
    const totalPackets = this.pipelines.length * packetsPerLink;
    const packetGeo = new THREE.BoxGeometry(0.068, 0.18, 0.068);
    const packetMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.18,
      metalness: 0.4,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.35,
    });
    this.disposables.push(packetGeo, packetMat);

    this.packetMesh = new THREE.InstancedMesh(packetGeo, packetMat, totalPackets);
    this.packetMesh.frustumCulled = false;

    for (let l = 0; l < this.pipelines.length; l++) {
      for (let p = 0; p < packetsPerLink; p++) {
        this.packets.push({
          linkIndex: l,
          t: p / packetsPerLink,
          speed: 0.24 + (l % 3) * 0.05,
        });
      }
    }

    this.scene.add(this.packetMesh);
  }

  public setSelectedNode(nodeId: string | null) {
    if (this.selectedNodeId === nodeId) return;
    this.selectedNodeId = nodeId;
    this.refreshNodePlaques();
  }

  private refreshNodePlaques() {
    for (let i = 0; i < this.nodes.length; i++) {
      const node = this.nodes[i];
      const active =
        this.selectedNodeId === node.spec.id ||
        this.hoveredNodeId === node.spec.id;
      drawNodePlaque(node.labelCanvas, node.spec, active);
      node.labelTex.needsUpdate = true;
    }
  }

  public setFlowMode(mode: FlowModeKey) {
    this.flowMode = mode;
  }

  public setPaused(paused: boolean) {
    this.paused = paused;
  }

  public setSpeedMultiplier(multiplier: number) {
    this.speedMultiplier = THREE.MathUtils.clamp(multiplier, 0.4, 2.2);
  }

  public setCameraPreset(presetKey: CameraPresetKey) {
    const preset = CAMERA_PRESETS[presetKey];
    if (!preset) return;
    this.targetCamPos.set(...preset.position);
    this.targetCamLook.set(...preset.target);
    this.cameraTransitioning = true;
  }

  public focusOnNode(nodeId: string) {
    const node = this.nodeMap.get(nodeId);
    if (!node) return;
    const x = node.group.position.x;
    const z = node.group.position.z;
    this.targetCamLook.set(x, node.portY * 0.7, z);
    this.targetCamPos.set(x + 2.4, node.portY + 1.5, z + 3.6);
    this.cameraTransitioning = true;
  }

  private updatePointerFromEvent(event: PointerEvent) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  }

  private onPointerMove(event: PointerEvent) {
    const now = performance.now();
    if (now - this.lastRaycastTime < 45) return;
    this.lastRaycastTime = now;

    this.updatePointerFromEvent(event);
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const proxies = this.nodes.map((n) => n.hitProxy);
    const intersects = this.raycaster.intersectObjects(proxies, false);
    const hitId = intersects.length > 0 ? (intersects[0].object.userData.nodeId as string) : null;

    if (hitId !== this.hoveredNodeId) {
      this.hoveredNodeId = hitId;
      this.renderer.domElement.style.cursor = hitId ? 'pointer' : 'grab';
      this.refreshNodePlaques();
      this.callbacks.onHoverNode(hitId);
    }
  }

  private onPointerDown(event: PointerEvent) {
    this.pointerDownPos.set(event.clientX, event.clientY);
  }

  private onPointerUp(event: PointerEvent) {
    const dist = Math.hypot(
      event.clientX - this.pointerDownPos.x,
      event.clientY - this.pointerDownPos.y,
    );
    if (dist > 6) return;

    this.updatePointerFromEvent(event);
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const proxies = this.nodes.map((n) => n.hitProxy);
    const intersects = this.raycaster.intersectObjects(proxies, false);
    const hitId = intersects.length > 0 ? (intersects[0].object.userData.nodeId as string) : null;

    if (hitId) {
      this.callbacks.onSelectNode(hitId);
    }
  }

  private handleResize() {
    if (this.destroyed) return;
    const width = Math.max(this.container.clientWidth, 320);
    const height = Math.max(this.container.clientHeight, 320);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  private afterDraw(cb: () => void) {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (typeof gl.fenceSync === 'function') {
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (this.destroyed) return;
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

  private tick = () => {
    if (this.destroyed) return;

    const delta = Math.min(this.clock.getDelta(), 0.1);
    const elapsed = this.clock.getElapsedTime();

    if (this.cameraTransitioning) {
      this.camera.position.x = THREE.MathUtils.damp(
        this.camera.position.x,
        this.targetCamPos.x,
        4.5,
        delta,
      );
      this.camera.position.y = THREE.MathUtils.damp(
        this.camera.position.y,
        this.targetCamPos.y,
        4.5,
        delta,
      );
      this.camera.position.z = THREE.MathUtils.damp(
        this.camera.position.z,
        this.targetCamPos.z,
        4.5,
        delta,
      );

      this.controls.target.x = THREE.MathUtils.damp(
        this.controls.target.x,
        this.targetCamLook.x,
        5,
        delta,
      );
      this.controls.target.y = THREE.MathUtils.damp(
        this.controls.target.y,
        this.targetCamLook.y,
        5,
        delta,
      );
      this.controls.target.z = THREE.MathUtils.damp(
        this.controls.target.z,
        this.targetCamLook.z,
        5,
        delta,
      );

      if (this.camera.position.distanceTo(this.targetCamPos) < 0.04) {
        this.cameraTransitioning = false;
      }
    }

    this.controls.update();

    // Update server rack & terminal screen glow states
    for (let i = 0; i < this.nodes.length; i++) {
      const node = this.nodes[i];
      const isSelected = this.selectedNodeId === node.spec.id;
      const isHovered = this.hoveredNodeId === node.spec.id;
      const isActive = isSelected || isHovered;

      _color.copy(isActive || node.spec.isHub ? AMBER_PRIMARY : STEEL_MUTED);
      node.accentMat.color.lerp(_color, Math.min(1, delta * 8));
      node.accentMat.emissive.copy(isActive ? AMBER_PRIMARY : _color);
      node.accentMat.emissiveIntensity = THREE.MathUtils.damp(
        node.accentMat.emissiveIntensity,
        isSelected ? 1.1 : isHovered ? 0.85 : node.spec.isHub ? 0.55 : 0.15,
        8,
        delta,
      );

      // Subtle terminal screen intensity pulse when selected
      const targetScreen = isSelected
        ? 1.25
        : isHovered
          ? 1.05
          : 0.72 + (this.paused ? 0 : Math.sin(elapsed * 2 + i) * 0.04);
      node.screenMat.emissiveIntensity = THREE.MathUtils.damp(
        node.screenMat.emissiveIntensity,
        targetScreen,
        8,
        delta,
      );
    }

    // Update fiber-optic conduit pulse shaders
    for (let l = 0; l < this.pipelines.length; l++) {
      const pipe = this.pipelines[l];
      const matchesFlow = this.flowMode === 'all' || pipe.category === this.flowMode;
      const touchesSelection =
        !this.selectedNodeId ||
        pipe.from === this.selectedNodeId ||
        pipe.to === this.selectedNodeId;

      if (!this.paused) {
        pipe.uniforms.uTime.value += delta * this.speedMultiplier * (matchesFlow ? 1.0 : 0.25);
      }

      const targetHighlight = matchesFlow && touchesSelection ? 1.0 : 0.1;
      pipe.uniforms.uHighlight.value = THREE.MathUtils.damp(
        pipe.uniforms.uHighlight.value,
        targetHighlight,
        6,
        delta,
      );

      const targetOpacity = matchesFlow ? (touchesSelection ? 0.96 : 0.45) : 0.2;
      pipe.tubeMat.opacity = THREE.MathUtils.damp(pipe.tubeMat.opacity, targetOpacity, 6, delta);
    }

    // Update instanced data packets along overhead patch conduits
    for (let i = 0; i < this.packets.length; i++) {
      const pkt = this.packets[i];
      const pipe = this.pipelines[pkt.linkIndex];
      if (!pipe) continue;

      const matchesFlow = this.flowMode === 'all' || pipe.category === this.flowMode;
      if (!this.paused) {
        pkt.t =
          (pkt.t + delta * pkt.speed * this.speedMultiplier * (matchesFlow ? 1 : 0.3)) % 1;
      }

      const touchesSelection =
        !this.selectedNodeId ||
        pipe.from === this.selectedNodeId ||
        pipe.to === this.selectedNodeId;

      const s = matchesFlow ? (touchesSelection ? 1.15 : 0.6) : 0.001;

      pipe.curve.getPointAt(pkt.t, _vec3A);
      pipe.curve.getTangentAt(pkt.t, _tangent);
      _quat.setFromUnitVectors(_up, _tangent.normalize());
      _scaleVec.set(s, s, s);
      _mat4.compose(_vec3A, _quat, _scaleVec);
      this.packetMesh.setMatrixAt(i, _mat4);

      _color.copy(pipe.category === 'agents' ? AMBER_BRIGHT : CYAN_COOL);
      this.packetMesh.setColorAt(i, _color);
    }
    this.packetMesh.instanceMatrix.needsUpdate = true;
    if (this.packetMesh.instanceColor) {
      this.packetMesh.instanceColor.needsUpdate = true;
    }

    this.renderer.render(this.scene, this.camera);

    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  };

  public dispose() {
    this.destroyed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);

    this.resizeObserver.disconnect();
    const dom = this.renderer.domElement;
    dom.removeEventListener('pointermove', this.handlePointerMoveBound);
    dom.removeEventListener('pointerdown', this.handlePointerDownBound);
    dom.removeEventListener('pointerup', this.handlePointerUpBound);
    dom.removeEventListener('webglcontextlost', this.handleContextLostBound);
    dom.removeEventListener('webglcontextrestored', this.handleContextRestoredBound);

    this.controls.dispose();
    this.disposables.forEach((d) => d.dispose());
    this.renderer.dispose();

    if (dom.parentElement === this.container) {
      this.container.removeChild(dom);
    }
  }
}
