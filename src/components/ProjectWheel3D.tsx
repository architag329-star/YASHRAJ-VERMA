import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Eye, EyeOff, Maximize2, Pause, Play, RotateCcw, Ruler, X } from 'lucide-react';
import { ArchitecturalProject, ThemeMode } from '../types/portfolio';
import {
  buildArchitecturalMiniature,
  buildCenterPastelDial,
  buildIsometricBuildingShowcase,
  BuildingAnnotationAnchor,
  BuildingDimensionAnchor,
  createMiniatureMaterialSet,
  MiniatureMaterials,
} from '../three/architecturalMiniatures';
import {
  createContactShadowTexture,
  createDiscPlatterDoodleTexture,
  createSliceNameplateTextures,
  createSliceProjectImageTextures,
} from '../three/proceduralTextures';

interface ProjectWheel3DProps {
  projects: ArchitecturalProject[];
  selectedProjectId: string;
  hoveredProjectId: string | null;
  themeMode: ThemeMode;
  isAutoRotating: boolean;
  compactMode: boolean;
  isInspected: boolean;
  onToggleInspect: (inspected: boolean) => void;
  onSelectProject: (id: string) => void;
  onHoverProject: (id: string | null) => void;
  onToggleAutoRotate: () => void;
  onSyncApexProject: (id: string) => void;
}

interface ThemeWedgePalette {
  wedgeHexes: number[];
  accent: number;
  accentHex: string;
  inactiveLabelHex: string;
  activeLabelHex: string;
}

// Rich Solid Pastel-Jewel Clay Palette matching reference disc slices (saturated & vivid on white)
const REFERENCE_CLAY_PALETTE: Record<ThemeMode, ThemeWedgePalette> = {
  internship: {
    wedgeHexes: [0x5234dd, 0x1c6be0, 0xa847d4, 0xf07d32, 0x79cc35, 0x1fb8ae],
    accent: 0x5234dd,
    accentHex: '#5234DD',
    inactiveLabelHex: '#FFFFFF',
    activeLabelHex: '#FFFFFF',
  },
  academic: {
    wedgeHexes: [0x5234dd, 0x1c6be0, 0xa847d4, 0xf07d32, 0x79cc35, 0x1fb8ae],
    accent: 0x6b46c1,
    accentHex: '#6B46C1',
    inactiveLabelHex: '#FFFFFF',
    activeLabelHex: '#FFFFFF',
  },
};

const APEX_ANGLE = Math.PI; // 9 o'clock leftmost exhibition apex

const _vec3 = new THREE.Vector3();
const _vec3B = new THREE.Vector3();
const _targetColor = new THREE.Color();

function shortestAngleDiff(from: number, to: number): number {
  let diff = (to - from) % (Math.PI * 2);
  if (diff > Math.PI) diff -= Math.PI * 2;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return diff;
}

/**
 * Creates a smooth C1-tangent rounded triangular/sector clay cushion matching the reference disc.
 * Drawn in local coordinates centered around +X (midAngle = 0) so the petal can be rotated cleanly.
 */
function createRoundedClayPetalGeometry(
  innerTipR: number,
  outerR: number,
  halfSpan: number,
  depth: number,
): THREE.ExtrudeGeometry {
  const rIn = 0.42;
  const rOut = 0.64;
  const cxIn = innerTipR + rIn;
  const rc = outerR - rOut;
  const alpha = Math.max(0.14, halfSpan - 0.145);
  const cxTop = rc * Math.cos(alpha);
  const cyTop = rc * Math.sin(alpha);

  const dx = cxTop - cxIn;
  const dy = cyTop;
  const dist = Math.hypot(dx, dy);
  const phi = Math.atan2(dy, dx);
  const cosTheta = THREE.MathUtils.clamp((rIn - rOut) / dist, -0.99, 0.99);
  const theta = Math.acos(cosTheta);

  const nTop = phi + theta;
  const nBot = -nTop;

  const shape = new THREE.Shape();
  // Inner rounded nose pointing toward center circular line doodle
  shape.absarc(cxIn, 0, rIn, nTop, Math.PI * 2 + nBot, false);
  // Lower outer corner lobe
  shape.absarc(cxTop, -cyTop, rOut, nBot, -alpha, false);
  // Gentle convex outer perimeter arc
  shape.absarc(0, 0, outerR, -alpha, alpha, false);
  // Upper outer corner lobe
  shape.absarc(cxTop, cyTop, rOut, alpha, nTop, false);
  shape.closePath();

  return new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.11,
    bevelSize: 0.085,
    bevelSegments: 8,
    curveSegments: 28,
  });
}

function createArcLabelGeometry(
  innerR: number,
  outerR: number,
  startAngle: number,
  endAngle: number,
  flipReading: boolean,
): THREE.BufferGeometry {
  const segs = 24;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const a = startAngle + (endAngle - startAngle) * t;
    const cos = Math.cos(a);
    const sin = Math.sin(a);

    positions.push(cos * innerR, sin * innerR, 0);
    positions.push(cos * outerR, sin * outerR, 0);

    const u = flipReading ? 1 - t : t;
    uvs.push(u, flipReading ? 0 : 1);
    uvs.push(u, flipReading ? 1 : 0);
  }

  for (let i = 0; i < segs; i++) {
    const a = i * 2;
    const b = a + 1;
    const c = a + 2;
    const d = a + 3;
    indices.push(a, b, c);
    indices.push(b, d, c);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

interface WedgeRecord {
  project: ArchitecturalProject;
  index: number;
  midAngle: number;
  baseHex: number;
  container: THREE.Group;
  wedgeMesh: THREE.Mesh;
  wedgeMat: THREE.MeshPhysicalMaterial;
  rimGlowMat: THREE.MeshBasicMaterial;
  miniHolder: THREE.Group;
  miniatureGroup: THREE.Group;
  miniShadowMat: THREE.MeshBasicMaterial;
  nameHolder: THREE.Group;
  nameMat: THREE.MeshBasicMaterial;
  nameSharpTex: THREE.CanvasTexture;
  nameBlurTex: THREE.CanvasTexture;
  imgHolder: THREE.Group;
  imgMat: THREE.MeshBasicMaterial;
  imgSharpTex: THREE.CanvasTexture;
  imgBlurTex: THREE.CanvasTexture;
  blurVeilMesh: THREE.Mesh;
  blurVeilMat: THREE.MeshBasicMaterial;
  proxyMesh: THREE.Mesh;
  currentPop: number;
  currentScale: number;
}

function isInteractiveUiTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return Boolean(target.closest('header, button, a, input, textarea, select'));
}

export const ProjectWheel3D: React.FC<ProjectWheel3DProps> = ({
  projects,
  selectedProjectId,
  hoveredProjectId,
  themeMode,
  isAutoRotating,
  compactMode,
  isInspected,
  onToggleInspect,
  onSelectProject,
  onHoverProject,
  onToggleAutoRotate,
  onSyncApexProject,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [webglError, setWebglError] = useState(false);
  const [hubCenterPos, setHubCenterPos] = useState<{ x: number; y: number } | null>(null);
  const [cornerDoodlesPos, setCornerDoodlesPos] = useState<{
    top: { x: number; y: number };
    bot: { x: number; y: number };
  } | null>(null);
  const [cornerBurstKey, setCornerBurstKey] = useState(0);
  const [buildingPromptPos, setBuildingPromptPos] = useState<{ x: number; y: number } | null>(null);

  // Inspection UI toggles & anchor metadata
  const [showAnnotations, setShowAnnotations] = useState(true);
  const [showDimensions, setShowDimensions] = useState(true);
  const [inspectRevolve, setInspectRevolve] = useState(true);
  const [selectedAnnotationId, setSelectedAnnotationId] = useState<string>('canopy');
  const [buildingMeta, setBuildingMeta] = useState<{
    annotations: BuildingAnnotationAnchor[];
    dimensions: BuildingDimensionAnchor[];
  }>({ annotations: [], dimensions: [] });

  // Direct 60fps DOM refs for 3D-projected annotation & dimension overlays
  const annotDomRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const annotLineRefs = useRef<(SVGLineElement | null)[]>([]);
  const annotDotRefs = useRef<(SVGCircleElement | null)[]>([]);
  const dimLineRefs = useRef<(SVGLineElement | null)[]>([]);
  const dimTickARefs = useRef<(SVGLineElement | null)[]>([]);
  const dimTickBRefs = useRef<(SVGLineElement | null)[]>([]);
  const dimLabelRefs = useRef<(HTMLDivElement | null)[]>([]);

  const projectsRef = useRef(projects);
  const selectedIdRef = useRef(selectedProjectId);
  const hoveredIdRef = useRef(hoveredProjectId);
  const themeRef = useRef(themeMode);
  const autoRotateRef = useRef(isAutoRotating);
  const compactModeRef = useRef(compactMode);
  const isInspectedRef = useRef(isInspected);
  const inspectRevolveRef = useRef(inspectRevolve);
  const showAnnotationsRef = useRef(showAnnotations);
  const showDimensionsRef = useRef(showDimensions);

  const callbacksRef = useRef({
    onToggleInspect,
    onSelectProject,
    onHoverProject,
    onToggleAutoRotate,
    onSyncApexProject,
  });

  projectsRef.current = projects;
  selectedIdRef.current = selectedProjectId;
  hoveredIdRef.current = hoveredProjectId;
  themeRef.current = themeMode;
  autoRotateRef.current = isAutoRotating;
  compactModeRef.current = compactMode;
  isInspectedRef.current = isInspected;
  inspectRevolveRef.current = inspectRevolve;
  showAnnotationsRef.current = showAnnotations;
  showDimensionsRef.current = showDimensions;
  callbacksRef.current = {
    onToggleInspect,
    onSelectProject,
    onHoverProject,
    onToggleAutoRotate,
    onSyncApexProject,
  };

  const rebuildSegmentsFnRef = useRef<(() => void) | null>(null);
  const lockToProjectFnRef = useRef<((id: string) => void) | null>(null);
  const refreshThemeColorsFnRef = useRef<(() => void) | null>(null);
  const resetInspectViewFnRef = useRef<(() => void) | null>(null);
  const lastSyncedFromWheelRef = useRef<string | null>(null);

  const projectKey = projects.map((p) => `${p.id}:${p.wedgeLabel}:${p.archetype}`).join('|');
  useEffect(() => {
    rebuildSegmentsFnRef.current?.();
  }, [projectKey]);

  useEffect(() => {
    if (compactModeRef.current) return;
    if (lastSyncedFromWheelRef.current === selectedProjectId) {
      lastSyncedFromWheelRef.current = null;
      return;
    }
    lockToProjectFnRef.current?.(selectedProjectId);
  }, [selectedProjectId]);

  useEffect(() => {
    refreshThemeColorsFnRef.current?.();
  }, [themeMode]);

  useEffect(() => {
    if (!compactMode) {
      setCornerBurstKey((k) => k + 1);
    }
  }, [selectedProjectId, compactMode]);

  useEffect(() => {
    if (compactMode) {
      setHubCenterPos(null);
      setCornerDoodlesPos(null);
    } else {
      setBuildingPromptPos(null);
    }
  }, [compactMode]);

  useEffect(() => {
    if (isInspected) {
      setShowAnnotations(true);
      setShowDimensions(true);
      setInspectRevolve(true);
      resetInspectViewFnRef.current?.();
    }
  }, [isInspected]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const isSoftwareGl = (() => {
      try {
        const testCanvas = document.createElement('canvas');
        const gl = testCanvas.getContext('webgl2') || testCanvas.getContext('webgl');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError(true);
    };
    const handleContextRestored = () => setWebglError(false);
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setClearColor(0x000000, 0);
    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 100);
    camera.position.set(0, 0, 14.2);

    const hemiLight = new THREE.HemisphereLight(0xfffaf0, 0xdfd0b4, 1.25);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff8ec, 1.85);
    keyLight.position.set(-5.5, 6.8, 10.5);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 32;
    const sd = 8;
    keyLight.shadow.camera.left = -sd;
    keyLight.shadow.camera.right = sd;
    keyLight.shadow.camera.top = sd;
    keyLight.shadow.camera.bottom = -sd;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xfae8ca, 0.9);
    rimLight.position.set(6, -3, 7);
    scene.add(rimLight);

    const wheelRoot = new THREE.Group();
    scene.add(wheelRoot);

    let viewMetrics = { halfW: 7.7, halfH: 4.4, isDesktop: true };
    const computeViewMetrics = (w: number, h: number) => {
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      const halfH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
      const halfW = halfH * camera.aspect;
      viewMetrics = { halfW, halfH, isDesktop: w >= 1024 };
    };
    computeViewMetrics(width, height);

    const initBaseScale = viewMetrics.isDesktop
      ? THREE.MathUtils.clamp(viewMetrics.halfH / 4.5, 0.78, 1.1)
      : 0.68;
    if (compactModeRef.current) {
      wheelRoot.position.set(viewMetrics.isDesktop ? viewMetrics.halfW * 0.62 : 0, 0.05, 0.25);
      wheelRoot.scale.setScalar(initBaseScale * 0.42);
      wheelRoot.rotation.set(0.44, 0, 0);
    } else {
      wheelRoot.position.set(
        viewMetrics.isDesktop ? viewMetrics.halfW * 0.85 : viewMetrics.halfW * 0.44,
        -0.06,
        viewMetrics.isDesktop ? 0 : -1.2,
      );
      wheelRoot.scale.setScalar(initBaseScale);
      wheelRoot.rotation.set(0.03, -0.08, 0);
    }

    const wheelAssembly = new THREE.Group();
    wheelRoot.add(wheelAssembly);

    const shadowTex = createContactShadowTexture();
    const backShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(12.6, 12.6),
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.42,
      }),
    );
    backShadow.position.z = -0.38;
    wheelAssembly.add(backShadow);

    // Smooth creamy ivory platter behind all rounded petals (matches reference disc base)
    const outerRim = new THREE.Mesh(
      new THREE.CylinderGeometry(5.42, 5.56, 0.22, 80),
      new THREE.MeshPhysicalMaterial({
        color: 0xf9f3ea,
        roughness: 0.36,
        metalness: 0.02,
        clearcoat: 0.38,
        clearcoatRoughness: 0.26,
      }),
    );
    outerRim.rotation.x = Math.PI / 2;
    outerRim.position.z = -0.25;
    outerRim.receiveShadow = true;
    outerRim.renderOrder = 0;
    wheelAssembly.add(outerRim);

    const palInit = REFERENCE_CLAY_PALETTE[themeRef.current];
    const metallicBezelMat = new THREE.MeshStandardMaterial({
      color: 0xefe3d2,
      roughness: 0.36,
      metalness: 0.06,
    });
    const metallicBezel = new THREE.Mesh(
      new THREE.TorusGeometry(5.44, 0.048, 16, 96),
      metallicBezelMat,
    );
    metallicBezel.position.z = -0.14;
    wheelAssembly.add(metallicBezel);

    const haloRingMat = new THREE.MeshStandardMaterial({
      color: palInit.accent,
      emissive: palInit.accent,
      emissiveIntensity: 0.18,
      roughness: 0.3,
      metalness: 0.2,
    });
    const haloRing = new THREE.Mesh(new THREE.TorusGeometry(5.24, 0.016, 12, 96), haloRingMat);
    haloRing.position.z = -0.125;
    wheelAssembly.add(haloRing);

    const rotatingWheel = new THREE.Group();
    wheelAssembly.add(rotatingWheel);

    // Rotatable sketchbook doodles directly on the creamy platter gaps & outer margin
    const discDoodleTex = createDiscPlatterDoodleTexture(maxAniso);
    const discDoodleMat = new THREE.MeshBasicMaterial({
      map: discDoodleTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.92,
    });
    const discDoodleMesh = new THREE.Mesh(new THREE.CircleGeometry(5.38, 80), discDoodleMat);
    discDoodleMesh.position.z = -0.132;
    discDoodleMesh.renderOrder = 1;
    rotatingWheel.add(discDoodleMesh);

    // Full-disc invisible hit target so scrolling over margin gaps or platter still spins ONLY the disc
    const discPlatterHitMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(5.65, 5.65, 0.2, 48),
      new THREE.MeshBasicMaterial({ visible: false }),
    );
    discPlatterHitMesh.rotation.x = Math.PI / 2;
    discPlatterHitMesh.position.z = -0.22;
    discPlatterHitMesh.layers.set(1);
    discPlatterHitMesh.userData = { isPlatterGap: true };
    wheelAssembly.add(discPlatterHitMesh);

    // Flat circular line doodle flush on the creamy platter center (no raised medallion or text)
    const hubGroup = new THREE.Group();
    hubGroup.position.z = -0.125;
    wheelAssembly.add(hubGroup);

    const miniatureMaterials: MiniatureMaterials = createMiniatureMaterialSet(isSoftwareGl);

    const { group: centerDialGroup, disposeTextures: disposeCenterDialTextures } =
      buildCenterPastelDial(miniatureMaterials, maxAniso);
    hubGroup.add(centerDialGroup);

    const hubHitMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(1.62, 1.62, 0.72, 36),
      new THREE.MeshBasicMaterial({ visible: false }),
    );
    hubHitMesh.rotation.x = Math.PI / 2;
    hubHitMesh.position.set(0, 0, 0.16);
    hubHitMesh.layers.set(1);
    hubHitMesh.userData = { isHub: true };
    hubGroup.add(hubHitMesh);

    // Realistic Isometric Architectural Building Turntable (Compact + Right Half-Page Inspection)
    const buildingAssembly = new THREE.Group();
    const {
      group: isoBuilding,
      annotations: buildingAnnotations,
      dimensions: buildingDimensions,
    } = buildIsometricBuildingShowcase(miniatureMaterials);
    buildingAssembly.add(isoBuilding);

    setBuildingMeta({ annotations: buildingAnnotations, dimensions: buildingDimensions });

    const buildingFloorShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(4.4, 4.4),
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.36,
      }),
    );
    buildingFloorShadow.rotation.x = -Math.PI / 2;
    buildingFloorShadow.position.y = -0.03;
    buildingAssembly.add(buildingFloorShadow);

    const buildingHitMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(1.75, 1.85, 2.15, 24),
      new THREE.MeshBasicMaterial({ visible: false }),
    );
    buildingHitMesh.position.set(0, 0.92, 0);
    buildingHitMesh.layers.set(1);
    buildingHitMesh.userData = { isBuilding: true };
    buildingAssembly.add(buildingHitMesh);

    buildingAssembly.position.set(0, -1.15, 0.25);
    buildingAssembly.scale.setScalar(compactModeRef.current ? 2.75 : 0.001);
    buildingAssembly.visible = compactModeRef.current;
    wheelRoot.add(buildingAssembly);

    let wedgeRecords: WedgeRecord[] = [];
    let discRaycastTargets: THREE.Object3D[] = [hubHitMesh, discPlatterHitMesh];
    const buildingRaycastTargets: THREE.Object3D[] = [buildingHitMesh];

    const disposeWedges = () => {
      wedgeRecords.forEach((rec) => {
        rec.nameSharpTex.dispose();
        rec.nameBlurTex.dispose();
        rec.imgSharpTex.dispose();
        rec.imgBlurTex.dispose();
        rec.container.traverse((obj) => {
          if ((obj as THREE.Mesh).isMesh) {
            const m = obj as THREE.Mesh;
            m.geometry?.dispose();
            if (Array.isArray(m.material)) {
              m.material.forEach((mat) => mat.dispose());
            } else if (
              m.material &&
              !Object.values(miniatureMaterials).includes(m.material as never)
            ) {
              m.material.dispose();
            }
          }
        });
        rotatingWheel.remove(rec.container);
      });
      wedgeRecords = [];
      discRaycastTargets = [hubHitMesh, discPlatterHitMesh];
    };

    const refreshThemeColors = () => {
      const pal = REFERENCE_CLAY_PALETTE[themeRef.current];
      wedgeRecords.forEach((rec, idx) => {
        rec.baseHex = pal.wedgeHexes[idx % pal.wedgeHexes.length];
        rec.wedgeMat.emissive.setHex(rec.baseHex);
        rec.wedgeMat.attenuationColor.setHex(rec.baseHex);
        rec.rimGlowMat.color.setHex(0xffffff);
      });
    };
    refreshThemeColorsFnRef.current = refreshThemeColors;

    const buildWedges = () => {
      disposeWedges();
      const list = projectsRef.current;
      const count = Math.max(list.length, 1);
      const span = (Math.PI * 2) / count;
      // Wide margin gap (~12 degrees) guarantees zero overlap between rounded triangle slices
      const gap = 0.21;
      const pal = REFERENCE_CLAY_PALETTE[themeRef.current];

      list.forEach((project, idx) => {
        const startA = idx * span + gap * 0.5;
        const endA = (idx + 1) * span - gap * 0.5;
        const midA = (startA + endA) * 0.5;
        const halfSpan = (endA - startA) * 0.5;
        const baseHex = pal.wedgeHexes[idx % pal.wedgeHexes.length];
        const accentHexStr = `#${baseHex.toString(16).padStart(6, '0')}`;

        const segGroup = new THREE.Group();

        // Solid-rich glossy jewel-clay petal with subtle frosted diffusion when inactive
        const wedgeGeo = createRoundedClayPetalGeometry(1.78, 4.92, halfSpan, 0.18);
        const wedgeMat = new THREE.MeshPhysicalMaterial({
          color: baseHex,
          emissive: baseHex,
          emissiveIntensity: 0.14,
          roughness: 0.48,
          metalness: 0.0,
          clearcoat: 0.88,
          clearcoatRoughness: 0.36,
          sheen: 0.12,
          sheenColor: new THREE.Color(0xffffff),
          transparent: true,
          opacity: 0.82,
          transmission: isSoftwareGl ? 0 : 0.06,
          ior: 1.46,
          thickness: 0.35,
          attenuationColor: new THREE.Color(baseHex),
          attenuationDistance: 1.4,
          reflectivity: 0.85,
          side: THREE.FrontSide,
          depthWrite: false,
        });
        const wedgeMesh = new THREE.Mesh(wedgeGeo, wedgeMat);
        wedgeMesh.rotation.z = midA;
        wedgeMesh.position.z = 0.02;
        wedgeMesh.renderOrder = 2;
        wedgeMesh.castShadow = true;
        wedgeMesh.receiveShadow = true;
        segGroup.add(wedgeMesh);

        // Soft luminous highlight arc along outer curved rim when popped active
        const rimGeo = createArcLabelGeometry(4.84, 4.96, startA + 0.16, endA - 0.16, false);
        const rimGlowMat = new THREE.MeshBasicMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: 0,
          depthWrite: false,
        });
        const rimMesh = new THREE.Mesh(rimGeo, rimGlowMat);
        rimMesh.position.z = 0.325;
        rimMesh.renderOrder = 6;
        segGroup.add(rimMesh);

        // Upright Project Nameplate Pill (number + full label, swaps crisp vs blurred texture)
        const { sharpTex: nameSharpTex, blurTex: nameBlurTex } = createSliceNameplateTextures(
          project.number,
          project.wedgeLabel || project.title,
          accentHexStr,
          maxAniso,
        );
        const nameMat = new THREE.MeshBasicMaterial({
          map: nameBlurTex,
          transparent: true,
          depthWrite: false,
          opacity: 0.82,
        });
        const nameHolder = new THREE.Group();
        nameHolder.position.set(Math.cos(midA) * 2.4, Math.sin(midA) * 2.4, 0.365);
        const nameMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.12, 0.34), nameMat);
        nameMesh.renderOrder = 8;
        nameHolder.add(nameMesh);
        segGroup.add(nameHolder);

        // Framed Project Preview Image Card (upright on upper outer flank of petal)
        const { sharpTex: imgSharpTex, blurTex: imgBlurTex } = createSliceProjectImageTextures(
          project,
          accentHexStr,
          maxAniso,
        );
        const imgMat = new THREE.MeshBasicMaterial({
          map: imgBlurTex,
          transparent: true,
          depthWrite: false,
          opacity: 0.8,
        });
        const imgAngle = midA + 0.185;
        const imgHolder = new THREE.Group();
        imgHolder.position.set(Math.cos(imgAngle) * 3.88, Math.sin(imgAngle) * 3.88, 0.355);
        const imgMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.06, 0.73), imgMat);
        imgMesh.renderOrder = 7;
        imgHolder.add(imgMesh);
        segGroup.add(imgHolder);

        // Centered 3D isometric miniature room diorama on opposite outer flank (zero overlap with image)
        const miniAngle = midA - 0.185;
        const miniHolder = new THREE.Group();
        miniHolder.position.set(Math.cos(miniAngle) * 3.92, Math.sin(miniAngle) * 3.92, 0.35);

        const mini = buildArchitecturalMiniature(project.archetype, miniatureMaterials);
        mini.scale.setScalar(0.68);
        mini.rotation.set(0.58, -0.68, 0);
        miniHolder.add(mini);

        const miniShadowMat = new THREE.MeshBasicMaterial({
          map: shadowTex,
          transparent: true,
          depthWrite: false,
          opacity: 0.24,
        });
        const miniShadow = new THREE.Mesh(new THREE.PlaneGeometry(1.22, 1.08), miniShadowMat);
        miniShadow.position.set(0, -0.06, -0.015);
        miniShadow.renderOrder = 6;
        miniHolder.add(miniShadow);

        segGroup.add(miniHolder);

        // Soft frosted-glass depth veil across non-active slices (fades to 0 on active slice)
        const blurVeilGeo = createRoundedClayPetalGeometry(1.76, 4.94, halfSpan + 0.01, 0.02);
        const blurVeilMat = new THREE.MeshBasicMaterial({
          color: 0xfbf8f4,
          transparent: true,
          opacity: 0.26,
          depthWrite: false,
        });
        const blurVeilMesh = new THREE.Mesh(blurVeilGeo, blurVeilMat);
        blurVeilMesh.rotation.z = midA;
        blurVeilMesh.position.z = 0.92;
        blurVeilMesh.renderOrder = 10;
        segGroup.add(blurVeilMesh);

        const proxyGeo = createRoundedClayPetalGeometry(1.72, 5.06, halfSpan + 0.02, 0.85);
        const proxyMesh = new THREE.Mesh(
          proxyGeo,
          new THREE.MeshBasicMaterial({ visible: false }),
        );
        proxyMesh.rotation.z = midA;
        proxyMesh.layers.set(1);
        proxyMesh.userData = { projectId: project.id, index: idx };
        segGroup.add(proxyMesh);
        discRaycastTargets.push(proxyMesh);

        rotatingWheel.add(segGroup);
        wedgeRecords.push({
          project,
          index: idx,
          midAngle: midA,
          baseHex,
          container: segGroup,
          wedgeMesh,
          wedgeMat,
          rimGlowMat,
          miniHolder,
          miniatureGroup: mini,
          miniShadowMat,
          nameHolder,
          nameMat,
          nameSharpTex,
          nameBlurTex,
          imgHolder,
          imgMat,
          imgSharpTex,
          imgBlurTex,
          blurVeilMesh,
          blurVeilMat,
          proxyMesh,
          currentPop: 0,
          currentScale: 1,
        });
      });

      lockToProject(selectedIdRef.current, true);
    };

    let currentRotZ = 0;
    let targetLockRotZ: number | null = null;
    let wheelMomentum = 0;
    let morphProgress = compactModeRef.current ? 1 : 0;
    let inspectProgress = isInspectedRef.current ? 1 : 0;
    let buildingYaw = -0.68;
    let buildingMomentum = 0;
    let inspectPitch = 0.44;
    let inspectZoom = 1.0;

    let isHubHovered = false;
    let hubBounce = 0;
    let isDragging = false;
    let pointerDownPos = { x: 0, y: 0 };
    let pointerTravel = 0;
    let prevPointerX = 0;
    let prevPointerY = 0;
    let prevPointerAngle = 0;
    let lastHoverId: string | null = null;
    let lastRaycastTime = 0;
    let lastActiveApexId = selectedIdRef.current;

    resetInspectViewFnRef.current = () => {
      inspectPitch = 0.44;
      inspectZoom = 1.0;
      buildingMomentum = 0;
    };

    const lockToProject = (projectId: string, immediate = false) => {
      const rec = wedgeRecords.find((r) => r.project.id === projectId);
      if (!rec) return;
      const desired = APEX_ANGLE - rec.midAngle;
      const diff = shortestAngleDiff(currentRotZ, desired);
      targetLockRotZ = currentRotZ + diff;
      if (immediate) {
        currentRotZ = targetLockRotZ;
        rotatingWheel.rotation.z = currentRotZ;
        targetLockRotZ = null;
      }
    };
    lockToProjectFnRef.current = (id) => lockToProject(id, false);

    rebuildSegmentsFnRef.current = buildWedges;
    buildWedges();

    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);
    const pointerNdc = new THREE.Vector2();

    const getDiscCenterScreen = () => {
      _vec3.copy(wheelRoot.position).project(camera);
      const rect = renderer.domElement.getBoundingClientRect();
      return {
        x: rect.left + ((_vec3.x + 1) / 2) * rect.width,
        y: rect.top + ((-_vec3.y + 1) / 2) * rect.height,
        rect,
      };
    };

    const updateNdc = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    };

    const raycastActive = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (
        clientX < rect.left ||
        clientX > rect.right ||
        clientY < rect.top ||
        clientY > rect.bottom
      ) {
        return [];
      }
      updateNdc(clientX, clientY);
      raycaster.setFromCamera(pointerNdc, camera);
      const targets = compactModeRef.current ? buildingRaycastTargets : discRaycastTargets;
      return raycaster.intersectObjects(targets, false);
    };

    const isPointerInInspectZone = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (clientY < rect.top || clientY > rect.bottom) return false;
      if (!viewMetrics.isDesktop) {
        return clientX >= rect.left && clientX <= rect.right;
      }
      return clientX >= window.innerWidth * 0.49;
    };

    const onWindowPointerMove = (e: PointerEvent) => {
      const center = getDiscCenterScreen();
      const curAngle = Math.atan2(center.y - e.clientY, e.clientX - center.x);

      if (isDragging) {
        if (compactModeRef.current) {
          const dx = e.clientX - prevPointerX;
          const dy = e.clientY - prevPointerY;
          buildingYaw += dx * 0.012;
          buildingMomentum = dx * 0.14;
          if (isInspectedRef.current) {
            inspectPitch = THREE.MathUtils.clamp(inspectPitch + dy * 0.007, 0.12, 1.08);
          }
        } else {
          const angleDelta = shortestAngleDiff(prevPointerAngle, curAngle);
          currentRotZ += angleDelta * 1.1;
          wheelMomentum = angleDelta * 10;
          targetLockRotZ = null;
        }
        pointerTravel += Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
        pointerDownPos = { x: e.clientX, y: e.clientY };
        prevPointerAngle = curAngle;
        prevPointerX = e.clientX;
        prevPointerY = e.clientY;
        return;
      }

      if (isInteractiveUiTarget(e.target)) {
        isHubHovered = false;
        document.body.style.cursor = '';
        if (lastHoverId !== null) {
          lastHoverId = null;
          callbacksRef.current.onHoverProject(null);
        }
        return;
      }

      prevPointerX = e.clientX;
      prevPointerY = e.clientY;
      prevPointerAngle = curAngle;

      const now = performance.now();
      if (now - lastRaycastTime < 34) return;
      lastRaycastTime = now;

      const hits = raycastActive(e.clientX, e.clientY);

      if (hits.length > 0) {
        const hitData = hits[0].object.userData;
        const isInteractiveSliceOrHub = !hitData.isPlatterGap;
        document.body.style.cursor = isInspectedRef.current
          ? 'grab'
          : isInteractiveSliceOrHub
            ? 'pointer'
            : '';
        isHubHovered = Boolean(hitData.isHub);

        if (hitData.isHub || hitData.isBuilding || hitData.isPlatterGap) {
          if (lastHoverId !== null) {
            lastHoverId = null;
            callbacksRef.current.onHoverProject(null);
          }
        } else if (hitData.projectId && lastHoverId !== hitData.projectId) {
          lastHoverId = hitData.projectId;
          if (!compactModeRef.current) {
            callbacksRef.current.onHoverProject(hitData.projectId);
          }
        }
      } else {
        isHubHovered = false;
        document.body.style.cursor =
          isInspectedRef.current && isPointerInInspectZone(e.clientX, e.clientY) ? 'grab' : '';
        if (lastHoverId !== null) {
          lastHoverId = null;
          callbacksRef.current.onHoverProject(null);
        }
      }
    };

    const onWindowPointerDown = (e: PointerEvent) => {
      if (isInteractiveUiTarget(e.target)) return;
      const hits = raycastActive(e.clientX, e.clientY);
      const allowInspectDrag =
        isInspectedRef.current && isPointerInInspectZone(e.clientX, e.clientY);

      if (allowInspectDrag || hits.length > 0) {
        const center = getDiscCenterScreen();
        isDragging = true;
        pointerDownPos = { x: e.clientX, y: e.clientY };
        pointerTravel = 0;
        prevPointerX = e.clientX;
        prevPointerY = e.clientY;
        prevPointerAngle = Math.atan2(center.y - e.clientY, e.clientX - center.x);
        document.body.style.cursor = 'grabbing';
      }
    };

    const onWindowPointerUp = (e: PointerEvent) => {
      if (!isDragging) return;
      isDragging = false;
      document.body.style.cursor = '';

      if (pointerTravel < 8) {
        const hits = raycastActive(e.clientX, e.clientY);
        if (compactModeRef.current) {
          if (hits.length > 0 && !isInspectedRef.current) {
            callbacksRef.current.onToggleInspect(true);
          }
        } else if (hits.length > 0) {
          const hitData = hits[0].object.userData;
          if (hitData.isHub) {
            hubBounce = 1.0;
            const list = projectsRef.current;
            if (list.length > 0) {
              const curIdx = list.findIndex((p) => p.id === selectedIdRef.current);
              const next = list[(curIdx + 1) % list.length];
              callbacksRef.current.onSelectProject(next.id);
              lockToProject(next.id, false);
            }
          } else if (hitData.projectId) {
            callbacksRef.current.onSelectProject(hitData.projectId);
            lockToProject(hitData.projectId, false);
          }
        }
      }
    };

    const onWindowWheel = (e: WheelEvent) => {
      if (isInspectedRef.current) {
        if (!isPointerInInspectZone(e.clientX, e.clientY)) return; // Leave left half / lower mobile About & Contact scrollable
        (e as WheelEvent & { __wheelConsumedByDisc?: boolean }).__wheelConsumedByDisc = true;
        e.preventDefault();
        e.stopImmediatePropagation();
        inspectZoom = THREE.MathUtils.clamp(inspectZoom - e.deltaY * 0.0012, 0.72, 1.85);
        return;
      }

      const isCenterTab =
        e.target instanceof HTMLElement && Boolean(e.target.closest('[data-disc-hub-tab="true"]'));
      if (isInteractiveUiTarget(e.target) && !isCenterTab) return;

      let allowDiscWheel = false;
      if (compactModeRef.current) {
        const hits = raycastActive(e.clientX, e.clientY);
        allowDiscWheel = hits.length > 0;
      } else {
        // Move the whole disc ONLY when scrolling inside the inner circle (hubHitMesh or center text); otherwise do not move the disc
        const rect = renderer.domElement.getBoundingClientRect();
        let isOverInnerCircle = false;
        if (
          e.clientX >= rect.left &&
          e.clientX <= rect.right &&
          e.clientY >= rect.top &&
          e.clientY <= rect.bottom
        ) {
          updateNdc(e.clientX, e.clientY);
          raycaster.setFromCamera(pointerNdc, camera);
          isOverInnerCircle = raycaster.intersectObject(hubHitMesh, false).length > 0;
        }
        allowDiscWheel = isCenterTab || isOverInnerCircle;
      }

      if (allowDiscWheel) {
        (e as WheelEvent & { __wheelConsumedByDisc?: boolean }).__wheelConsumedByDisc = true;
        e.preventDefault();
        e.stopImmediatePropagation();
        if (compactModeRef.current) {
          const impulse = THREE.MathUtils.clamp(e.deltaY * 0.004, -0.8, 0.8);
          buildingMomentum = THREE.MathUtils.clamp(buildingMomentum + impulse, -2.0, 2.0);
        } else {
          targetLockRotZ = null;
          const impulse = THREE.MathUtils.clamp(e.deltaY * 0.0026, -0.48, 0.48);
          wheelMomentum = THREE.MathUtils.clamp(wheelMomentum + impulse, -1.4, 1.4);
        }
      }
    };

    window.addEventListener('pointermove', onWindowPointerMove);
    window.addEventListener('pointerdown', onWindowPointerDown);
    window.addEventListener('pointerup', onWindowPointerUp);
    window.addEventListener('wheel', onWindowWheel, { passive: false, capture: true });

    const onResize = () => {
      const nw = container.clientWidth || window.innerWidth;
      const nh = container.clientHeight || window.innerHeight;
      renderer.setSize(nw, nh);
      computeViewMetrics(nw, nh);
    };
    window.addEventListener('resize', onResize);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let frameId = 0;
    let disposed = false;
    const clock = new THREE.Clock();
    let lastHubX = -9999;
    let lastHubY = -9999;
    let lastTopCornerX = -9999;
    let lastTopCornerY = -9999;
    let lastPromptX = -9999;
    let lastPromptY = -9999;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const tick = () => {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();
      const isCompact = compactModeRef.current;
      const inspected = isCompact && isInspectedRef.current;

      const pal = REFERENCE_CLAY_PALETTE[themeRef.current];
      const colorDamp = 1 - Math.exp(-5.0 * delta);
      _targetColor.setHex(pal.accent);
      miniatureMaterials.accentRoof.color.lerp(_targetColor, colorDamp);
      haloRingMat.color.lerp(_targetColor, colorDamp);
      haloRingMat.emissive.lerp(_targetColor, colorDamp);

      // Morph between 100% Project Disc (0), 40% Revolving Building (1), and Half-Page Zoomed Inspected Building
      morphProgress = THREE.MathUtils.damp(morphProgress, isCompact ? 1 : 0, 5.2, delta);
      inspectProgress = THREE.MathUtils.damp(inspectProgress, inspected ? 1 : 0, 5.6, delta);
      const easedMorph = morphProgress * morphProgress * (3 - 2 * morphProgress);
      const easedInspect = inspectProgress * inspectProgress * (3 - 2 * inspectProgress);

      const fullBaseScale = viewMetrics.isDesktop
        ? THREE.MathUtils.clamp(viewMetrics.halfH / 4.5, 0.78, 1.1)
        : 0.68;

      const compactBuildingScale = fullBaseScale * 0.42;
      const inspectedBuildingScale =
        (viewMetrics.isDesktop ? fullBaseScale * 0.7 : fullBaseScale * 0.82) * inspectZoom;
      const targetRootScale = isCompact
        ? THREE.MathUtils.lerp(compactBuildingScale, inspectedBuildingScale, easedInspect)
        : fullBaseScale;

      const compactPosX = viewMetrics.isDesktop ? viewMetrics.halfW * 0.62 : 0;
      const inspectedPosX = viewMetrics.isDesktop ? viewMetrics.halfW * 0.48 : 0;
      const targetPosX = isCompact
        ? THREE.MathUtils.lerp(compactPosX, inspectedPosX, easedInspect)
        : viewMetrics.isDesktop
          ? viewMetrics.halfW * 0.85
          : viewMetrics.halfW * 0.44;

      const targetPosY = isCompact
        ? THREE.MathUtils.lerp(0.05 + Math.sin(elapsed * 1.4) * 0.04, 0.05, easedInspect)
        : -0.06;
      const targetPosZ = isCompact ? 0.25 : viewMetrics.isDesktop ? 0 : -1.2;

      const desiredBuildingPitch = inspected ? inspectPitch : 0.44;
      const targetTiltX = THREE.MathUtils.lerp(0.03, desiredBuildingPitch, easedMorph);
      const targetTiltY = THREE.MathUtils.lerp(-0.08, 0.0, easedMorph);

      const layoutLambda = 6.0;
      wheelRoot.position.x = THREE.MathUtils.damp(wheelRoot.position.x, targetPosX, layoutLambda, delta);
      wheelRoot.position.y = THREE.MathUtils.damp(wheelRoot.position.y, targetPosY, layoutLambda, delta);
      wheelRoot.position.z = THREE.MathUtils.damp(wheelRoot.position.z, targetPosZ, layoutLambda, delta);
      const nextScale = THREE.MathUtils.damp(wheelRoot.scale.x, targetRootScale, layoutLambda, delta);
      wheelRoot.scale.setScalar(nextScale);
      wheelRoot.rotation.x = THREE.MathUtils.damp(wheelRoot.rotation.x, targetTiltX, layoutLambda, delta);
      wheelRoot.rotation.y = THREE.MathUtils.damp(wheelRoot.rotation.y, targetTiltY, layoutLambda, delta);

      wheelAssembly.scale.setScalar(Math.max(0.001, 1 - easedMorph * 0.92));
      wheelAssembly.position.z = -easedMorph * 0.65;
      wheelAssembly.visible = easedMorph < 0.985;

      // Subtle tactile scale response on center pastel dial
      hubBounce = Math.max(0, hubBounce - delta * 2.4);
      const hubScaleTarget = (isHubHovered ? 1.04 : 1.0) + Math.sin(hubBounce * Math.PI) * 0.06;
      const nextHubScale = THREE.MathUtils.damp(centerDialGroup.scale.x, hubScaleTarget, 10, delta);
      centerDialGroup.scale.setScalar(nextHubScale);

      buildingAssembly.visible = easedMorph > 0.015;
      buildingAssembly.scale.setScalar(Math.max(0.001, 2.75 * easedMorph));
      buildingAssembly.position.set(0, -1.15 - (1 - easedMorph) * 0.75, 0.25);

      if (!isDragging && isCompact) {
        if (Math.abs(buildingMomentum) > 0.001) {
          buildingYaw += buildingMomentum * delta;
          buildingMomentum *= Math.exp(-3.0 * delta);
        }
        if (!prefersReducedMotion) {
          if (!inspected) {
            buildingYaw += 0.42 * delta;
          } else if (inspectRevolveRef.current) {
            buildingYaw += 0.16 * delta;
          }
        }
      }
      buildingAssembly.rotation.y = buildingYaw;

      if (!isDragging) {
        if (targetLockRotZ !== null && !isCompact) {
          const diff = targetLockRotZ - currentRotZ;
          currentRotZ = THREE.MathUtils.damp(currentRotZ, targetLockRotZ, 6.2, delta);
          if (Math.abs(diff) < 0.002) {
            currentRotZ = targetLockRotZ;
            targetLockRotZ = null;
          }
        } else {
          if (Math.abs(wheelMomentum) > 0.001) {
            currentRotZ += wheelMomentum * delta;
            wheelMomentum *= Math.exp(-2.8 * delta);
          }
          if (isCompact && !prefersReducedMotion) {
            currentRotZ -= 0.45 * delta;
          } else if (autoRotateRef.current && !prefersReducedMotion) {
            const hoverFactor = lastHoverId ? 0.0 : 1.0;
            currentRotZ -= 0.085 * hoverFactor * delta;
          }
        }
      }

      rotatingWheel.rotation.z = currentRotZ;

      let apexRecord: WedgeRecord | null = null;
      let minApexDist = Infinity;
      wedgeRecords.forEach((rec) => {
        const worldAngle = rec.midAngle + currentRotZ;
        const dist = Math.abs(shortestAngleDiff(worldAngle, APEX_ANGLE));
        if (dist < minApexDist) {
          minApexDist = dist;
          apexRecord = rec;
        }
      });

      if (!isCompact && apexRecord && !isDragging && targetLockRotZ === null) {
        const apexId = (apexRecord as WedgeRecord).project.id;
        if (apexId !== lastActiveApexId) {
          lastActiveApexId = apexId;
          lastSyncedFromWheelRef.current = apexId;
          callbacksRef.current.onSyncApexProject(apexId);
        }
      } else {
        lastActiveApexId = selectedIdRef.current;
      }

      const activeId = isCompact
        ? hoveredIdRef.current
        : hoveredIdRef.current ?? (apexRecord ? (apexRecord as WedgeRecord).project.id : selectedIdRef.current);

      let activeApexWedge: WedgeRecord | null = null;
      wedgeRecords.forEach((rec) => {
        const isActive = rec.project.id === activeId;
        _targetColor.setHex(rec.baseHex);
        rec.wedgeMat.color.lerp(_targetColor, Math.min(1, colorDamp * 1.4));

        const targetPop = isActive ? (isCompact ? 0.45 : 1) : 0;
        const targetScale = isActive ? (isCompact ? 1.04 : 1.075) : 1.0;

        rec.currentPop = THREE.MathUtils.damp(rec.currentPop, targetPop, 8.5, delta);
        rec.currentScale = THREE.MathUtils.damp(rec.currentScale, targetScale, 8.5, delta);

        // Slide active slice outward to the left so margin gaps open cleanly and zero overlap occurs
        const radialOffset = rec.currentPop * (isCompact ? 0.25 : 0.18);
        rec.container.position.set(
          Math.cos(rec.midAngle) * radialOffset,
          Math.sin(rec.midAngle) * radialOffset,
          rec.currentPop * 0.38,
        );
        rec.container.scale.setScalar(rec.currentScale);
        rec.wedgeMesh.renderOrder = isActive ? 5 : 2;
        rec.wedgeMat.opacity = 0.8 + rec.currentPop * 0.17;
        rec.wedgeMat.roughness = 0.48 - rec.currentPop * 0.31;
        rec.wedgeMat.clearcoatRoughness = 0.36 - rec.currentPop * 0.27;
        rec.wedgeMat.emissiveIntensity = 0.14 + rec.currentPop * 0.08;
        rec.rimGlowMat.opacity = rec.currentPop * 0.45;

        // Swap blurred vs razor-sharp textures and soften inactive slices with depth veil
        const useSharp = rec.currentPop > 0.45;
        if (rec.nameMat.map !== (useSharp ? rec.nameSharpTex : rec.nameBlurTex)) {
          rec.nameMat.map = useSharp ? rec.nameSharpTex : rec.nameBlurTex;
          rec.nameMat.needsUpdate = true;
        }
        rec.nameMat.opacity = 0.74 + rec.currentPop * 0.26;

        if (rec.imgMat.map !== (useSharp ? rec.imgSharpTex : rec.imgBlurTex)) {
          rec.imgMat.map = useSharp ? rec.imgSharpTex : rec.imgBlurTex;
          rec.imgMat.needsUpdate = true;
        }
        rec.imgMat.opacity = 0.72 + rec.currentPop * 0.28;
        rec.miniShadowMat.opacity = 0.14 + rec.currentPop * 0.18;

        rec.blurVeilMat.opacity = (1 - rec.currentPop) * 0.26;
        rec.blurVeilMesh.visible = rec.currentPop < 0.985;

        const floatY = isActive && !prefersReducedMotion ? Math.sin(elapsed * 2.0) * 0.035 : 0;
        rec.miniHolder.rotation.z = -currentRotZ;
        rec.nameHolder.rotation.z = -currentRotZ;
        rec.imgHolder.rotation.z = -currentRotZ;
        rec.miniatureGroup.position.y = floatY;

        if (isActive) activeApexWedge = rec;
      });

      const rect = renderer.domElement.getBoundingClientRect();

      // Project exact (0,0,0) center of the flat concentric circle rings for centered Active Project text
      if (!isCompact && easedMorph < 0.5) {
        hubGroup.updateWorldMatrix(true, false);
        _vec3.set(0, 0, 0).applyMatrix4(hubGroup.matrixWorld).project(camera);
        const hx = Math.round(((_vec3.x + 1) / 2) * rect.width);
        const hy = Math.round(((-_vec3.y + 1) / 2) * rect.height);
        if (Math.abs(hx - lastHubX) >= 2 || Math.abs(hy - lastHubY) >= 2) {
          lastHubX = hx;
          lastHubY = hy;
          setHubCenterPos({ x: hx, y: hy });
        }
      } else if (lastHubX !== -9999) {
        lastHubX = -9999;
        setHubCenterPos(null);
      }

      if (!isCompact && activeApexWedge) {
        const rec = activeApexWedge as WedgeRecord;
        const worldMid = rec.midAngle + currentRotZ;
        const isLeftFacing = Math.abs(shortestAngleDiff(worldMid, APEX_ANGLE)) < 0.72;
        if (isLeftFacing) {
          // Project top-left and bottom-left outer lobes of active triangle for dynamic blinking corner doodles
          const topAngle = rec.midAngle - 0.33;
          const botAngle = rec.midAngle + 0.33;
          _vec3.set(Math.cos(topAngle) * 5.06, Math.sin(topAngle) * 5.06, 0.32);
          rec.container.localToWorld(_vec3);
          _vec3.project(camera);
          const tx = Math.round(((_vec3.x + 1) / 2) * rect.width);
          const ty = Math.round(((-_vec3.y + 1) / 2) * rect.height);

          _vec3B.set(Math.cos(botAngle) * 5.06, Math.sin(botAngle) * 5.06, 0.32);
          rec.container.localToWorld(_vec3B);
          _vec3B.project(camera);
          const bx = Math.round(((_vec3B.x + 1) / 2) * rect.width);
          const by = Math.round(((-_vec3B.y + 1) / 2) * rect.height);

          if (Math.abs(tx - lastTopCornerX) >= 2 || Math.abs(ty - lastTopCornerY) >= 2) {
            lastTopCornerX = tx;
            lastTopCornerY = ty;
            setCornerDoodlesPos({
              top: { x: tx, y: ty },
              bot: { x: bx, y: by },
            });
          }
        } else if (lastTopCornerX !== -9999) {
          lastTopCornerX = -9999;
          setCornerDoodlesPos(null);
        }
      } else if (lastTopCornerX !== -9999) {
        lastTopCornerX = -9999;
        setCornerDoodlesPos(null);
      }

      // Position clickable cue below 40% building when on About/Contact & not inspected
      if (isCompact && !inspected && easedMorph > 0.75) {
        _vec3.copy(wheelRoot.position);
        _vec3.y -= 1.95 * nextScale;
        _vec3.project(camera);
        const px = Math.round(((_vec3.x + 1) / 2) * rect.width);
        const py = Math.round(((-_vec3.y + 1) / 2) * rect.height);
        if (Math.abs(px - lastPromptX) >= 3 || Math.abs(py - lastPromptY) >= 3) {
          lastPromptX = px;
          lastPromptY = py;
          setBuildingPromptPos({ x: px, y: py });
        }
      } else if (lastPromptX !== -9999) {
        lastPromptX = -9999;
        setBuildingPromptPos(null);
      }

      renderer.render(scene, camera);

      // Update live 3D-projected Annotations & Standard Dimensions in Half-Page Inspection Mode
      if (inspected && inspectProgress > 0.55) {
        buildingAssembly.updateWorldMatrix(true, false);
        const halfCenter = viewMetrics.isDesktop ? rect.width * 0.74 : rect.width * 0.5;
        const minClampX = viewMetrics.isDesktop ? rect.width * 0.515 : 16;
        const maxClampX = rect.width - 18;
        const minClampY = viewMetrics.isDesktop ? 132 : 74;
        const maxClampY = rect.height - (viewMetrics.isDesktop ? 148 : 88);

        if (showAnnotationsRef.current) {
          buildingAnnotations.forEach((ann, idx) => {
            _vec3.copy(ann.position).applyMatrix4(buildingAssembly.matrixWorld).project(camera);
            const sx = ((_vec3.x + 1) / 2) * rect.width;
            const sy = ((-_vec3.y + 1) / 2) * rect.height;
            const dir = sx >= halfCenter ? 1 : -1;
            const lx = THREE.MathUtils.clamp(sx + dir * 56, minClampX + (dir < 0 ? 130 : 0), maxClampX - (dir > 0 ? 130 : 0));
            const ly = THREE.MathUtils.clamp(sy - 14, minClampY, maxClampY);

            const dot = annotDotRefs.current[idx];
            if (dot) {
              dot.setAttribute('cx', sx.toFixed(1));
              dot.setAttribute('cy', sy.toFixed(1));
            }
            const line = annotLineRefs.current[idx];
            if (line) {
              line.setAttribute('x1', sx.toFixed(1));
              line.setAttribute('y1', sy.toFixed(1));
              line.setAttribute('x2', lx.toFixed(1));
              line.setAttribute('y2', ly.toFixed(1));
            }
            const card = annotDomRefs.current[idx];
            if (card) {
              card.style.transform = `translate3d(${lx.toFixed(1)}px, ${ly.toFixed(1)}px, 0) translate(${dir > 0 ? '0%' : '-100%'}, -50%)`;
            }
          });
        }

        if (showDimensionsRef.current) {
          buildingDimensions.forEach((dim, idx) => {
            _vec3.copy(dim.start).applyMatrix4(buildingAssembly.matrixWorld).project(camera);
            _vec3B.copy(dim.end).applyMatrix4(buildingAssembly.matrixWorld).project(camera);

            const sx = ((_vec3.x + 1) / 2) * rect.width;
            const sy = ((-_vec3.y + 1) / 2) * rect.height;
            const ex = ((_vec3B.x + 1) / 2) * rect.width;
            const ey = ((-_vec3B.y + 1) / 2) * rect.height;

            const dx = ex - sx;
            const dy = ey - sy;
            const len = Math.max(Math.hypot(dx, dy), 1);
            const nx = (-dy / len) * 6;
            const ny = (dx / len) * 6;

            const dLine = dimLineRefs.current[idx];
            if (dLine) {
              dLine.setAttribute('x1', sx.toFixed(1));
              dLine.setAttribute('y1', sy.toFixed(1));
              dLine.setAttribute('x2', ex.toFixed(1));
              dLine.setAttribute('y2', ey.toFixed(1));
            }
            const tickA = dimTickARefs.current[idx];
            if (tickA) {
              tickA.setAttribute('x1', (sx - nx).toFixed(1));
              tickA.setAttribute('y1', (sy - ny).toFixed(1));
              tickA.setAttribute('x2', (sx + nx).toFixed(1));
              tickA.setAttribute('y2', (sy + ny).toFixed(1));
            }
            const tickB = dimTickBRefs.current[idx];
            if (tickB) {
              tickB.setAttribute('x1', (ex - nx).toFixed(1));
              tickB.setAttribute('y1', (ey - ny).toFixed(1));
              tickB.setAttribute('x2', (ex + nx).toFixed(1));
              tickB.setAttribute('y2', (ey + ny).toFixed(1));
            }
            const labelEl = dimLabelRefs.current[idx];
            if (labelEl) {
              const mx = THREE.MathUtils.clamp((sx + ex) * 0.5, minClampX + 36, maxClampX - 36);
              const my = THREE.MathUtils.clamp((sy + ey) * 0.5, minClampY, maxClampY);
              labelEl.style.transform = `translate3d(${mx.toFixed(1)}px, ${my.toFixed(1)}px, 0) translate(-50%, -50%)`;
            }
          });
        }
      }

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      document.body.style.cursor = '';
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onWindowPointerMove);
      window.removeEventListener('pointerdown', onWindowPointerDown);
      window.removeEventListener('pointerup', onWindowPointerUp);
      window.removeEventListener('wheel', onWindowWheel, { capture: true });
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);

      disposeWedges();
      isoBuilding.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          (obj as THREE.Mesh).geometry?.dispose();
        }
      });
      centerDialGroup.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          (obj as THREE.Mesh).geometry?.dispose();
        }
      });
      disposeCenterDialTextures();
      discDoodleMesh.geometry.dispose();
      discDoodleMat.dispose();
      discDoodleTex.dispose();
      discPlatterHitMesh.geometry.dispose();
      (discPlatterHitMesh.material as THREE.Material).dispose();
      buildingFloorShadow.geometry.dispose();
      (buildingFloorShadow.material as THREE.Material).dispose();
      buildingHitMesh.geometry.dispose();
      (buildingHitMesh.material as THREE.Material).dispose();
      Object.values(miniatureMaterials).forEach((m) => m.dispose());
      metallicBezelMat.dispose();
      haloRingMat.dispose();
      shadowTex.dispose();
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const activeAnnotation =
    buildingMeta.annotations.find((a) => a.id === selectedAnnotationId) ??
    buildingMeta.annotations[0];

  const activeWheelProjectIdx = Math.max(
    0,
    projects.findIndex((p) => p.id === (hoveredProjectId ?? selectedProjectId)),
  );
  const activeWheelProject = projects[activeWheelProjectIdx] ?? projects[0];
  const activeWheelPalette = REFERENCE_CLAY_PALETTE[themeMode];
  const activeSliceHex = `#${activeWheelPalette.wedgeHexes[
    activeWheelProjectIdx % activeWheelPalette.wedgeHexes.length
  ]
    .toString(16)
    .padStart(6, '0')}`;

  return (
    <div className="relative w-full h-full select-none pointer-events-none">
      <div
        ref={mountRef}
        className="w-full h-full pointer-events-none"
        aria-label="Interactive 3D architectural model and project wheel"
      />

      {/* FIXED CENTER ACTIVE INDICATOR & PURE TEXT OVERLAY (Opposite-facing left arrow toward active slice, no box/card) */}
      {!compactMode && hubCenterPos && activeWheelProject && !webglError && (
        <div
          className="pointer-events-auto absolute z-30 -translate-x-1/2 -translate-y-1/2"
          style={{
            left: `clamp(86px, ${hubCenterPos.x}px, calc(100% - 76px))`,
            top: `clamp(56px, ${hubCenterPos.y}px, calc(100% - 56px))`,
          }}
        >
          <button
            type="button"
            data-disc-hub-tab="true"
            onClick={() => {
              if (projects.length > 0) {
                const next = projects[(activeWheelProjectIdx + 1) % projects.length];
                onSelectProject(next.id);
              }
            }}
            className="w-[138px] sm:w-[148px] text-center cursor-pointer bg-transparent border-0 p-1 focus-visible:outline-none transition-transform duration-200 hover:scale-[1.03]"
            style={{
              textShadow:
                '0 1px 6px rgba(255, 255, 255, 0.98), 0 0 12px rgba(255, 255, 255, 0.92)',
            }}
          >
            <div className="inline-flex items-center justify-center gap-1.5 mb-0.5">
              <svg
                width="14"
                height="16"
                viewBox="0 0 14 16"
                aria-hidden="true"
              >
                <path
                  d="M 12 2.4 Q 12 1.2 10.6 2 L 2.2 6.9 Q 1 8 2.2 9.1 L 10.6 14 Q 12 14.8 12 13.6 Z"
                  fill={activeSliceHex}
                />
              </svg>
              <span
                className="text-[10px] font-extrabold uppercase tracking-[0.16em]"
                style={{ color: activeSliceHex }}
              >
                ACTIVE
              </span>
            </div>

            <p
              className="font-mono-tech text-[10px] font-bold tracking-[0.08em]"
              style={{ color: activeSliceHex }}
            >
              {activeWheelProject.number}
            </p>
            <p
              className="text-[12.5px] sm:text-[13.5px] font-extrabold leading-[1.15] uppercase mt-0.5"
              style={{ color: '#1E1A17' }}
            >
              {activeWheelProject.wedgeLabel || activeWheelProject.title}
            </p>
            <p
              className="text-[9.5px] font-semibold leading-snug mt-0.5"
              style={{ color: '#52473D' }}
            >
              {activeWheelProject.discipline}
            </p>
          </button>
        </div>
      )}

      {/* Dynamic Blinking Sunburst Line Doodles at the Corners of the Active Project Triangle */}
      {!compactMode && cornerDoodlesPos && !webglError && (
        <>
          <div
            key={`${cornerBurstKey}-top`}
            className="pointer-events-none absolute z-20 doodle-corner-burst"
            style={{
              left: `${cornerDoodlesPos.top.x - 16}px`,
              top: `${cornerDoodlesPos.top.y - 18}px`,
            }}
          >
            <svg
              width="52"
              height="48"
              viewBox="0 0 52 48"
              fill="none"
              className="doodle-corner-pulse"
              aria-hidden="true"
            >
              <path
                d="M14 34 L4 22 M25 28 L23 11 M37 31 L46 15"
                stroke="#E89D3C"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <circle cx="11" cy="14" r="2.2" fill="#E8846F" />
            </svg>
          </div>

          <div
            key={`${cornerBurstKey}-bot`}
            className="pointer-events-none absolute z-20 doodle-corner-burst"
            style={{
              left: `${cornerDoodlesPos.bot.x - 24}px`,
              top: `${cornerDoodlesPos.bot.y + 12}px`,
            }}
          >
            <svg
              width="52"
              height="48"
              viewBox="0 0 52 48"
              fill="none"
              className="doodle-corner-pulse"
              aria-hidden="true"
            >
              <path
                d="M12 10 Q18 22 30 29 M7 17 Q13 28 24 35"
                stroke="#E89D3C"
                strokeWidth="2.8"
                strokeLinecap="round"
              />
              <circle cx="38" cy="36" r="2.2" fill="#8272E2" />
            </svg>
          </div>
        </>
      )}

      {/* Compact 40% Isometric Building Interactive Prompt (About & Contact) */}
      {compactMode && !isInspected && buildingPromptPos && !webglError && (
        <div
          className="pointer-events-auto absolute z-30 -translate-x-1/2 flex justify-center"
          style={{
            left: `clamp(120px, ${buildingPromptPos.x}px, calc(100% - 120px))`,
            top: `clamp(20px, ${buildingPromptPos.y}px, calc(100% - 46px))`,
          }}
        >
          <button
            type="button"
            onClick={() => onToggleInspect(true)}
            className="clay-pill theme-transition inline-flex items-center gap-2 px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-full text-[10.5px] sm:text-[11px] font-semibold cursor-pointer transition-transform hover:-translate-y-0.5 shadow-md whitespace-nowrap"
            style={{ color: 'var(--accent-primary)' }}
          >
            <Maximize2 size={12} />
            <span>Click Building to Zoom & Inspect</span>
          </button>
        </div>
      )}

      {/* HALF-PAGE ZOOMED ARCHITECTURAL INSPECTION OVERLAY (Right Half on Desktop, Top Container on Mobile/Tablet) */}
      {compactMode && isInspected && !webglError && (
        <div className="absolute inset-0 lg:fixed lg:inset-0 z-30 pointer-events-none">
          {/* SVG Leader Lines & Standard Architectural Dimension Lines */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none" aria-hidden="true">
            {showAnnotations &&
              buildingMeta.annotations.map((ann, idx) => (
                <g key={ann.id}>
                  <line
                    ref={(el) => {
                      annotLineRefs.current[idx] = el;
                    }}
                    stroke={ann.id === selectedAnnotationId ? 'var(--accent-primary)' : '#71717A'}
                    strokeWidth={ann.id === selectedAnnotationId ? '2' : '1.25'}
                    strokeDasharray={ann.id === selectedAnnotationId ? undefined : '4 3'}
                  />
                  <circle
                    ref={(el) => {
                      annotDotRefs.current[idx] = el;
                    }}
                    r={ann.id === selectedAnnotationId ? '5.5' : '4'}
                    fill="var(--accent-primary)"
                    stroke="#ffffff"
                    strokeWidth="2"
                  />
                </g>
              ))}

            {showDimensions &&
              buildingMeta.dimensions.map((dim, idx) => (
                <g key={dim.id}>
                  <line
                    ref={(el) => {
                      dimLineRefs.current[idx] = el;
                    }}
                    stroke="var(--accent-deep)"
                    strokeWidth="1.6"
                  />
                  <line
                    ref={(el) => {
                      dimTickARefs.current[idx] = el;
                    }}
                    stroke="var(--accent-deep)"
                    strokeWidth="2"
                  />
                  <line
                    ref={(el) => {
                      dimTickBRefs.current[idx] = el;
                    }}
                    stroke="var(--accent-deep)"
                    strokeWidth="2"
                  />
                </g>
              ))}
          </svg>

          {/* Interactive Architectural Element Annotation Pills */}
          {showAnnotations &&
            buildingMeta.annotations.map((ann, idx) => {
              const isSelected = ann.id === selectedAnnotationId;
              return (
                <button
                  key={ann.id}
                  ref={(el) => {
                    annotDomRefs.current[idx] = el;
                  }}
                  type="button"
                  onClick={() => setSelectedAnnotationId(ann.id)}
                  className="pointer-events-auto absolute top-0 left-0 clay-pill px-2.5 py-1 rounded-full text-left cursor-pointer transition-shadow whitespace-nowrap"
                  style={{
                    borderColor: isSelected ? 'var(--accent-primary)' : 'rgba(255,255,255,0.9)',
                    backgroundColor: isSelected ? 'var(--accent-primary)' : 'rgba(255,255,255,0.95)',
                    color: isSelected ? '#ffffff' : 'var(--text-primary)',
                  }}
                >
                  <span className="font-mono-tech text-[9.5px] font-bold mr-1">
                    {ann.code}
                  </span>
                  <span className="text-[10.5px] font-semibold">{ann.title}</span>
                </button>
              );
            })}

          {/* Standard Architectural Dimension Callouts */}
          {showDimensions &&
            buildingMeta.dimensions.map((dim, idx) => (
              <div
                key={dim.id}
                ref={(el) => {
                  dimLabelRefs.current[idx] = el;
                }}
                className="pointer-events-none absolute top-0 left-0 px-2.5 py-0.5 rounded-full font-mono-tech text-[10px] font-bold shadow-sm whitespace-nowrap border"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.96)',
                  color: 'var(--accent-deep)',
                  borderColor: 'var(--accent-soft)',
                }}
              >
                {dim.label}
              </div>
            ))}

          {/* Inspection Controls HUD — Positioned inside Right Half on Desktop, Top inside Model Frame on Mobile */}
          <div className="absolute top-3 inset-x-0 lg:fixed lg:top-18 lg:left-1/2 lg:right-0 flex justify-center px-3 pointer-events-none">
            <div className="pointer-events-auto clay-surface rounded-full px-3 py-1.5 flex flex-wrap items-center justify-center gap-1.5 shadow-lg">
              <button
                type="button"
                onClick={() => setShowAnnotations((v) => !v)}
                className="clay-pill inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10.5px] font-semibold cursor-pointer"
                style={{
                  backgroundColor: showAnnotations ? 'var(--accent-primary)' : undefined,
                  color: showAnnotations ? '#ffffff' : 'var(--text-primary)',
                }}
              >
                {showAnnotations ? <Eye size={11} /> : <EyeOff size={11} />}
                <span>Elements</span>
              </button>

              <button
                type="button"
                onClick={() => setShowDimensions((v) => !v)}
                className="clay-pill inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10.5px] font-semibold cursor-pointer"
                style={{
                  backgroundColor: showDimensions ? 'var(--accent-primary)' : undefined,
                  color: showDimensions ? '#ffffff' : 'var(--text-primary)',
                }}
              >
                <Ruler size={11} />
                <span>Dims</span>
              </button>

              <button
                type="button"
                onClick={() => setInspectRevolve((v) => !v)}
                className="clay-pill inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10.5px] font-semibold cursor-pointer"
                style={{ color: 'var(--text-primary)' }}
              >
                {inspectRevolve ? <Pause size={11} /> : <Play size={11} />}
                <span>{inspectRevolve ? 'Pause' : 'Spin'}</span>
              </button>

              <button
                type="button"
                onClick={() => resetInspectViewFnRef.current?.()}
                className="clay-pill inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10.5px] font-semibold cursor-pointer"
                style={{ color: 'var(--text-primary)' }}
              >
                <RotateCcw size={11} />
                <span>Reset</span>
              </button>

              <button
                type="button"
                onClick={() => onToggleInspect(false)}
                className="clay-btn-primary inline-flex items-center gap-1 px-3 py-1 rounded-full text-[10.5px] font-semibold cursor-pointer"
              >
                <X size={12} />
                <span>Shrink</span>
              </button>
            </div>
          </div>

          {/* Active Element Spec & Standard Dimensions Key — Positioned inside Right Half on Desktop */}
          <div className="hidden lg:block fixed bottom-5 left-[52%] right-6 pointer-events-auto">
            <div className="clay-surface rounded-[22px] p-3.5 shadow-lg">
              {activeAnnotation && (
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                  <div>
                    <span
                      className="font-mono-tech text-[10px] font-bold uppercase tracking-[0.1em]"
                      style={{ color: 'var(--accent-primary)' }}
                    >
                      Element {activeAnnotation.code} · {activeAnnotation.title}
                    </span>
                    <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                      {activeAnnotation.spec}
                    </p>
                  </div>
                  <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
                    Drag right half to orbit • Scroll to zoom
                  </span>
                </div>
              )}

              <div className="grid grid-cols-4 gap-1.5 pt-2 border-t" style={{ borderColor: 'rgba(24, 24, 27, 0.08)' }}>
                {buildingMeta.dimensions.map((d) => (
                  <div key={d.id} className="clay-input rounded-xl px-2 py-1">
                    <p className="font-mono-tech text-[10px] font-bold truncate" style={{ color: 'var(--accent-primary)' }}>
                      {d.label}
                    </p>
                    <p className="text-[9px] truncate" style={{ color: 'var(--text-muted)' }}>
                      {d.sublabel}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {webglError && (
        <div className="pointer-events-auto absolute inset-0 flex items-center justify-center p-8">
          <div className="clay-surface rounded-3xl p-8 max-w-md text-center">
            <h3 className="font-serif-display text-2xl font-semibold mb-3">
              Architectural Project Selector
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {projects.map((p) => (
                <button
                  key={p.id}
                  onClick={() => onSelectProject(p.id)}
                  className="px-3 py-2 text-xs font-medium rounded-xl border transition-colors text-left truncate"
                  style={{
                    backgroundColor:
                      p.id === selectedProjectId ? 'var(--accent-primary)' : '#ffffff',
                    color: p.id === selectedProjectId ? '#ffffff' : 'var(--text-primary)',
                    borderColor: 'var(--border-clay)',
                  }}
                >
                  {p.number} · {p.wedgeLabel}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
