// One place, revisited: the town square on Christmas Eve. Pastel midnight (lavender to pink sky, big moon,
// lit windows) so the frame stays bright and saturated. Giant tree, clock tower, presents everywhere.
import * as THREE from "three";
import { box, mat, sign, canvasTex, geo, rng, gold } from "./kit";
import { Char, Look, Present, fruitcake, HEAD, BODY, Snowman, SnowLook, snowStatue } from "./chars";

export const SKY_TOP = "#7d6ff0", SKY_HOR = "#ffc2dc";

const sky = () => {
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color(SKY_TOP) }, hor: { value: new THREE.Color(SKY_HOR) } },
    vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }",
    fragmentShader: "uniform vec3 top; uniform vec3 hor; varying vec3 vP; void main(){ float h = clamp(vP.y*1.5+0.05,0.0,1.0); gl_FragColor = vec4(mix(hor, top, pow(h,0.7)),1.0); }",
  });
  const s = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 16), m);
  s.renderOrder = -10;
  return s;
};

const snowTex = () => {
  const t = canvasTex(512, 512, (g) => {
    g.fillStyle = "#f3f1ff"; g.fillRect(0, 0, 512, 512);
    const r = rng(11);
    for (let i = 0; i < 90; i++) { g.fillStyle = r() > 0.5 ? "#e6e4fb" : "#ffffff"; g.beginPath(); g.ellipse(r() * 512, r() * 512, 20 + r() * 40, 8 + r() * 14, 0, 0, Math.PI * 2); g.fill(); }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(24, 24);
  return t;
};

type B = { x: number; z: number; w: number; h: number; d: number; wall: string; roof: string; face: number; trim?: string };
const house = (root: THREE.Object3D, b: B, signText?: [string, string, string]) => {
  const g = new THREE.Group(); g.position.set(b.x, 0, b.z); g.rotation.y = b.face; root.add(g);
  box(g, b.w, b.h, b.d, b.wall, 0, b.h / 2, 0);
  // gable roof with snow on top
  const rd = b.d + 0.8, rise = b.d * 0.42, rw = b.w + 0.8;
  const sh = new THREE.Shape(); sh.moveTo(-rd / 2, 0); sh.lineTo(rd / 2, 0); sh.lineTo(0, rise); sh.closePath();
  const rg = new THREE.ExtrudeGeometry(sh, { depth: rw, bevelEnabled: false }); rg.center();
  const roof = new THREE.Mesh(rg, mat(b.roof)); roof.rotation.y = Math.PI / 2; roof.position.set(0, b.h + rise / 2, 0); roof.castShadow = true; g.add(roof);
  const snow = new THREE.Mesh(rg, mat("#ffffff")); snow.rotation.y = Math.PI / 2; snow.scale.set(1.02, 0.35, 1.02); snow.position.set(0, b.h + rise * 0.78, 0); g.add(snow);
  const zf = b.d / 2 + 0.05;
  for (let row = 0; row < 2; row++) for (let i = 0; i < 2; i++) {
    const x = (i - 0.5) * (b.w / 2.1), y = b.h * (0.5 + row * 0.27);
    box(g, 1.7, 1.9, 0.2, b.trim ?? "#ffffff", x, y, zf, false);
    box(g, 1.3, 1.5, 0.14, mat("#ffe08a", 0.9), x, y, zf + 0.06, false);
  }
  box(g, 2.0, 3.0, 0.25, b.trim ?? "#ffffff", 0, 1.5, zf, false);
  box(g, 1.6, 2.7, 0.3, "#ff7aa8", 0, 1.35, zf + 0.02, false);
  // wreath
  const wr = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.16, 8, 16), mat("#3fc47a")); wr.position.set(0, 2.1, zf + 0.25); g.add(wr);
  // string lights along the eave
  const cols = ["#ff5a8a", "#ffd23f", "#5fe0ff", "#8dff8a", "#c08bff"];
  for (let i = 0; i <= 10; i++) { const x = -b.w / 2 + (b.w * i) / 10; box(g, 0.26, 0.32, 0.26, mat(cols[i % 5], 1.0), x, b.h - 0.25 - Math.sin((i / 10) * Math.PI) * 0.4, zf + 0.25, false); }
  if (signText) sign(g, signText[0], signText[1], signText[2], Math.min(b.w - 1.2, 7), 1.5, 0, b.h * 0.27 + 2.3, zf + 0.16);
  return g;
};

const pine = (root: THREE.Object3D, x: number, z: number, s = 1) => {
  box(root, 0.6 * s, 1.4 * s, 0.6 * s, "#a8744f", x, 0.7 * s, z);
  [[3.2, 1.6], [2.4, 3.0], [1.5, 4.2]].forEach(([w, y]) => { box(root, w * s, 1.3 * s, w * s, "#38c08a", x, y * s, z); box(root, w * s * 1.02, 0.25 * s, w * s * 1.02, "#ffffff", x, (y + 0.6) * s, z, false); });
};
const lamp = (root: THREE.Object3D, x: number, z: number) => {
  box(root, 0.3, 5.4, 0.3, "#5b5a8a", x, 2.7, z);
  box(root, 0.9, 0.9, 0.9, mat("#fff0b0", 1.1), x, 5.8, z, false);
  box(root, 1.1, 0.25, 1.1, "#5b5a8a", x, 6.35, z);
};

const clockTex = (hourA: number, minA: number) => canvasTex(256, 256, (g) => {
  g.fillStyle = "#fff6e0"; g.beginPath(); g.arc(128, 128, 120, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "#ff7aa8"; g.lineWidth = 14; g.stroke();
  g.fillStyle = "#4b3f7a";
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; g.beginPath(); g.arc(128 + Math.sin(a) * 92, 128 - Math.cos(a) * 92, i % 3 ? 6 : 11, 0, Math.PI * 2); g.fill(); }
  g.strokeStyle = "#4b3f7a"; g.lineCap = "round";
  g.lineWidth = 14; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(hourA) * 52, 128 - Math.cos(hourA) * 52); g.stroke();
  g.lineWidth = 9; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(minA) * 82, 128 - Math.cos(minA) * 82); g.stroke();
  g.fillStyle = "#ff5a8a"; g.beginPath(); g.arc(128, 128, 12, 0, Math.PI * 2); g.fill();
});

export type Spot = { x: number; z: number };
// where each mini-scene happens around the square (camera aims are built from these)
export const SPOTS = {
  gus: { x: -9, z: -2 }, mayor: { x: 9, z: -3 }, plum: { x: -5, z: 8 }, hero: { x: 3, z: 7 }, dot: { x: 7, z: 7 },
};

export class World {
  root = new THREE.Group();
  sun: THREE.DirectionalLight;
  cast: Record<string, Char> = {};
  extras: Char[] = [];
  gifts: Record<string, Present> = {};
  pile: Present[] = [];
  clockFace: THREE.MeshBasicMaterial;
  clockTexes: THREE.Texture[] = [];
  snow: THREE.InstancedMesh;
  snow0: { x: number; y: number; z: number; v: number }[] = [];
  fireworks: { g: THREE.Group; parts: THREE.Mesh[]; c: THREE.Vector3 }[] = [];
  confetti: THREE.InstancedMesh;
  heroGlow: THREE.Mesh;
  beams = new THREE.Group();
  snow2: Record<string, Snowman> = {};
  genSnow: Snowman[] = [];
  statueG = new THREE.Group();
  cakeFly = new THREE.Group();
  stall = new THREE.Group();
  carrotProp = new THREE.Group();
  scarfProp = new THREE.Group();
  // episode 3
  skyU!: Record<string, THREE.IUniform>;
  moon!: THREE.Mesh;
  counter = new THREE.Group();
  archOld!: THREE.Mesh; archNew!: THREE.Mesh;
  cookie = new THREE.Group();
  phone = new THREE.Group();
  banner = new THREE.Group();
  welcome = new THREE.Group();
  heroMus = new THREE.Group(); heroHat = new THREE.Group(); heroTag = new THREE.Group(); heroBow!: THREE.Object3D;
  bakerMus = new THREE.Group();
  constructor() {
    const R = this.root;
    const skyM = sky(); R.add(skyM); this.skyU = (skyM.material as THREE.ShaderMaterial).uniforms;
    // moon
    const moon = new THREE.Mesh(new THREE.CircleGeometry(16, 48), new THREE.MeshBasicMaterial({ color: "#fff6d6", fog: false }));
    moon.position.set(-90, 120, -420); R.add(moon); this.moon = moon;
    const hemi = new THREE.HemisphereLight("#fff0ff", "#c9c2ff", 1.9); R.add(hemi);
    R.add(new THREE.AmbientLight("#ffffff", 0.35));
    this.sun = new THREE.DirectionalLight("#fff4ea", 1.9);
    this.sun.position.set(24, 50, 40); this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048); this.sun.shadow.radius = 6;
    const sc = this.sun.shadow.camera; sc.left = -45; sc.right = 45; sc.top = 50; sc.bottom = -40; sc.near = 1; sc.far = 160;
    this.sun.shadow.bias = -0.0006; this.sun.shadow.normalBias = 0.05;
    R.add(this.sun); R.add(this.sun.target);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshLambertMaterial({ map: snowTex() }));
    ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; R.add(ground);
    // plaza ring (pastel tiles)
    const plaza = new THREE.Mesh(new THREE.CircleGeometry(13, 48), mat("#d9d2ff")); plaza.rotation.x = -Math.PI / 2; plaza.position.y = 0.02; plaza.receiveShadow = true; R.add(plaza);
    const plaza2 = new THREE.Mesh(new THREE.RingGeometry(13, 14, 48), mat("#ffb3d1")); plaza2.rotation.x = -Math.PI / 2; plaza2.position.y = 0.03; R.add(plaza2);

    // giant tree in the middle of the square
    const T = new THREE.Group(); T.position.set(0, 0, -6); R.add(T);
    box(T, 1.4, 2.4, 1.4, "#a8744f", 0, 1.2, 0);
    const tiers = [[9, 3.6], [7.4, 6.4], [5.8, 9.0], [4.2, 11.4], [2.6, 13.5]];
    const oc = ["#ff5a8a", "#ffd23f", "#5fe0ff", "#c08bff", "#ffffff"];
    const r = rng(3);
    tiers.forEach(([w, y], i) => {
      box(T, w, 2.8, w, i % 2 ? "#2fbf86" : "#38cc92", 0, y, 0);
      box(T, w * 1.01, 0.3, w * 1.01, "#ffffff", 0, y + 1.3, 0, false);
      for (let k = 0; k < 10; k++) {
        const a = (k / 10) * Math.PI * 2 + i, rr = w / 2 + 0.12;
        const ox = Math.max(-1, Math.min(1, Math.cos(a) * 1.5)) * rr, oz = Math.max(-1, Math.min(1, Math.sin(a) * 1.5)) * rr;
        box(T, 0.5, 0.5, 0.5, mat(oc[(k + i) % 5], 0.6), ox, y - 0.6 + r() * 0.8, oz, false);
      }
    });
    const star = new THREE.Mesh(new THREE.OctahedronGeometry(1.2, 0), mat("#ffe066", 1.2)); star.position.y = 15.8; T.add(star);
    // clock tower behind the tree
    const C = new THREE.Group(); C.position.set(0, 0, -24); R.add(C);
    box(C, 7, 26, 7, "#ffd6e6", 0, 13, 0);
    box(C, 7.6, 0.6, 7.6, "#ffffff", 0, 18.6, 0); box(C, 7.6, 0.6, 7.6, "#ffffff", 0, 26.2, 0);
    for (let i = 0; i < 5; i++) box(C, 1.6, 2.2, 0.2, mat("#ffe08a", 0.8), 0, 4 + i * 3, 3.55, false);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(5.6, 6, 4), mat("#8a7dff")); roof.rotation.y = Math.PI / 4; roof.position.y = 29.5; roof.castShadow = true; C.add(roof);
    const rs = new THREE.Mesh(new THREE.ConeGeometry(3, 2.2, 4), mat("#ffffff")); rs.rotation.y = Math.PI / 4; rs.position.y = 31.6; C.add(rs);
    // clock textures: 11:58, 11:59, 12:00
    for (const m of [58, 59, 60]) this.clockTexes.push(clockTex(((11 + m / 60) / 12) * Math.PI * 2, (m / 60) * Math.PI * 2));
    this.clockFace = new THREE.MeshBasicMaterial({ map: this.clockTexes[0], transparent: true });
    const cf = new THREE.Mesh(new THREE.CircleGeometry(2.9, 40), this.clockFace); cf.position.set(0, 22.4, 3.52); C.add(cf);
    // houses around the square
    const walls = ["#9ff0d0", "#ffd0e4", "#fff09a", "#d2c4ff", "#a9ddff", "#ffc9a8"], roofs = ["#ff7aa8", "#7d6ff0", "#3fc4a0", "#ff9a5c"];
    const H: [number, number, number, number, number][] = [
      [-24, -16, 0.55, 10, 9], [24, -16, -0.55, 10, 9], [-30, 2, Math.PI / 2, 9, 11], [30, 2, -Math.PI / 2, 9, 11],
      [-28, 18, 2.3, 10, 9], [28, 18, -2.3, 10, 9], [-12, -24, 0, 9, 10], [12, -24, 0, 10, 10], [0, 30, Math.PI, 10, 11], [-14, 28, Math.PI, 9, 10], [14, 28, Math.PI, 9, 10],
    ];
    const signs: Record<number, [string, string, string]> = { 1: ["TOY SHOP", "#ff5a8a", "#ffffff"], 0: ["BAKERY", "#ffd23f", "#7a3b9a"], 7: ["GIFTS", "#5fe0ff", "#3b2f7a"] };
    H.forEach(([x, z, face, h, w], i) => house(R, { x, z, w: w + 2, h, d: 9, wall: walls[i % 6], roof: roofs[i % 4], face }, signs[i]));
    [[-20, -6], [20, -8], [-18, 14], [19, 13], [-36, -14], [36, -12]].forEach(([x, z], i) => pine(R, x, z, 1 + (i % 2) * 0.3));
    [[-13, 2], [13, 2], [-10, -14], [10, -14], [-9, 15], [10, 15]].forEach(([x, z]) => lamp(R, x, z));
    // bunting from tree top to the lamps
    const bc = ["#ff5a8a", "#ffd23f", "#5fe0ff", "#8dff8a", "#c08bff"];
    for (const [lx, lz] of [[-13, 2], [13, 2], [-10, -14], [10, -14]]) {
      for (let k = 1; k < 9; k++) {
        const t = k / 9; const x = lx * (1 - t), z = lz + (-6 - lz) * t, y = 6 + (14 - 6) * t - Math.sin(t * Math.PI) * 2.2;
        const fl = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.7, 3), mat(bc[k % 5], 0.3)); fl.position.set(x, y - 0.35, z); fl.rotation.x = Math.PI; R.add(fl);
      }
    }
    // pile of presents under the tree (all with faces)
    const pc: [string, string][] = [["#ff8fb1", "#ffffff"], ["#7de3c0", "#ff5a8a"], ["#a9ddff", "#ffd23f"], ["#d2c4ff", "#ff5a8a"], ["#fff09a", "#7d6ff0"], ["#ffb07a", "#ffffff"]];
    const pp: [number, number, number, number][] = [[-5.4, -2.2, 1.6, 0.3], [-3.2, -1.2, 1.3, 0.15], [3.4, -1.4, 1.5, -0.2], [5.5, -2.6, 1.8, -0.35], [-1.2, -0.6, 1.1, 0.05], [1.4, -0.2, 1.2, -0.1], [-6.6, -5.2, 1.4, 0.6], [6.8, -5.4, 1.3, -0.6]];
    pp.forEach(([x, z, s, ry], i) => { const p = new Present(pc[i % 6][0], pc[i % 6][1], s); p.root.position.set(x, 0, z); p.root.rotation.y = ry; R.add(p.root); this.pile.push(p); });

    // ---- cast ----
    const L = (o: Partial<Look>): Look => ({ skin: "#ffd4b0", shirt: "#7d8aff", pants: "#4b4f9c", hair: "#5a3a2a", ...o });
    const c = this.cast;
    c.hero = new Char(L({ skin: "#f2b98e", shirt: "#ff4f6d", pants: "#ffffff", hair: "#4a2c20", bow: "#ffd23f", shoes: "#ff4f6d", stripe: "#ffffff" }));
    c.dot = new Char(L({ skin: "#ffd9bf", shirt: "#b38cff", pants: "#3f8fe0", hair: "#ff8a3d", hairStyle: "pigtails", shoes: "#ffffff" }));
    c.gus = new Char(L({ skin: "#f5c6a0", shirt: "#2ec4b6", pants: "#f0e0c0", hair: "#ffffff", hairStyle: "bald", glasses: true, beard: "#ffffff", shoes: "#7a4a2c", collar: "#ffffff" }));
    c.mayor = new Char(L({ skin: "#e8a57a", shirt: "#ffc83d", pants: "#ffc83d", hair: "#3a2a5a", topHat: "#6b4bd6", sash: "#ff5a8a", shoes: "#3a2a5a" }));
    c.plum = new Char(L({ skin: "#c98b62", shirt: "#ff8fb1", pants: "#7d6ff0", hair: "#2a1d18", hairStyle: "bun", apron: "#ffffff" }));
    Object.values(c).forEach((ch) => R.add(ch.root));
    // the hero's head opens: golden light inside, beams and confetti
    this.heroGlow = new THREE.Mesh(geo(HEAD.w * 0.86, 0.06, HEAD.d * 0.86), new THREE.MeshBasicMaterial({ color: "#fff3a0" }));
    this.heroGlow.position.y = HEAD.h + 0.03; c.hero.head.add(this.heroGlow);
    for (let i = 0; i < 6; i++) {
      const b = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.32, 5, 8, 1, true), new THREE.MeshBasicMaterial({ color: "#fff6b0", transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false }));
      b.position.y = 2.5; b.rotation.z = (i - 2.5) * 0.3; b.rotation.x = ((i % 2) - 0.5) * 0.3;
      const g = new THREE.Group(); g.add(b); this.beams.add(g);
    }
    this.beams.position.y = HEAD.h; c.hero.head.add(this.beams);
    // ---- episode 2: the snowmen, each dressed like whoever built it
    const SN = this.snow2;
    const mkS = (k: string, l: SnowLook) => { const m = new Snowman(l); SN[k] = m; R.add(m.root); return m; };
    mkS("hook", { scarf: "#7de3c0", hat: "#7de3c0" });
    mkS("twin", { pigtails: "#5a3a2a", scarf: "#ffb07a" });
    mkS("gus", { glasses: true, beard: true, scarf: "#2ec4b6" });
    mkS("mayor", { topHat: "#6b4bd6", sash: "#ff5a8a" });
    mkS("plum", { bun: "#2a1d18", apron: true, scarf: "#ff8fb1" });
    mkS("baker", { chef: true, scarf: "#ffd23f" });
    mkS("dot", { pigtails: "#ff8a3d", scarf: "#b38cff" });
    mkS("hero", { bow: "#ffd23f" });
    const gl = [{ scarf: "#5fe0ff", hat: "#ff5a8a" }, { scarf: "#ffd23f" }, { scarf: "#c08bff", hat: "#5fe0ff" }, { scarf: "#ff7aa8", topHat: "#3fc4a0" }, { scarf: "#8dff8a" }, { scarf: "#ffb07a", hat: "#7d6ff0" }];
    gl.forEach((l) => { const m = new Snowman(l); m.root.userData.seed = this.genSnow.length * 13.7; this.genSnow.push(m); R.add(m.root); });
    this.statueG.add(snowStatue()); R.add(this.statueG);
    this.cakeFly.add(fruitcake()); R.add(this.cakeFly);
    // the baker snowman's stall
    const st = this.stall; R.add(st);
    box(st, 3.6, 1.6, 1.4, "#ffd0e4", 0, 0.8, 0); box(st, 3.8, 0.2, 1.6, "#ffffff", 0, 1.7, 0);
    for (let i = 0; i < 5; i++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.28, 1), mat("#ffffff")); b.position.set(-1.2 + i * 0.6, 2.05, 0.1 + (i % 2) * 0.25); b.castShadow = true; st.add(b); }
    sign(st, "SNOWBALLS $5", "#ff5a8a", "#ffffff", 3.6, 0.9, 0, 0.9, 0.74, 0, 70);
    // Dot's test props: a fresh carrot and a pink scarf
    box(this.carrotProp, 0.26, 0.26, 0.9, "#ff8a2a", 0, 0, 0, false);
    box(this.scarfProp, 2.1, 0.4, 2.0, "#ff5a8a", 0, 0, 0); box(this.scarfProp, 0.45, 1.1, 0.16, "#ffffff", -0.55, -0.6, 1.02, false);
    // extras (townsfolk), pastel colour blocks
    const rr = rng(42);
    const shirts = ["#7de3c0", "#ff8fb1", "#a9ddff", "#ffd23f", "#d2c4ff", "#ffb07a", "#5fe0ff", "#ff7aa8"];
    const pants = ["#4b4f9c", "#7d6ff0", "#3f8fe0", "#ff5a8a"];
    const skins = ["#ffd4b0", "#e8a57a", "#c98b62", "#f5c6a0", "#8d5a3b", "#ffe0c8"];
    const hairs = ["#5a3a2a", "#2a1d18", "#ff8a3d", "#ffd23f", "#7d6ff0"];
    for (let i = 0; i < 12; i++) {
      const e = new Char(L({ skin: skins[i % 6], shirt: shirts[i % 8], pants: pants[i % 4], hair: hairs[i % 5], hairStyle: i % 4 === 1 ? "pigtails" : i % 4 === 3 ? "bun" : "short", shoes: "#ffffff" }));
      e.root.userData.seed = rr() * 100;
      this.extras.push(e); R.add(e.root);
    }

    // ================= episode 3: the cookie counter, the disguise, the new town =================
    {
      const H = HEAD;
      c.baker = new Char(L({ skin: "#8d5a3b", shirt: "#ffffff", pants: "#ff8fb1", hair: "#2a1d18", apron: "#ffd23f", shoes: "#ff8fb1" }));
      box(c.baker.lid, H.w + 0.2, 0.22, H.d + 0.2, "#ffffff", 0, 0.38, H.d / 2);
      box(c.baker.lid, H.w * 0.8, 1.1, H.d * 0.8, "#ffffff", 0, 1.0, H.d / 2);
      box(c.baker.lid, H.w * 0.95, 0.5, H.d * 0.95, "#ffffff", 0, 1.6, H.d / 2);
      R.add(c.baker.root);
      const must = (g: THREE.Group, col: string) => {
        box(g, 1.15, 0.26, 0.14, col, 0, 0, 0, false);
        const a = box(g, 0.42, 0.22, 0.14, col, -0.62, -0.1, 0, false); a.rotation.z = 0.5;
        const b = box(g, 0.42, 0.22, 0.14, col, 0.62, -0.1, 0, false); b.rotation.z = -0.5;
        g.position.set(0, H.h * 0.36, H.d / 2 + 0.06);
      };
      must(this.bakerMus, "#1e1410"); c.baker.head.add(this.bakerMus);
      for (const sx of [-1, 1]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.06, 8, 20), mat("#1e1410")); r.position.set(sx * 0.36, H.h * 0.55 - H.h * 0.36, 0); this.bakerMus.add(r); }
      must(this.heroMus, "#4a2c20"); c.hero.head.add(this.heroMus);
      this.heroBow = c.hero.lid.children.find((o) => o.type === "Group")!;
      box(this.heroHat, H.w + 0.9, 0.16, H.d + 0.9, "#7de3c0", 0, 0, 0);
      box(this.heroHat, H.w + 0.12, 0.9, H.d + 0.12, "#7de3c0", 0, 0.5, 0);
      box(this.heroHat, H.w + 0.14, 0.24, H.d + 0.14, "#ff5a8a", 0, 0.2, 0, false);
      this.heroHat.position.set(0, 0.4, H.d / 2); c.hero.lid.add(this.heroHat);
      sign(this.heroTag, "KEVIN", "#ffffff", "#ff4f6d", 0.95, 0.5, 0, 0, 0, 0, 120);
      this.heroTag.position.set(0.45, BODY.legH + BODY.torsoH * 0.72, 0.55); c.hero.hips.add(this.heroTag);
      // a cookie
      const ck = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.12, 20), mat("#d99a5b")); ck.rotation.x = Math.PI / 2; this.cookie.add(ck);
      for (let i = 0; i < 6; i++) box(this.cookie, 0.1, 0.1, 0.06, "#5a3424", Math.cos(i * 2.3) * 0.24, Math.sin(i * 2.3) * 0.24, 0.07, false);
      R.add(this.cookie);
      // the counter, with a jar of cookies and an arch sign
      const k = this.counter; R.add(k);
      box(k, 4.8, 1.8, 1.5, "#ffd0e4", 0, 0.9, 0); box(k, 5.0, 0.22, 1.7, "#ffffff", 0, 1.9, 0);
      sign(k, "COOKIES", "#ff5a8a", "#ffffff", 3.2, 0.9, 0, 1.0, 0.78, 0, 96);
      for (let i = 0; i < 6; i++) { const c2 = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.1, 18), mat("#d99a5b")); c2.position.set(-1.7 + (i % 3) * 0.5, 2.06 + Math.floor(i / 3) * 0.11, -0.1); k.add(c2); }
      box(k, 0.9, 1.1, 0.9, mat("#bff3ff", 0.2), 1.5, 2.55, -0.1);
      for (const x of [-2.6, 2.6]) box(k, 0.3, 6.4, 0.3, "#ffffff", x, 3.2, -2.5);
      this.archOld = sign(k, "BAKERY", "#ffd23f", "#7a3b9a", 5.6, 1.4, 0, 6.6, -2.5, 0, 110);
      this.archNew = sign(k, "NEW BAKERY", "#7de3c0", "#3b2f7a", 5.6, 1.4, 0, 6.6, -2.5, 0, 96);
      // Dot's phone: the group chat
      box(this.phone, 0.8, 1.45, 0.12, "#3a3550", 0, 0, 0);
      const pt = canvasTex(320, 580, (g) => {
        g.fillStyle = "#ffffff"; g.fillRect(0, 0, 320, 580);
        g.fillStyle = "#b38cff"; g.fillRect(0, 0, 320, 90);
        g.fillStyle = "#ffffff"; g.font = '900 34px "Inter", "DejaVu Sans", sans-serif'; g.textAlign = "center"; g.fillText("TOWN CHAT (412)", 160, 58);
        const bub = (t: string, y: number, me: boolean) => { g.fillStyle = me ? "#ff5a8a" : "#e6e4fb"; g.beginPath(); g.roundRect(me ? 70 : 18, y, 232, 74, 26); g.fill(); g.fillStyle = me ? "#ffffff" : "#3a3550"; g.font = '900 30px "Inter", "DejaVu Sans", sans-serif'; g.textAlign = "center"; g.fillText(t, me ? 186 : 134, y + 48); };
        bub("THEY SAID", 120, true); bub("LOVE YOU", 210, true); bub("TO THE BAKER", 300, true); bub("NO WAY", 400, false); bub("LMAOOO", 490, false);
      });
      const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 1.3), new THREE.MeshBasicMaterial({ map: pt })); scr.position.z = 0.065; this.phone.add(scr);
      R.add(this.phone);
      // the mayor's new holiday
      for (const x of [-3.7, 3.7]) box(this.banner, 0.3, 9, 0.3, "#ffffff", x, 4.5, 0);
      sign(this.banner, "LOVE YOU DAY", "#ff5a8a", "#ffffff", 7.6, 1.8, 0, 8.3, 0.2, 0, 84);
      R.add(this.banner);
      // the welcome sign of the new town
      for (const x of [-2.4, 2.4]) box(this.welcome, 0.3, 4.4, 0.3, "#a8744f", x, 2.2, 0);
      sign(this.welcome, "WELCOME TO", "#ffffff", "#7d6ff0", 5.4, 0.9, 0, 4.2, 0.2, 0, 96);
      sign(this.welcome, "ELSEWHERE", "#7de3c0", "#3b2f7a", 5.4, 1.4, 0, 3.0, 0.2, 0, 110);
      R.add(this.welcome);
    }
    // falling snow
    this.snow = new THREE.InstancedMesh(geo(0.14, 0.14, 0.14), new THREE.MeshBasicMaterial({ color: "#ffffff" }), 700);
    const sr = rng(77);
    for (let i = 0; i < 700; i++) this.snow0.push({ x: (sr() - 0.5) * 70, y: sr() * 30, z: (sr() - 0.5) * 60, v: 0.03 + sr() * 0.03 });
    this.snow.frustumCulled = false; R.add(this.snow);
    // fireworks (pastel bursts in the sky)
    const fc = ["#ff5a8a", "#ffd23f", "#5fe0ff", "#8dff8a", "#c08bff"];
    [[-10, 26, -30], [9, 30, -34], [0, 36, -40]].forEach(([x, y, z], i) => {
      const g = new THREE.Group(); const parts: THREE.Mesh[] = [];
      for (let k = 0; k < 28; k++) { const m = new THREE.Mesh(geo(0.6, 0.6, 0.6), new THREE.MeshBasicMaterial({ color: fc[(k + i) % 5], fog: false })); g.add(m); parts.push(m); }
      R.add(g); this.fireworks.push({ g, parts, c: new THREE.Vector3(x, y, z) });
    });
    // confetti from the hero's head
    this.confetti = new THREE.InstancedMesh(geo(0.16, 0.08, 0.02), new THREE.MeshBasicMaterial({ color: "#ffffff" }), 160);
    const cr = rng(9);
    for (let i = 0; i < 160; i++) this.confetti.setColorAt(i, new THREE.Color(fc[Math.floor(cr() * 5)]));
    this.confetti.frustumCulled = false; R.add(this.confetti);
    gold.needsUpdate = true;
  }
  /** snow falls continuously; deterministic per frame */
  poseSnow(f: number) {
    const m = new THREE.Matrix4();
    this.snow0.forEach((s, i) => {
      const y = ((s.y - f * s.v) % 30 + 30) % 30;
      m.makeTranslation(s.x + Math.sin(f * 0.02 + i) * 0.4, y, s.z);
      this.snow.setMatrixAt(i, m);
    });
    this.snow.instanceMatrix.needsUpdate = true;
  }
  poseFireworks(f: number, at: number) {
    this.fireworks.forEach((fw, i) => {
      const t = f - at - i * 6;
      fw.g.visible = t >= 0 && t < 40;
      if (!fw.g.visible) return;
      const rad = 7 * (1 - Math.pow(1 - Math.min(1, t / 18), 3));
      fw.parts.forEach((p, k) => {
        const a = (k / fw.parts.length) * Math.PI * 2, b = ((k * 7) % 5) / 5 - 0.4;
        p.position.set(fw.c.x + Math.cos(a) * rad * Math.cos(b), fw.c.y + Math.sin(a) * rad * Math.cos(b) - t * t * 0.004, fw.c.z + Math.sin(b) * rad);
        const s = t > 26 ? Math.max(0, 1 - (t - 26) / 14) : 1; p.scale.setScalar(s);
      });
    });
  }
  poseConfetti(f: number, at: number, origin: THREE.Vector3) {
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(1, 1, 1);
    const t = f - at;
    this.confetti.visible = t >= 0;
    if (t < 0) return;
    const r = rng(5);
    for (let i = 0; i < 160; i++) {
      const vx = (r() - 0.5) * 0.5, vy = 0.35 + r() * 0.35, vz = (r() - 0.5) * 0.5, sp = r() * 0.4;
      const tt = Math.max(0, t - r() * 10);
      const p = new THREE.Vector3(origin.x + vx * tt, origin.y + vy * tt - 0.012 * tt * tt, origin.z + vz * tt);
      if (p.y < 0.05) p.y = 0.05;
      e.set(tt * sp, tt * sp * 1.3, tt * 0.2); q.setFromEuler(e);
      m.compose(p, q, s); this.confetti.setMatrixAt(i, m);
    }
    this.confetti.instanceMatrix.needsUpdate = true;
  }
}
