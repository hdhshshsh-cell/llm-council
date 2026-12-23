// Episode 8 "Forty-Two": a bright street, the memory shop inside and out, and one long shelf with my face on it.
import * as THREE from "three";
import { box, mat, sign, rng, canvasTex, gold } from "./kit";
import { Char, Look, rocket } from "./chars";

export const SKY_TOP = "#58b4ff", SKY_HOR = "#ffe3ef";
export const LOT = { out: 0, shop: 120, wall: 240, baker: 360, gus: 480, mayor: 600 };
export const COLS = 6, ROWS = 7, slot = (i: number): [number, number] => [(i % COLS - (COLS - 1) / 2) * 2.15, 15.0 - Math.floor(i / COLS) * 2.3];

const sky = () => {
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { top: { value: new THREE.Color(SKY_TOP) }, hor: { value: new THREE.Color(SKY_HOR) } },
    vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }",
    fragmentShader: "uniform vec3 top; uniform vec3 hor; varying vec3 vP; void main(){ float h = clamp(vP.y*1.6+0.03,0.0,1.0); gl_FragColor = vec4(mix(hor, top, pow(h,0.65)),1.0); }" });
  const s = new THREE.Mesh(new THREE.SphereGeometry(1000, 32, 16), m); s.position.x = 300; s.renderOrder = -10; s.frustumCulled = false; return s;
};
const gable = (w: number, d: number, rise: number, color: string) => { const sh = new THREE.Shape(); sh.moveTo(-w / 2, 0); sh.lineTo(w / 2, 0); sh.lineTo(0, rise); sh.closePath(); const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false }), mat(color)); m.position.z = -d / 2; m.castShadow = m.receiveShadow = true; return m; };
const windowAt = (g: THREE.Object3D, x: number, y: number, z: number) => { box(g, 2.3, 2.5, 0.2, "#ffffff", x, y, z, false); box(g, 1.8, 2.0, 0.2, "#a5e6ff", x, y, z + 0.08, false); box(g, 0.18, 2.0, 0.2, "#ffffff", x, y, z + 0.13, false); box(g, 1.8, 0.18, 0.2, "#ffffff", x, y, z + 0.14, false); };
const house = (wall: string, roof: string, door: string) => { const g = new THREE.Group(), w = 10, d = 7, z = -3.5; box(g, w, 11, d, wall, 0, 5.5, z); box(g, w + 0.3, 0.4, d + 0.3, "#ffffff", 0, 6.4, z, false); box(g, 3.4, 5.9, 0.2, "#ffffff", 0, 2.95, 0.05, false); box(g, 2.8, 5.5, 0.2, door, 0, 2.75, 0.13, false); for (const s of [-1, 1]) { windowAt(g, s * 3.35, 3.6, 0.05); windowAt(g, s * 2.6, 8.9, 0.05); } const r = gable(w + 1.2, d + 1, 4, roof); r.position.y = 11; r.position.z += z; g.add(r); return g; };
const tree = (R: THREE.Object3D, x: number, z: number, s = 1, c = "#4fd08c") => { box(R, 0.9 * s, 3 * s, 0.9 * s, "#b98058", x, 1.5 * s, z); box(R, 4 * s, 3.4 * s, 4 * s, c, x, 4.4 * s, z); box(R, 2.8 * s, 1.8 * s, 2.8 * s, c, x, 6.9 * s, z); };

/** my face, as a label */
const faceLabel = () => canvasTex(256, 256, (g) => {
  g.fillStyle = "#fffdf4"; g.fillRect(0, 0, 256, 256); g.save(); g.scale(0.72, 0.72); g.translate(-122, -140);
  g.fillStyle = "#ff4f6d"; g.fillRect(190, 400, 220, 90); g.fillStyle = "#f2b98e"; g.fillRect(190, 225, 220, 185); g.fillStyle = "#4a2c20"; g.fillRect(180, 205, 240, 50); g.fillRect(180, 205, 24, 100); g.fillRect(396, 205, 24, 100);
  g.fillStyle = "#ffc21f"; g.save(); g.translate(330, 190); g.rotate(-0.3); g.fillRect(-52, -24, 48, 40); g.rotate(0.6); g.fillRect(4, -24, 48, 40); g.restore();
  g.fillStyle = "#ff8fb1"; for (const x of [232, 368]) { g.beginPath(); g.ellipse(x, 350, 22, 13, 0, 0, 7); g.fill(); }
  g.fillStyle = "#241b3a"; for (const x of [262, 338]) { g.beginPath(); g.ellipse(x, 315, 11, 17, 0, 0, 7); g.fill(); }
  g.strokeStyle = "#241b3a"; g.lineWidth = 8; g.beginPath(); g.moveTo(278, 362); g.quadraticCurveTo(300, 382, 322, 362); g.stroke(); g.restore();
});
const tagTex = () => canvasTex(360, 480, (g) => {
  g.fillStyle = "#ffe98a"; g.fillRect(0, 0, 360, 480); g.strokeStyle = "#ff3b5c"; g.lineWidth = 16; g.strokeRect(16, 16, 328, 448); g.fillStyle = "#3a3550"; g.beginPath(); g.arc(180, 62, 22, 0, 7); g.fill();
  g.textAlign = "center"; g.textBaseline = "middle"; const T = (t: string, y: number, px: number, c: string) => { g.fillStyle = c; g.font = `900 ${px}px "Inter", "DejaVu Sans", Arial, sans-serif`; g.fillText(t, 180, y); };
  T("BEST", 145, 92, "#2a2440"); T("FRIEND", 232, 76, "#2a2440"); T("PAID", 368, 118, "#ff3b5c");
});

export class Jar {
  g = new THREE.Group(); lid: THREE.Group; blob: THREE.Mesh; tag?: THREE.Mesh;
  constructor(R: THREE.Object3D, color: string, s = 1, label?: THREE.Texture) {
    this.blob = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42, 0), mat(color, 0.9)); this.blob.position.y = 0.72; this.g.add(this.blob);
    const gl = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 1.45, 18), new THREE.MeshLambertMaterial({ color: "#dff4ff", transparent: true, opacity: 0.32, depthWrite: false })); gl.position.y = 0.73; gl.renderOrder = 3; this.g.add(gl);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.74, 0.74, 0.1, 18), mat("#eaf6ff")); base.position.y = 0.05; this.g.add(base);
    this.lid = new THREE.Group(); this.lid.position.y = 1.46; const l = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.78, 0.26, 18), mat("#ffb52e")); l.position.y = 0.13; l.castShadow = true; this.lid.add(l); this.g.add(this.lid);
    if (label) { this.tag = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.86), new THREE.MeshBasicMaterial({ map: label })); this.tag.position.set(0, 0.68, 0.78); this.g.add(this.tag); }
    this.g.scale.setScalar(s); R.add(this.g);
  }
}
export const mkCone = (R: THREE.Object3D, c1: string, c2: string) => { const g = new THREE.Group(); const c = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.2, 4), mat("#e8a050")); c.rotation.x = Math.PI; g.add(c); box(g, 0.95, 0.75, 0.95, c1, 0, 0.9, 0); box(g, 0.7, 0.6, 0.7, c2, 0, 1.5, 0); box(g, 0.28, 0.28, 0.28, "#ff3b5c", 0, 1.95, 0); R.add(g); return g; };

export class World {
  root = new THREE.Group(); sun: THREE.DirectionalLight; hemi: THREE.HemisphereLight; lamp: THREE.PointLight; cast: Record<string, Char> = {};
  front = new THREE.Group(); behind = new THREE.Group(); tagFace!: THREE.Mesh; mine: Jar[] = []; hand: Jar; hand2: Jar; cone1: THREE.Group; cone2: THREE.Group; ship: THREE.Group; cake = new THREE.Group(); oven = new THREE.Group(); hat: THREE.Mesh; veil = new THREE.Group(); arch = new THREE.Group(); sandwich = new THREE.Group(); banana = new THREE.Group(); tag = new THREE.Group(); rays = new THREE.Group(); flowers = new THREE.Group();
  constructor() {
    const R = this.root; R.add(sky());
    this.hemi = new THREE.HemisphereLight("#ffffff", "#e6f0e0", 1.9); R.add(this.hemi);
    this.sun = new THREE.DirectionalLight("#fff4e0", 2); this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048); this.sun.shadow.radius = 6; this.sun.shadow.bias = -0.0006; this.sun.shadow.normalBias = 0.05;
    const sc = this.sun.shadow.camera; sc.left = -28; sc.right = 28; sc.top = 32; sc.bottom = -28; sc.near = 1; sc.far = 140; R.add(this.sun); R.add(this.sun.target); this.lamp = new THREE.PointLight("#ffd27a", 0, 40, 1.6); R.add(this.lamp);
    const flat = (w: number, d: number, c: string, x: number, z: number, y: number) => { const g = (mat(c) as THREE.MeshLambertMaterial).clone(); g.depthTest = g.depthWrite = false; const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), g); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; m.renderOrder = -9 + y * 10; R.add(m); };
    flat(2600, 800, "#a6eca0", 300, 0, 0);
    const wc = ["#ffd0e4", "#fff09a", "#d2c4ff", "#a9ddff", "#ffc9a8", "#9ff0d0"], rc = ["#ff7aa8", "#7d6ff0", "#3fc4a0", "#ff9a5c"], r = rng(5);
    for (const X of [LOT.out, LOT.mayor]) {
      flat(110, 7, "#ffeedd", X, 1, 0.03); flat(110, 13, "#b9b4e6", X, 11, 0.03); flat(110, 0.5, "#ffffff", X, 11, 0.06);
      for (let i = 0; i < 7; i++) { if (X === LOT.out && i === 3) continue; const h = house(wc[(i + 1) % 6], rc[(i * 3) % 4], rc[(i + 1) % 4]); h.position.set(X + (i - 3) * 14.5, 0, -3); R.add(h); }
      for (let i = 0; i < 6; i++) tree(R, X - 36 + i * 14.5, -6, 0.9, i % 2 ? "#4fd08c" : "#7be0a0");
      for (let i = 0; i < 7; i++) { const g = new THREE.Group(); box(g, 14, 4, 4, mat("#ffffff", 0.35), 0, 0, 0, false); box(g, 8, 4, 4, mat("#ffffff", 0.35), 1, 3, 0, false); g.position.set(X - 70 + i * 23, 40 + r() * 30, -150); R.add(g); }
    }
    // ---- the shop, outside
    const S = new THREE.Group(); S.position.set(LOT.out, 0, -3); R.add(S);
    box(S, 13.6, 11.4, 7, "#8f6bff", 0, 5.7, -3.5); box(S, 14.4, 0.8, 7.8, "#ffd23f", 0, 11.6, -3.5); box(S, 3.6, 6.1, 0.2, "#ffd23f", 0, 3.05, 0.05, false); box(S, 2.9, 5.6, 0.2, "#3a2a70", 0, 2.8, 0.13, false);
    for (const s of [-1, 1]) { box(S, 3.8, 4, 0.2, "#ffd23f", s * 4.4, 3.4, 0.05, false); box(S, 3.3, 3.5, 0.2, "#4a3790", s * 4.4, 3.4, 0.13, false); box(S, 3.4, 0.18, 0.5, "#ffd23f", s * 4.4, 3.3, 0.35, false); for (let i = 0; i < 6; i++) { const j = new Jar(S, ["#ff8fb1", "#7de3ff", "#ffe06a", "#9dffb0", "#ffb36a", "#d2a8ff"][(i + (s > 0 ? 2 : 0)) % 6], 0.62); j.g.position.set(s * 4.4 + (i % 3 - 1) * 1.05, i < 3 ? 1.75 : 3.4, 0.62); } }
    for (let i = 0; i < 9; i++) { const a = box(S, 1.5, 0.25, 2.2, i % 2 ? "#ffffff" : "#ff7aa8", -6 + i * 1.5, 6.7, 1.0); a.rotation.x = 0.35; }
    sign(S, "MEMORY SHOP", "#2b1f5c", "#ffd23f", 11, 2.4, 0, 9.3, 0.2, 0, 92);

    // ---- the shop, inside
    const X = LOT.shop, jc = ["#ff8fb1", "#7de3ff", "#ffe06a", "#9dffb0", "#ffb36a", "#d2a8ff"];
    flat(50, 44, "#8a5a7a", X, 7, 0.05); flat(12, 12, "#c75f8f", X, 5, 0.08); const K = this.behind; R.add(K); for (const s of [-1, 1]) box(R, 0.6, 26, 40, "#5a45a8", X + s * 14, 13, 8, false);
    box(K, 50, 26, 0.6, "#5a45a8", X, 13, -7.3); 
    for (let y = 0; y < 5; y++) { box(K, 24, 0.3, 1.8, "#c98a4f", X, 4.2 + y * 2.5, -6.2); for (let i = 0; i < 12; i++) { if (r() < 0.12) continue; const j = new Jar(K, jc[Math.floor(r() * 6)], 0.92); j.g.position.set(X - 10.7 + i * 1.95, 4.36 + y * 2.5, -6.1); j.g.traverse((o) => (o.castShadow = false)); } }
    box(K, 11, 3.0, 2.2, "#ff9a5c", X, 1.5, -1.2); box(K, 11.6, 0.35, 2.7, "#ffe0a8", X, 3.15, -1.2); for (let i = 0; i < 5; i++) box(K, 1.6, 1.9, 0.12, "#ffb98a", X - 4.2 + i * 2.1, 1.5, -0.06, false);
    const bell = new THREE.Mesh(new THREE.SphereGeometry(0.4, 16, 10, 0, 6.3, 0, 1.57), gold); bell.position.set(X - 4.2, 3.33, -0.8); K.add(bell);
    // the wall you only see when you look back from the counter
    const F = this.front; box(F, 28, 26, 0.6, "#6a52bd", X, 13, 15); box(F, 4, 6.8, 0.3, "#ffd23f", X, 3.4, 14.6, false); box(F, 3.2, 6.2, 0.3, mat("#bfe9ff", 0.7), X, 3.1, 14.5, false); for (const s of [-1, 1]) { box(F, 5, 5, 0.3, "#ffd23f", X + s * 7, 6, 14.6, false); box(F, 4.3, 4.3, 0.3, mat("#bfe9ff", 0.7), X + s * 7, 6, 14.5, false); } R.add(F);

    // ---- the shelf with my face on it
    const V = LOT.wall; flat(50, 40, "#5b3f78", V, 8, 0.05); box(R, 50, 30, 0.6, "#43338a", V, 15, -3.2); const lab = faceLabel();
    for (let y = 0; y < ROWS; y++) box(R, 14.2, 0.26, 1.9, "#c98a4f", V, 15.0 - y * 2.3 - 0.14, -2.0); for (const s of [-1, 1]) box(R, 0.4, 17, 2.0, "#a86a38", V + s * 7.2, 8.4, -2.0);
    for (let i = 0; i < COLS * ROWS; i++) { const [x, y] = slot(i), j = new Jar(R, "#7de3ff", 0.95, lab); j.g.position.set(V + x, y, -1.9); j.g.traverse((o) => (o.castShadow = false)); this.mine.push(j); }
    this.hand = new Jar(R, "#7de3ff", 1, lab); this.hand2 = new Jar(R, "#ff8fb1", 0.85);

    // ---- baker: the worst birthday and the bigger oven
    const B = LOT.baker; flat(50, 40, "#e8a878", B, 8, 0.05); box(R, 50, 26, 0.6, "#ffcf9e", B, 13, -7); box(R, 50, 0.9, 0.2, "#ffffff", B, 0.45, -6.6, false);
    { const c = this.cake; box(c, 3.4, 2.2, 2.2, "#ffffff", 0, 1.1, 0); const t = box(c, 2.2, 0.9, 1.5, "#ff9ac0", 0.2, 2.6, 0); t.rotation.z = -0.22; box(c, 2.3, 0.25, 1.6, "#fff3d6", 0.3, 3.1, 0).rotation.z = -0.22; const k = box(c, 0.16, 0.8, 0.16, "#7de3ff", 1.1, 3.1, 0); k.rotation.z = -1.0; sign(c, "HAPPY BIRTHD", "#7d8aff", "#ffffff", 6.4, 1.4, 0.4, 9.2, -5.6, 0, 80).rotation.z = -0.13; R.add(c); c.position.set(B + 2.2, 0, 0); }
    this.hat = new THREE.Mesh(new THREE.ConeGeometry(0.6, 1.4, 12), mat("#7de3ff")); this.hat.position.set(0.3, 2.9, 0); this.hat.rotation.z = -0.25;
    { const o = this.oven; box(o, 11, 13, 5, "#e0608f", 0, 6.5, -4); box(o, 11.6, 0.8, 5.6, "#ffffff", 0, 13.2, -4); box(o, 8, 6.4, 0.3, "#ffffff", 0, 4.6, -1.4, false); box(o, 7.2, 5.6, 0.3, mat("#ff9a3c", 0.9), 0, 4.6, -1.25, false); box(o, 7, 0.4, 0.6, "#ffd23f", 0, 8.5, -1.1, false); for (let i = 0; i < 4; i++) { const k = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.4, 16), mat("#ffd23f")); k.rotation.x = Math.PI / 2; k.position.set(-3 + i * 2, 10.8, -1.3); o.add(k); } for (let i = 0; i < 3; i++) box(o, 1.7, 1.1, 0.3, "#c9803c", -2.2 + i * 2.2, 2.9, -1.05, false); o.position.x = B; R.add(o); }

    // ---- Gus and Mrs Plum: the day, and the sandwich
    const G = LOT.gus; flat(50, 40, "#e6c6a0", G, 8, 0.05); box(R, 50, 26, 0.6, "#ffc4dc", G, 13, -7); box(R, 50, 0.9, 0.2, "#ffffff", G, 0.45, -6.6, false);
    { const a = this.arch; for (const s of [-1, 1]) box(a, 0.7, 9, 0.7, "#ffffff", s * 4.2, 4.5, -3); box(a, 9.1, 0.7, 0.7, "#ffffff", 0, 9.2, -3); const fc = ["#ff5f8f", "#ffd23f", "#ffffff", "#ff9ac0"]; for (let i = 0; i < 22; i++) { const u = i / 21, L = u < 0.34 ? [-4.2, 1 + u * 24] : u > 0.66 ? [4.2, 1 + (1 - u) * 24] : [-4.2 + ((u - 0.34) / 0.32) * 8.4, 9.3]; box(a, 0.9, 0.9, 0.9, fc[i % 4], L[0], L[1], -2.6).rotation.set(i, i * 2, i); } a.position.x = G; R.add(a); }
    box(this.veil, 2.3, 0.3, 2.0, "#ffffff", 0, 2.0, 0); box(this.veil, 2.5, 3.6, 0.2, "#ffffff", 0, 0.4, -1.15);
    { const s = this.sandwich; box(s, 2.6, 0.45, 2.0, "#e8b060", 0, 0, 0); box(s, 2.8, 0.16, 2.2, "#6fd08c", 0, 0.32, 0); box(s, 2.5, 0.22, 1.9, "#ff5a5a", 0, 0.52, 0); box(s, 2.7, 0.14, 2.1, "#ffd23f", 0, 0.7, 0); box(s, 2.6, 0.55, 2.0, "#e8b060", 0, 1.05, 0); R.add(s); }
    for (let i = 0; i < 5; i++) box(this.flowers, 0.5, 0.5, 0.5, ["#ff5f8f", "#ffffff", "#ffd23f", "#ff9ac0", "#ffffff"][i], (i % 3 - 1) * 0.42, i < 3 ? 0 : 0.42, i * 0.05); R.add(this.flowers);

    // ---- mayor's banana
    { const b = this.banana, y = "#ffd92e"; box(b, 0.5, 0.35, 0.5, "#8a6a20", 0, 0.5, 0); for (let i = 0; i < 4; i++) { const p = new THREE.Group(); p.rotation.y = (i * Math.PI) / 2 + 0.4; const q = box(p, 1.4, 0.16, 0.5, y, 0.7, 0.28, 0); q.rotation.z = -0.3; b.add(p); } b.scale.setScalar(1.15); R.add(b); }
    this.cone1 = mkCone(R, "#ff9ac0", "#fff3d6"); this.cone2 = mkCone(R, "#8fe8c6", "#c79aff"); this.ship = rocket(); R.add(this.ship);
    // light that pours out of an opened jar
    for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 7), new THREE.MeshBasicMaterial({ color: "#c9f4ff", transparent: true, opacity: 0.35, depthWrite: false, side: THREE.DoubleSide })); m.geometry.translate(0, 3.8, 0); m.rotation.z = (i - 4) * 0.2; m.renderOrder = 4; this.rays.add(m); } R.add(this.rays);

    const L = (o: Partial<Look>): Look => ({ skin: "#ffd4b0", shirt: "#7d8aff", pants: "#4b4f9c", hair: "#5a3a2a", ...o }), c = this.cast;
    c.hero = new Char(L({ skin: "#f2b98e", shirt: "#ff4f6d", pants: "#ffffff", hair: "#4a2c20", bow: "#ffd23f", shoes: "#ff4f6d", stripe: "#ffffff" }));
    c.dot = new Char(L({ skin: "#ffd9bf", shirt: "#b38cff", pants: "#3f8fe0", hair: "#ff8a3d", hairStyle: "pigtails", shoes: "#ffffff" }));
    c.bro = new Char(L({ skin: "#ffd9bf", shirt: "#ffd23f", pants: "#7d6ff0", hair: "#ff8a3d", shoes: "#ffffff" }));
    c.gus = new Char(L({ skin: "#f5c6a0", shirt: "#2ec4b6", pants: "#f0e0c0", hair: "#ffffff", hairStyle: "bald", glasses: true, beard: "#ffffff", shoes: "#7a4a2c", collar: "#ffffff" }));
    c.mayor = new Char(L({ skin: "#e8a57a", shirt: "#ffc83d", pants: "#ffc83d", hair: "#3a2a5a", topHat: "#6b4bd6", sash: "#ff5a8a", shoes: "#3a2a5a" }));
    c.baker = new Char(L({ skin: "#8d5a3b", shirt: "#ffffff", pants: "#8fb8ff", hair: "#2a1d18", apron: "#ffb0c8", shoes: "#3a2a5a" }));
    c.plum = new Char(L({ skin: "#c98b62", shirt: "#ff8fb1", pants: "#7d6ff0", hair: "#2a1d18", hairStyle: "bun", apron: "#ffffff" }));
    c.keeper = new Char(L({ skin: "#d9b59a", shirt: "#1f6f78", pants: "#163f52", hair: "#dfe6f5", glasses: true, collar: "#ffd23f", apron: "#ffd23f", shoes: "#163f52" }));
    Object.values(c).forEach((ch) => R.add(ch.root));
    c.baker.head.add(this.hat); c.plum.head.add(this.veil);
    // Dot's tag: on the wrist, in every single shot, from the first frame
    { const t = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 1.27), new THREE.MeshBasicMaterial({ map: tagTex(), side: THREE.DoubleSide })); t.position.set(0, -1.0, 0.06); this.tag.add(t); this.tagFace = t; const bk = new THREE.Mesh(t.geometry, new THREE.MeshBasicMaterial({ color: "#ffe98a", side: THREE.DoubleSide })); bk.position.set(0, -1.0, 0.03); this.tag.add(bk); box(this.tag, 0.06, 0.35, 0.06, "#ff3b5c", 0, -0.08, 0, false); this.tag.position.set(-0.1, -1.35, 0.5); c.dot.armL.add(this.tag); box(c.dot.armL, 0.84, 0.14, 0.9, "#ff3b5c", 0, -1.3, 0, false); }
  }
}
