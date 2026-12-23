// Episode 10 "The Moon": it rolls, it waits, it is very polite. The one hanging in the sky is paper.
import * as THREE from "three";
import { box, mat, sign, canvasTex } from "./kit";
import { faceTex, Expr } from "./chars";
import { Base, house, tree } from "./base";

export const X = { st: 0, baker: 160, side: 320, bed: 480, yard: 640 };
export class Moon {
  g = new THREE.Group(); ball: THREE.Mesh; face: THREE.Group = new THREE.Group(); m: THREE.MeshBasicMaterial; armL = new THREE.Group(); armR = new THREE.Group(); halo: THREE.Sprite; tear: THREE.Mesh;
  constructor(R: THREE.Object3D) {
    const skin = canvasTex(1024, 512, (g) => { g.fillStyle = "#fff0a8"; g.fillRect(0, 0, 1024, 512); g.fillStyle = "#f3d878"; for (const [x, y, r] of [[60, 130, 44], [180, 330, 56], [330, 100, 40], [420, 380, 34], [660, 90, 44], [700, 370, 36], [860, 140, 52], [950, 340, 60], [250, 220, 30], [820, 420, 36]]) { g.beginPath(); g.ellipse(x, y, r, r * 0.9, 0, 0, 7); g.fill(); } });
    this.ball = new THREE.Mesh(new THREE.SphereGeometry(2.5, 36, 24), new THREE.MeshLambertMaterial({ map: skin, emissive: "#ffe58a", emissiveIntensity: 0.38 })); this.ball.castShadow = true; this.g.add(this.ball);
    this.m = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false }); const p = new THREE.Mesh(new THREE.PlaneGeometry(3.7, 3.7), this.m); p.position.z = 2.56; p.renderOrder = 2; this.face.add(p); this.g.add(this.face);
    for (const [a, s] of [[this.armL, -1], [this.armR, 1]] as const) { a.position.set(s * 2.35, -0.3, 0.6); box(a, 0.6, 1.2, 0.6, mat("#ffe58a", 0.35), s * 0.2, -0.5, 0); this.g.add(a); }
    const h = canvasTex(256, 256, (g) => { const r = g.createRadialGradient(128, 128, 60, 128, 128, 128); r.addColorStop(0, "rgba(255,238,160,.75)"); r.addColorStop(1, "rgba(255,238,160,0)"); g.fillStyle = r; g.fillRect(0, 0, 256, 256); });
    this.halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: h, transparent: true, depthWrite: false })); this.halo.scale.setScalar(9.5); this.halo.position.z = -1.5; this.g.add(this.halo);
    this.tear = box(this.g, 0.2, 0.42, 0.12, mat("#9fe0ff", 0.8), 0.8, -0.4, 2.7, false); R.add(this.g);
  }
  set(e: Expr, t = false) { this.m.map = faceTex(e, t, false, "#ffa27a"); this.m.needsUpdate = true; }
}
export class World extends Base {
  moon: Moon; paper = new THREE.Group(); peek = new THREE.Group(); umb = new THREE.Group(); torch = new THREE.Group(); beam: THREE.Mesh; ladder = new THREE.Group(); quilt = new THREE.Group(); bread = new THREE.Group(); net = new THREE.Group(); hall: THREE.Group; window2: THREE.Group = new THREE.Group();
  constructor() {
    super(); const R = this.root; this.street(X.st, true); this.street(X.baker, true, [3]); this.street(X.side, true);
    this.moon = new Moon(R);
    // the paper one: cut out with scissors, crayon face, tape, two strings
    { const t = canvasTex(512, 512, (g) => { g.clearRect(0, 0, 512, 512); g.fillStyle = "#fffbe6"; g.beginPath(); for (let i = 0; i <= 22; i++) { const a = (i / 22) * 6.283, r = 226 + (i % 2 ? 14 : -8); g.lineTo(256 + Math.cos(a) * r, 256 + Math.sin(a) * r); } g.fill(); g.strokeStyle = "#c8b98a"; g.lineWidth = 6; g.stroke(); g.strokeStyle = "#ff8a2a"; g.lineWidth = 14; g.lineCap = "round"; g.beginPath(); g.moveTo(170, 300); g.quadraticCurveTo(256, 400, 350, 290); g.stroke(); g.fillStyle = "#ff8a2a"; for (const x of [190, 325]) { g.beginPath(); g.ellipse(x, 210, 20, 28, 0.1, 0, 7); g.fill(); } g.strokeStyle = "#e6dcae"; g.lineWidth = 5; g.beginPath(); g.moveTo(256, 36); g.lineTo(250, 478); g.stroke(); g.fillStyle = "rgba(150,200,255,.75)"; g.save(); g.translate(120, 82); g.rotate(-0.6); g.fillRect(-54, -18, 108, 36); g.restore(); g.save(); g.translate(395, 82); g.rotate(0.6); g.fillRect(-54, -18, 108, 36); g.restore(); });
      const p = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 6.4), new THREE.MeshBasicMaterial({ map: t, transparent: true, side: THREE.DoubleSide, fog: false })); this.paper.add(p); for (const s of [-1, 1]) box(this.paper, 0.09, 26, 0.09, "#ffffff", s * 1.8, 15, -0.05, false); R.add(this.paper); }
    // the real one, in my bedroom window
    { box(this.peek, 1.8, 2.0, 0.1, mat("#ffe58a", 0.9), 0, 0, 0, false); const m = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: faceTex("smile", false, false, "#ffa27a") }); const p = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.7), m); p.position.z = 0.08; this.peek.add(p); R.add(this.peek); }
    // umbrella, torch, ladder, net
    { const c = new THREE.Mesh(new THREE.ConeGeometry(4.2, 1.8, 8), mat("#ff5f8f")); c.position.y = 7.2; c.castShadow = true; this.umb.add(c); box(this.umb, 0.2, 5, 0.2, "#ffffff", 0, 4.8, 0); R.add(this.umb); }
    { box(this.torch, 0.5, 0.5, 1.2, "#ffd23f", 0, 0, 0); box(this.torch, 0.75, 0.75, 0.4, "#ffffff", 0, 0, 0.7); this.beam = new THREE.Mesh(new THREE.ConeGeometry(2.6, 9, 24, 1, true), new THREE.MeshBasicMaterial({ color: "#fff3b0", transparent: true, opacity: 0.28, depthWrite: false, side: THREE.DoubleSide })); this.beam.rotation.x = -Math.PI / 2; this.beam.position.z = 5.3; this.torch.add(this.beam); R.add(this.torch); }
    { for (const s of [-1, 1]) box(this.ladder, 0.25, 16, 0.25, "#d08a40", s * 0.9, 8, 0); for (let i = 0; i < 12; i++) box(this.ladder, 1.8, 0.2, 0.2, "#e8b060", 0, 1 + i * 1.3, 0); R.add(this.ladder); }
    { box(this.net, 0.2, 5.4, 0.2, "#d08a40", 0, 2.7, 0); const t = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.12, 8, 24), mat("#ffffff")); t.position.y = 6.4; this.net.add(t); const n = new THREE.Mesh(new THREE.ConeGeometry(1.05, 1.8, 12, 1, true), new THREE.MeshLambertMaterial({ color: "#d8f0ff", transparent: true, opacity: 0.6, side: THREE.DoubleSide })); n.rotation.x = -Math.PI / 2; n.position.set(0, 6.4, -0.9); this.net.add(n); R.add(this.net); }
    // baker's house with a loaf through the roof
    { const h = house("#ffcf9e", "#ff7aa8", "#7d6ff0", 3); h.position.set(X.baker, 0, -3); R.add(h); const b = this.bread; box(b, 6.4, 8, 5, "#d08a40", 0, 0, 0); box(b, 7.2, 3.2, 5.8, "#e0a050", 0, 4.6, 0); for (let i = 0; i < 3; i++) box(b, 1.0, 0.25, 5.9, "#f6d08a", -2 + i * 2, 6.2, 0, false).rotation.y = 0.4; for (let i = 0; i < 9; i++) box(b, 1.4, 0.3, 1.2, "#ff7aa8", Math.cos(i * 0.7) * 4.4, -1.4 + (i % 3) * 0.4, Math.sin(i * 0.7) * 3.2).rotation.set(i, i, i); R.add(b); }
    // bedroom
    const B = X.bed; this.room(B, "#7f9cff", "#8a6fc0"); box(R, 11, 1.8, 7.5, "#ffffff", B, 0.95, -2.6); box(R, 11.2, 5.4, 0.6, "#ff9a5c", B, 2.7, -6.4); box(R, 9.6, 0.9, 1.8, "#eaf0ff", B, 2.2, -5.2); box(this.quilt, 11.3, 1.0, 4.6, "#ff7aa8", 0, 0, 0); box(this.quilt, 11.35, 1.02, 0.9, "#ffffff", 0, 0.01, -2.0, false); this.quilt.position.set(B, 2.2, -1.2); R.add(this.quilt); sign(R, "SWEET DREAMS", "#3b3fae", "#ffd23f", 7, 1.5, B, 12.2, -6.4, 0, 70);
    // window for the goodnight memory
    { const g = this.window2; box(g, 12, 14, 0.5, "#8ea6ff", -9.6, 7, 0, false); box(g, 12, 14, 0.5, "#8ea6ff", 9.6, 7, 0, false); box(g, 32, 3.4, 0.5, "#8ea6ff", 0, 1.7, 0, false); box(g, 32, 10, 0.5, "#8ea6ff", 0, 16.5, 0, false); box(g, 7.6, 0.5, 1.2, "#ffffff", 0, 3.6, 0.3, false); box(g, 7.6, 0.5, 0.8, "#ffffff", 0, 11.4, 0.2, false); for (const s of [-1, 1]) { box(g, 0.5, 8, 0.8, "#ffffff", s * 3.7, 7.5, 0.2, false); box(g, 1.8, 9.4, 0.3, "#ff9a5c", s * 4.6, 7.4, 0.6, false); } g.position.set(X.yard + 110, 0, 0); R.add(g); }
    // behind my house
    const Q = X.yard; { const h = house("#a9ddff", "#ff7aa8", "#ffd23f", 0); h.position.set(Q - 9.5, 0, -5); h.rotation.y = Math.PI; h.position.z = -9; R.add(h); for (let i = 0; i < 26; i++) box(R, 1.1, 3.0, 0.3, "#ffffff", Q - 18 + i * 1.5, 1.5, -12); box(R, 40, 0.3, 0.3, "#ffffff", Q, 2.2, -11.8); for (let i = 0; i < 40; i++) box(R, 0.18, 0.7, 0.18, i % 2 ? "#4fd08c" : "#7be0a0", Q - 9 + ((i * 37) % 41) * 0.45, 0.35, -4 + ((i * 17) % 23) * 0.5, false); tree(R, Q + 8.5, -9, 1.1); tree(R, Q - 16, -2, 1); }
    this.hall = new THREE.Group();
  }
}
