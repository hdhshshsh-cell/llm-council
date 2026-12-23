// Episode 9 "One Minute": talking pets, a goldfish named Soup, and eight small lights that are in more shots than you think.
import * as THREE from "three";
import { box, mat, sign, canvasTex } from "./kit";
import { faceTex, Expr } from "./chars";
import { Base } from "./base";

export const X = { day: 0, baker: 160, gus: 320, bed: 480, hall: 640, closet: 800, night: 960, store: 1120 };
const decal = (g: THREE.Object3D, s: number, x: number, y: number, z: number) => { const m = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false }); const p = new THREE.Mesh(new THREE.PlaneGeometry(s, s), m); p.position.set(x, y, z); p.renderOrder = 2; g.add(p); return m; };
const FB = new THREE.MeshBasicMaterial({ color: "#ff8420" }), FF = new THREE.MeshBasicMaterial({ color: "#ffc83a" });
export class Pet {
  g = new THREE.Group(); body = new THREE.Group(); head = new THREE.Group(); wingL = new THREE.Group(); wingR = new THREE.Group(); m: THREE.MeshBasicMaterial;
  constructor(R: THREE.Object3D, kind: "cat" | "dog" | "parrot", c: string, c2: string) {
    const g = this.g, b = this.body; g.add(b);
    if (kind === "parrot") { box(b, 1.1, 1.5, 1.0, c, 0, 0.95, 0); box(b, 0.8, 0.9, 0.1, c2, 0, 0.8, 0.52, false); box(b, 0.5, 0.3, 1.2, "#3f8fe0", 0, 0.3, -0.8); this.head.position.y = 1.7; box(this.head, 1.3, 1.1, 1.1, c, 0, 0.5, 0); box(this.head, 0.4, 0.35, 0.45, "#ffb52e", 0, 0.28, 0.72); box(this.head, 0.3, 0.5, 0.4, "#ffd23f", 0, 1.25, 0); this.m = decal(this.head, 1.25, 0, 0.6, 0.57); for (const [w, s] of [[this.wingL, -1], [this.wingR, 1]] as const) { w.position.set(s * 0.58, 1.5, 0); box(w, 0.2, 1.1, 0.8, "#3f8fe0", s * 0.1, -0.5, 0); b.add(w); } }
    else { box(b, 1.3, 1.1, 2.2, c, 0, 1.1, -0.4); for (const x of [-0.4, 0.4]) for (const z of [0.4, -1.2]) box(b, 0.4, 0.6, 0.4, c2, x, 0.3, z); const t = box(b, 0.3, 1.2, 0.3, c, 0, 1.9, -1.4); t.rotation.x = -0.3; this.head.position.set(0, 1.5, 0.7); box(this.head, 1.8, 1.5, 1.4, c, 0, 0.6, 0); this.m = decal(this.head, 1.6, 0, 0.62, 0.72);
      if (kind === "cat") for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.ConeGeometry(0.35, 0.7, 4), mat(c)); e.position.set(s * 0.6, 1.6, 0); e.castShadow = true; this.head.add(e); } else { for (const s of [-1, 1]) box(this.head, 0.35, 1.1, 0.7, c2, s * 1.05, 0.5, 0); box(b, 1.4, 0.25, 0.3, "#ff4f6d", 0, 1.6, 0.4); } }
    b.add(this.head); R.add(g);
  }
  face(e: Expr, t = false) { this.m.map = faceTex(e, t, false); this.m.needsUpdate = true; }
}
export class Fish {
  g = new THREE.Group(); tail = new THREE.Group(); finL = new THREE.Group(); finR = new THREE.Group(); m: THREE.MeshBasicMaterial;
  constructor(R: THREE.Object3D, body: string | THREE.Material, fin: string | THREE.Material) {
    const g = this.g; box(g, 1.15, 0.95, 1.2, body, 0, 0, 0, false); box(g, 0.2, 0.4, 0.8, fin, 0, 0.62, -0.1, false); this.tail.position.z = -0.6; box(this.tail, 0.2, 0.9, 0.7, fin, 0, 0, -0.35, false); g.add(this.tail);
    for (const [w, s] of [[this.finL, -1], [this.finR, 1]] as const) { w.position.set(s * 0.55, -0.1, 0.1); box(w, 0.55, 0.16, 0.45, fin, s * 0.28, 0, 0, false); g.add(w); } this.m = decal(g, 1.1, 0, 0.05, 0.63); R.add(g);
  }
  face(e: Expr, t = false) { this.m.map = faceTex(e, t, false); this.m.needsUpdate = true; }
  swim(f: number, k = 0) { this.tail.rotation.y = Math.sin(f * 0.35 + k) * 0.6; this.finL.rotation.z = Math.sin(f * 0.3 + k) * 0.4; this.finR.rotation.z = -Math.sin(f * 0.3 + k) * 0.4; }
}
const bowl = (R: THREE.Object3D) => { const g = new THREE.Group(), glass = new THREE.MeshLambertMaterial({ color: "#e4f7ff", transparent: true, opacity: 0.13, depthWrite: false }), water = new THREE.MeshLambertMaterial({ color: "#6fd0ff", transparent: true, opacity: 0.14, depthWrite: false }); const c = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.2, 2.1, 24, 1, true), glass); c.position.y = 1.05; c.renderOrder = 5; g.add(c); const w = new THREE.Mesh(new THREE.CylinderGeometry(1.28, 1.15, 1.6, 24), water); w.position.y = 0.85; w.renderOrder = 4; g.add(w); const b = new THREE.Mesh(new THREE.CylinderGeometry(1.22, 1.22, 0.14, 24), mat("#ffb52e")); b.position.y = 0.07; g.add(b); const r = new THREE.Mesh(new THREE.TorusGeometry(1.35, 0.07, 8, 28), mat("#ffffff", 0.3)); r.rotation.x = Math.PI / 2; r.position.y = 2.1; g.add(r); for (let i = 0; i < 5; i++) box(g, 0.28, 0.2, 0.28, ["#ff7aa8", "#7dffb0", "#ffd23f"][i % 3], -0.6 + i * 0.3, 0.25, 0.3 * (i % 2 ? 1 : -1), false); R.add(g); return g; };

export class World extends Base {
  cat: Pet; dog: Pet; parrot: Pet; bowl: THREE.Group; soup: Fish; ghosts: Fish[] = []; orbs: THREE.Group[] = []; ball: THREE.Mesh; stars2: THREE.Mesh; loaf: THREE.Mesh; feather: THREE.Mesh; cage = new THREE.Group(); counter = new THREE.Group(); quilt = new THREE.Group(); clothes = new THREE.Group(); clock = new THREE.Group(); handH = new THREE.Group(); clockTxt: THREE.Mesh; locks = new THREE.Group(); lampPost = new THREE.Group();
  constructor() {
    super(); const R = this.root;
    this.street(X.day); this.street(X.gus); this.street(X.night, true);
    this.cat = new Pet(R, "cat", "#8f95ad", "#ffffff"); this.dog = new Pet(R, "dog", "#e8b070", "#8a5a3a"); this.parrot = new Pet(R, "parrot", "#3fd07c", "#ffe06a");
    this.bowl = bowl(R); this.soup = new Fish(this.bowl, FB, FF);
    const gb = new THREE.MeshBasicMaterial({ color: "#a8f4ff", transparent: true, opacity: 0.8 }), gf = new THREE.MeshBasicMaterial({ color: "#e6fdff", transparent: true, opacity: 0.8 });
    const halo = canvasTex(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 4, 64, 64, 64); r.addColorStop(0, "rgba(200,250,255,1)"); r.addColorStop(0.25, "rgba(150,238,255,.6)"); r.addColorStop(1, "rgba(150,238,255,0)"); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
    for (let i = 0; i < 8; i++) { const h = new Fish(R, gb, gf); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo, transparent: true, depthWrite: false, opacity: 0.55 })); s.scale.setScalar(3.4); s.position.z = -0.8; h.g.add(s); this.ghosts.push(h); const o = new THREE.Group(); o.add(new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 8), new THREE.MeshBasicMaterial({ color: "#eaffff" }))); const s2 = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo, transparent: true, depthWrite: false })); s2.scale.setScalar(1.7); o.add(s2); R.add(o); this.orbs.push(o); }
    this.ball = new THREE.Mesh(new THREE.SphereGeometry(0.6, 20, 14), mat("#ff4f6d")); this.ball.castShadow = true; R.add(this.ball);
    this.feather = box(R, 0.3, 0.9, 0.06, "#3fd07c"); this.loaf = box(R, 2.6, 1.1, 1.2, "#d08a40");
    this.stars2 = sign(R, "★★☆☆☆", "#2b1f5c", "#ffd23f", 7, 1.8, X.baker, 9.2, -5, 0, 100);
    // baker's kitchen
    this.room(X.baker, "#ffcf9e", "#e8a878"); { const c = this.counter; box(c, 12, 2.6, 2.4, "#ff8fb1", 0, 1.3, 0); box(c, 12.4, 0.35, 2.8, "#ffffff", 0, 2.75, 0); c.position.set(X.baker, 0, 1.4); R.add(c); for (let i = 0; i < 3; i++) box(R, 7, 0.3, 1.4, "#c98a4f", X.baker, 7 + i * 2.6, -6.2); for (let i = 0; i < 9; i++) box(R, 1.5, 0.8, 0.9, ["#d08a40", "#e8b060", "#b8703a"][i % 3], X.baker - 2.2 + (i % 3) * 2.2, 7.6 + Math.floor(i / 3) * 2.6, -6.1); }
    // bird cage for the mayor
    { const c = this.cage; for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.283; box(c, 0.1, 3, 0.1, "#ffd23f", Math.cos(a) * 1.2, 1.5, Math.sin(a) * 1.2, false); } for (const y of [0, 3]) { const d = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.35, 0.2, 20), mat("#ffb52e")); d.position.y = y; d.castShadow = true; c.add(d); } R.add(c); }
    // bedroom
    const B = X.bed; this.room(B, "#7f9cff", "#8a6fc0"); box(R, 6.5, 1.6, 9, "#ffffff", B - 4.2, 0.9, -2); box(R, 6.6, 4.6, 0.6, "#ff9a5c", B - 4.2, 2.3, -6.4); box(R, 4, 0.8, 1.8, "#eaf0ff", B - 4.2, 2.1, -4.9); box(this.quilt, 6.8, 0.9, 6, "#ff7aa8", 0, 0, 0); box(this.quilt, 6.85, 0.92, 1, "#ffffff", 0, 0.01, -2.6, false); this.quilt.position.set(B - 4.2, 2.0, -0.3); R.add(this.quilt);
    box(R, 3.4, 2.4, 2.6, "#ffb52e", B + 1.6, 1.2, -4.8); box(R, 3.7, 0.3, 2.9, "#ffe0a8", B + 1.6, 2.5, -4.8); box(R, 4.2, 5, 0.2, "#ffffff", B + 6.5, 8.6, -6.6, false); box(R, 3.6, 4.4, 0.2, mat("#3b3fae", 0.6), B + 6.5, 8.6, -6.5, false); box(R, 0.2, 4.4, 0.2, "#ffffff", B + 6.5, 8.6, -6.4, false);
    { const c = this.clock; const d = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.3, 28), mat("#ffffff", 0.4)); d.rotation.x = Math.PI / 2; c.add(d); const rr = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.18, 8, 28), mat("#ff4f6d")); rr.position.z = 0.12; c.add(rr); box(c, 0.16, 0.8, 0.08, "#1b1530", 0, 0.4, 0.22, false); box(c, 0.1, 1.15, 0.08, "#1b1530", 0.06, 0.57, 0.3, false); c.position.set(B + 1.4, 10.2, -6.5); R.add(c); }
    // hall: one door, far too many locks
    const H = X.hall; this.room(H, "#6f8cf0", "#9a78c8"); box(R, 6.2, 9.6, 0.3, "#ffffff", H, 4.8, -6.5, false); box(R, 5.2, 9, 0.3, "#ff9a5c", H, 4.5, -6.35, false); for (let i = 0; i < 6; i++) { box(this.locks, 1.5, 0.45, 0.4, "#ffd23f", 1.7, 1.8 + i * 1.15, 0, false); box(this.locks, 0.5, 0.7, 0.5, "#c9ccd8", 2.7, 1.8 + i * 1.15, 0.05, false); } this.locks.position.set(H, 0, -6.0); R.add(this.locks);
    // closet
    const C = X.closet; this.flat(50, 40, "#6a4a88", C, 8, 0.05); box(R, 9, 16, 0.4, "#6b4a8a", C, 8, -3); for (const s of [-1, 1]) box(R, 0.5, 16, 7, "#a8683a", C + s * 4.4, 8, 0.3); box(R, 9, 0.3, 0.3, "#c9ccd8", C, 10.4, -1, false); ["#ff7aa8", "#7de3ff", "#ffd23f", "#9dffb0", "#ff9a5c", "#b38cff"].forEach((c, i) => { const x = C - 3.4 + i * 1.36; box(R, 1.05, 4.4, 1.6, c, x, 8.1, -1.4); box(R, 0.1, 0.5, 0.1, "#c9ccd8", x, 10.4, -1, false); });
    // street lamp
    { const l = this.lampPost; box(l, 0.4, 10, 0.4, "#3a3f8a", 0, 5, 0); box(l, 1.4, 1.3, 1.4, mat("#ffe59a", 0.9), 0, 10.5, 0, false); box(l, 1.8, 0.3, 1.8, "#3a3f8a", 0, 11.3, 0); l.position.set(X.night + 4.6, 0, 0.5); R.add(l); }
    // pet store shelf: nine bowls, one name
    const T = X.store; this.room(T, "#ffb8d2", "#c08ad0"); sign(R, "SOUP", "#ff5f8f", "#ffffff", 7, 1.9, T, 14.2, -5.6, 0, 130);
    for (let r = 0; r < 3; r++) { box(R, 11, 0.35, 2.6, "#c98a4f", T, 2.2 + r * 3.9, -4.4); for (let i = 0; i < 3; i++) { const n = 1 + (2 - r) * 3 + i, b = bowl(R); b.position.set(T - 3.4 + i * 3.4, 2.4 + r * 3.9, -4.4); sign(R, String(n), n === 9 ? "#ff8a2a" : "#7d8aff", "#ffffff", 1.1, 0.8, T - 3.4 + i * 3.4, 2.2 + r * 3.9, -3.0, 0, 260); if (n === 9) { const s = new Fish(b, FB, FF); s.g.position.y = 0.95; s.face("smile"); } } }
    this.clockTxt = box(R, 0.01, 0.01, 0.01, "#ffffff", 0, -5, 0, false);
  }
}
