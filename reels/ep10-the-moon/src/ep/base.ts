// Shared town for the series: sky, light moods, streets, rooms and the regular cast.
import * as THREE from "three";
import { box, mat, rng } from "./kit";
import { Char, Look } from "./chars";

export type Mood = "day" | "night" | "dark" | "room" | "roomNight";
const MOODS: Record<Mood, { top: string; hor: string; h: [string, string, number]; s: [string, number] }> = {
  day: { top: "#58b4ff", hor: "#ffe3ef", h: ["#ffffff", "#e6f0e0", 1.95], s: ["#fff4e0", 2.0] },
  night: { top: "#2b2f9c", hor: "#9a7be8", h: ["#e2e4ff", "#9c94dc", 2.05], s: ["#cdd6ff", 1.3] },
  dark: { top: "#12143f", hor: "#2c2a6b", h: ["#a4acf4", "#5a58a8", 1.5], s: ["#aab4ff", 0.7] },
  room: { top: "#58b4ff", hor: "#ffe3ef", h: ["#ffe9d8", "#c0a0d0", 1.95], s: ["#fff4e0", 1.4] },
  roomNight: { top: "#2b2f9c", hor: "#9a7be8", h: ["#cfd4ff", "#8f86cc", 1.85], s: ["#c6d0ff", 0.8] },
};
export const windowAt = (g: THREE.Object3D, x: number, y: number, z: number, lit = false) => { box(g, 2.3, 2.5, 0.2, "#ffffff", x, y, z, false); box(g, 1.8, 2.0, 0.2, lit ? mat("#ffd76a", 0.8) : "#a5e6ff", x, y, z + 0.08, false); box(g, 0.18, 2.0, 0.2, "#ffffff", x, y, z + 0.13, false); box(g, 1.8, 0.18, 0.2, "#ffffff", x, y, z + 0.14, false); };
export const gable = (w: number, d: number, rise: number, color: string) => { const sh = new THREE.Shape(); sh.moveTo(-w / 2, 0); sh.lineTo(w / 2, 0); sh.lineTo(0, rise); sh.closePath(); const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false }), mat(color)); m.position.z = -d / 2; m.castShadow = m.receiveShadow = true; return m; };
export const house = (wall: string, roof: string, door: string, lit = 0) => { const g = new THREE.Group(), w = 10, d = 7, z = -3.5; box(g, w, 11, d, wall, 0, 5.5, z); box(g, w + 0.3, 0.4, d + 0.3, "#ffffff", 0, 6.4, z, false); box(g, 3.4, 5.9, 0.2, "#ffffff", 0, 2.95, 0.05, false); box(g, 2.8, 5.5, 0.2, door, 0, 2.75, 0.13, false); [-1, 1].forEach((s, i) => { windowAt(g, s * 3.35, 3.6, 0.05, !!(lit & (1 << i))); windowAt(g, s * 2.6, 8.9, 0.05, !!(lit & (4 << i))); }); const r = gable(w + 1.2, d + 1, 4, roof); r.position.y = 11; r.position.z += z; g.add(r); return g; };
export const tree = (R: THREE.Object3D, x: number, z: number, s = 1, c = "#4fd08c") => { box(R, 0.9 * s, 3 * s, 0.9 * s, "#b98058", x, 1.5 * s, z); box(R, 4 * s, 3.4 * s, 4 * s, c, x, 4.4 * s, z); box(R, 2.8 * s, 1.8 * s, 2.8 * s, c, x, 6.9 * s, z); };
export const L = (o: Partial<Look>): Look => ({ skin: "#ffd4b0", shirt: "#7d8aff", pants: "#4b4f9c", hair: "#5a3a2a", ...o });

export class Base {
  root = new THREE.Group(); sun: THREE.DirectionalLight; hemi: THREE.HemisphereLight; lamp: THREE.PointLight; cast: Record<string, Char> = {}; fog = "#ffe3ef"; stars = new THREE.Group();
  private skyM: THREE.ShaderMaterial; private r = rng(5);
  constructor(mayorHat = true) {
    const R = this.root;
    this.skyM = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() } },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }",
      fragmentShader: "uniform vec3 top; uniform vec3 hor; varying vec3 vP; void main(){ float h = clamp(vP.y*1.6+0.03,0.0,1.0); gl_FragColor = vec4(mix(hor, top, pow(h,0.65)),1.0); }" });
    const s = new THREE.Mesh(new THREE.SphereGeometry(1000, 32, 16), this.skyM); s.renderOrder = -10; s.frustumCulled = false; this.stars.add(s); R.add(this.stars);
    const q = rng(9), sm = new THREE.MeshBasicMaterial({ color: "#fff6cf", fog: false }); this.starG = new THREE.Group(); for (let i = 0; i < 70; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), sm); m.scale.setScalar(0.8 + q() * 1.3); m.position.set((q() - 0.5) * 420, 45 + q() * 190, -210); m.rotation.z = q(); this.starG.add(m); } this.stars.add(this.starG);
    this.hemi = new THREE.HemisphereLight("#ffffff", "#e6f0e0", 1.9); R.add(this.hemi);
    this.sun = new THREE.DirectionalLight("#fff4e0", 2); this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048); this.sun.shadow.radius = 6; this.sun.shadow.bias = -0.0006; this.sun.shadow.normalBias = 0.05;
    const sc = this.sun.shadow.camera; sc.left = -28; sc.right = 28; sc.top = 32; sc.bottom = -28; sc.near = 1; sc.far = 140; R.add(this.sun); R.add(this.sun.target); this.lamp = new THREE.PointLight("#ffd27a", 0, 40, 1.6); R.add(this.lamp);
    this.flat(3400, 800, "#a6eca0", 480, 0, 0);
    const c = this.cast;
    c.hero = new Char(L({ skin: "#f2b98e", shirt: "#ff4f6d", pants: "#ffffff", hair: "#4a2c20", bow: "#ffd23f", shoes: "#ff4f6d", stripe: "#ffffff" }));
    c.dot = new Char(L({ skin: "#ffd9bf", shirt: "#b38cff", pants: "#3f8fe0", hair: "#ff8a3d", hairStyle: "pigtails", shoes: "#ffffff" }));
    c.gus = new Char(L({ skin: "#f5c6a0", shirt: "#2ec4b6", pants: "#f0e0c0", hair: "#ffffff", hairStyle: "bald", glasses: true, beard: "#ffffff", shoes: "#7a4a2c", collar: "#ffffff" }));
    c.mayor = new Char(L({ skin: "#e8a57a", shirt: "#ffc83d", pants: "#ffc83d", hair: "#3a2a5a", topHat: mayorHat ? "#6b4bd6" : undefined, sash: "#ff5a8a", shoes: "#3a2a5a" }));
    c.baker = new Char(L({ skin: "#8d5a3b", shirt: "#ffffff", pants: "#8fb8ff", hair: "#2a1d18", apron: "#ffb0c8", shoes: "#3a2a5a" }));
    c.plum = new Char(L({ skin: "#c98b62", shirt: "#ff8fb1", pants: "#7d6ff0", hair: "#2a1d18", hairStyle: "bun", apron: "#ffffff" }));
    Object.values(c).forEach((ch) => R.add(ch.root));
  }
  starG: THREE.Group;
  /** ground layers are painted in order without depth, so they can never flicker */
  flat(w: number, d: number, c: string, x: number, z: number, y: number) { const g = (mat(c) as THREE.MeshLambertMaterial).clone(); g.depthTest = g.depthWrite = false; const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), g); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; m.renderOrder = -9 + y * 10; this.root.add(m); }
  street(X: number, night = false, skip: number[] = []) {
    const wc = ["#ffd0e4", "#fff09a", "#d2c4ff", "#a9ddff", "#ffc9a8", "#9ff0d0"], rc = ["#ff7aa8", "#7d6ff0", "#3fc4a0", "#ff9a5c"], R = this.root;
    this.flat(118, 7, "#ffeedd", X, 1, 0.03); this.flat(118, 13, "#b9b4e6", X, 11, 0.03); this.flat(118, 0.5, "#ffffff", X, 11, 0.06);
    for (let i = 0; i < 7; i++) { if (skip.includes(i)) continue; const h = house(wc[(i + 1) % 6], rc[(i * 3) % 4], rc[(i + 1) % 4], night ? [5, 2, 8, 6, 1, 12, 3][i] : 0); h.position.set(X + (i - 3) * 14.5, 0, -3); R.add(h); }
    for (let i = 0; i < 6; i++) tree(R, X - 36 + i * 14.5, -6, 0.9, i % 2 ? "#4fd08c" : "#7be0a0");
    if (!night) for (let i = 0; i < 6; i++) { const g = new THREE.Group(); box(g, 14, 4, 4, mat("#ffffff", 0.35), 0, 0, 0, false); box(g, 8, 4, 4, mat("#ffffff", 0.35), 1, 3, 0, false); g.position.set(X - 62 + i * 23, 40 + this.r() * 30, -150); R.add(g); }
  }
  room(X: number, wall: string, floor: string, back = -7) { this.flat(50, 40, floor, X, 8, 0.05); box(this.root, 50, 30, 0.6, wall, X, 15, back); box(this.root, 50, 0.9, 0.2, "#ffffff", X, 0.45, back + 0.4, false); }
  mood(m: Mood, look: [number, number, number]) {
    const k = MOODS[m]; this.fog = k.hor; this.skyM.uniforms.top.value.set(k.top); this.skyM.uniforms.hor.value.set(k.hor); this.stars.position.x = look[0]; this.starG.visible = m === "night" || m === "dark";
    this.hemi.color.set(k.h[0]); this.hemi.groundColor.set(k.h[1]); this.hemi.intensity = k.h[2]; this.sun.color.set(k.s[0]); this.sun.intensity = k.s[1];
    this.sun.target.position.set(look[0], 0, look[2]); this.sun.position.set(look[0] + 15, 42, look[2] + 30); this.lamp.intensity = 0;
  }
  glow(x: number, y: number, z: number, k: number, col = "#ffd27a") { this.lamp.color.set(col); this.lamp.position.set(x, y, z); this.lamp.intensity = k; }
}
