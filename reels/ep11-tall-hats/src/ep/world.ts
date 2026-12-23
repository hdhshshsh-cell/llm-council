// Episode 11 "Tall Hats": everybody's hat, one bench, one lunch table, and some sticks nobody mentioned.
import * as THREE from "three";
import { box, mat, sign, canvasTex, gold } from "./kit";
import { Char } from "./chars";
import { Base, L } from "./base";

export const X = { st: 0, two: 160, bakery: 320, lunch: 480, hall: 640 };
/** a striped hat that can be any height: 1 unit wide, h units tall */
export class Hat {
  g = new THREE.Group(); tube: THREE.Mesh; tex: THREE.Texture; top: THREE.Mesh; brim: THREE.Mesh;
  constructor(R: THREE.Object3D, public w: number, a: string, b: string) {
    this.tex = canvasTex(64, 128, (g) => { g.fillStyle = a; g.fillRect(0, 0, 64, 128); g.fillStyle = b; g.fillRect(0, 84, 64, 44); }); this.tex.wrapS = this.tex.wrapT = THREE.RepeatWrapping;
    const geo = new THREE.BoxGeometry(w, 1, w); geo.translate(0, 0.5, 0); this.tube = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map: this.tex })); this.tube.castShadow = true; this.g.add(this.tube);
    this.brim = box(this.g, w * 1.55, 0.16, w * 1.45, a, 0, 0, 0); this.top = box(this.g, w + 0.06, 0.12, w + 0.06, a, 0, 1, 0); R.add(this.g);
  }
  set(h: number) { h = Math.max(0.05, h); this.tube.scale.y = h; this.top.position.y = h; this.tex.repeat.set(1, h / (this.w * 1.1)); }
}
export class World extends Base {
  hats: Record<string, Hat> = {}; button: THREE.Group = new THREE.Group(); sticks = new THREE.Group(); beacon: THREE.Mesh; plane = new THREE.Group(); bench = new THREE.Group(); pots = new THREE.Group(); mud = new THREE.Group(); scissors = new THREE.Group(); stump: Hat; book = new THREE.Group(); page1: THREE.Mesh; page2: THREE.Mesh; fallen: Hat; redHat: Hat; tray1 = new THREE.Group(); tray2 = new THREE.Group();
  constructor() {
    super(false); const R = this.root, c = this.cast; this.street(X.st); this.street(X.two);
    c.milo = new Char(L({ skin: "#e0a878", shirt: "#5fd3c4", pants: "#4a5fa8", hair: "#2a2030", glasses: true, shoes: "#ffd23f" })); R.add(c.milo.root);
    const put = (n: string, w: number, a: string, b: string, x = -0.3) => { const h = new Hat(c[n].head, w, a, b); h.g.position.set(x, 1.98, 0); this.hats[n] = h; };
    put("hero", 1.0, "#ff4f6d", "#ffffff", -0.42); put("dot", 1.2, "#7de3ff", "#ffffff", 0); put("mayor", 1.4, "#6b4bd6", "#ffd23f", 0); put("baker", 1.5, "#ffffff", "#ffb0c8", 0); put("plum", 1.1, "#ff8fb1", "#ffffff", 0); put("milo", 0.8, "#ffd23f", "#ffffff", 0);
    c.hero.lid.children.slice(-1).forEach((b) => { b.position.x = 0.62; b.scale.setScalar(1.05); });
    { const b = this.button; const d = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.12, 20), mat("#ff4f6d")); d.position.y = 0.06; d.castShadow = true; b.add(d); for (const [x, z] of [[-0.1, 0], [0.1, 0]]) { const o = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.04, 10), mat("#ffffff")); o.position.set(x, 0.14, z); b.add(o); } b.position.set(0, 1.84, 0.2); c.gus.head.add(b); }
    // the mayor's secret
    { const s = this.sticks; for (const [x, z] of [[-0.95, -0.75], [0.95, -0.75]]) { box(s, 0.16, 26, 0.16, "#b98058", x, 13, z); for (let i = 0; i < 5; i++) box(s, 0.34, 0.34, 0.34, "#d8d8e4", x, 6.6 + i * 3.6, z + 0.05, false); } box(s, 2.1, 0.16, 0.16, "#b98058", 0, 8.4, -0.8); box(s, 2.1, 0.16, 0.16, "#b98058", 0, 12.4, -0.8); R.add(s); }
    this.beacon = new THREE.Mesh(new THREE.SphereGeometry(0.45, 16, 12), mat("#ff3b4c", 1)); R.add(this.beacon);
    { const p = this.plane; box(p, 5, 1.2, 1.2, "#ffffff", 0, 0, 0); box(p, 1.2, 0.2, 6, "#7de3ff", 0.2, 0, 0); box(p, 0.8, 1.4, 0.2, "#ff4f6d", -2.2, 0.9, 0); box(p, 0.7, 0.5, 1.22, "#3f8fe0", 1.9, 0.2, 0, false); for (let i = 0; i < 4; i++) box(p, 0.35, 0.35, 1.24, "#a5e6ff", -1.2 + i * 0.7, 0.2, 0, false); R.add(p); }
    { const b = this.bench; box(b, 5, 0.35, 1.5, "#d08a40", 0, 1.35, 0); box(b, 5, 0.9, 0.25, "#e8a050", 0, 2.5, -0.8); for (const x of [-2, 2]) { box(b, 0.35, 1.3, 1.3, "#7a4a2c", x, 0.65, 0); box(b, 0.25, 1.6, 0.25, "#7a4a2c", x, 2.0, -0.8); } R.add(b); }
    ["#c9ccd8", "#ff9a5c", "#7dd8a8", "#ffd23f", "#c9ccd8"].forEach((k, i) => { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.8 - i * 0.05, 0.65 - i * 0.05, 0.9, 16), mat(k)); p.position.y = 0.45 + i * 0.95; p.castShadow = true; this.pots.add(p); }); R.add(this.pots);
    { for (const [x, z, s] of [[0, 0, 3.4], [2.2, 0.6, 2], [-2.4, 0.5, 2.1]]) { const d = new THREE.Mesh(new THREE.CylinderGeometry(s, s * 1.08, 0.3, 20), mat("#8a5a3a")); d.position.set(x, 0.12 + s * 0.01, z); d.receiveShadow = true; this.mud.add(d); } R.add(this.mud); }
    { const s = this.scissors; for (const k of [-1, 1]) { const g = new THREE.Group(); box(g, 0.24, 2.6, 0.12, "#dfe4f2", 0, 1.3, k * 0.07); const t = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.13, 8, 18), mat("#ff4f6d")); t.position.y = -0.4; g.add(t); s.add(g); } R.add(s); }
    this.stump = new Hat(R, 1.0, "#ff4f6d", "#ffffff"); this.stump.brim.visible = false; this.fallen = new Hat(R, 1.4, "#6b4bd6", "#ffd23f"); this.redHat = new Hat(R, 1.4, "#ff4f6d", "#ffffff");
    // bakery
    const K = X.bakery; this.room(K, "#ffcf9e", "#e8a878"); [[4.4, 2.4], [3.4, 2.2], [2.4, 2.0], [1.5, 1.7]].reduce((y, [w, h], i) => { const d = new THREE.Mesh(new THREE.CylinderGeometry(w / 2, w / 2, h, 28), mat(i % 2 ? "#ffd0e4" : "#ffffff")); d.position.set(K + 2.1, y + h / 2, 0); d.castShadow = d.receiveShadow = true; R.add(d); const t = new THREE.Mesh(new THREE.TorusGeometry(w / 2, 0.16, 8, 28), mat("#ff7aa8")); t.rotation.x = Math.PI / 2; t.position.set(K + 2.1, y + h, 0); R.add(t); return y + h; }, 0.05); box(R, 0.6, 0.8, 0.5, "#ff4f6d", K + 2.1, 8.8, 0);
    // lunch room
    const U = X.lunch; this.room(U, "#bfe6ff", "#f0c890"); box(R, 8.6, 0.4, 3, "#ff9a5c", U, 3.0, 1); for (const x of [-3.6, 3.6]) box(R, 0.5, 2.9, 2, "#c9ccd8", U + x, 1.45, 1); sign(R, "LUNCH", "#3f8fe0", "#ffffff", 8, 2.2, U, 12, -6.5, 0, 130); for (const s of [-1, 1]) { box(R, 6, 0.4, 2.4, "#ff9a5c", U + s * 13, 3, -4); }
    for (const [t, x, k] of [[this.tray1, -2.0, "#7dffb0"], [this.tray2, 2.0, "#ffd23f"]] as const) { box(t, 2.6, 0.16, 1.7, "#c9ccd8", 0, 0, 0); box(t, 0.9, 0.5, 0.8, "#e8b060", -0.6, 0.32, 0); box(t, 0.5, 0.8, 0.5, k, 0.7, 0.45, 0); t.position.set(U + x, 3.3, 1.2); R.add(t); }
    // rule book
    const H = X.hall; this.room(H, "#8a7be8", "#c89ad8"); { const b = this.book; box(b, 10.4, 7.6, 0.5, "#ff4f6d", 0, 0, -0.3); box(b, 9.8, 7.0, 0.3, "#ffffff", 0, 0, 0); box(b, 0.14, 7.0, 0.32, "#d8d0c0", 0, 0, 0.02, false);
      const pg = (t: string[], cs: string[], px: number[]) => canvasTex(480, 680, (g) => { g.fillStyle = "#fffdf2"; g.fillRect(0, 0, 480, 680); g.textAlign = "center"; g.textBaseline = "middle"; t.forEach((s, i) => { g.fillStyle = cs[i]; let p = px[i]; g.font = `900 ${p}px "Inter", "DejaVu Sans", Arial, sans-serif`; const w = g.measureText(s).width; if (w > 420) { p = Math.floor((p * 420) / w); g.font = `900 ${p}px "Inter", "DejaVu Sans", Arial, sans-serif`; } g.fillText(s, 240, 110 + i * 115); }); });
      const P = (t: THREE.Texture, x: number) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(4.7, 6.66), new THREE.MeshBasicMaterial({ map: t })); m.position.set(x, 0, 0.17); b.add(m); return m; };
      this.page1 = P(pg(["RULE 1", "HOW", "IMPORTANT", "YOU ARE"], ["#ff4f6d", "#2a2440", "#2a2440", "#2a2440"], [90, 100, 100, 100]), -2.46); this.page2 = P(pg(["", "TO", "SOME", "BODY"], ["#fff", "#ff4f6d", "#ff4f6d", "#ff4f6d"], [20, 120, 150, 150]), 2.46); b.position.set(H, 7.4, -3); R.add(b); box(R, 1, 4, 1, gold, H, 2, -3.6); }
  }
}
