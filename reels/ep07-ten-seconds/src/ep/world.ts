// Episode 7 "Ten Seconds": rooms with a mirror in them. A mirror is a hole in the wall with a cold copy of the room
// behind it, so the "reflection" is a second set of characters who can be ten seconds ahead of the first.
import * as THREE from "three";
import { box, mat, sign, rng, gold } from "./kit";
import { Char, Look, socks } from "./chars";

export const SKY_TOP = "#1a1650", SKY_HOR = "#2a2160";
export const LOT = { hall: 0, dot: 90, bro: 180, baker: 270, gus: 360, plum: 450, mayor: 540, bath: 630, shard: 720 };
export const WALL = -4, MW = 5.2, MY0 = 0.35, MY1 = 7.6; // the glass: width, bottom, top
void socks;

type RoomOpt = { wall: string; trim: string; floor: string; frame?: string | THREE.Material; mirror?: boolean; dark?: boolean };

export class World {
  root = new THREE.Group(); sun: THREE.DirectionalLight; hemi: THREE.HemisphereLight; lamp: THREE.PointLight; glassLamp: THREE.PointLight;
  cast: Record<string, Char> = {}; mir: Record<string, Char> = {}; it: Char; mini: { me: Char; it: Char; g: THREE.Group }[] = [];
  blanket: THREE.Mesh; blanketBase: Float32Array; jag = new THREE.Group(); chips: THREE.Mesh[] = []; hammer = new THREE.Group();
  cone: THREE.Group; coneM: THREE.Group; loaf: THREE.Group; loafM: THREE.Group; smoke: THREE.Mesh[] = []; tissue: THREE.Mesh; drops: THREE.Mesh[] = []; umbrella = new THREE.Group(); hallLight: THREE.Mesh; glass: THREE.Mesh[] = [];
  constructor() {
    const R = this.root;
    this.hemi = new THREE.HemisphereLight("#ffffff", "#ffffff", 1); R.add(this.hemi);
    this.sun = new THREE.DirectionalLight("#ffffff", 1); this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048); this.sun.shadow.radius = 6; this.sun.shadow.bias = -0.0006; this.sun.shadow.normalBias = 0.05;
    const sc = this.sun.shadow.camera; sc.left = -26; sc.right = 26; sc.top = 30; sc.bottom = -26; sc.near = 1; sc.far = 130; R.add(this.sun); R.add(this.sun.target);
    this.lamp = new THREE.PointLight("#ffb45e", 0, 40, 1.6); R.add(this.lamp); this.glassLamp = new THREE.PointLight("#8fd0ff", 0, 30, 1.6); R.add(this.glassLamp);
    // floors: painted first, lowest first, no depth test, so big flat layers can never flicker
    const flat = (w: number, d: number, c: string, x: number, z: number, y: number) => {
      const g = (mat(c) as THREE.MeshLambertMaterial).clone(); g.depthTest = g.depthWrite = false;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), g); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; m.renderOrder = -9 + y * 10; R.add(m);
    };
    const cold = (c: string, k = 0.42) => "#" + new THREE.Color(c).lerp(new THREE.Color("#3f63c8"), k).getHexString();
    const room = (x: number, o: RoomOpt) => {
      const H = 24, z = WALL - 0.3, side = (44 - MW) / 2;
      flat(44, 34, o.floor, x, WALL + 16.7, 0.05);
      if (o.mirror === false) box(R, 44, H, 0.6, o.wall, x, H / 2, z);
      else {
        for (const s of [-1, 1]) box(R, side, H, 0.6, o.wall, x + s * (MW / 2 + side / 2), H / 2, z);
        box(R, MW, H - MY1, 0.6, o.wall, x, MY1 + (H - MY1) / 2, z); box(R, MW, MY0, 0.6, o.wall, x, MY0 / 2, z);
        // frame
        const F = o.frame ?? "#ffffff", fz = WALL + 0.12;
        for (const s of [-1, 1]) box(R, 0.5, MY1 - MY0 + 1, 0.5, F, x + s * (MW / 2 + 0.2), (MY0 + MY1) / 2, fz);
        box(R, MW + 0.9, 0.5, 0.52, F, x, MY1 + 0.2, fz); box(R, MW + 0.9, 0.5, 0.52, F, x, MY0 - 0.02, fz);
        // the cold copy behind the glass
        const cw = o.dark ? "#3f4db8" : cold(o.wall), cf = o.dark ? "#343f98" : cold(o.floor);
        flat(34, 20, cf, x, WALL - 10.6, 0.05); box(R, 34, H, 0.4, cw, x, H / 2, WALL - 20.6, false);
        for (const s of [-1, 1]) box(R, 0.4, H, 20, cw, x + s * 17, H / 2, WALL - 10.6, false);
        box(R, 34, 0.8, 0.2, o.dark ? "#5563cc" : cold("#ffffff"), x, 0.4, WALL - 20.3, false);
        const gl = new THREE.Mesh(new THREE.PlaneGeometry(MW, MY1 - MY0), new THREE.MeshBasicMaterial({ color: "#9fd8ff", transparent: true, opacity: 0.1, depthWrite: false })); gl.position.set(x, (MY0 + MY1) / 2, WALL - 0.1); gl.renderOrder = 5; R.add(gl); this.glass.push(gl);
        // two slanted gleams, so it reads as glass
        const streak = (x0: number, w: number, op: number) => { const sh = new THREE.Shape(), a = 1.5, y0 = MY0 + 0.25, y1 = MY1 - 0.1; sh.moveTo(x0, y0); sh.lineTo(x0 + w, y0); sh.lineTo(x0 + w + a, y1); sh.lineTo(x0 + a, y1); sh.closePath(); const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: op, depthWrite: false })); m.position.set(x, 0, WALL - 0.05); m.renderOrder = 6; R.add(m); };
        streak(-2.45, 0.5, 0.2); streak(-1.7, 0.18, 0.2);
      }
      // skirting
      for (const s of [-1, 1]) box(R, side - 0.4, 0.8, 0.2, o.trim, x + s * (MW / 2 + side / 2 + 0.3), 0.4, WALL + 0.08, false);
    };
    room(LOT.hall, { wall: "#8a6fd0", trim: "#c9b6ff", floor: "#6a5298", frame: gold, dark: true });
    room(LOT.dot, { wall: "#c9b6ff", trim: "#ffffff", floor: "#e6c0d6", frame: "#ff8fb1" });
    room(LOT.bro, { wall: "#9ad4ff", trim: "#ffffff", floor: "#e6cfa8", mirror: false });
    room(LOT.baker, { wall: "#ffcf9e", trim: "#ffffff", floor: "#e8a878", frame: "#a8623a" });
    room(LOT.gus, { wall: "#9fdcc8", trim: "#ffffff", floor: "#d9b48c", frame: "#6a5ad8" });
    room(LOT.plum, { wall: "#ffb3d1", trim: "#ffffff", floor: "#e6c6a0", frame: "#ffffff" });
    room(LOT.mayor, { wall: "#ffe08a", trim: "#ffffff", floor: "#d99ab8", frame: gold });
    room(LOT.bath, { wall: "#7fc4d8", trim: "#ffffff", floor: "#8aa6d8", frame: "#ffffff", dark: true });
    room(LOT.shard, { wall: "#7fc4d8", trim: "#ffffff", floor: "#8aa6d8", mirror: false });

    // ---- furniture, always clear of the glass
    const B = LOT.baker; box(R, 4.4, 5.2, 2.6, "#e0608f", B + 6.6, 2.6, -2.4); box(R, 3.2, 2.2, 0.2, mat("#ff9a3c", 0.8), B + 6.6, 2.4, -1.05, false); box(R, 3.4, 0.3, 0.4, "#ffffff", B + 6.6, 4.0, -0.95, false);
    const G = LOT.gus; box(R, 3.6, 1.5, 3, "#e8854a", G + 6.6, 0.95, -1.6); box(R, 3.6, 4, 0.9, "#e8854a", G + 6.6, 2.4, -3.0); for (const s of [-1, 1]) box(R, 0.7, 2.4, 3.1, "#c96a35", G + 6.6 + s * 1.95, 1.2, -1.6);
    const P = LOT.plum; box(R, 2.2, 3, 2.2, "#ffffff", P + 5.6, 1.5, -2.2); box(R, 0.7, 1.0, 0.7, "#5fb8ff", P + 5.6, 3.5, -2.2); for (const [dx, dy, c] of [[-0.5, 0, "#ff4f6d"], [0.5, 0.2, "#ffd23f"], [0, 0.6, "#ff8fb1"]] as const) { box(R, 0.7, 0.7, 0.7, c, P + 5.6 + dx, 4.6 + dy, -2.2); }
    const M = LOT.mayor; for (const s of [-1, 1]) { box(R, 1.6, 12, 1.6, "#ffffff", M + s * 6, 6, -2.8); box(R, 2.2, 0.8, 2.2, gold, M + s * 6, 0.4, -2.8); } sign(R, "ME", "#ff5a8a", "#ffffff", 3.2, 1.3, M, 9.4, WALL + 0.2);
    for (const X of [LOT.bath, LOT.shard]) { for (let i = 0; i < 12; i++) for (const y of [9.6, 12.6]) box(R, 1.4, 1.4, 0.12, "#a6dcea", X - 19 + i * 3.4, y, WALL + 0.02, false); box(R, 2.6, 2.6, 2.4, "#ffffff", X + 6.2, 1.9, -2.6); box(R, 0.4, 0.8, 0.4, "#c5cbe0", X + 6.2, 3.6, -3.1); }
    const D = LOT.dot; box(R, 3.4, 3.2, 2.2, "#ff8fb1", D - 6.4, 1.6, -2.4); box(R, 1.4, 1.4, 1.4, "#ffd23f", D - 6.4, 3.9, -2.4);
    // hallway: side table, dead plant, lamp, long rug
    const A = LOT.hall; flat(4.4, 26, "#e0608f", A, 9.5, 0.08); box(R, 2.4, 2.8, 1.6, "#5a3f86", A + 5.4, 1.4, -2.8); box(R, 0.9, 1.0, 0.9, "#ff9a6e", A + 5.4, 3.3, -2.8); for (const [dx, dy] of [[-0.3, 0.9], [0.35, 1.2], [0, 1.6]] as const) box(R, 0.22, 1.3, 0.22, "#5fb59a", A + 5.4 + dx, 3.6 + dy * 0.6, -2.8);
    for (const s of [-1, 1]) { box(R, 0.5, 1.2, 0.5, "#4a4478", A + s * 5.0, 8.0, WALL + 0.2); } this.hallLight = box(R, 1.1, 1.1, 1.1, mat("#ffdf8a", 0.9), A + 5.0, 9.0, WALL + 0.5, false); box(R, 1.1, 1.1, 1.1, mat("#ffdf8a", 0.9), A - 5.0, 9.0, WALL + 0.5, false);
    for (const s of [-1, 1]) box(R, 0.5, 24, 34, "#7a60c0", A + s * 11, 12, 12.7, false);

    // ---- props
    const mkCone = () => { const g = new THREE.Group(); const c = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.2, 4), mat("#e8a050")); c.rotation.x = Math.PI; g.add(c); box(g, 0.95, 0.75, 0.95, "#ff9ac0", 0, 0.9, 0); box(g, 0.7, 0.6, 0.7, "#fff3d6", 0, 1.5, 0); box(g, 0.28, 0.28, 0.28, "#ff3b5c", 0, 1.95, 0); R.add(g); return g; };
    this.cone = mkCone(); this.coneM = mkCone();
    const mkLoaf = (a: string, b: string) => { const g = new THREE.Group(); box(g, 2.1, 0.8, 1.0, a, 0, 0.4, 0); box(g, 1.9, 0.35, 0.85, a, 0, 0.95, 0); for (const x of [-0.6, 0, 0.6]) box(g, 0.16, 0.1, 0.8, b, x, 1.15, 0, false); R.add(g); return g; };
    this.loaf = mkLoaf("#f0a850", "#ffe0a0"); this.loafM = mkLoaf("#241a2a", "#ff6a3c");
    for (let i = 0; i < 6; i++) this.smoke.push(box(R, 0.7, 0.7, 0.7, "#4a4460", 0, 0, 0, false));
    this.tissue = box(R, 1.3, 1.3, 0.1, mat("#ffffff", 0.3), 0, 0, 0);
    for (let i = 0; i < 26; i++) this.drops.push(box(R, 0.14, 0.7, 0.14, "#4f9cff", 0, 0, 0, false));
    { const u = this.umbrella, c = new THREE.Mesh(new THREE.ConeGeometry(2.6, 1.3, 8), mat("#ff4f6d")); c.position.y = 3.4; c.castShadow = true; u.add(c); box(u, 0.16, 3.6, 0.16, "#ffffff", 0, 1.7, 0); R.add(u); }
    { const h = this.hammer; box(h, 0.24, 2.6, 0.24, "#a8623a", 0, 1.0, 0); box(h, 1.5, 0.75, 0.75, "#8b93ad", 0, 2.4, 0); R.add(h); }
    // the blanket: a cloth whose vertices the Director moves
    { const c = document.createElement("canvas"); c.width = c.height = 512; const g = c.getContext("2d")!; const cs = ["#ff8a5c", "#ffd23f", "#ff5f8f", "#8f6bff"]; for (let y = 0; y < 8; y++) for (let x = 0; x < 6; x++) { g.fillStyle = cs[(x + y * 3) % 4]; g.fillRect(x * 86, y * 64, 86, 64); } g.strokeStyle = "#fff"; g.lineWidth = 5; g.setLineDash([14, 10]); for (let y = 1; y < 8; y++) { g.beginPath(); g.moveTo(0, y * 64); g.lineTo(512, y * 64); g.stroke(); } for (let x = 1; x < 6; x++) { g.beginPath(); g.moveTo(x * 86, 0); g.lineTo(x * 86, 512); g.stroke(); }
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
      const G2 = new THREE.PlaneGeometry(MW + 1.6, 8.6, 40, 48); this.blanket = new THREE.Mesh(G2, new THREE.MeshLambertMaterial({ map: t, side: THREE.DoubleSide })); this.blanketBase = (G2.attributes.position.array as Float32Array).slice(); this.blanket.castShadow = this.blanket.receiveShadow = true; this.blanket.position.set(LOT.bath, 4.2, WALL + 0.75); R.add(this.blanket); }
    // broken edge around the bathroom glass
    const r = rng(11), tri = (P2: THREE.Object3D, pts: [number, number][], m: THREE.Material, z: number) => { const s = new THREE.Shape(); s.moveTo(...pts[0]); pts.slice(1).forEach((p) => s.lineTo(...p)); s.closePath(); const q = new THREE.Mesh(new THREE.ShapeGeometry(s), m); q.position.z = z; P2.add(q); return q; };
    { const X = LOT.bath, m = new THREE.MeshLambertMaterial({ color: "#5fa0b8" }), h = MY1 - MY0; for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const y = MY0 + (i / 9) * h, d = 0.3 + r() * 0.75; tri(this.jag, s < 0 ? [[X - MW / 2, y], [X - MW / 2 + d, y + h / 18], [X - MW / 2, y + h / 9]] : [[X + MW / 2, y], [X + MW / 2, y + h / 9], [X + MW / 2 - d, y + h / 18]], m, WALL + 0.02); }
      for (let i = 0; i < 6; i++) for (const s of [0, 1]) { const x = X - MW / 2 + (i / 6) * MW, d = 0.35 + r() * 0.7, w = MW / 6; tri(this.jag, s ? [[x, MY1], [x + w / 2, MY1 - d], [x + w, MY1]] : [[x, MY0], [x + w, MY0], [x + w / 2, MY0 + d]], m, WALL + 0.03); } R.add(this.jag); }
    for (let i = 0; i < 26; i++) { const q = tri(R, [[-0.4 - r() * 0.3, -0.3], [0.4, -0.2 - r() * 0.3], [0.1, 0.5 + r() * 0.4]], new THREE.MeshBasicMaterial({ color: i % 3 ? "#bfe9ff" : "#ffffff", side: THREE.DoubleSide }), 0); this.chips.push(q); }

    // ---- cast (hero never changes: red shirt, white stripe, gold bow)
    const L = (o: Partial<Look>): Look => ({ skin: "#ffd4b0", shirt: "#7d8aff", pants: "#4b4f9c", hair: "#5a3a2a", ...o });
    const K: Record<string, Look> = {
      hero: L({ skin: "#f2b98e", shirt: "#ff4f6d", pants: "#ffffff", hair: "#4a2c20", bow: "#ffd23f", shoes: "#ff4f6d", stripe: "#ffffff" }),
      dot: L({ skin: "#ffd9bf", shirt: "#b38cff", pants: "#3f8fe0", hair: "#ff8a3d", hairStyle: "pigtails", shoes: "#ffffff" }),
      bro: L({ skin: "#ffd9bf", shirt: "#ffd23f", pants: "#7d6ff0", hair: "#ff8a3d", shoes: "#ffffff" }),
      gus: L({ skin: "#f5c6a0", shirt: "#2ec4b6", pants: "#f0e0c0", hair: "#ffffff", hairStyle: "bald", glasses: true, beard: "#ffffff", shoes: "#7a4a2c", collar: "#ffffff" }),
      mayor: L({ skin: "#e8a57a", shirt: "#ffc83d", pants: "#ffc83d", hair: "#3a2a5a", topHat: "#6b4bd6", sash: "#ff5a8a", shoes: "#3a2a5a" }),
      baker: L({ skin: "#8d5a3b", shirt: "#ffffff", pants: "#8fb8ff", hair: "#2a1d18", apron: "#ffb0c8", shoes: "#3a2a5a" }),
      plum: L({ skin: "#c98b62", shirt: "#ff8fb1", pants: "#7d6ff0", hair: "#2a1d18", hairStyle: "bun", apron: "#ffffff" }),
    };
    for (const k in K) { this.cast[k] = new Char(K[k]); R.add(this.cast[k].root); if (k !== "bro") { this.mir[k] = new Char(K[k]); R.add(this.mir[k].root); } }
    // the thing behind me: my exact shape with the lights off
    const d = "#0e0b26", shade: Look = { skin: d, shirt: d, pants: d, hair: d, shoes: d, bow: d, stripe: d };
    this.it = new Char(shade); this.it.face.visible = false; R.add(this.it.root);

    // ---- twelve pieces, each with its own runner. The figures are flattened so they sit in the glass like a picture
    for (let i = 0; i < 12; i++) {
      const g = new THREE.Group(), cx = (i % 3) - 1, cy = Math.floor(i / 3); g.position.set(LOT.shard + cx * 2.75 + (cy % 2 ? 0.25 : -0.25), 1.75 + cy * 2.75, WALL + 0.06); g.rotation.z = (r() - 0.5) * 0.3;
      const pts: [number, number][] = [[-1.2, -1.15 + r() * 0.2], [0.1, -1.3], [1.2, -1.0 - r() * 0.2], [1.3, 0.3], [0.9, 1.2], [-0.3, 1.32], [-1.25, 0.95]];
      tri(g, pts.map(([x, y]) => [x * 1.07, y * 1.07]), new THREE.MeshBasicMaterial({ color: "#d9f3ff" }), 0); tri(g, pts, new THREE.MeshBasicMaterial({ color: ["#3a49a8", "#4555b8", "#323f98"][i % 3] }), 0.02);
      const me = new Char(K.hero), it = new Char(shade); it.face.visible = false; me.root.scale.set(0.3, 0.3, 0.03); it.root.scale.set(0.24, 0.24, 0.02); me.root.position.set(-0.35, -0.95, 0.09); it.root.position.set(0.62, -0.7, 0.05); g.add(me.root, it.root);
      g.traverse((o) => { o.castShadow = false; o.receiveShadow = false; }); R.add(g); this.mini.push({ me, it, g });
    }
  }
}
