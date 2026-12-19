import * as THREE from "three";
import type { Settings } from "./instrument-frame";

// Keep the model's own framing as the origin, including responsive framing and live tilts.
export function sceneControls(
  scene: THREE.Scene,
  camera: THREE.OrthographicCamera | THREE.PerspectiveCamera,
  renderer: THREE.WebGLRenderer,
) {
  const exposure = renderer.toneMappingExposure;
  const density = renderer.getPixelRatio();
  const maps = renderer.shadowMap.enabled;
  const materials = new Map<THREE.MeshStandardMaterial, [number, number]>();
  const lights = new Map<THREE.Light, number>();
  const shadows = new Set<THREE.Material>();
  const offset = new THREE.Spherical();
  const target = new THREE.Vector3();
  let azimuth = 0,
    elevation = 0,
    last = "";
  const canvas = renderer.domElement;
  // Only the playground opts into frame sampling. An idle scene never schedules a frame for statistics.
  scene.onAfterRender = () => {
    if (canvas.hasAttribute("data-meter"))
      canvas.dispatchEvent(new Event("scene-frame", { bubbles: true }));
  };
  function position(x: number, y: number, z: number, aim = 0) {
    target.set(0, aim, 0);
    offset.setFromCartesianCoords(x, y - aim, z);
    offset.theta += azimuth;
    offset.phi -= elevation;
    offset.makeSafe();
    camera.position.setFromSpherical(offset).add(target);
    camera.lookAt(target);
    camera.updateMatrixWorld();
  }
  function sync(v: Settings) {
    const {
      studioYaw = 0,
      studioPitch = 0,
      studioZoom = 100,
      studioLight = 100,
      studioMaterial = "original",
      studioShadows = true,
      studioQuality = "auto",
    } = v;
    const key = [
      studioYaw,
      studioPitch,
      studioZoom,
      studioLight,
      studioMaterial,
      studioShadows,
      studioQuality,
    ].join();
    if (key === last) return false;
    last = key;
    azimuth = THREE.MathUtils.degToRad(Number(studioYaw));
    elevation = THREE.MathUtils.degToRad(Number(studioPitch));
    camera.zoom = Number(studioZoom) / 100;
    camera.updateProjectionMatrix();
    const ratio =
      studioQuality === "eco"
        ? 1
        : studioQuality === "high"
          ? Math.min(2.5, Math.max(1.5, devicePixelRatio))
          : density;
    if (renderer.getPixelRatio() !== ratio) renderer.setPixelRatio(ratio);
    renderer.shadowMap.enabled = maps && !!studioShadows;
    scene.traverse((node) => {
      if (node.userData.softShadow && node instanceof THREE.Mesh)
        shadows.add(node.material);
      if (node instanceof THREE.Light && !lights.has(node))
        lights.set(node, node.intensity);
      if (!(node instanceof THREE.Mesh)) return;
      for (const m of Array.isArray(node.material)
        ? node.material
        : [node.material]) {
        if (
          m instanceof THREE.MeshStandardMaterial &&
          !m.transparent &&
          !materials.has(m)
        )
          materials.set(m, [m.metalness, m.roughness]);
      }
    });
    for (const material of shadows) material.colorWrite = !!studioShadows;
    const intensity = Number(studioLight) / 100;
    if (renderer.toneMapping === THREE.NoToneMapping) {
      for (const [light, base] of lights) light.intensity = base * intensity;
    } else renderer.toneMappingExposure = exposure * intensity;
    for (const [m, [metal, rough]] of materials) {
      if (studioMaterial === "matte") {
        m.metalness = metal * 0.15;
        m.roughness = 0.78;
      } else if (studioMaterial === "polished") {
        m.metalness = 0.48 + metal * 0.42;
        m.roughness = 0.16;
      } else if (studioMaterial === "satin") {
        m.metalness = 0.32;
        m.roughness = 0.38;
      } else {
        m.metalness = metal;
        m.roughness = rough;
      }
    }
    return true;
  }
  return { sync, position };
}
