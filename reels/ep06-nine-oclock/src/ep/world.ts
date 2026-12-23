// Episode 6 "Nine O'Clock": the town at night, the tall visitors, and a few rooms. Every set has its own place along x.
import * as THREE from "three";
import { box, mat, sign, rng, canvasTex, geo } from "./kit";
import { Char, Look, HEAD } from "./chars";

export const SKY_TOP = "#1a1650", SKY_HOR = "#6a4fae";
export const LOT = { street: 0, crowd: 240, hero: 480, baker: 560, gus: 640, dot: 720, dinner: 800, mayor: 880, side: 960, card: 1040 };
export const WALL = -4; // z of the wall (and the door) in every room

const sky = () => {
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color(SKY_TOP) }, hor: { value: new THREE.Color(SKY_HOR) } },
    vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }",
    fragmentShader: "uniform vec3 top; uniform vec3 hor; varying vec3 vP; void main(){ float h = clamp(vP.y*1.6+0.03,0.0,1.0); gl_FragColor = vec4(mix(hor, top, pow(h,0.65)),1.0); }",
  });
  const s = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 16), m); s.renderOrder = -10; s.frustumCulled = false; return s;
};
const gable = (w: number, d: number, rise: number, color: string) => {
  const sh = new THREE.Shape(); sh.moveTo(-w / 2, 0); sh.lineTo(w / 2, 0); sh.lineTo(0, rise); sh.closePath();
  const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false }), mat(color)); m.position.z = -d / 2; m.castShadow = m.receiveShadow = true; return m;
};
const windowAt = (g: THREE.Object3D, x: number, y: number, z: number, lit = true) => {
  box(g, 2.3, 2.5, 0.2, "#ffffff", x, y, z, false); box(g, 1.8, 2.0, 0.2, lit ? mat("#ffc861", 0.85) : "#3b3a7a", x, y, z + 0.08, false);
  box(g, 0.18, 2.0, 0.2, "#ffffff", x, y, z + 0.13, false); box(g, 1.8, 0.18, 0.2, "#ffffff", x, y, z + 0.14, false);
};
const house = (wall: string, roof: string, door: string, w = 10, lit = 0) => {
  const g = new THREE.Group(), d = 7, z = -d / 2; // front face at z = 0
  box(g, w, 11, d, wall, 0, 5.5, z); box(g, w + 0.3, 0.4, d + 0.3, "#ffffff", 0, 6.4, z, false);
  box(g, 3.4, 5.9, 0.2, "#ffffff", 0, 2.95, 0.05, false); box(g, 2.8, 5.5, 0.2, door, 0, 2.75, 0.13, false); box(g, 0.3, 0.3, 0.2, "#ffd23f", 0.95, 2.7, 0.27, false);
  for (const s of [-1, 1]) { windowAt(g, s * (w / 2 - 1.65), 3.6, 0.05, (lit + s) % 3 !== 0); windowAt(g, s * 2.6, 8.9, 0.05, (lit + s) % 2 === 0); }
  const r = gable(w + 1.2, d + 1, 4, roof); r.position.y = 11; r.position.z += z; g.add(r); return g;
};
const tree = (R: THREE.Object3D, x: number, z: number, s = 1) => { box(R, 0.9 * s, 3 * s, 0.9 * s, "#7a5a70", x, 1.5 * s, z); box(R, 4 * s, 3.4 * s, 4 * s, "#3fa58c", x, 4.4 * s, z); box(R, 2.8 * s, 1.8 * s, 2.8 * s, "#3fa58c", x, 6.9 * s, z); };
const lamppost = (R: THREE.Object3D, x: number, z: number) => { box(R, 0.35, 9.2, 0.35, "#4a4478", x, 4.6, z); box(R, 1.2, 1.3, 1.2, mat("#ffdf8a", 1), x, 9.7, z, false); box(R, 1.5, 0.25, 1.5, "#4a4478", x, 10.5, z); };

/** bowl of soup with steam */
export class Bowl {
  g = new THREE.Group(); puffs: THREE.Mesh[] = [];
  constructor(R: THREE.Object3D, s = 1) {
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.45, 0.6, 20), mat("#ffffff", 0.25)); b.position.y = 0.3; b.castShadow = true; this.g.add(b);
    const soup = new THREE.Mesh(new THREE.CylinderGeometry(0.64, 0.64, 0.05, 20), mat("#ff9a3c", 0.7)); soup.position.y = 0.61; this.g.add(soup);
    for (const [x, z, c] of [[-0.25, 0.1, "#ffd23f"], [0.2, 0.25, "#6fd08c"], [0.1, -0.25, "#ffd23f"]] as const) box(this.g, 0.18, 0.1, 0.18, mat(c, 0.3), x, 0.66, z, false);
    for (let i = 0; i < 3; i++) { const p = new THREE.Mesh(geo(0.26, 0.26, 0.26), new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.5, depthWrite: false })); this.g.add(p); this.puffs.push(p); }
    this.g.scale.setScalar(s); R.add(this.g);
  }
  steam(f: number) { this.puffs.forEach((p, i) => { const t = ((f / 45 + i / 3) % 1); p.position.set(Math.sin(t * 5 + i * 2) * 0.2, 0.8 + t * 1.7, 0); p.rotation.set(t * 2, t * 3, 0); p.scale.setScalar(0.7 + t * 0.9); (p.material as THREE.MeshBasicMaterial).opacity = 0.55 * (1 - t); }); }
}

/** the ones who knock: lamppost-tall, no face */
export class Tall {
  root = new THREE.Group(); torso = new THREE.Group(); head = new THREE.Group(); armL = new THREE.Group(); armR = new THREE.Group(); legL = new THREE.Group(); legR = new THREE.Group(); bowl: Bowl;
  constructor(R: THREE.Object3D, color: string, scarf?: string) {
    for (const [g, x] of [[this.legL, -0.45], [this.legR, 0.45]] as const) { g.position.set(x, 4.6, 0); box(g, 0.72, 4.6, 0.8, color, 0, -2.3, 0); this.root.add(g); }
    this.torso.position.y = 4.5; this.root.add(this.torso); box(this.torso, 1.8, 3.4, 1.15, color, 0, 1.7, 0);
    for (const [g, x] of [[this.armL, -1.25], [this.armR, 1.25]] as const) { g.position.set(x, 3.2, 0); box(g, 0.6, 4.6, 0.65, color, 0, -2.2, 0); this.torso.add(g); }
    this.head.position.y = 3.4; this.torso.add(this.head); box(this.head, 1.7, 1.8, 1.5, color, 0, 1.0, 0);
    if (scarf) { box(this.torso, 1.95, 0.55, 1.5, scarf, 0, 3.35, 0); box(this.torso, 0.5, 1.7, 0.16, scarf, 0.5, 2.5, 0.68); }
    this.bowl = new Bowl(this.root, 1.1); this.bowl.g.position.set(0, 6.0, 4.0); R.add(this.root);
  }
  reset() { for (const g of [this.armL, this.armR, this.legL, this.legR, this.torso, this.head]) g.rotation.set(0, 0, 0); this.root.rotation.set(0, 0, 0); this.root.visible = false; this.bowl.g.visible = false; }
  offer() { this.armL.rotation.set(-1.15, 0, 0.22); this.armR.rotation.set(-1.15, 0, -0.22); this.bowl.g.visible = true; }
}

const noteTex = () => canvasTex(700, 700, (g) => {
  g.fillStyle = "#fff6dc"; g.fillRect(0, 0, 700, 700); g.strokeStyle = "#a9c8ee"; g.lineWidth = 4; for (let y = 120; y < 700; y += 82) { g.beginPath(); g.moveTo(0, y); g.lineTo(700, y); g.stroke(); }
  g.fillStyle = "#2b2350"; g.textAlign = "center"; g.textBaseline = "middle";
  ["ARE YOU", "OKAY IN", "THERE?"].forEach((t, i) => { g.save(); g.translate(350, 175 + i * 170); g.rotate([-0.04, 0.03, -0.02][i]); g.font = '900 132px "Inter", "DejaVu Sans", Arial, sans-serif'; g.fillText(t, 0, 0); g.restore(); });
});

export class World {
  root = new THREE.Group(); sun: THREE.DirectionalLight; hemi: THREE.HemisphereLight; lamp: THREE.PointLight;
  cast: Record<string, Char> = {}; talls: Tall[] = []; friend: Tall;
  door = new THREE.Group(); wood: THREE.Object3D[] = []; steel: THREE.Object3D[] = []; note: THREE.Mesh; card = new THREE.Group(); locks: THREE.Group[] = [];
  rattle: THREE.Object3D[] = []; pot = new THREE.Group(); heroBowl: Bowl; gift: Bowl; tv: THREE.Mesh; steelOut = new THREE.Group(); steelShow = new THREE.Group(); bed = new THREE.Group(); crowdRow = new THREE.Group(); sideDoor = new THREE.Group();
  constructor() {
    const R = this.root; R.add(sky());
    this.hemi = new THREE.HemisphereLight("#ffffff", "#ffffff", 1); R.add(this.hemi);
    this.sun = new THREE.DirectionalLight("#ffffff", 1); this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048); this.sun.shadow.radius = 6; this.sun.shadow.bias = -0.0006; this.sun.shadow.normalBias = 0.05;
    const sc = this.sun.shadow.camera; sc.left = -34; sc.right = 34; sc.top = 36; sc.bottom = -30; sc.near = 1; sc.far = 150; R.add(this.sun); R.add(this.sun.target);
    this.lamp = new THREE.PointLight("#ffb45e", 0, 40, 1.6); R.add(this.lamp);
    const flat = (w: number, d: number, c: string, x: number, z: number, y: number) => { // Ground layers are painted in order (lowest first) before everything else, with no depth test between them:
      // nearly coplanar planes this large otherwise swap places for single frames.
      const g = (mat(c) as THREE.MeshLambertMaterial).clone(); g.depthTest = g.depthWrite = false;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), g); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; m.renderOrder = -9 + y * 10; R.add(m); };
    flat(2600, 700, "#5fb59a", 520, 0, 0);
    const wc = ["#ffb3d1", "#ffe58a", "#c6b5ff", "#9ad4ff", "#ffbd94", "#8fe8c6"], rc = ["#e0608f", "#6a5ad8", "#35a98a", "#e8854a"], dc = ["#35a98a", "#e0608f", "#6a5ad8", "#e8854a"], r = rng(5);
    // moon and stars
    for (const x of [LOT.street, LOT.crowd, LOT.mayor]) for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.CircleGeometry(22, 32), new THREE.MeshBasicMaterial({ color: "#fff3c9", fog: false })); m.position.set(x + (s < 0 ? -45 : 60), 135, s * 330); m.lookAt(x, 0, 0); R.add(m); }
    const pts: number[] = []; for (let i = 0; i < 700; i++) { const a = r() * 6.283, e = 0.12 + r() * 1.2; pts.push(520 + Math.cos(a) * Math.cos(e) * 860, Math.sin(e) * 700, Math.sin(a) * Math.cos(e) * 600); }
    const sg = new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3)); R.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: "#ffffff", size: 3, sizeAttenuation: false, fog: false })));
    const row = (cx: number, n: number, gap: number, z: number, ry: number, seed: number, P: THREE.Object3D = R) => { for (let i = 0; i < n; i++) { const k = Math.abs(i * 5 + seed), h = house(wc[k % 6], rc[k % 4], dc[(k + 1) % 4], 10, k); h.position.set(cx + (i - (n - 1) / 2) * gap, 0, z); h.rotation.y = ry; P.add(h); } };
    const road = (x: number) => { flat(200, 9, "#d9c3d8", x, 2, 0.03); flat(200, 13, "#6d63a8", x, 13.5, 0.03); flat(200, 0.5, "#e8e0ff", x, 13.5, 0.06); };
    for (const x of [LOT.street, LOT.crowd, LOT.mayor]) { road(x); const P = x === LOT.crowd ? this.crowdRow : R; row(x, 7, 14, -3, 0, 3, P); row(x, 8, 15, -40, 0, 1); for (let i = 0; i < 6; i++) tree(P, x - 42 + i * 14 + 7, -8, 0.8); } R.add(this.crowdRow);
    row(LOT.crowd, 9, 14, 62, Math.PI, 2); for (const x of [-9.5, 9.5]) lamppost(R, LOT.crowd + x, 7); for (const x of [-35, -7]) lamppost(R, LOT.street + x, 7);
    this.sun.shadow.autoUpdate = true;

    // ---- rooms: back wall with a door in it
    const room = (x: number, wall: string, floor: string, door: string, hole = false) => {
      flat(44, 26, floor, x, 8.9, 0.05);
      if (hole) { for (const s of [-1, 1]) box(R, 15, 14, 0.5, wall, x + s * 9, 7, WALL - 0.3); box(R, 3, 8.4, 0.5, wall, x, 9.8, WALL - 0.3); } else box(R, 40, 14, 0.5, wall, x, 7, WALL - 0.3);
      for (const s of [-1, 1]) { box(R, 14.5, 0.7, 0.2, "#ffffff", x + s * 9.2, 0.35, WALL + 0.06, false); box(R, 0.4, 5.9, 0.4, "#ffffff", x + s * 1.65, 2.95, WALL + 0.05); } box(R, 3.7, 0.4, 0.4, "#ffffff", x, 5.8, WALL + 0.05);
      if (hole) return; const d = new THREE.Group(); d.position.set(x, 0, WALL + 0.05); box(d, 2.9, 5.6, 0.25, door, 0, 2.8, 0); box(d, 0.35, 0.35, 0.3, "#ffd23f", 1.0, 2.7, 0.2, false); R.add(d); this.rattle.push(d);
    };
    room(LOT.baker, "#ffcf9e", "#e8a878", "#a8623a"); room(LOT.gus, "#9fdcc8", "#d9b48c", "#6a5ad8"); room(LOT.dot, "#c9b6ff", "#e6c0d6", "#e8854a"); room(LOT.dinner, "#ffe08a", "#e6b08c", "#e0608f");
    room(LOT.hero, "#ff9fb8", "#d9a88c", "", true);
    const D = this.door; D.position.set(LOT.hero - 1.45, 0, WALL + 0.05); R.add(D); // hinged on its left edge, opens outwards
    this.wood = [box(D, 2.9, 5.6, 0.25, "#35a98a", 1.45, 2.8, 0), box(D, 0.35, 0.35, 0.3, "#ffd23f", 2.45, 2.7, 0.2, false)];
    this.steel = [box(D, 2.9, 5.6, 0.45, "#a9b2c9", 1.45, 2.8, 0), box(D, 0.9, 0.3, 0.3, "#5a6280", 2.2, 2.7, 0.3, false)]; for (const y of [0.5, 5.1]) for (const x of [0.4, 1.45, 2.5]) this.steel.push(box(D, 0.3, 0.3, 0.12, "#7d86a3", x, y, 0.26, false));
    // hero's bed, right by the door
    const bed = (x: number, c: string, R: THREE.Object3D) => { box(R, 7.4, 1.0, 3.4, "#a8623a", x, 0.8, -1.6); box(R, 7.0, 0.6, 3.2, "#ffffff", x, 1.5, -1.6); box(R, 0.5, 3.4, 3.5, "#8a4f30", x - 3.8, 1.7, -1.6); box(R, 1.6, 0.6, 2.4, "#fff3d6", x - 2.4, 2.0, -1.6); box(R, 4.0, 2.3, 3.5, c, x + 1.4, 2.0, -1.6); };
    bed(LOT.hero + 5.9, "#8fb8ff", this.bed); R.add(this.bed); bed(LOT.gus + 0.6, "#ff9f6e", R);
    // eleven locks
    const lx = [0.2, -0.75, 0.95, -0.2, 0.7, -0.95, 0.35, -0.55, 0.95, -0.1, 0.5], ly = [5.1, 4.7, 4.5, 4.1, 3.7, 3.4, 3.1, 2.4, 1.9, 1.5, 0.8];
    lx.forEach((x, i) => { const g = new THREE.Group(); g.position.set(LOT.baker + x, ly[i], WALL + 0.32); box(g, 0.62, 0.55, 0.25, i % 2 ? "#ffd23f" : "#c5cbe0", 0, 0, 0); box(g, 0.12, 0.35, 0.12, "#6d7490", -0.18, 0.4, 0); box(g, 0.12, 0.35, 0.12, "#6d7490", 0.18, 0.4, 0); box(g, 0.48, 0.12, 0.12, "#6d7490", 0, 0.58, 0); box(g, 0.12, 0.2, 0.06, "#3a3550", 0, -0.02, 0.14, false); R.add(g); this.locks.push(g); });
    // tv, sofa
    const TX = LOT.dot; box(R, 6.6, 1.3, 2.2, "#ff8fb1", TX, 0.9, -0.6); box(R, 6.6, 2.6, 0.8, "#ff8fb1", TX, 1.9, -1.9); for (const s of [-1, 1]) box(R, 0.8, 2.2, 2.6, "#e0608f", TX + s * 3.5, 1.1, -0.7);
    box(R, 3.4, 2.4, 0.9, "#3a3550", TX + 0.0, 1.5, 5.2); this.tv = box(R, 3.0, 2.0, 0.1, mat("#9be8ff", 1), TX, 1.5, 4.7, false);
    // dinner table
    const T = LOT.dinner; box(R, 6.6, 0.35, 2.4, "#ffffff", T, 2.3, 1.6); for (const s of [-1, 1]) box(R, 0.4, 2.1, 0.4, "#b98058", T + s * 2.8, 1.05, 1.6); for (const x of [-2.1, 0, 2.1]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.5, 0.12, 20), mat("#8fb8ff")); p.position.set(T + x, 2.54, 1.8); R.add(p); box(R, 0.4, 0.25, 0.4, "#e8854a", T + x, 2.7, 1.8, false); }
    // mayor's stand
    const M = LOT.mayor; box(R, 3.0, 3.0, 1.4, "#6a5ad8", M, 1.5, 7); box(R, 3.3, 0.3, 1.7, "#ffffff", M, 3.1, 7); sign(R, "DANGER", "#ff3b5c", "#ffffff", 2.6, 0.9, M, 1.7, 7.75);
    const S = this.steelShow; box(S, 2.9, 5.6, 0.45, "#a9b2c9", 0, 2.8, 0); box(S, 0.9, 0.3, 0.3, "#5a6280", 0.8, 2.7, 0.3, false); for (const y of [0.5, 5.1]) for (const x of [-1.05, 0, 1.05]) box(S, 0.3, 0.3, 0.12, "#7d86a3", x, y, 0.27, false); R.add(S); this.steelOut = S.clone(); R.add(this.steelOut);
    // the cutaway: one door seen edge-on, warm side and cold side
    const Q = this.sideDoor; Q.position.set(LOT.side, 0, 0); R.add(Q);
    box(Q, 0.5, 5.8, 3.0, "#35a98a", 0, 2.9, 0); box(Q, 0.7, 14, 4, "#ff9fb8", 0, 12.9, 0); flat(30, 24, "#d9a88c", LOT.side - 15.2, 6, 0.05); flat(30, 24, "#6d63a8", LOT.side + 15.2, 6, 0.05);
    box(R, 30, 24, 0.4, "#ffb7a0", LOT.side - 15.2, 12, -4, false); box(R, 30, 24, 0.4, mat("#322a78", 0.25), LOT.side + 15.2, 12, -4, false); windowAt(R, LOT.side - 3.6, 8.2, -3.75); for (let i = 0; i < 14; i++) box(R, 0.16, 0.16, 0.05, mat("#ffffff", 1), LOT.side + 1.2 + r() * 7, 6.5 + r() * 9, -3.75, false);
    // note
    const nt = new THREE.MeshLambertMaterial({ map: noteTex(), emissive: "#554a30", emissiveIntensity: 0.5 }); this.note = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.7), nt); this.note.rotation.x = -Math.PI / 2; R.add(this.note);
    const cm = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 5.2), new THREE.MeshBasicMaterial({ map: (nt.map) })); cm.position.set(LOT.card, 6.6, 1); this.card.add(cm); box(R, 40, 40, 0.3, "#d9a88c", LOT.card, 6, 0, false); R.add(this.card);

    // ---- cast
    const L = (o: Partial<Look>): Look => ({ skin: "#ffd4b0", shirt: "#7d8aff", pants: "#4b4f9c", hair: "#5a3a2a", ...o }), c = this.cast;
    c.hero = new Char(L({ skin: "#f2b98e", shirt: "#ff4f6d", pants: "#ffffff", hair: "#4a2c20", bow: "#ffd23f", shoes: "#ff4f6d", stripe: "#ffffff" }));
    c.dot = new Char(L({ skin: "#ffd9bf", shirt: "#b38cff", pants: "#3f8fe0", hair: "#ff8a3d", hairStyle: "pigtails", shoes: "#ffffff" }));
    c.bro = new Char(L({ skin: "#ffd9bf", shirt: "#ffd23f", pants: "#7d6ff0", hair: "#ff8a3d", shoes: "#ffffff" }));
    c.gus = new Char(L({ skin: "#f5c6a0", shirt: "#2ec4b6", pants: "#f0e0c0", hair: "#ffffff", hairStyle: "bald", glasses: true, beard: "#ffffff", shoes: "#7a4a2c", collar: "#ffffff" }));
    c.mayor = new Char(L({ skin: "#e8a57a", shirt: "#ffc83d", pants: "#ffc83d", hair: "#3a2a5a", topHat: "#6b4bd6", sash: "#ff5a8a", shoes: "#3a2a5a" }));
    c.baker = new Char(L({ skin: "#8d5a3b", shirt: "#ffffff", pants: "#8fb8ff", hair: "#2a1d18", apron: "#ffb0c8", shoes: "#3a2a5a" }));
    c.ma = new Char(L({ skin: "#c98b62", shirt: "#ff8fb1", pants: "#7d6ff0", hair: "#2a1d18", hairStyle: "bun" })); c.pa = new Char(L({ skin: "#c98b62", shirt: "#5fb8ff", pants: "#4b4f9c", hair: "#2a1d18" })); c.kid = new Char(L({ skin: "#c98b62", shirt: "#7de3c0", pants: "#3f8fe0", hair: "#2a1d18", hairStyle: "pigtails" }));
    Object.values(c).forEach((ch) => R.add(ch.root));
    // the pot
    const p = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.25, 1.3, 24), mat("#aab3cc")); p.position.y = 0.5; p.castShadow = true; this.pot.add(p); for (const s of [-1, 1]) box(this.pot, 0.7, 0.2, 0.4, "#5a6280", s * 1.55, 0.5, 0); this.pot.position.set(0, HEAD.h - 0.1, 0); c.gus.head.add(this.pot);

    // ---- the visitors
    const tc = ["#6a5cb8", "#7f70cc", "#594ca6"]; for (let i = 0; i < 34; i++) this.talls.push(new Tall(R, tc[i % 3])); this.friend = new Tall(R, "#8a7bd8", "#ffd23f");
    this.heroBowl = new Bowl(R, 0.9); this.gift = new Bowl(R, 1.1);
  }
}
