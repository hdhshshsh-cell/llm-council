// Episode 4: a sunny pastel street. Every gag has its own lot along x, so nothing from one scene can block another.
import * as THREE from "three";
import { box, mat, sign, rng } from "./kit";
import { Char, Look, HEAD } from "./chars";

export const SKY_TOP = "#58b4ff", SKY_HOR = "#ffe3ef";
/** lot centres (x) */
export const LOT = { rule: 0, small: 45, big: 90, gus: 135, plum: 180, mayor: 225, dinner: 270, hero: 330 };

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

export class World {
  root = new THREE.Group(); sun: THREE.DirectionalLight;
  cast: Record<string, Char> = {}; extras: Char[] = [];
  houses: Record<string, House> = {};
  facade = new THREE.Group(); tiny: House; clouds: THREE.Group[] = [];
  mini: House; halo: THREE.Mesh; badHair = new THREE.Group(); frosting = new THREE.Group();
  bike = new THREE.Group(); plate = new THREE.Group(); table = new THREE.Group();
  constructor() {
    const R = this.root; R.add(sky());
    R.add(new THREE.HemisphereLight("#ffffff", "#d9f5d0", 1.9)); R.add(new THREE.AmbientLight("#ffffff", 0.35));
    this.sun = new THREE.DirectionalLight("#fff4e0", 2.0); this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048); this.sun.shadow.radius = 6; this.sun.shadow.bias = -0.0006; this.sun.shadow.normalBias = 0.05;
    const sc = this.sun.shadow.camera; sc.left = -28; sc.right = 28; sc.top = 32; sc.bottom = -28; sc.near = 1; sc.far = 140;
    R.add(this.sun); R.add(this.sun.target);
    const flat = (w: number, d: number, c: string, z: number, y: number) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat(c)); m.rotation.x = -Math.PI / 2; m.position.set(165, y, z); m.receiveShadow = true; R.add(m); };
    flat(1400, 700, "#a6ecA0".toLowerCase(), 0, 0); flat(1400, 6, "#ffeedd", 4.5, 0.03); flat(1400, 12, "#b9b4e6", 13.6, 0.03); flat(1400, 0.5, "#ffffff", 13.6, 0.06);
    // backdrop: far houses, trees and clouds
    const wc = ["#ffd0e4", "#fff09a", "#d2c4ff", "#a9ddff", "#ffc9a8", "#9ff0d0"], rc = ["#ff7aa8", "#7d6ff0", "#3fc4a0", "#ff9a5c"], r = rng(5);
    for (let i = 0; i < 32; i++) { const h = new House(wc[i % 6], rc[(i * 3) % 4], rc[i % 4], 9 + (i % 3)); h.root.position.set(-45 + i * 14, 0, -44 - (i % 2) * 5); R.add(h.root); }
    for (let i = 0; i < 40; i++) tree(R, -40 + i * 11 + r() * 4, -27 - r() * 6, 0.9 + r() * 0.5, i % 3 ? "#4fd08c" : "#7be0a0");
    for (let i = 0; i < 26; i++) { const g = new THREE.Group(); box(g, 14, 4, 4, mat("#ffffff", 0.35), 0, 0, 0, false); box(g, 8, 4, 4, mat("#ffffff", 0.35), 1, 3, 0, false); g.position.set(-90 + i * 22, 44 + r() * 34, -150); R.add(g); this.clouds.push(g); }
    for (const x of Object.values(LOT)) for (const s of [-1, 1]) { tree(R, x + s * 12.5, -5, 1.0, "#5cd896"); for (let k = 0; k < 5; k++) box(R, 0.35, 1.4, 0.2, "#ffffff", x + s * (8.4 + k * 0.8), 0.7, 0.6); box(R, 4, 0.2, 0.15, "#ffffff", x + s * 10, 0.95, 0.5); }

    const H = this.houses, add = (k: string, h: House) => { H[k] = h; h.root.position.set((LOT as Record<string, number>)[k], 0, -3); R.add(h.root); };
    add("rule", new House("#ffd0e4", "#7d6ff0", "#3fc4a0")); add("small", new House("#a9ddff", "#ff9a5c", "#ff7aa8")); add("big", new House("#fff09a", "#ff7aa8", "#7d6ff0"));
    add("gus", new House("#9ff0d0", "#ff9a5c", "#7d6ff0")); add("plum", new House("#d2c4ff", "#ff7aa8", "#ffb52e")); add("mayor", new House("#ffe9a8", "#7d6ff0", "#ff5a8a", 15)); add("dinner", new House("#ffc9a8", "#3fc4a0", "#7d6ff0"));

    // the hero's "house": a painted cardboard front held up by sticks (only ever filmed from the front until it falls)
    const F = this.facade, W0 = 14, H0 = 15; F.position.set(LOT.hero, 0, -3); R.add(F);
    box(F, W0, H0, 0.3, "#ff9fbd", 0, H0 / 2, -0.2); box(F, W0 - 0.1, H0 - 0.1, 0.2, "#c99a63", 0, H0 / 2, -0.36, false);
    const g1 = gable(W0 + 1.4, 0.4, 5, "#7d6ff0"); g1.position.set(0, H0, -0.4); F.add(g1);
    const g2 = gable(W0 + 1.2, 0.2, 4.9, "#c99a63"); g2.position.set(0, H0, -0.56); F.add(g2);
    box(F, W0 + 0.2, 0.4, 0.2, "#ffffff", 0, 7.2, 0.05, false); doorAt(F, 0, 0.05, "#3fc4a0");
    for (const s of [-1, 1]) { windowAt(F, s * 4.6, 3.7, 0.05); windowAt(F, s * 4.6, 10.8, 0.05); } windowAt(F, 0, 10.8, 0.05);
    for (const s of [-1, 1]) { const b = box(F, 0.4, 10, 0.4, "#a8744f", s * 4, 4.2, -3.8); b.rotation.x = 0.62; }
    this.tiny = new House("#ff9fbd", "#7d6ff0", "#3fc4a0"); this.tiny.root.position.set(LOT.hero, 0, -21); R.add(this.tiny.root);

    // ---- cast
    const L = (o: Partial<Look>): Look => ({ skin: "#ffd4b0", shirt: "#7d8aff", pants: "#4b4f9c", hair: "#5a3a2a", ...o }), c = this.cast;
    c.hero = new Char(L({ skin: "#f2b98e", shirt: "#ff4f6d", pants: "#ffffff", hair: "#4a2c20", bow: "#ffd23f", shoes: "#ff4f6d", stripe: "#ffffff" }));
    c.dot = new Char(L({ skin: "#ffd9bf", shirt: "#b38cff", pants: "#3f8fe0", hair: "#ff8a3d", hairStyle: "pigtails", shoes: "#ffffff" }));
    c.gus = new Char(L({ skin: "#f5c6a0", shirt: "#2ec4b6", pants: "#f0e0c0", hair: "#ffffff", hairStyle: "bald", glasses: true, beard: "#ffffff", shoes: "#7a4a2c", collar: "#ffffff" }));
    c.mayor = new Char(L({ skin: "#e8a57a", shirt: "#ffc83d", pants: "#ffc83d", hair: "#3a2a5a", topHat: "#6b4bd6", sash: "#ff5a8a", shoes: "#3a2a5a" }));
    c.plum = new Char(L({ skin: "#c98b62", shirt: "#ff8fb1", pants: "#7d6ff0", hair: "#2a1d18", hairStyle: "bun", apron: "#ffffff" }));
    Object.values(c).forEach((ch) => R.add(ch.root));
    const skins = ["#ffd4b0", "#8d5a3b", "#e8a57a", "#c98b62", "#ffe0c8", "#f5c6a0"], shirts = ["#5fe0ff", "#ffd23f", "#7de3c0", "#ff8fb1", "#d2c4ff", "#ffb07a"], hairs = ["#5a3a2a", "#2a1d18", "#ff8a3d", "#ffd23f"];
    for (let i = 0; i < 6; i++) { const e = new Char(L({ skin: skins[i], shirt: shirts[i], pants: ["#4b4f9c", "#7d6ff0", "#3f8fe0"][i % 3], hair: hairs[i % 4], hairStyle: i % 3 === 1 ? "pigtails" : i % 3 === 2 ? "bun" : "short", shoes: "#ffffff" })); this.extras.push(e); R.add(e.root); }

    // ---- props
    this.mini = new House("#ffe9a8", "#7d6ff0", "#ff5a8a", 15); c.mayor.prop.add(this.mini.root);
    this.halo = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.13, 10, 32), mat("#ffe066", 0.7)); this.halo.rotation.x = Math.PI / 2 - 0.25; this.halo.position.set(0, HEAD.h + 2.1, 0); c.hero.head.add(this.halo);
    // the awful haircut: a bald strip and random spikes
    ([[-0.8, 0.9, 0.5], [-0.35, 0.4, -0.7], [0.75, 1.0, 0.25], [0.95, 0.5, -0.9]] as const).forEach(([x, h, rz]) => { const b = box(this.badHair, 0.36, h, 0.36, "#4a2c20", x, 0.4 + h / 2, HEAD.d * 0.8); b.rotation.z = -rz; });
    box(this.badHair, 0.5, 0.12, HEAD.d + 0.2, "#f2b98e", 0.15, 0.3, HEAD.d / 2, false); c.hero.lid.add(this.badHair);
    // frosting around the mouth
    ([[-0.42, 0.42, 0.3], [0.4, 0.36, 0.36], [0.62, 0.62, 0.2], [-0.05, 0.2, 0.34]] as const).forEach(([x, y, s], i) => box(this.frosting, s, s * 0.8, 0.12, i % 2 ? "#ffffff" : "#ff9fd0", x, y, HEAD.d / 2 + 0.07, false)); c.hero.head.add(this.frosting);
    // the broken bike
    for (const [x, y, rz] of [[-1.3, 0.95, 0], [1.9, 0.2, 1]] as const) { const w = new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.13, 8, 24), mat("#3a3550")); w.position.set(x, y, 0); if (rz) w.rotation.x = Math.PI / 2; w.castShadow = true; this.bike.add(w); }
    const bar = (len: number, x: number, y: number, rz: number, col = "#ff5a8a") => { const b = box(this.bike, len, 0.2, 0.2, col, x, y, 0); b.rotation.z = rz; };
    bar(2.0, -0.4, 1.4, 0.45); bar(1.5, 0.4, 1.1, -0.9); bar(1.7, -0.5, 0.95, 0); bar(0.9, 0.6, 2.0, 0.9, "#ffffff"); box(this.bike, 0.8, 0.2, 0.4, "#3a3550", -0.7, 2.0, 0); R.add(this.bike);
    // an empty cake plate with crumbs
    const pl = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 0.8, 0.14, 24), mat("#ffffff")); pl.castShadow = true; this.plate.add(pl);
    box(this.plate, 0.3, 0.2, 0.3, "#ff9fd0", 0.2, 0.17, 0.3); box(this.plate, 0.2, 0.14, 0.2, "#e8b070", -0.35, 0.14, 0.1); R.add(this.plate);
    // the dinner table
    box(this.table, 7.4, 0.35, 2.6, "#ffffff", 0, 2.35, 0); box(this.table, 7.5, 1.0, 2.7, "#ff9fbd", 0, 1.95, 0); for (const x of [-3, 3]) box(this.table, 0.4, 2, 0.4, "#b98058", x, 1, 0);
    box(this.table, 1.7, 0.9, 1.1, "#a8623a", 0, 3.0, 0); for (const s of [-1, 1]) box(this.table, 0.3, 0.3, 0.8, "#ffe9d0", s * 0.6, 3.1, 0.8);
    for (const x of [-2.4, 2.4]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.5, 0.1, 20), mat("#a9ddff")); p.position.set(x, 2.6, 0.3); this.table.add(p); }
    R.add(this.table); this.table.position.set(LOT.dinner, 0, 2.6);
  }
}
