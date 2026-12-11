"use client";

import * as THREE from "three";
import { packImages } from "./art";

/*
 * The 3D stage behind the home page: one fixed, transparent WebGL canvas
 * showing the real product photos (front and back) as thin cards in 3D.
 * The camera is set so 1 world unit = 1 CSS pixel at z = 0, which lets the
 * page place products with plain screen coordinates:
 *   state = { x, y, h, rz, ry, rx, z, op, shadow }
 *   x, y: centre of the product in viewport px (from top left)
 *   h: product height in px, rotations in degrees (Euler order ZYX)
 */

function shadowTexture() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 64;
  const ctx = c.getContext("2d");
  const g = ctx.createRadialGradient(128, 32, 4, 128, 32, 128);
  g.addColorStop(0, "rgba(30,20,0,.6)");
  g.addColorStop(0.45, "rgba(30,20,0,.22)");
  g.addColorStop(1, "rgba(30,20,0,0)");
  ctx.setTransform(1, 0, 0, 0.25, 0, 24);
  ctx.fillStyle = g;
  ctx.fillRect(0, -100, 256, 300);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const DEG = Math.PI / 180;

/**
 * @param canvas the <canvas> element
 * @param keys   product keys
 * @param copies how many copies of each product the pool holds
 */
export async function createStage(canvas, keys, copies = 2) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 10, 20000);
  let vw = 1, vh = 1;
  function resize() {
    vw = window.innerWidth;
    vh = window.innerHeight;
    const D = Math.min(2200, Math.max(1000, 1500 * Math.min(vw / 1440, vh / 900)));
    camera.fov = (2 * Math.atan(vh / 2 / D)) / DEG;
    camera.aspect = vw / vh;
    camera.position.set(0, 0, D);
    camera.near = D * 0.05;
    camera.far = D * 4;
    camera.updateProjectionMatrix();
    renderer.setSize(vw, vh, false);
  }
  resize();

  const shadowGeo = new THREE.PlaneGeometry(1, 1);
  const shadowTex = shadowTexture();

  const sets = await Promise.all(keys.map((k) => packImages(k)));
  const tex = (img) => {
    const t = new THREE.Texture(img);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    t.needsUpdate = true;
    return t;
  };
  // one plane per side, each with the width of its own photo (height = 1)
  const sides = sets.map(({ front, back }) => ({
    front: { map: tex(front), geo: new THREE.PlaneGeometry(front.width / front.height, 1) },
    back: { map: tex(back), geo: new THREE.PlaneGeometry(back.width / back.height, 1) },
  }));

  // photos are already lit, so they are shown as they are (no extra lighting)
  const mat = (map) =>
    new THREE.MeshBasicMaterial({ map, transparent: true, alphaTest: 0.02, toneMapped: false, side: THREE.FrontSide });

  const packs = [];
  keys.forEach((k, ki) => {
    for (let c = 0; c < copies; c++) {
      const outer = new THREE.Group();
      const inner = new THREE.Group();
      inner.rotation.order = "ZYX";
      const s = sides[ki];
      const front = new THREE.Mesh(s.front.geo, mat(s.front.map));
      const back = new THREE.Mesh(s.back.geo, mat(s.back.map));
      back.rotation.y = Math.PI;
      back.position.z = -0.002;
      inner.add(front, back);
      outer.add(inner);
      const shadow = new THREE.Mesh(
        shadowGeo,
        new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0, toneMapped: false })
      );
      shadow.renderOrder = -1;
      scene.add(outer, shadow);
      packs.push({ key: k, aspect: sets[ki].front.width / sets[ki].front.height, outer, inner, mats: [front.material, back.material], shadow, state: { op: 0 } });
    }
  });

  function apply(p) {
    const s = p.state;
    const op = s.op ?? 0;
    p.outer.visible = op > 0.004;
    p.shadow.visible = p.outer.visible && (s.shadow ?? 0) > 0.004;
    if (!p.outer.visible) return;
    const h = s.h || 300;
    p.outer.position.set(s.x - vw / 2, vh / 2 - s.y, s.z || 0);
    p.outer.scale.setScalar(h);
    p.inner.rotation.set((s.rx || 0) * DEG, (s.ry || 0) * DEG, (s.rz || 0) * DEG);
    p.mats.forEach((m) => (m.opacity = op));
    // soft contact shadow just under the product
    p.shadow.position.set(s.x - vw / 2, vh / 2 - s.y - h * 0.5, (s.z || 0) - h * 0.2);
    p.shadow.scale.set(h * 0.75, h * 0.16, 1);
    p.shadow.material.opacity = op * (s.shadow ?? 0);
  }

  function render() {
    packs.forEach(apply);
    renderer.render(scene, camera);
  }

  function dispose() {
    shadowGeo.dispose();
    shadowTex.dispose();
    sides.forEach((s) => {
      [s.front, s.back].forEach((x) => {
        x.map.dispose();
        x.geo.dispose();
      });
    });
    packs.forEach((p) => {
      p.mats.forEach((m) => m.dispose());
      p.shadow.material.dispose();
    });
    renderer.dispose();
  }

  return { packs, render, resize, dispose, size: () => ({ vw, vh }) };
}
