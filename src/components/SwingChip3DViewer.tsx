import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { Minus, Plus } from 'lucide-react';
import { createSwingChipGeometry } from '../three/swingChipGeometry';
import { createSwingChipMaterial } from '../three/swingChipMaterial';

const MIN_DISTANCE = 2.15;
const MAX_DISTANCE = 5.4;
const DEFAULT_DISTANCE = 3.6;
const ZOOM_STEP = 0.55;
const DEFAULT_AZIMUTH = 0.42;
const DEFAULT_POLAR = 1.24;
const MIN_POLAR = 0.35;
const MAX_POLAR = Math.PI - 0.35;

const BASE_URL = import.meta.env.BASE_URL;
const GLB_MODEL_URL = `${BASE_URL.endsWith('/') ? BASE_URL : `${BASE_URL}/`}models/155d6403-2f2b-442a-a777-03aff0e65c53-1.glb`;

const _targetVec = new THREE.Vector3(0, 0, 0);

type ViewerMode = 'prompt' | 'glb';
type GlbStatus = 'idle' | 'loading' | 'loaded' | 'error';

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function disposeObject3D(root: THREE.Object3D) {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) {
      mesh.geometry.dispose();
    }
    const materials = Array.isArray(mesh.material)
      ? mesh.material
      : mesh.material
        ? [mesh.material]
        : [];
    for (const mat of materials) {
      for (const value of Object.values(mat)) {
        if (value && typeof value === 'object' && 'isTexture' in value) {
          (value as THREE.Texture).dispose();
        }
      }
      mat.dispose();
    }
  });
}

export function SwingChip3DViewer() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);

  const [viewerMode, setViewerMode] = useState<ViewerMode>('prompt');
  const [glbStatus, setGlbStatus] = useState<GlbStatus>('idle');
  const [zoomDistance, setZoomDistance] = useState(DEFAULT_DISTANCE);
  const [webglUnavailable, setWebglUnavailable] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false,
  );
  const [autoRotateEnabled, setAutoRotateEnabled] = useState(false);

  const controlsApiRef = useRef<{
    zoomIn: () => void;
    zoomOut: () => void;
    nudgeRotation: (dAzimuth: number, dPolar?: number) => void;
    setMode: (nextMode: ViewerMode) => void;
  } | null>(null);

  const reducedMotionRef = useRef(prefersReducedMotion);
  reducedMotionRef.current = prefersReducedMotion;

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setPrefersReducedMotion(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    const mountEl = canvasMountRef.current;
    if (!mountEl) return;

    const isSoftwareGl = detectSoftwareWebGL();
    setAutoRotateEnabled(!isSoftwareGl && !reducedMotionRef.current);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2),
    );
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const initialWidth = Math.max(mountEl.clientWidth, 300);
    const initialHeight = Math.max(mountEl.clientHeight, 260);
    renderer.setSize(initialWidth, initialHeight);

    const canvas = renderer.domElement;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.touchAction = 'pan-y';
    canvas.style.outline = 'none';
    mountEl.appendChild(canvas);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#2C1A0E');

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const computeResponsiveFov = (aspect: number) => {
      const baseTan = Math.tan(THREE.MathUtils.degToRad(36 / 2));
      if (aspect >= 1.5) return 36;
      const clampedAspect = Math.max(aspect, 0.85);
      return THREE.MathUtils.radToDeg(
        2 * Math.atan(baseTan * (1.5 / clampedAspect)),
      );
    };

    const initialAspect = initialWidth / initialHeight;
    const camera = new THREE.PerspectiveCamera(
      computeResponsiveFov(initialAspect),
      initialAspect,
      0.1,
      50,
    );

    // Balanced studio 3-point lighting matching the warm dark-wood backdrop
    const keyLight = new THREE.DirectionalLight(0xfff1dc, 1.45);
    keyLight.position.set(3.6, 4.2, 3.4);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 0.5;
      keyLight.shadow.camera.far = 14;
      keyLight.shadow.camera.left = -2.4;
      keyLight.shadow.camera.right = 2.4;
      keyLight.shadow.camera.top = 2.4;
      keyLight.shadow.camera.bottom = -2.4;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const hemiFill = new THREE.HemisphereLight(0xdce6f5, 0x3b2212, 0.55);
    scene.add(hemiFill);

    const rimLight = new THREE.DirectionalLight(0xffbe6b, 1.05);
    rimLight.position.set(-3.4, 2.2, -3.6);
    scene.add(rimLight);

    // Two procedural Orion Swing Chip Soy Sauce Chicken potato chips (Prompt version)
    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
    const matA = createSwingChipMaterial(maxAnisotropy, 104729);
    const matB = createSwingChipMaterial(maxAnisotropy, 209441);
    const rimMaterial = new THREE.MeshStandardMaterial({
      color: '#CE8E31',
      roughness: 0.9,
      metalness: 0.0,
      envMapIntensity: 0.65,
      vertexColors: true,
    });

    const geoA = createSwingChipGeometry({
      radiusX: 1.04,
      radiusY: 0.76,
      thickness: 0.056,
      waveAmplitude: 0.058,
      waveCycles: 5.5,
      wavePhase: 0.25,
      saddleStrength: 0.13,
      cupStrength: 0.085,
      perimeterSeed: 0.7,
    });

    const geoB = createSwingChipGeometry({
      radiusX: 0.94,
      radiusY: 0.7,
      thickness: 0.054,
      waveAmplitude: 0.054,
      waveCycles: 5.0,
      wavePhase: 1.35,
      saddleStrength: -0.11,
      cupStrength: 0.075,
      perimeterSeed: 2.1,
    });

    const chipA = new THREE.Mesh(geoA, [matA.material, rimMaterial]);
    chipA.position.set(-0.54, 0.06, 0.34);
    chipA.rotation.set(0.38, 0.18, -0.2);
    chipA.castShadow = !isSoftwareGl;
    chipA.receiveShadow = !isSoftwareGl;

    const chipB = new THREE.Mesh(geoB, [matB.material, rimMaterial]);
    chipB.position.set(0.64, -0.06, -0.36);
    chipB.rotation.set(0.34, Math.PI - 0.52, -0.26);
    chipB.castShadow = !isSoftwareGl;
    chipB.receiveShadow = !isSoftwareGl;

    const chipsGroup = new THREE.Group();
    chipsGroup.add(chipA);
    chipsGroup.add(chipB);
    scene.add(chipsGroup);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Lazy-loaded GLB model state (fetched only on first switch press)
    let activeMode: ViewerMode = 'prompt';
    let glbGroup: THREE.Group | null = null;
    let glbState: GlbStatus = 'idle';

    // Spherical orbit camera state
    let azimuth = DEFAULT_AZIMUTH;
    let polar = DEFAULT_POLAR;
    let distance = DEFAULT_DISTANCE;

    let targetAzimuth = DEFAULT_AZIMUTH;
    let targetPolar = DEFAULT_POLAR;
    let targetDistance = DEFAULT_DISTANCE;

    const updateCameraTransform = () => {
      const sinPhi = Math.sin(polar);
      camera.position.set(
        distance * sinPhi * Math.sin(azimuth),
        distance * Math.cos(polar),
        distance * sinPhi * Math.cos(azimuth),
      );
      camera.lookAt(_targetVec);
    };
    updateCameraTransform();

    let disposed = false;
    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let isDragging = false;
    let lastTime = performance.now();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext | null;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const canContinuousAutoRotate = () =>
      !disposed &&
      !isSoftwareGl &&
      !reducedMotionRef.current &&
      !isDragging &&
      (activeMode === 'prompt' || glbState === 'loaded');

    const stepMotion = (dt: number): boolean => {
      if (canContinuousAutoRotate()) {
        targetAzimuth += dt * 0.34;
      }

      if (isSoftwareGl) {
        const changed =
          azimuth !== targetAzimuth ||
          polar !== targetPolar ||
          distance !== targetDistance;
        azimuth = targetAzimuth;
        polar = targetPolar;
        distance = targetDistance;
        updateCameraTransform();
        return changed;
      }

      const prevAz = azimuth;
      const prevPol = polar;
      const prevDist = distance;

      azimuth = THREE.MathUtils.damp(azimuth, targetAzimuth, 10, dt);
      polar = THREE.MathUtils.damp(polar, targetPolar, 10, dt);
      distance = THREE.MathUtils.damp(distance, targetDistance, 10, dt);

      if (Math.abs(targetAzimuth - azimuth) < 0.0005) azimuth = targetAzimuth;
      if (Math.abs(targetPolar - polar) < 0.0005) polar = targetPolar;
      if (Math.abs(targetDistance - distance) < 0.0005) distance = targetDistance;

      updateCameraTransform();

      return (
        canContinuousAutoRotate() ||
        Math.abs(azimuth - prevAz) > 1e-5 ||
        Math.abs(polar - prevPol) > 1e-5 ||
        Math.abs(distance - prevDist) > 1e-5 ||
        azimuth !== targetAzimuth ||
        polar !== targetPolar ||
        distance !== targetDistance
      );
    };

    const requestRender = () => {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame((now) => {
        if (disposed) return;
        renderDirty = false;
        const dt = Math.min((now - lastTime) / 1000, 0.05);
        lastTime = now;

        const needsMoreFrames = stepMotion(dt);
        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (disposed) return;
          if (renderDirty || (!isSoftwareGl && needsMoreFrames)) {
            requestRender();
          }
        };
        if (isSoftwareGl) {
          afterDraw(done);
        } else {
          done();
        }
      });
    };

    const syncVisibility = () => {
      chipsGroup.visible = activeMode === 'prompt';
      if (glbGroup) {
        glbGroup.visible = activeMode === 'glb' && glbState === 'loaded';
      }
    };

    const loadGlbOnce = () => {
      if (glbState === 'loading' || glbState === 'loaded') return;
      glbState = 'loading';
      setGlbStatus('loading');
      syncVisibility();
      requestRender();

      const loader = new GLTFLoader();
      loader
        .loadAsync(GLB_MODEL_URL)
        .then((gltf) => {
          if (disposed) {
            disposeObject3D(gltf.scene);
            return;
          }

          const rawModel = gltf.scene;
          const box = new THREE.Box3().setFromObject(rawModel);
          const center = box.getCenter(new THREE.Vector3());
          const size = box.getSize(new THREE.Vector3());

          rawModel.position.sub(center);
          rawModel.traverse((child) => {
            if ((child as THREE.Mesh).isMesh) {
              const mesh = child as THREE.Mesh;
              mesh.castShadow = !isSoftwareGl;
              mesh.receiveShadow = !isSoftwareGl;
              const materials = Array.isArray(mesh.material)
                ? mesh.material
                : mesh.material
                  ? [mesh.material]
                  : [];
              for (const mat of materials) {
                for (const val of Object.values(mat)) {
                  if (val && typeof val === 'object' && 'isTexture' in val) {
                    (val as THREE.Texture).anisotropy = maxAnisotropy;
                  }
                }
              }
            }
          });

          const orientGroup = new THREE.Group();
          orientGroup.add(rawModel);

          if (size.x <= size.y && size.x <= size.z) {
            orientGroup.rotation.y = Math.PI / 2;
          } else if (size.y <= size.x && size.y <= size.z) {
            orientGroup.rotation.x = Math.PI / 2;
          }

          const maxDim = Math.max(size.x, size.y, size.z, 1e-4);
          orientGroup.scale.setScalar(2.65 / maxDim);

          const modelWrapper = new THREE.Group();
          modelWrapper.add(orientGroup);

          glbGroup = modelWrapper;
          scene.add(glbGroup);

          if (!isSoftwareGl) {
            renderer.compile(scene, camera);
          }

          glbState = 'loaded';
          setGlbStatus('loaded');
          syncVisibility();
          lastTime = performance.now();
          requestRender();
        })
        .catch(() => {
          if (disposed) return;
          glbState = 'error';
          setGlbStatus('error');
          syncVisibility();
          requestRender();
        });
    };

    // Expose button and keyboard zoom/rotate/mode API
    const applyZoomDelta = (delta: number) => {
      targetDistance = THREE.MathUtils.clamp(
        targetDistance + delta,
        MIN_DISTANCE,
        MAX_DISTANCE,
      );
      setZoomDistance(Number(targetDistance.toFixed(2)));
      requestRender();
    };

    controlsApiRef.current = {
      zoomIn: () => applyZoomDelta(-ZOOM_STEP),
      zoomOut: () => applyZoomDelta(ZOOM_STEP),
      nudgeRotation: (dAzimuth: number, dPolar = 0) => {
        targetAzimuth += dAzimuth;
        targetPolar = THREE.MathUtils.clamp(
          targetPolar + dPolar,
          MIN_POLAR,
          MAX_POLAR,
        );
        requestRender();
      },
      setMode: (nextMode: ViewerMode) => {
        activeMode = nextMode;
        syncVisibility();
        if (nextMode === 'glb' && (glbState === 'idle' || glbState === 'error')) {
          loadGlbOnce();
        } else {
          lastTime = performance.now();
          requestRender();
        }
      },
    };

    // Pointer / touch gesture management:
    // - Mouse/pen drag rotates smoothly
    // - Touch vertical swipe lets browser scroll the page (`touch-action: pan-y`)
    // - Touch horizontal swipe locks rotation without vertical page interference
    let activePointerId: number | null = null;
    let activePointerType = 'mouse';
    let gestureMode: 'idle' | 'pending' | 'rotate' | 'scroll' = 'idle';
    let startX = 0;
    let startY = 0;
    let lastX = 0;
    let lastY = 0;

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      activePointerId = e.pointerId;
      activePointerType = e.pointerType;
      startX = e.clientX;
      startY = e.clientY;
      lastX = e.clientX;
      lastY = e.clientY;
      isDragging = true;
      gestureMode = e.pointerType === 'touch' ? 'pending' : 'rotate';
    };

    const onPointerMove = (e: PointerEvent) => {
      if (activePointerId !== e.pointerId) return;

      const totalDx = e.clientX - startX;
      const totalDy = e.clientY - startY;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;

      if (gestureMode === 'pending') {
        if (Math.hypot(totalDx, totalDy) < 6) {
          return;
        }
        if (Math.abs(totalDy) > Math.abs(totalDx) * 1.1) {
          gestureMode = 'scroll';
          isDragging = false;
          return;
        }
        gestureMode = 'rotate';
        try {
          canvas.setPointerCapture?.(e.pointerId);
        } catch {
          // Synthetic or detached pointers may not support capture
        }
      }

      if (gestureMode !== 'rotate') return;

      targetAzimuth -= dx * 0.011;
      if (activePointerType !== 'touch') {
        targetPolar = THREE.MathUtils.clamp(
          targetPolar - dy * 0.007,
          MIN_POLAR,
          MAX_POLAR,
        );
      }
      requestRender();
    };

    const endPointer = (e: PointerEvent) => {
      if (activePointerId !== e.pointerId) return;
      activePointerId = null;
      gestureMode = 'idle';
      isDragging = false;
      if (canContinuousAutoRotate()) {
        lastTime = performance.now();
        requestRender();
      }
    };

    const onTouchMove = (e: TouchEvent) => {
      if (gestureMode === 'rotate' && e.cancelable) {
        e.preventDefault();
      }
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      setWebglUnavailable(true);
    };

    const onContextRestored = () => {
      setWebglUnavailable(false);
      requestRender();
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', endPointer);
    window.addEventListener('pointercancel', endPointer);
    canvas.addEventListener('touchmove', onTouchMove, { passive: false });
    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);

    const resizeObserver = new ResizeObserver((entries) => {
      if (disposed) return;
      const entry = entries[0];
      if (!entry) return;
      const width = Math.max(Math.floor(entry.contentRect.width), 1);
      const height = Math.max(Math.floor(entry.contentRect.height), 1);
      const aspect = width / height;
      camera.fov = computeResponsiveFov(aspect);
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
      requestRender();
    });
    resizeObserver.observe(mountEl);

    const motionQuery =
      typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : null;
    const onMotionChange = () => {
      setAutoRotateEnabled(!isSoftwareGl && !(motionQuery?.matches ?? false));
      lastTime = performance.now();
      requestRender();
    };
    motionQuery?.addEventListener('change', onMotionChange);

    // Initial render
    requestRender();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);

      controlsApiRef.current = null;
      resizeObserver.disconnect();
      motionQuery?.removeEventListener('change', onMotionChange);

      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', endPointer);
      window.removeEventListener('pointercancel', endPointer);
      canvas.removeEventListener('touchmove', onTouchMove);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);

      if (glbGroup) {
        scene.remove(glbGroup);
        disposeObject3D(glbGroup);
        glbGroup = null;
      }

      geoA.dispose();
      geoB.dispose();
      matA.textures.forEach((t) => t.dispose());
      matB.textures.forEach((t) => t.dispose());
      matA.material.dispose();
      matB.material.dispose();
      rimMaterial.dispose();
      envTarget.dispose();
      renderer.dispose();

      if (canvas.parentNode === mountEl) {
        mountEl.removeChild(canvas);
      }
    };
  }, []);

  const handleModeChange = (nextMode: ViewerMode) => {
    setViewerMode(nextMode);
    controlsApiRef.current?.setMode(nextMode);
  };

  const isGlbPendingOrError = viewerMode === 'glb' && glbStatus !== 'loaded';
  const canZoomIn = !isGlbPendingOrError && zoomDistance > MIN_DISTANCE + 0.05;
  const canZoomOut = !isGlbPendingOrError && zoomDistance < MAX_DISTANCE - 0.05;

  return (
    <div
      role="region"
      aria-label="오리온 스윙칩 간장치킨맛 360도 3D 감자칩 뷰어"
      aria-describedby="swingchip-3d-description"
      data-auto-rotate={autoRotateEnabled ? 'true' : 'false'}
      data-viewer-mode={viewerMode}
      className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden bg-[#2C1A0E] ring-1 ring-[#FAF4EB]/10 shadow-[0_18px_45px_rgba(0,0,0,0.45)] select-none"
    >
      <p id="swingchip-3d-description" className="sr-only">
        노릇하게 구운 얇은 타원형 스윙칩 간장치킨맛 감자칩 두 조각의 3D 그래픽입니다.
        일정한 간격의 깊은 물결 굴곡이 앞면의 볼록한 골과 뒷면의 오목한 골로 이어지며,
        가장자리가 살짝 휘어 있고 표면에 짙은 간장치킨 양념 가루가 묻어 있습니다.
        왼쪽 위 스위치로 프롬프트 버전과 3D 모델링 버전을 전환하고, 마우스나 손가락으로 좌우 드래그해 회전할 수 있으며,
        오른쪽 아래 플러스 및 마이너스 버튼으로 확대하거나 축소할 수 있습니다.
      </p>

      {!webglUnavailable && (
        <div
          role="group"
          aria-label="3D 보기 버전 전환"
          className="absolute top-3 left-3 z-10 inline-flex items-center gap-1 p-1 rounded-lg bg-[#1D1008]/95 border border-[#FAF4EB]/20"
        >
          {(
            [
              { key: 'prompt', label: '프롬프트 버전' },
              { key: 'glb', label: '3D 모델링 버전' },
            ] as const
          ).map((option) => (
            <button
              key={option.key}
              type="button"
              aria-pressed={viewerMode === option.key}
              onClick={() => handleModeChange(option.key)}
              className={`px-2.5 sm:px-3 py-1 sm:py-1.5 text-[11px] sm:text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FBC02D] ${
                viewerMode === option.key
                  ? 'bg-[#C82A2D] text-white'
                  : 'text-[#D7C5B3] hover:text-[#FAF4EB]'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      )}

      {webglUnavailable ? (
        <div
          role="img"
          aria-label="오리온 스윙칩 간장치킨맛 감자칩 두 조각 안내 그래픽"
          className="w-full h-full flex flex-col items-center justify-center px-6 text-center bg-[#2C1A0E] text-[#EBDCCB]"
        >
          <p className="text-sm sm:text-base font-semibold text-[#FBC02D] mb-2">
            깊은 물결 굴곡과 진한 간장치킨 양념
          </p>
          <p className="text-xs sm:text-sm text-[#D7C5B3] max-w-md leading-relaxed">
            얇은 타원형 감자칩에 일정한 간격의 깊은 물결 굴곡을 넣어 앞면의 볼록한 골이 뒷면의 오목한 골로 이어지며,
            노릇한 표면 위에 짙은 간장치킨 양념 가루가 고루 배어 있습니다.
          </p>
        </div>
      ) : (
        <div
          ref={canvasMountRef}
          tabIndex={0}
          aria-label="스윙칩 간장치킨맛 감자칩 두 조각 3D 인터랙티브 모델. 좌우 화살표 키 또는 드래그로 회전, 플러스와 마이너스 키로 확대 및 축소."
          onKeyDown={(e) => {
            if (!controlsApiRef.current) return;
            if (e.key === 'ArrowLeft') {
              e.preventDefault();
              controlsApiRef.current.nudgeRotation(0.24);
            } else if (e.key === 'ArrowRight') {
              e.preventDefault();
              controlsApiRef.current.nudgeRotation(-0.24);
            } else if (e.key === 'ArrowUp') {
              e.preventDefault();
              controlsApiRef.current.nudgeRotation(0, -0.15);
            } else if (e.key === 'ArrowDown') {
              e.preventDefault();
              controlsApiRef.current.nudgeRotation(0, 0.15);
            } else if (e.key === '+' || e.key === '=') {
              e.preventDefault();
              controlsApiRef.current.zoomIn();
            } else if (e.key === '-' || e.key === '_') {
              e.preventDefault();
              controlsApiRef.current.zoomOut();
            }
          }}
          className="w-full h-full cursor-grab active:cursor-grabbing focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#FBC02D]"
          style={{ touchAction: 'pan-y' }}
        />
      )}

      {!webglUnavailable && viewerMode === 'glb' && glbStatus === 'loading' && (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none absolute inset-0 z-[5] flex flex-col items-center justify-center px-6 text-center bg-[#2C1A0E]"
        >
          <p className="text-sm sm:text-base font-semibold text-[#FBC02D] mb-1.5">
            3D 모델링 버전을 불러오는 중입니다
          </p>
          <p className="text-xs sm:text-sm text-[#D7C5B3]">
            잠시만 기다려 주시면 입체 감자칩 모델이 표시됩니다.
          </p>
        </div>
      )}

      {!webglUnavailable && viewerMode === 'glb' && glbStatus === 'error' && (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none absolute inset-0 z-[5] flex flex-col items-center justify-center px-6 text-center bg-[#2C1A0E]"
        >
          <p className="text-sm sm:text-base font-semibold text-[#FAF4EB] mb-1.5">
            3D 모델링 파일을 불러오지 못했습니다
          </p>
          <p className="text-xs sm:text-sm text-[#D7C5B3] max-w-sm leading-relaxed">
            왼쪽 위에서 ‘프롬프트 버전’으로 전환하거나 다시 눌러 3D 감자칩을 확인해 주세요.
          </p>
        </div>
      )}

      <p className="pointer-events-none absolute bottom-3 left-3.5 z-10 text-[11px] sm:text-xs text-[#D7C5B3]/75">
        이해를 돕기 위한 그래픽입니다
      </p>

      {!webglUnavailable && (
        <div
          className="absolute bottom-3 right-3 z-10 flex items-center gap-1.5"
          role="group"
          aria-label="3D 모델 확대 및 축소"
        >
          <button
            type="button"
            aria-label="3D 감자칩 확대"
            disabled={!canZoomIn}
            onClick={() => controlsApiRef.current?.zoomIn()}
            className="w-9 h-9 inline-flex items-center justify-center rounded-lg bg-[#1D1008]/95 text-[#FAF4EB] border border-[#FAF4EB]/20 hover:border-[#FBC02D] hover:text-[#FBC02D] disabled:opacity-40 disabled:pointer-events-none transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FBC02D]"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="3D 감자칩 축소"
            disabled={!canZoomOut}
            onClick={() => controlsApiRef.current?.zoomOut()}
            className="w-9 h-9 inline-flex items-center justify-center rounded-lg bg-[#1D1008]/95 text-[#FAF4EB] border border-[#FAF4EB]/20 hover:border-[#FBC02D] hover:text-[#FBC02D] disabled:opacity-40 disabled:pointer-events-none transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FBC02D]"
          >
            <Minus className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
