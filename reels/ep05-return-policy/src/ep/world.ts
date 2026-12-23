// Episode 5: the pastel street plus the BROTHER RETURNS store. Every scene has its own lot along x, so nothing can block another.
import * as THREE from "three";
import { box, mat, sign, rng, canvasTex } from "./kit";
import { Char, Look, HEAD } from "./chars";

export const SKY_TOP = "#58b4ff", SKY_HOR = "#ffe3ef";
/** lot centres (x) */
export const LOT = { store: 0, dot: 45, mayor: 90, plum: 135, hero: 180, desk: 300, shelf: 380 };

const sky = () => {
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color(SKY_TOP) }, hor: { value: new THREE.Color(SKY_HOR) } },
    vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }",
    fragmentShader: "uniform vec3 top; uniform vec3 hor; varying vec3 vP; void main(){ float h = clamp(vP.y*1.5+0.05,0.0,1.0); gl_FragColor = vec4(mix(hor, top, pow(h,0.7)),1.0); }",
  });
  const s = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 16), m); s.renderOrder = -10; s.frustumCulled = false;
  return s;
};

const gable = (w: number, d: number, rise: number, color: string) => {
  const sh = new THREE.Shape(); sh.moveTo(-w / 2, 0); sh.lineTo(w / 2, 0); sh.lineTo(0, rise); sh.closePath();
  const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false }), mat(color));
  m.position.z = -d / 2; m.castShadow = true; m.receiveShadow = true;
  return m;
};
const windowAt = (g: THREE.Object3D, x: number, y: number, z: number) => {
  box(g, 2.3, 2.5, 0.2, "#ffffff", x, y, z, false);
  box(g, 1.8, 2.0, 0.2, "#a5e6ff", x, y, z + 0.08, false);
  box(g, 0.18, 2.0, 0.2, "#ffffff", x, y, z + 0.13, false); box(g, 1.8, 0.18, 0.2, "#ffffff", x, y, z + 0.14, false);
};
const doorAt = (g: THREE.Object3D, y0: number, z: number, color: string) => {
  box(g, 3.4, 5.9, 0.2, "#ffffff", 0, y0 + 2.95, z, false);
  box(g, 2.8, 5.5, 0.2, color, 0, y0 + 2.75, z + 0.08, false);
  box(g, 0.3, 0.3, 0.2, "#ffd23f", 0.95, y0 + 2.7, z + 0.22, false);
};

/** a real two-storey house. Origin = middle of the front step, so it shrinks towards the street. */
export class House {
  root = new THREE.Group(); upper = new THREE.Group(); roof = new THREE.Group();
  private lh = 6.4; private uh = 5;
  constructor(wall: string, roof: string, door: string, public w = 10, d = 7) {
    const L = this.lh, U = this.uh, z = -d / 2;
    box(this.root, w, L, d, wall, 0, L / 2, z);
    box(this.root, w + 0.3, 0.4, d + 0.3, "#ffffff", 0, L, z, false);
    doorAt(this.root, 0, 0.05, door);
    for (const s of [-1, 1]) windowAt(this.root, s * (w / 2 - 1.65), 3.6, 0.05);
    this.upper.position.y = L; this.root.add(this.upper);
    box(this.upper, w, U, d, wall, 0, U / 2, z);
    for (let x = -w / 2 + 2.2; x <= w / 2 - 2.1; x += (w - 4.4) / Math.max(1, Math.round((w - 4.4) / 4))) windowAt(this.upper, x, U / 2 + 0.2, 0.05);
    const g = gable(w + 1.2, d + 1, 4, roof); g.position.z += z; this.roof.add(g);
    box(this.roof, 1.3, 3, 1.3, "#ff9d8a", w * 0.27, 2.6, z - 1);
    this.root.add(this.roof); this.pose(1, 1);
  }
  /** s: whole house scale. up: 1 = upstairs there, 0 = upstairs gone */
  pose(s: number, up = 1) {
    this.root.scale.setScalar(Math.max(0.001, s)); this.root.visible = s > 0.002;
    this.upper.visible = up > 0.02; this.upper.scale.y = Math.max(0.02, up); this.roof.position.y = this.lh + this.uh * up;
  }
}

const tree = (R: THREE.Object3D, x: number, z: number, s = 1, c = "#4fd08c") => {
  box(R, 0.9 * s, 3 * s, 0.9 * s, "#b98058", x, 1.5 * s, z);
  box(R, 4 * s, 3.4 * s, 4 * s, c, x, 4.4 * s, z); box(R, 2.8 * s, 1.8 * s, 2.8 * s, c, x, 6.9 * s, z);
};

/** a toaster with two slices */
export const makeToaster = (R: THREE.Object3D, c = "#ff8fb1") => {
  const g = new THREE.Group(), toast = new THREE.Group();
  box(g, 1.7, 1.15, 1.05, c, 0, 0.6, 0); box(g, 1.74, 0.16, 1.09, "#ffffff", 0, 0.1, 0, false); box(g, 0.14, 0.4, 0.24, "#3a3550", 0.93, 0.7, 0, false);
  for (const z of [-0.24, 0.24]) box(toast, 1.1, 0.9, 0.2, "#e8a860", 0, 0.98, z);
  g.add(toast); R.add(g); return { g, toast };
};
type Toaster = ReturnType<typeof makeToaster>;

/** the receipt that settles it: the hero's face, and a name */
const receiptTex = () => canvasTex(600, 900, (g) => {
  const F = '"Inter", "DejaVu Sans", Arial, sans-serif', T = (t: string, x: number, y: number, px: number, c = "#2a2440") => { g.fillStyle = c; g.font = `900 ${px}px ${F}`; g.fillText(t, x, y); };
  g.fillStyle = "#fffdf4"; g.fillRect(0, 0, 600, 900); g.textAlign = "center"; T("RECEIPT", 300, 90, 84);
  g.fillStyle = "#2a2440"; for (let x = 40; x < 560; x += 34) g.fillRect(x, 118, 20, 7);
  g.fillStyle = "#a9ddff"; g.fillRect(140, 150, 320, 320); g.fillStyle = "#ff4f6d"; g.fillRect(190, 400, 220, 70);
  g.fillStyle = "#f2b98e"; g.fillRect(190, 225, 220, 185); g.fillStyle = "#4a2c20"; g.fillRect(180, 205, 240, 50); g.fillRect(180, 205, 24, 100); g.fillRect(396, 205, 24, 100);
  g.fillStyle = "#ffd23f"; g.save(); g.translate(330, 190); g.rotate(-0.3); g.fillRect(-52, -24, 48, 40); g.rotate(0.6); g.fillRect(4, -24, 48, 40); g.restore();
  g.fillStyle = "#ff8fb1"; for (const x of [232, 368]) { g.beginPath(); g.ellipse(x, 350, 22, 13, 0, 0, 7); g.fill(); }
  g.fillStyle = "#241b3a"; for (const x of [262, 338]) { g.beginPath(); g.ellipse(x, 315, 11, 17, 0, 0, 7); g.fill(); }
  g.strokeStyle = "#241b3a"; g.lineWidth = 8; g.beginPath(); g.moveTo(278, 362); g.quadraticCurveTo(300, 382, 322, 362); g.stroke();
  T("1 BROTHER", 300, 545, 58); T("KEVIN", 300, 680, 150, "#ff3b5c");
  g.fillStyle = "#2a2440"; const r = rng(3); for (let x = 70; x < 530;) { const w = 4 + r() * 12; g.fillRect(x, 735, w, 110); x += w + 5 + r() * 7; }
});

export class World {
  root = new THREE.Group(); sun: THREE.DirectionalLight;
  cast: Record<string, Char> = {}; extras: Char[] = [];
  desk = new THREE.Group(); toaster: Toaster; receipt = new THREE.Group(); bigReceipt = new THREE.Group();
  laser: THREE.Mesh; tongue: THREE.Mesh; jam = new THREE.Group(); stool = new THREE.Group(); tag: THREE.Mesh; cover: THREE.Mesh;
  constructor() {
    const R = this.root; R.add(sky());
    R.add(new THREE.HemisphereLight("#ffffff", "#e6f0e0", 1.9)); R.add(new THREE.AmbientLight("#ffffff", 0.35));
    this.sun = new THREE.DirectionalLight("#fff4e0", 2.0); this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048); this.sun.shadow.radius = 6; this.sun.shadow.bias = -0.0006; this.sun.shadow.normalBias = 0.05;
    const sc = this.sun.shadow.camera; sc.left = -28; sc.right = 28; sc.top = 32; sc.bottom = -28; sc.near = 1; sc.far = 140;
    R.add(this.sun); R.add(this.sun.target);
    const flat = (w: number, d: number, c: string, x: number, z: number, y: number) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat(c)); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; R.add(m); };
    flat(1400, 700, "#a6eca0", 165, 0, 0); flat(560, 6, "#ffeedd", -40, 4.5, 0.03); flat(560, 12, "#b9b4e6", -40, 13.6, 0.03); flat(560, 0.5, "#ffffff", -40, 13.6, 0.06);
    const wc = ["#ffd0e4", "#fff09a", "#d2c4ff", "#a9ddff", "#ffc9a8", "#9ff0d0"], rc = ["#ff7aa8", "#7d6ff0", "#3fc4a0", "#ff9a5c"], r = rng(5);
    for (let i = 0; i < 20; i++) { const h = new House(wc[i % 6], rc[(i * 3) % 4], rc[i % 4], 9 + (i % 3)); h.root.position.set(-45 + i * 14, 0, -44 - (i % 2) * 5); R.add(h.root); }
    for (let i = 0; i < 24; i++) tree(R, -40 + i * 11 + r() * 4, -27 - r() * 6, 0.9 + r() * 0.5, i % 3 ? "#4fd08c" : "#7be0a0");
    for (let i = 0; i < 17; i++) { const g = new THREE.Group(); box(g, 14, 4, 4, mat("#ffffff", 0.35), 0, 0, 0, false); box(g, 8, 4, 4, mat("#ffffff", 0.35), 1, 3, 0, false); g.position.set(-90 + i * 22, 44 + r() * 34, -150); R.add(g); }
    for (const x of [LOT.store, LOT.dot, LOT.mayor, LOT.plum, LOT.hero]) for (const s of [-1, 1]) tree(R, x + s * 12.5, -5, 1.0, "#5cd896");
    const add = (x: number, h: House) => { h.root.position.set(x, 0, -3); R.add(h.root); };
    add(LOT.dot, new House("#d2c4ff", "#ff9a5c", "#3fc4a0")); add(LOT.mayor, new House("#ffe9a8", "#7d6ff0", "#ff5a8a", 15)); add(LOT.plum, new House("#a9ddff", "#ff7aa8", "#ffb52e")); add(LOT.hero, new House("#ff9fbd", "#7d6ff0", "#3fc4a0"));

    // ---- the store, outside
    const S = new THREE.Group(); S.position.set(LOT.store, 0, -3); R.add(S);
    box(S, 15, 11, 7, "#9ff0d0", 0, 5.5, -3.5); box(S, 15.6, 0.7, 7.6, "#ffffff", 0, 11.2, -3.5); doorAt(S, 0, 0.05, "#ff7aa8");
    for (const s of [-1, 1]) { box(S, 4.2, 3.8, 0.2, "#ffffff", s * 4.7, 3, 0.05, false); box(S, 3.7, 3.3, 0.2, "#a5e6ff", s * 4.7, 3, 0.13, false); }
    for (let i = 0; i < 10; i++) { const a = box(S, 1.5, 0.25, 2.2, i % 2 ? "#ffffff" : "#ff7aa8", -6.75 + i * 1.5, 6.3, 1.0); a.rotation.x = 0.35; }
    sign(S, "BROTHER RETURNS", "#7d6ff0", "#ffffff", 12, 2.4, 0, 8.9, 0.2, 0, 92);

    // ---- the store, inside: one wall per set, far enough apart to never share a frame
    for (const [x, wall] of [[LOT.desk, "#ffe08a"], [LOT.shelf, "#b9e8ff"]] as const) {
      flat(60, 40, "#ffd9e6", x, 6, 0.04); box(R, 60, 26, 0.6, wall, x, 13, -7, false); box(R, 60, 1, 0.3, "#ffffff", x, 0.5, -6.5, false);
    }
    const plank = (x: number, y: number, z: number, w: number, d: number) => { box(R, w, 0.4, d, "#ffffff", x, y - 0.2, z); for (const s of [-1, 1]) box(R, 0.35, y - 0.4, d * 0.7, "#ff9fbd", x + s * (w / 2 - 0.6), (y - 0.4) / 2, z - 0.2); };
    const cols = ["#ff8fb1", "#7de3c0", "#ffd23f", "#8fb8ff", "#d2a8ff"];
    box(R, 13, 0.35, 2, "#ffffff", LOT.desk, 7.1, -5.6); for (let i = 0; i < 5; i++) makeToaster(R, cols[i]).g.position.set(LOT.desk - 5 + i * 2.5, 7.28, -5.6);
    sign(R, "RETURNS", "#ff5a8a", "#ffffff", 7, 1.9, LOT.desk, 10.8, -6.5);
    const D = this.desk; D.position.set(LOT.desk, 0, 0); R.add(D); box(D, 3.0, 2.0, 1.9, "#7de3c0", 0, 1.0, 0); box(D, 3.3, 0.3, 2.2, "#ffffff", 0, 2.15, 0); box(D, 2.2, 0.5, 0.1, "#ffd23f", 0, 1.1, 0.98, false);
    // the shelf
    plank(LOT.shelf, 1.9, -3.2, 14, 3.4); box(R, 14, 0.35, 2, "#ffffff", LOT.shelf, 9.3, -5.6); for (let i = 0; i < 5; i++) makeToaster(R, cols[(i + 2) % 5]).g.position.set(LOT.shelf - 5 + i * 2.5, 9.48, -5.6);
    sign(R, "USED", "#8f8aa8", "#ffffff", 1.9, 0.8, LOT.shelf - 2.8, 1.25, -1.35); this.tag = sign(R, "KEVIN $4", "#ff3b5c", "#ffffff", 2.3, 0.8, LOT.shelf, 1.25, -1.35); sign(R, "STICKY", "#8f8aa8", "#ffffff", 1.9, 0.8, LOT.shelf + 2.8, 1.25, -1.35);

    // ---- cast
    const L = (o: Partial<Look>): Look => ({ skin: "#ffd4b0", shirt: "#7d8aff", pants: "#4b4f9c", hair: "#5a3a2a", ...o }), c = this.cast;
    c.hero = new Char(L({ skin: "#f2b98e", shirt: "#ff4f6d", pants: "#ffffff", hair: "#4a2c20", bow: "#ffd23f", shoes: "#ff4f6d", stripe: "#ffffff" }));
    c.max = new Char(L({ skin: "#f2b98e", shirt: "#4fd06a", pants: "#3f6fe0", hair: "#4a2c20", shoes: "#ffd23f", stripe: "#ffe066" }));
    c.dot = new Char(L({ skin: "#ffd9bf", shirt: "#b38cff", pants: "#3f8fe0", hair: "#ff8a3d", hairStyle: "pigtails", shoes: "#ffffff" }));
    c.sticky = new Char(L({ skin: "#ffd9bf", shirt: "#ffd23f", pants: "#7d6ff0", hair: "#ff8a3d", shoes: "#ffffff" }));
    c.gus = new Char(L({ skin: "#f5c6a0", shirt: "#2ec4b6", pants: "#f0e0c0", hair: "#ffffff", hairStyle: "bald", glasses: true, beard: "#ffffff", shoes: "#7a4a2c", collar: "#ffffff" }));
    c.mayor = new Char(L({ skin: "#e8a57a", shirt: "#ffc83d", pants: "#ffc83d", hair: "#3a2a5a", topHat: "#6b4bd6", sash: "#ff5a8a", shoes: "#3a2a5a" }));
    c.plum = new Char(L({ skin: "#c98b62", shirt: "#ff8fb1", pants: "#7d6ff0", hair: "#2a1d18", hairStyle: "bun", apron: "#ffffff" }));
    c.lady = new Char(L({ skin: "#8d5a3b", shirt: "#5fb8ff", pants: "#4b4f9c", hair: "#2a1d18", hairStyle: "bun", apron: "#ffd23f", shoes: "#ffffff" }));
    c.mail = new Char(L({ skin: "#ffe0c8", shirt: "#4f8dff", pants: "#2f4fa8", hair: "#ffd23f", sash: "#c98b52", shoes: "#3a2a5a" }));
    c.bro = new Char(L({ skin: "#e8a57a", shirt: "#ff8a5c", pants: "#6b4bd6", hair: "#3a2a5a", shoes: "#ffffff" }));
    c.giant = new Char(L({ skin: "#e8a57a", shirt: "#ff8a5c", pants: "#6b4bd6", hair: "#3a2a5a", shoes: "#ffffff" }));
    c.kid = new Char(L({ skin: "#ffe0c8", shirt: "#5fe0ff", pants: "#4b4f9c", hair: "#ffd23f", hairStyle: "pigtails", shoes: "#ffffff" }));
    c.kidbro = new Char(L({ skin: "#ffe0c8", shirt: "#ff8fb1", pants: "#3f8fe0", hair: "#ffd23f", shoes: "#ffffff" }));
    Object.values(c).forEach((ch) => R.add(ch.root));

    // ---- props
    this.toaster = makeToaster(R);
    box(this.receipt, 0.95, 1.5, 0.06, "#fffdf4", 0, 0, 0); for (let i = 0; i < 4; i++) box(this.receipt, i === 3 ? 0.4 : 0.65, 0.1, 0.04, i === 3 ? "#ff3b5c" : "#8f8aa8", 0, 0.45 - i * 0.28, 0.04, false); R.add(this.receipt);
    const bm = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 5.4), new THREE.MeshBasicMaterial({ map: receiptTex() })); bm.position.z = 0.08; this.bigReceipt.add(bm); box(this.bigReceipt, 3.75, 5.55, 0.12, "#e8e2cc", 0, 0, 0); this.cover = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 0.86), new THREE.MeshBasicMaterial({ color: "#fffdf4" })); this.cover.position.set(0, -1.08, 0.12); this.bigReceipt.add(this.cover); R.add(this.bigReceipt);
    this.laser = new THREE.Mesh(new THREE.BoxGeometry(1, 0.09, 0.05), new THREE.MeshBasicMaterial({ color: "#ff1f3d" })); R.add(this.laser);
    const gun = new THREE.Group(); box(gun, 0.35, 0.8, 0.35, "#3a3550", 0, 0, 0); box(gun, 0.55, 0.45, 1.0, "#ff5a8a", 0, 0.5, 0.25); gun.rotation.x = 1.4; c.lady.prop.add(gun);
    this.tongue = box(c.max.head, 0.5, 0.2, 1.0, "#ff6b86", 0, 0.42, HEAD.d / 2 + 0.45, false);
    ([[-0.5, 0.5, 0.4], [0.55, 0.9, 0.35], [0.1, 1.5, 0.45], [-0.7, 1.2, 0.3]] as const).forEach(([x, y, q]) => box(this.jam, q, q, 0.1, "#d9305a", x, y, HEAD.d / 2 + 0.08, false)); c.sticky.head.add(this.jam);
    box(this.stool, 2.4, 0.3, 1.6, "#ffffff", 0, 1.9, 0); for (const x of [-0.9, 0.9]) box(this.stool, 0.25, 1.8, 1.1, "#ff9fbd", x, 0.9, 0); R.add(this.stool);
  }
}
