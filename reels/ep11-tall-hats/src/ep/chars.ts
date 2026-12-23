// Original blocky cast: oversized rectangular heads, minimal decal faces with rosy cheeks, colour-blocked
// outfits, block hands (no fingers). Plus the town's living presents (lid on a hinge, a face on the front).
import * as THREE from "three";
import { box, mat, canvasTex, geo, INK, gold } from "./kit";

export type Expr = "neutral" | "smile" | "smug" | "grin" | "suspicious" | "shocked" | "nervous" | "sad" | "angry" | "wink" | "scream" | "sleepy" | "cry" | "happy";
type Mouth = "line" | "smile" | "big" | "smirk" | "o" | "frown" | "wavy" | "talk" | "scream" | "yawn";
const EX: Record<Expr, { brow: [number, number] | null; mouth: Mouth; eye: number; closed?: boolean; wink?: boolean; tears?: boolean; arc?: boolean; sweat?: boolean }> = {
  neutral: { brow: null, mouth: "smile", eye: 1 },
  smile: { brow: null, mouth: "smile", eye: 1 },
  happy: { brow: null, mouth: "big", eye: 1, arc: true },
  grin: { brow: [-6, -2], mouth: "big", eye: 1 },
  smug: { brow: [6, -6], mouth: "smirk", eye: 0.85 },
  suspicious: { brow: [12, -2], mouth: "line", eye: 0.7 },
  shocked: { brow: [-14, -14], mouth: "o", eye: 1.3 },
  scream: { brow: [-16, 4], mouth: "scream", eye: 1.25 },
  nervous: { brow: [-12, 6], mouth: "wavy", eye: 1, sweat: true },
  sad: { brow: [-12, 8], mouth: "frown", eye: 0.95 },
  angry: { brow: [16, -6], mouth: "frown", eye: 0.85 },
  wink: { brow: null, mouth: "smirk", eye: 1, wink: true },
  sleepy: { brow: null, mouth: "yawn", eye: 1, closed: true },
  cry: { brow: [-12, 8], mouth: "wavy", eye: 1, closed: true, tears: true },
};

const faceCache = new Map<string, THREE.Texture>();
/** face decal: transparent background so the head colour shows through; rosy cheeks always on */
export const faceTex = (e: Expr, talk: boolean, blink: boolean, cheeks = "#ff8fb1", ink = INK) => {
  const k = `${e}|${talk}|${blink}|${cheeks}|${ink}`;
  if (faceCache.has(k)) return faceCache.get(k)!;
  const S = 256, p = EX[e];
  const t = canvasTex(S, S, (g) => {
    g.clearRect(0, 0, S, S);
    g.fillStyle = ink; g.strokeStyle = ink; g.lineCap = "round"; g.lineJoin = "round";
    // cheeks
    g.fillStyle = cheeks; g.globalAlpha = 0.75;
    [[58, 158], [198, 158]].forEach(([x, y]) => { g.beginPath(); g.ellipse(x, y, 24, 14, 0, 0, Math.PI * 2); g.fill(); });
    g.globalAlpha = 1; g.fillStyle = ink;
    const eyes = [[88, 116], [168, 116]];
    eyes.forEach(([x, y], i) => {
      const closed = blink || p.closed || (p.wink && i === 1);
      if (closed || p.arc) {
        g.lineWidth = 9; g.beginPath();
        if (p.arc && !closed) { g.moveTo(x - 15, y + 6); g.quadraticCurveTo(x, y - 14, x + 15, y + 6); }
        else { g.moveTo(x - 15, y); g.quadraticCurveTo(x, y + 10, x + 15, y); }
        g.stroke(); return;
      }
      g.beginPath(); g.ellipse(x, y, 11 * p.eye, 17 * p.eye, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#ffffff"; g.beginPath(); g.arc(x - 3, y - 7 * p.eye, 4.5, 0, Math.PI * 2); g.fill(); g.fillStyle = ink;
    });
    if (p.brow) eyes.forEach(([x], i) => {
      const s = i === 0 ? 1 : -1, inner = 80 + p.brow![0], outer = 80 + p.brow![1];
      g.lineWidth = 8; g.beginPath(); g.moveTo(x - 16 * s, outer); g.lineTo(x + 14 * s, inner); g.stroke();
    });
    const my = 170, m: Mouth = talk ? "talk" : p.mouth;
    g.lineWidth = 8;
    if (m === "line") { g.beginPath(); g.moveTo(112, my); g.lineTo(144, my); g.stroke(); }
    if (m === "smile") { g.beginPath(); g.moveTo(108, my - 4); g.quadraticCurveTo(128, my + 14, 148, my - 4); g.stroke(); }
    if (m === "smirk") { g.beginPath(); g.moveTo(108, my + 2); g.quadraticCurveTo(136, my + 10, 152, my - 10); g.stroke(); }
    if (m === "frown") { g.beginPath(); g.moveTo(108, my + 8); g.quadraticCurveTo(128, my - 8, 148, my + 8); g.stroke(); }
    if (m === "wavy") { g.beginPath(); g.moveTo(104, my); g.bezierCurveTo(114, my - 9, 120, my + 9, 128, my); g.bezierCurveTo(136, my - 9, 142, my + 9, 152, my); g.stroke(); }
    if (m === "big" || m === "talk") {
      g.beginPath();
      if (m === "big") { g.moveTo(104, my - 8); g.lineTo(152, my - 8); g.quadraticCurveTo(150, my + 22, 128, my + 23); g.quadraticCurveTo(106, my + 22, 104, my - 8); }
      else g.ellipse(128, my + 2, 14, 12, 0, 0, Math.PI * 2);
      g.fill(); g.fillStyle = "#ff6b86"; g.beginPath(); g.ellipse(128, my + 12, 9, 5, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = ink;
    }
    if (m === "o") { g.beginPath(); g.ellipse(128, my + 4, 12, 16, 0, 0, Math.PI * 2); g.fill(); }
    if (m === "yawn") { g.beginPath(); g.ellipse(128, my + 6, 16, 22, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = "#ff6b86"; g.beginPath(); g.ellipse(128, my + 18, 10, 6, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = ink; }
    if (m === "scream") { g.beginPath(); g.moveTo(100, my - 10); g.lineTo(156, my - 10); g.lineTo(146, my + 30); g.lineTo(110, my + 30); g.closePath(); g.fill(); g.fillStyle = "#ff6b86"; g.fillRect(114, my + 16, 28, 10); g.fillStyle = ink; }
    if (p.tears) { g.fillStyle = "#7cc7ff"; [[78, 140], [178, 140]].forEach(([x, y]) => { g.beginPath(); g.ellipse(x, y + 18, 8, 22, 0, 0, Math.PI * 2); g.fill(); }); g.fillStyle = ink; }
    if (p.sweat) { g.fillStyle = "#7cc7ff"; g.beginPath(); g.moveTo(214, 58); g.quadraticCurveTo(230, 90, 214, 96); g.quadraticCurveTo(198, 90, 214, 58); g.fill(); g.fillStyle = ink; }
  });
  faceCache.set(k, t);
  return t;
};

export type Look = {
  skin: string; shirt: string; pants: string; hair: string; shoes?: string;
  hairStyle?: "short" | "pigtails" | "bald" | "bun"; apron?: string; sash?: string; glasses?: boolean; beard?: string;
  topHat?: string; bow?: string; collar?: string; stripe?: string;
};
// proportions: oversized rectangular head on a short blocky body
export const HEAD = { w: 2.1, h: 1.8, d: 1.7 };
export const BODY = { legH: 1.5, torsoH: 1.7, torsoW: 1.9 };

export class Char {
  root = new THREE.Group();
  hips = new THREE.Group();
  head = new THREE.Group();
  lid = new THREE.Group(); // top of the head (hair); hinged at the back so it can open
  armL = new THREE.Group(); armR = new THREE.Group();
  legL = new THREE.Group(); legR = new THREE.Group();
  face: THREE.Mesh;
  faceMat: THREE.MeshBasicMaterial;
  prop = new THREE.Group();
  look: Look;
  constructor(look: Look) {
    this.look = look;
    const L = look, lh = BODY.legH, th = BODY.torsoH, tw = BODY.torsoW;
    this.root.add(this.hips);
    for (const [g, x] of [[this.legL, -0.47], [this.legR, 0.47]] as const) {
      g.position.set(x, lh, 0); this.hips.add(g);
      box(g, 0.9, lh - 0.3, 0.95, L.pants, 0, -(lh - 0.3) / 2, 0);
      box(g, 0.92, 0.3, 1.05, L.shoes ?? "#ffffff", 0, -lh + 0.15, 0.04);
    }
    box(this.hips, tw, th, 1.0, L.shirt, 0, lh + th / 2, 0);
    if (L.stripe) box(this.hips, tw + 0.02, 0.32, 1.02, L.stripe, 0, lh + th * 0.55, 0, false);
    if (L.apron) box(this.hips, 1.4, 1.5, 0.06, L.apron, 0, lh + 0.7, 0.52, false);
    if (L.collar) box(this.hips, 1.2, 0.25, 1.06, L.collar, 0, lh + th - 0.1, 0, false);
    if (L.sash) { const s = box(this.hips, 0.4, 2.3, 1.06, L.sash, 0, lh + th / 2, 0, false); s.rotation.z = 0.72; }
    const ay = lh + th - 0.15;
    for (const [g, x] of [[this.armL, -(tw / 2 + 0.42)], [this.armR, tw / 2 + 0.42]] as const) {
      g.position.set(x, ay, 0); this.hips.add(g);
      box(g, 0.8, 1.25, 0.85, L.shirt, 0, -0.62, 0);
      box(g, 0.74, 0.42, 0.78, L.skin, 0, -1.43, 0); // mitten-block hands, no fingers
    }
    this.armR.add(this.prop); this.prop.position.set(0, -1.6, 0.4);
    // head (face on +z)
    this.head.position.set(0, lh + th, 0); this.hips.add(this.head);
    const H = HEAD;
    box(this.head, H.w, H.h, H.d, L.skin, 0, H.h / 2 + 0.02, 0);
    box(this.head, 0.7, 0.14, 0.6, L.skin, 0, 0.0, 0, false); // neck seam
    this.faceMat = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false });
    this.face = new THREE.Mesh(new THREE.PlaneGeometry(H.w * 0.92, H.w * 0.92), this.faceMat);
    this.face.position.set(0, H.h * 0.5, H.d / 2 + 0.012);
    this.head.add(this.face);
    // lid = hair cap, hinged at the back-top edge
    this.lid.position.set(0, H.h + 0.02, -H.d / 2);
    this.head.add(this.lid);
    const hs = L.hairStyle ?? "short";
    if (hs !== "bald") {
      box(this.lid, H.w + 0.1, 0.34, H.d + 0.1, L.hair, 0, 0.12, H.d / 2);
      box(this.head, H.w + 0.1, 1.0, 0.24, L.hair, 0, H.h - 0.4, -H.d / 2 - 0.03);
      box(this.head, 0.22, 0.7, H.d * 0.7, L.hair, -H.w / 2 - 0.06, H.h - 0.3, -0.2);
      box(this.head, 0.22, 0.7, H.d * 0.7, L.hair, H.w / 2 + 0.06, H.h - 0.3, -0.2);
      box(this.lid, H.w * 0.9, 0.2, 0.3, L.hair, -0.15, -0.05, H.d - 0.08); // fringe
    } else {
      // bald on top, white tufts on the sides
      box(this.head, 0.26, 0.6, 0.9, L.hair, -H.w / 2 - 0.08, H.h * 0.62, -0.1);
      box(this.head, 0.26, 0.6, 0.9, L.hair, H.w / 2 + 0.08, H.h * 0.62, -0.1);
    }
    if (hs === "pigtails") {
      for (const s of [-1, 1]) { const p = box(this.head, 0.5, 0.9, 0.5, L.hair, s * (H.w / 2 + 0.35), H.h * 0.55, -0.2); p.rotation.z = s * 0.35; }
    }
    if (hs === "bun") box(this.lid, 0.8, 0.6, 0.8, L.hair, 0, 0.55, H.d / 2 - 0.2);
    if (L.glasses) {
      for (const s of [-1, 1]) {
        const r = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.045, 8, 20), mat("#3a3550"));
        r.position.set(s * 0.34, H.h * 0.53, H.d / 2 + 0.05); this.head.add(r);
      }
      box(this.head, 0.2, 0.05, 0.05, "#3a3550", 0, H.h * 0.55, H.d / 2 + 0.05, false);
    }
    if (L.beard) box(this.head, H.w * 0.7, 0.5, 0.2, L.beard, 0, 0.25, H.d / 2 + 0.05);
    if (L.topHat) {
      box(this.lid, 1.9, 0.12, 1.6, L.topHat, 0, 0.36, H.d / 2);
      box(this.lid, 1.3, 1.2, 1.1, L.topHat, 0, 0.98, H.d / 2);
      box(this.lid, 1.32, 0.24, 1.12, "#ff8fb1", 0, 0.52, H.d / 2, false);
    }
    if (L.bow) {
      // the bow that never comes off (planted detail): two loops + knot on top of the hair
      const b = new THREE.Group(); b.position.set(0.35, 0.5, H.d * 0.75); b.scale.setScalar(1.35); b.rotation.z = -0.2; this.lid.add(b);
      const l1 = box(b, 0.75, 0.5, 0.36, L.bow, -0.42, 0.18, 0); l1.rotation.z = 0.35;
      const l2 = box(b, 0.75, 0.5, 0.36, L.bow, 0.42, 0.18, 0); l2.rotation.z = -0.35;
      box(b, 0.32, 0.34, 0.4, L.bow, 0, 0.12, 0);
      const t1 = box(b, 0.18, 0.5, 0.12, L.bow, -0.2, -0.05, 0.22, false); t1.rotation.z = -0.4;
      const t2 = box(b, 0.18, 0.5, 0.12, L.bow, 0.2, -0.05, 0.22, false); t2.rotation.z = 0.4;
    }
  }
  setFace(e: Expr, talk = false, blink = false) {
    const t = faceTex(e, talk, blink);
    if (this.faceMat.map !== t) { this.faceMat.map = t; this.faceMat.needsUpdate = true; }
  }
  headTop() { return this.head.localToWorld(new THREE.Vector3(0, HEAD.h + 1.2, 0)); }
}

/** a living present: box + ribbon + hinged lid + face decal + contents that rise when it opens */
export class Present {
  root = new THREE.Group();
  body = new THREE.Group();
  lid = new THREE.Group();
  contents = new THREE.Group();
  faceMat: THREE.MeshBasicMaterial;
  inside!: THREE.Mesh;
  w: number; h: number; d: number;
  constructor(public color: string, public ribbon: string, s = 1.6, h?: number) {
    const w = s, d = s * 0.95; h = h ?? s * 0.85;
    this.w = w; this.h = h; this.d = d;
    this.root.add(this.body);
    box(this.body, w, h, d, color, 0, h / 2, 0);
    // Ribbons stand clear of the box faces (0.04) and stop just under its top face, so no two surfaces are ever
    // coplanar: coplanar faces z-fight and flicker (the "glitching box tops" of the first render).
    const rh = h - 0.006, ry = rh / 2;
    box(this.body, w * 0.18, rh, d + 0.08, ribbon, 0, ry, 0, false);
    box(this.body, w + 0.08, rh, d * 0.18, ribbon, 0, ry, 0, false);
    // inside (dark), raised clear of the top face; hidden while the lid is shut
    this.inside = box(this.body, w * 0.84, 0.02, d * 0.84, "#7a5a8a", 0, h + 0.014, 0, false);
    this.lid.position.set(0, h, -d / 2); this.body.add(this.lid);
    box(this.lid, w + 0.16, 0.3, d + 0.16, color, 0, 0.15, d / 2);
    box(this.lid, w * 0.19, 0.36, d + 0.24, ribbon, 0, 0.15, d / 2, false);
    box(this.lid, w + 0.24, 0.36, d * 0.19, ribbon, 0, 0.15, d / 2, false);
    const b1 = box(this.lid, w * 0.36, w * 0.22, 0.2, ribbon, -w * 0.18, 0.45, d / 2); b1.rotation.z = 0.4;
    const b2 = box(this.lid, w * 0.36, w * 0.22, 0.2, ribbon, w * 0.18, 0.45, d / 2); b2.rotation.z = -0.4;
    this.faceMat = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false });
    const fp = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.95, w * 0.95), this.faceMat);
    fp.position.set(0, h * 0.5, d / 2 + 0.07); this.body.add(fp);
    this.contents.position.set(0, h * 0.6, 0); this.body.add(this.contents);
  }
  /** open 0..1 (lid swings back), content rise 0..1 */
  pose(open: number, rise: number, e: Expr, talk = false, blink = false) {
    this.lid.rotation.x = -open * 2.0;
    this.inside.visible = open > 0.02;
    this.contents.visible = rise > 0.01;
    this.contents.position.y = this.h * 0.4 + rise * (this.h * 0.75 + 0.5);
    const t = faceTex(e, talk, blink, "#ff7aa8", INK);
    if (this.faceMat.map !== t) { this.faceMat.map = t; this.faceMat.needsUpdate = true; }
  }
  top() { return this.root.localToWorld(new THREE.Vector3(0, this.h + 1.6, 0)); }
}

// ---- props (gift contents) ----
export const socks = () => {
  const g = new THREE.Group();
  for (const s of [-1, 1]) {
    const k = new THREE.Group(); k.position.x = s * 0.32; k.rotation.z = s * 0.12; g.add(k);
    box(k, 0.42, 1.0, 0.42, "#9b8f86", 0, 0.2, 0); box(k, 0.42, 0.36, 0.75, "#9b8f86", 0, -0.42, 0.17); box(k, 0.44, 0.2, 0.44, "#c9beb4", 0, 0.64, 0);
  }
  return g;
};
export const statue = () => {
  const g = new THREE.Group(); g.scale.setScalar(0.42);
  box(g, 2.4, 0.4, 2.0, "#e0b23a", 0, 0.2, 0);
  for (const x of [-0.45, 0.45]) box(g, 0.85, 1.4, 0.9, gold, x, 1.1, 0);
  box(g, 1.9, 1.7, 1.0, gold, 0, 2.6, 0);
  box(g, 0.8, 1.5, 0.8, gold, -1.35, 2.9, 0); const a = box(g, 0.8, 1.5, 0.8, gold, 1.35, 3.5, 0); a.rotation.z = 2.6;
  box(g, 2.1, 1.8, 1.7, gold, 0, 4.4, 0); box(g, 1.3, 1.2, 1.1, gold, 0, 5.9, 0);
  return g;
};
export const fruitcake = () => {
  const g = new THREE.Group();
  box(g, 1.3, 0.6, 0.75, "#7a4a2c", 0, 0, 0);
  const r = [[-0.4, 0.31, 0.1, "#ff4d6d"], [0.1, 0.31, -0.2, "#5fd35f"], [0.35, 0.31, 0.2, "#ff4d6d"], [-0.1, 0.31, 0.25, "#ffd23f"], [0.5, 0.31, -0.1, "#5fd35f"]] as const;
  r.forEach(([x, y, z, c]) => box(g, 0.16, 0.06, 0.16, c, x, y, z, false));
  return g;
};
export const mitten = () => {
  const g = new THREE.Group();
  box(g, 0.75, 1.0, 0.35, "#8e8f99", 0, 0.1, 0); box(g, 0.3, 0.45, 0.3, "#8e8f99", 0.48, 0.05, 0);
  box(g, 0.8, 0.26, 0.4, "#b5b6c0", 0, -0.5, 0); box(g, 0.18, 0.18, 0.05, "#5e5f6a", -0.15, 0.3, 0.2, false); // patch hole
  return g;
};
export const potato = () => {
  const g = new THREE.Group();
  const m = new THREE.Mesh(new THREE.DodecahedronGeometry(0.5, 0), mat("#c9955a")); m.scale.set(1.3, 0.8, 0.85); m.castShadow = true; g.add(m);
  return g;
};
export const rock = () => {
  const g = new THREE.Group();
  const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.5, 0), mat("#8d8f9c")); m.scale.set(1.15, 0.85, 1); m.castShadow = true; g.add(m);
  return g;
};
export const rocket = () => {
  const g = new THREE.Group();
  box(g, 0.5, 1.2, 0.5, "#ffffff", 0, 0.2, 0); const n = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.5, 4), mat("#ff5a6e")); n.position.y = 1.05; n.rotation.y = Math.PI / 4; g.add(n);
  for (const s of [-1, 1]) box(g, 0.25, 0.45, 0.4, "#ff5a6e", s * 0.35, -0.25, 0);
  box(g, 0.2, 0.2, 0.05, "#7cc7ff", 0, 0.45, 0.26, false);
  return g;
};
export const geoKeep = geo;

// ---- snowmen (episode 2): blocky snowballs, oversized rectangular head with a decal face, carrot nose,
// stick arms. Accessories copy whoever built it.
export type SnowLook = { scarf?: string; scarf2?: string; topHat?: string; band?: string; sash?: string; glasses?: boolean; beard?: boolean;
  bun?: string; apron?: boolean; chef?: boolean; pigtails?: string; bow?: string; hat?: string };
export class Snowman {
  root = new THREE.Group();
  hips = new THREE.Group();   // whole body (bob / hop / lean)
  head = new THREE.Group();
  armL = new THREE.Group(); armR = new THREE.Group();
  faceMat: THREE.MeshBasicMaterial;
  scarf = new THREE.Group();
  prop = new THREE.Group();   // held at the end of the right stick arm
  carrot: THREE.Mesh;
  constructor(public look: SnowLook) {
    const L = look, snow = "#fbfbff";
    this.root.add(this.hips);
    box(this.hips, 2.5, 2.0, 2.3, snow, 0, 1.0, 0);
    box(this.hips, 1.9, 1.6, 1.8, snow, 0, 2.8, 0);
    [3.3, 2.75, 2.2].forEach((y) => box(this.hips, 0.22, 0.22, 0.12, "#2a2440", 0, y, 0.92, false)); // coal buttons
    for (const [g, x, s] of [[this.armL, -0.95, -1], [this.armR, 0.95, 1]] as const) {
      g.position.set(x, 3.2, 0); this.hips.add(g);
      const st = box(g, 1.7, 0.16, 0.16, "#8a5a3a", s * 0.85, 0, 0); st.castShadow = true;
      const tw = box(g, 0.5, 0.12, 0.12, "#8a5a3a", s * 1.55, 0.18, 0, false); tw.rotation.z = s * 0.7;
    }
    this.armR.add(this.prop); this.prop.position.set(1.75, 0.1, 0.2);
    this.head.position.set(0, 3.6, 0); this.hips.add(this.head);
    box(this.head, 2.0, 1.7, 1.7, snow, 0, 0.85, 0);
    this.faceMat = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false });
    const fp = new THREE.Mesh(new THREE.PlaneGeometry(1.84, 1.84), this.faceMat); fp.position.set(0, 0.85, 0.87); this.head.add(fp);
    this.carrot = box(this.head, 0.26, 0.26, 0.7, "#ff8a2a", 0, 0.68, 1.15, false);
    // scarf at the neck
    this.hips.add(this.scarf); this.scarf.visible = !!L.scarf;
    if (L.scarf) {
      box(this.scarf, 2.05, 0.38, 1.95, L.scarf, 0, 3.55, 0);
      box(this.scarf, 0.45, 1.1, 0.16, L.scarf2 ?? L.scarf, 0.55, 2.95, 1.0, false);
    }
    if (L.topHat) { box(this.head, 1.8, 0.12, 1.6, L.topHat, 0, 1.76, 0); box(this.head, 1.2, 1.2, 1.1, L.topHat, 0, 2.4, 0); box(this.head, 1.22, 0.24, 1.12, L.band ?? "#ff8fb1", 0, 1.95, 0, false); }
    if (L.hat) { box(this.head, 1.9, 0.5, 1.7, L.hat, 0, 1.95, 0); box(this.head, 0.5, 0.5, 0.5, "#ffffff", 0, 2.4, 0); }
    if (L.sash) { const s = box(this.hips, 0.4, 2.2, 1.9, L.sash, 0, 2.8, 0.02, false); s.rotation.z = 0.7; }
    if (L.glasses) {
      for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.05, 8, 20), mat("#3a3550")); r.position.set(s * 0.36, 1.0, 0.9); this.head.add(r); }
    }
    if (L.beard) box(this.head, 1.4, 0.55, 0.25, "#ffffff", 0, 0.3, 0.92);
    if (L.bun) box(this.head, 0.8, 0.6, 0.8, L.bun, 0, 1.95, -0.2);
    if (L.apron) box(this.hips, 1.3, 1.3, 0.06, "#ffffff", 0, 2.7, 0.93, false);
    if (L.chef) { box(this.head, 1.5, 0.25, 1.4, "#ffffff", 0, 1.8, 0); box(this.head, 1.3, 1.0, 1.2, "#ffffff", 0, 2.4, 0); box(this.head, 1.5, 0.4, 1.4, "#ffffff", 0, 3.0, 0); }
    if (L.pigtails) {
      box(this.head, 2.06, 0.3, 1.76, L.pigtails, 0, 1.75, 0);
      for (const s of [-1, 1]) { const p = box(this.head, 0.5, 0.9, 0.5, L.pigtails, s * 1.3, 1.1, -0.2); p.rotation.z = s * 0.35; }
    }
    if (L.bow) {
      const b = new THREE.Group(); b.position.set(0.35, 1.95, 0.35); b.scale.setScalar(1.35); b.rotation.z = -0.2; this.head.add(b);
      const l1 = box(b, 0.75, 0.5, 0.36, L.bow, -0.42, 0.18, 0); l1.rotation.z = 0.35;
      const l2 = box(b, 0.75, 0.5, 0.36, L.bow, 0.42, 0.18, 0); l2.rotation.z = -0.35;
      box(b, 0.32, 0.34, 0.4, L.bow, 0, 0.12, 0);
    }
  }
  setFace(e: Expr, talk = false, blink = false) {
    const t = faceTex(e, talk, blink, "#ffb3c8", "#2a2440");
    if (this.faceMat.map !== t) { this.faceMat.map = t; this.faceMat.needsUpdate = true; }
  }
  headTop() { return this.head.localToWorld(new THREE.Vector3(0, 2.6, 0)); }
  rest() { this.hips.position.set(0, 0, 0); this.hips.rotation.set(0, 0, 0); this.head.rotation.set(0, 0, 0); this.armL.rotation.set(0, 0, 0); this.armR.rotation.set(0, 0, 0); }
}
export const snowStatue = () => {
  const g = new THREE.Group(); g.scale.setScalar(0.5);
  box(g, 2.6, 0.5, 2.4, "#e0b23a", 0, 0.25, 0);
  box(g, 2.4, 2.0, 2.2, gold, 0, 1.5, 0); box(g, 1.8, 1.6, 1.7, gold, 0, 3.3, 0); box(g, 1.9, 1.6, 1.6, gold, 0, 4.9, 0);
  box(g, 1.2, 1.1, 1.0, gold, 0, 6.3, 0); box(g, 1.7, 0.12, 1.5, gold, 0, 5.75, 0);
  return g;
};
