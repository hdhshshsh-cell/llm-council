// Shared building blocks for the pastel blocky look: soft (Lambert) materials, no ink outlines, canvas textures,
// camera-facing stickers. Style lock: bright saturated pastels, soft shadows, minimal decal faces.
import * as THREE from "three";

export const INK = "#1b1530";

const matCache = new Map<string, THREE.Material>();
export const mat = (color: string, emissive = 0) => {
  const k = color + "|" + emissive;
  if (!matCache.has(k)) {
    const m = new THREE.MeshLambertMaterial({ color });
    if (emissive) { m.emissive = new THREE.Color(color); m.emissiveIntensity = emissive; }
    matCache.set(k, m);
  }
  return matCache.get(k)!;
};
export const gold = new THREE.MeshStandardMaterial({ color: "#ffc93c", metalness: 0.55, roughness: 0.32, emissive: "#6b4a00", emissiveIntensity: 0.25 });

const boxGeo = new Map<string, THREE.BoxGeometry>();
export const geo = (w: number, h: number, d: number) => {
  const k = `${w}|${h}|${d}`;
  if (!boxGeo.has(k)) boxGeo.set(k, new THREE.BoxGeometry(w, h, d));
  return boxGeo.get(k)!;
};

export const box = (parent: THREE.Object3D, w: number, h: number, d: number, color: string | THREE.Material | THREE.Material[],
  x = 0, y = 0, z = 0, shadow = true) => {
  const m = new THREE.Mesh(geo(w, h, d), (typeof color === "string" ? mat(color) : color) as THREE.Material);
  m.position.set(x, y, z);
  m.castShadow = shadow; m.receiveShadow = true;
  parent.add(m);
  return m;
};

export const canvasTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const g = c.getContext("2d")!;
  draw(g);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
};

/** flat sign (unlit face so it stays bright at night) */
export const sign = (parent: THREE.Object3D, text: string, bg: string, fg: string, w: number, h: number,
  x: number, y: number, z: number, ry = 0, font = 92) => {
  const W = 512, H = Math.round((512 * h) / w);
  const tex = canvasTex(W, H, (g) => {
    g.fillStyle = bg; g.fillRect(0, 0, W, H); // square corners: a transparent corner renders black
    g.strokeStyle = "#ffffff"; g.lineWidth = 12; g.beginPath(); g.roundRect(10, 10, W - 20, H - 20, 22); g.stroke();
    g.fillStyle = fg; g.font = `900 ${font}px "Inter", "DejaVu Sans", Arial, sans-serif`;
    const tw = g.measureText(text).width;
    if (tw > W - 56) g.font = `900 ${Math.floor((font * (W - 56)) / tw)}px "Inter", "DejaVu Sans", Arial, sans-serif`;
    g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, W / 2, H / 2 + 4);
  });
  const side = mat(bg);
  const m = new THREE.Mesh(geo(w, h, 0.18), [side, side, side, side, new THREE.MeshBasicMaterial({ map: tex }), side]);
  m.position.set(x, y, z); m.rotation.y = ry;
  parent.add(m);
  return m;
};

/** comic sticker: camera-facing sprite drawn on top, pops in (0.6 -> 1.15 -> 1) */
export type Sticker = { sprite: THREE.Sprite; at: number; dur: number; size: number; follow?: () => THREE.Vector3 };
export const makeSticker = (text: string, fill: string, size: number, at: number, dur: number, pos: THREE.Vector3 | (() => THREE.Vector3)): Sticker => {
  const W = 512, H = 256;
  const tex = canvasTex(W, H, (g) => {
    let fs = text.length > 4 ? 118 : 160;
    g.font = `900 ${fs}px "Inter", "DejaVu Sans", Arial, sans-serif`;
    const tw = g.measureText(text).width;
    if (tw > W - 60) { fs = Math.floor((fs * (W - 60)) / tw); g.font = `900 ${fs}px "Inter", "DejaVu Sans", Arial, sans-serif`; }
    g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round";
    g.fillStyle = INK; g.fillText(text, W / 2 + 8, H / 2 + 12);
    g.strokeStyle = INK; g.lineWidth = 26; g.strokeText(text, W / 2, H / 2);
    g.fillStyle = fill; g.fillText(text, W / 2, H / 2);
  });
  const sm = new THREE.SpriteMaterial({ map: tex, depthTest: false, depthWrite: false, transparent: true });
  const s = new THREE.Sprite(sm);
  s.renderOrder = 999;
  if (typeof pos !== "function") s.position.copy(pos);
  return { sprite: s, at, dur, size, follow: typeof pos === "function" ? pos : undefined };
};
export const poseSticker = (s: Sticker, f: number) => {
  const t = f - s.at;
  const on = t >= 0 && t < s.dur;
  s.sprite.visible = on;
  if (!on) return;
  if (s.follow) s.sprite.position.copy(s.follow());
  const pop = t < 3 ? 0.6 + (0.55 * t) / 3 : t < 6 ? 1.15 - (0.15 * (t - 3)) / 3 : 1;
  const out = s.dur - t < 4 ? (s.dur - t) / 4 : 1;
  const k = s.size * pop * out;
  s.sprite.scale.set(k * 2, k, 1);
  s.sprite.position.y += Math.sin(t * 0.25) * 0.02 * s.size;
};

export const rng = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};
export const smooth = (x: number) => { const t = Math.min(1, Math.max(0, x)); return t * t * t * (t * (t * 6 - 15) + 10); };
export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
/** easeOutBack 0..1 over n frames */
export const popIn = (t: number, n = 8) => { if (t <= 0) return 0; if (t >= n) return 1; const x = t / n - 1, c1 = 2.2, c3 = c1 + 1; return 1 + c3 * x * x * x + c1 * x * x; };
