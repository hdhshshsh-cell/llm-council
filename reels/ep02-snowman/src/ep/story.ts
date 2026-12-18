// Episode 2 "The Snowman": shot plan + per-frame direction. Every cut, pop and face change is anchored to a word
// start with W(line, word). Hard cuts every 1-3 s, full-body medium-wides, every hold creeps in.
import * as THREE from "three";
import words from "./words.json";
import { smooth, makeSticker, poseSticker, Sticker, popIn, clamp01 } from "./kit";
import { World } from "./world";
import { Char, Expr, Snowman } from "./chars";

export const FPS = 30;
type Word = { w: string; line: number; s: number; e: number };
const WS = words as Word[];
const byLine: Word[][] = [];
for (const w of WS) (byLine[w.line] ||= []).push(w);
export const W = (l: number, i: number) => Math.round(byLine[l][i].s * FPS);
export const WE = (l: number, i: number) => Math.round(byLine[l][i].e * FPS);
export const TOTAL = Math.ceil((WS[WS.length - 1].e + 1.4) * FPS);

type V = [number, number, number];
type Shot = { a: number; name: string; look: V; yaw: number; dist: number; h: number; fov: number; push?: number };
const S = (a: number, name: string, look: V, yaw: number, dist: number, h: number, fov = 50, push = 0.06): Shot => ({ a, name, look, yaw, dist, h, fov, push });

// stage marks
export const HERO: V = [1.4, 0, 8], HSM: V = [4.6, 0, 8.4], DOT: V = [7.9, 0, 8.6];
export const HOOKB: V = [-0.9, 0, 3.2], HOOKS: V = [1.9, 0, 3.5];
export const TWINB: V = [14.2, 0, -1.2], TWINS: V = [17.0, 0, -0.6];
export const GUS: V = [-9.4, 0, -1.6], GSM: V = [-6.5, 0, -0.6];
export const MAYOR: V = [10.2, 0, -2.4], MSM: V = [7.2, 0, -1.0], MSTAT: V = [5.0, 0, 0.4];
export const PLUM: V = [-9.2, 0, 7.2], PSM: V = [-6.2, 0, 7.8], STRANGER: V = [-1.8, 0, 10.4];
export const BSM: V = [-14.5, 0, -9.0], STALL: V = [-14.5, 0, -7.0];
export const DSM: V = [12.8, 0, 5.6], DOT6: V = [15.6, 0, 6.4];
const up = (v: V, y: number): V => [v[0], y, v[2]];
const mid = (a: V, b: V, y: number): V => [(a[0] + b[0]) / 2, y, (a[2] + b[2]) / 2];

export const SHOTS: Shot[] = [
  S(0, "hook", mid(HOOKB, HOOKS, 2.8), 6, 11.5, 1.0, 50, 0.1),                     // a snowman wakes and copies its builder's wave
  S(W(0, 4) - 2, "alive-wide", [0, 3.0, -2], -4, 19, 4.0, 52, 0.06),               // "comes alive on Christmas Eve"
  S(W(0, 9) - 2, "copies", mid(HOOKB, HOOKS, 2.8), -16, 10.5, 0.6, 50, 0.08),      // "and copies whoever built it"
  S(W(1, 0) - 2, "twins", mid(TWINB, TWINS, 2.8), -8, 11, 1.0, 50, 0.07),          // "You build it, it becomes you."
  S(W(2, 0) - 2, "gus-sleep", mid(GUS, GSM, 2.8), 6, 11, 1.4, 50, 0.06),           // Grandpa Gus's snowman fell asleep standing up
  S(W(2, 7) - 2, "gus-twice", mid(GUS, GSM, 2.8), 4, 12.5, 1.4, 50, 0.08),               // "Twice."
  S(W(3, 0) - 2, "mayor-statue", mid(MSM, MSTAT, 2.8), -4, 11, 1.0, 50, 0.06),     // The mayor's snowman built a golden statue
  S(W(3, 5) - 2, "statue-insert", up(MSTAT, 1.9), 14, 6.5, 0.2, 46, 0.1),          // "golden statue of itself"
  S(W(4, 0) - 2, "plum-throw", mid(PLUM, PSM, 2.8), 10, 11, 1.2, 50, 0.06),        // Mrs Plum's snowman throws fruitcake
  S(W(4, 5) - 2, "splat", up(STRANGER, 3.0), -10, 8.5, 0.6, 50, 0.08),             // "at strangers"
  S(W(5, 0) - 2, "baker", up(BSM, 2.8), 8, 11, 1.0, 50, 0.07),                     // The baker's snowman sells snowballs
  S(W(5, 6) - 2, "baker-five", up(STALL, 2.6), -14, 8.0, 0.8, 48, 0.1),               // "for five dollars each"
  S(W(6, 0) - 2, "dot-scream", mid(DSM, DOT6, 2.8), -6, 11, 1.0, 50, 0.07),        // Dot's snowman screams
  S(W(7, 0) - 2, "all-moving", [0, 3.2, 0], 0, 25, 6, 52, 0.06),                   // Every snowman in town is moving
  S(W(7, 6) - 4, "except-mine", mid(HERO, HSM, 3.4), -6, 10, -0.6, 50, 0.1),       // "Except mine." (low angle)
  S(W(8, 0) - 2, "stood", up(HSM, 2.8), 22, 9.5, 1.4, 50, 0.07),                   // Mine has stood in the square...
  S(W(8, 10) - 2, "never-blinked", up(HSM, 4.6), -4, 5.6, 0.4, 46, 0.1),           // "and never blinked"
  S(W(9, 0) - 2, "same-bow", mid(HERO, HSM, 4.2), 0, 9.5, 0.8, 50, 0.08),          // It even wears the same gold bow as me
  S(W(9, 9) - 2, "cute", up(HERO, 3.4), -12, 7.6, 0.4, 50, 0.1),                   // "Cute, right?"
  S(W(10, 0) - 2, "dot-wrong", mid(HSM, DOT, 3.0), 8, 10.5, 1.2, 50, 0.07),        // Dot said I built it wrong
  S(W(11, 0) - 2, "carrot", mid(HSM, DOT, 3.4), -24, 9.0, 0.8, 48, 0.08),           // So she gave it a new carrot
  S(W(11, 7) - 2, "nothing1", up(HSM, 3.4), -6, 7.8, 0.6, 50, 0.1),                // "Nothing."
  S(W(11, 8) - 2, "scarf", mid(HSM, DOT, 3.2), -14, 9.5, 1.0, 50, 0.08),           // "A scarf."
  S(W(11, 10) - 2, "nothing2", up(HSM, 3.4), 10, 7.8, 0.6, 50, 0.1),               // "Nothing."
  S(W(12, 0) - 2, "tickle", mid(HSM, DOT, 3.0), 14, 9.5, 1.0, 50, 0.08),           // She even tickled it
  S(W(12, 4) - 2, "nothing3", up(HSM, 3.4), -2, 7.4, 0.6, 50, 0.1),                // "Nothing."
  S(W(12, 5) - 2, "i-laughed", up(HERO, 3.2), -10, 8.2, 0.4, 50, 0.1),             // "But I laughed."
  S(W(13, 0) - 2, "dot-why", up(DOT, 3.4), 18, 7.8, 0.4, 50, 0.1),                 // "Why are you laughing?" Dot whispered
  S(W(13, 6) - 2, "i-tickled", mid(HERO, DOT, 3.0), 0, 13.5, 1.4, 50, 0.07),       // "I tickled the snowman."
  S(W(14, 0) - 2, "clock", [0, 22, -20], 0, 13, 0.5, 44, 0.1),                     // Then the clock struck midnight
  S(W(14, 5) - 2, "sm-moves", up(HSM, 4.6), 6, 6.0, 0.2, 46, 0.1),                 // "and my snowman finally moved"
  S(W(15, 0) - 2, "sm-arm", up(HSM, 3.4), 12, 9.0, 0.4, 50, 0.08),                 // It raised one arm.
  S(W(15, 4) - 2, "hero-arm", up(HERO, 3.4), -12, 8.6, 0.4, 50, 0.08),             // So did I.
  S(W(15, 7) - 2, "sm-blink", up(HSM, 4.6), 2, 5.4, 0.3, 46, 0.1),                 // It blinked.
  S(W(15, 9) - 2, "hero-blink", up(HERO, 4.5), -2, 5.4, 0.3, 46, 0.1),             // So did I.
  S(W(16, 0) - 2, "dot-shock", mid(HERO, DOT, 3.2), 6, 14, 1.6, 50, 0.07),         // It never copied me.
  S(W(17, 0) - 2, "copy-sync", mid(HERO, HSM, 3.4), -8, 10.5, 0.6, 50, 0.08),      // I copy it.
  S(W(17, 3) - 2, "built-me", mid(HERO, HSM, 3.8), 10, 9.5, -0.4, 50, 0.08),       // It built me.
  S(W(18, 0) - 2, "who-built-you", mid(HERO, HSM, 3.4), 0, 11, 0.8, 50, 0.1),      // So, who built you?
];
const KICKS = [W(4, 6), W(14, 9)];
export const FLASH_AT = -100;
export const shotAt = (f: number) => { let i = 0; while (i + 1 < SHOTS.length && SHOTS[i + 1].a <= f) i++; return i; };
const shotIdx = (n: string) => SHOTS.findIndex((s) => s.name === n);

export const camAt = (f: number) => {
  const s = SHOTS[shotAt(f)], t = (f - s.a) / 60;
  const yaw = (s.yaw * Math.PI) / 180;
  const dist = s.dist * (1 - Math.min(0.3, (s.push ?? 0.06) * t));
  const l = s.look;
  const p: V = [l[0] + Math.sin(yaw) * dist, l[1] + s.h, l[2] + Math.cos(yaw) * dist];
  let kick = 0;
  for (const kf of KICKS) { const d = f - kf; if (d >= 0 && d < 7) kick += (d % 2 ? -1 : 1) * (1 - d / 7) * 0.2; }
  return { p, l: [l[0] + kick, l[1] + kick * 0.6, l[2]] as V, fov: s.fov, roll: kick * 0.04 };
};

// ---------------- direction ----------------
type Ob = { root: THREE.Object3D };
const faceTo = (c: Ob, x: number, z: number) => { c.root.rotation.y = Math.atan2(x - c.root.position.x, z - c.root.position.z); };
const place = (c: Ob, v: V, look?: [number, number]) => { c.root.position.set(v[0], v[1], v[2]); c.root.rotation.set(0, 0, 0); if (look) faceTo(c, look[0], look[1]); };
const hide = (c: Ob) => c.root.position.set(0, -300, 0);
const talking = (f: number, wins: [number, number][]) => wins.some(([a, b]) => f >= a && f < b) && ((f >> 2) & 1) === 0;
const blinkAt = (f: number, seed: number) => ((f + Math.floor(seed * 37)) % 71) < 3;
const rest = (c: Char) => { c.armL.rotation.set(0, 0, 0); c.armR.rotation.set(0, 0, 0); c.head.rotation.set(0, 0, 0); c.hips.rotation.set(0, 0, 0); c.hips.position.set(0, 0, 0); c.legL.rotation.set(0, 0, 0); c.legR.rotation.set(0, 0, 0); c.lid.rotation.set(0, 0, 0); };
const breathe = (c: Char, f: number, seed: number) => { c.hips.position.y = Math.sin(f * 0.09 + seed) * 0.03; };
const hipsOnHands = (c: Char) => { c.armL.rotation.z = -0.55; c.armR.rotation.z = 0.55; c.armL.rotation.x = 0.3; c.armR.rotation.x = 0.3; };
const crossed = (c: Char) => { c.armL.rotation.x = -1.2; c.armL.rotation.z = 0.7; c.armR.rotation.x = -1.2; c.armR.rotation.z = -0.7; };
const armsUp = (c: Char, f: number) => { c.armL.rotation.z = -2.6 + Math.sin(f * 0.6) * 0.15; c.armR.rotation.z = 2.6 - Math.sin(f * 0.6) * 0.15; };
const wave = (c: Char, f: number) => { c.armR.rotation.z = 2.5 + Math.sin(f * 0.5) * 0.3; };
// a live snowman: little hops and sway
const alive = (s: Snowman, f: number, seed: number, amt = 1) => {
  s.hips.position.y = Math.abs(Math.sin(f * 0.22 + seed)) * 0.35 * amt;
  s.hips.rotation.z = Math.sin(f * 0.11 + seed) * 0.08 * amt;
  s.armL.rotation.z = 0.5 + Math.sin(f * 0.3 + seed) * 0.4 * amt; s.armR.rotation.z = -0.5 - Math.sin(f * 0.3 + seed + 1) * 0.4 * amt;
};
const smWave = (s: Snowman, f: number, t0: number) => { const k = clamp01((f - t0) / 6); s.armR.rotation.z = k * (1.3 + Math.sin(f * 0.5) * 0.3); };

const RING: [number, number][] = [[-13, -2], [-11, -9], [-6, -12.5], [6, -12.5], [11, -9], [13, -2], [-16.5, 4], [16.5, 4], [-9.5, -15], [9.5, -15], [-18.5, -12.5], [15.5, -6.5]];
const GEN: [number, number][] = [[-10.5, -11], [10.5, -11.5], [-12, 2.2], [12.6, -4.5], [-2.8, -13.5], [2.8, -14]];

export class Director {
  stickers: Sticker[] = [];
  constructor(public w: World) {
    const R = w.root, SN = w.snow2, c = w.cast;
    const add = (s: Sticker) => { this.stickers.push(s); R.add(s.sprite); };
    const Y = "#ffd23f", RED = "#ff4f6d", WH = "#ffffff", GRN = "#5ff0a0";
    add(makeSticker("ZZZ", WH, 1.0, W(2, 5), 34, () => SN.gus.headTop().add(new THREE.Vector3(0.6, 0.6, 0))));
    add(makeSticker("x2", Y, 1.3, W(2, 7), 30, () => SN.gus.headTop().add(new THREE.Vector3(0.4, 1.2, 0))));
    add(makeSticker("SPLAT", Y, 1.2, W(4, 6), 30, () => w.extras[2].headTop().add(new THREE.Vector3(0, 0.3, 0))));
    add(makeSticker("$5", GRN, 1.4, W(5, 6), 40, () => SN.baker.headTop().add(new THREE.Vector3(1.2, -0.6, 0))));
    add(makeSticker("!!!", RED, 1.1, W(6, 2), 26, () => SN.dot.headTop().add(new THREE.Vector3(-0.6, 0.0, 0))));
    add(makeSticker("11s", Y, 1.2, W(6, 4), 30, () => SN.dot.headTop().add(new THREE.Vector3(1.0, -0.8, 0))));
    add(makeSticker("24 DAYS", WH, 0.9, W(8, 7), 40, () => SN.hero.headTop().add(new THREE.Vector3(0, 0.6, 0))));
    add(makeSticker("0 BLINKS", Y, 0.8, W(8, 12), 30, () => SN.hero.headTop().add(new THREE.Vector3(0, -2.6, 1.2))));
    for (const [l, i] of [[11, 7], [11, 10], [12, 4]] as const) add(makeSticker("...", WH, 1.1, W(l, i), 26, () => SN.hero.headTop().add(new THREE.Vector3(0, 0.3, 0))));
    add(makeSticker("HA!", Y, 1.1, W(12, 7), 26, () => c.hero.headTop().add(new THREE.Vector3(0.3, 0.9, 0))));
    add(makeSticker("?!", RED, 1.2, W(15, 5), 26, () => c.hero.headTop().add(new THREE.Vector3(1.1, -0.4, 0))));
    add(makeSticker("?", Y, 1.2, W(18, 3), 40, () => c.hero.headTop().add(new THREE.Vector3(1.4, 0.0, 0))));
  }

  update(f: number, cam: THREE.PerspectiveCamera) {
    const w = this.w, c = w.cast, SN = w.snow2, si = shotAt(f), shot = SHOTS[si].name;
    Object.values(c).forEach(rest); w.extras.forEach(rest);
    Object.values(SN).forEach((s) => s.rest()); w.genSnow.forEach((s) => s.rest());
    const ca = camAt(f);
    cam.position.set(...ca.p); cam.fov = ca.fov; cam.up.set(0, 1, 0); cam.lookAt(...ca.l);
    cam.rotateZ(ca.roll); cam.updateProjectionMatrix();
    const camXZ: [number, number] = [ca.p[0], ca.p[2]];
    w.poseSnow(f);
    w.clockFace.map = f < W(14, 3) ? w.clockTexes[1] : w.clockTexes[2];
    // episode-1 extras we do not use here
    w.heroGlow.visible = false; w.beams.visible = false; w.confetti.visible = false; w.poseFireworks(f, -1000);
    w.pile.forEach((p, i) => { p.pose(0, 0, "sleepy", false, false); p.body.position.y = 0; });
    const midnight = W(14, 8); // "finally"
    const after = (n: string) => si >= shotIdx(n);

    // ---- the hook pair (and generic snowmen around the square)
    const hb = w.extras[0];
    place(hb, HOOKB, [HOOKB[0] + 1, HOOKB[2] + 8]); place(SN.hook, HOOKS, [HOOKS[0] - 1, HOOKS[2] + 8]);
    if (si <= 2) {
      const wake = 6;
      SN.hook.setFace(f < wake ? "sleepy" : f < wake + 10 ? "shocked" : "happy", false, false);
      wave(hb, f); hb.setFace("happy", false, false);
      if (f >= wake + 8) smWave(SN.hook, f, wake + 8);
      if (shot === "copies") { hb.armR.rotation.z = 0; hb.armL.rotation.z = -2.3; hb.head.rotation.z = 0.25; const k = clamp01((f - SHOTS[2].a - 6) / 5); SN.hook.armL.rotation.z = -1.2 * k; SN.hook.head.rotation.z = 0.25 * k; SN.hook.armR.rotation.z = 0; }
    } else { SN.hook.setFace("happy", false, blinkAt(f, 0.2)); alive(SN.hook, f, 1); }
    w.genSnow.forEach((s, i) => {
      place(s, [GEN[i][0], 0, GEN[i][1]], [0, 8]);
      s.setFace(i % 2 ? "happy" : "grin", false, blinkAt(f, i * 0.3));
      if (f > 6) alive(s, f, i * 1.7);
      if (after("all-moving") && si < shotIdx("clock")) alive(s, f, i * 1.7, 1.6);
    });

    // ---- the twin pair
    const tb = w.extras[5];
    place(tb, TWINB, [TWINB[0] - 2, TWINB[2] + 8]); place(SN.twin, TWINS, [TWINS[0] - 3, TWINS[2] + 8]);
    const tpose = Math.sin(f * 0.15) > 0;
    tb.setFace("grin", false, false); SN.twin.setFace("grin", false, blinkAt(f, 0.4));
    tb.armL.rotation.z = tpose ? -2.4 : -0.3; tb.armR.rotation.z = tpose ? 0.3 : 2.4;
    SN.twin.armL.rotation.z = tpose ? -1.3 : 0; SN.twin.armR.rotation.z = tpose ? 0 : 1.3; // copies the same arm
    SN.twin.hips.position.y = Math.abs(Math.sin(f * 0.3)) * 0.25; tb.hips.position.y = Math.abs(Math.sin(f * 0.3)) * 0.25;

    // ---- Grandpa Gus and the sleeping snowman
    place(c.gus, GUS, [GUS[0] + 2, GUS[2] + 8]); place(SN.gus, GSM, [GSM[0] + 2, GSM[2] + 8]);
    c.gus.setFace(shot === "gus-twice" ? "shocked" : "smile", false, blinkAt(f, 0.6)); breathe(c.gus, f, 2);
    SN.gus.setFace("sleepy", false, false);
    SN.gus.hips.rotation.z = Math.sin(f * 0.08) * 0.05; SN.gus.head.rotation.x = 0.15;
    if (f >= W(2, 7)) { const k = popIn(f - W(2, 7), 8); SN.gus.hips.rotation.z = 0.5 * k; c.gus.hips.rotation.z = -0.12 * k; }
    if (after("all-moving")) { place(c.gus, [-6.5, 0, 2.5], [0, 14]); SN.gus.hips.rotation.z = 0; }

    // ---- the mayor and the golden snowman statue
    place(c.mayor, MAYOR, [MAYOR[0] - 2, MAYOR[2] + 8]); hipsOnHands(c.mayor);
    place(SN.mayor, MSM, [MSM[0] - 1, MSM[2] + 8]);
    place({ root: w.statueG }, MSTAT, [MSTAT[0] + 2, MSTAT[2] + 8]);
    c.mayor.setFace("smug", false, blinkAt(f, 0.5)); breathe(c.mayor, f, 4);
    SN.mayor.setFace("smug", false, blinkAt(f, 0.5));
    SN.mayor.armL.rotation.z = -0.3; SN.mayor.armR.rotation.set(0, 0, -0.9); // presenting its statue
    if (after("all-moving")) { place(c.mayor, [9.5, 0, 2.0], [0, 14]); alive(SN.mayor, f, 3); }

    // ---- Mrs Plum and the fruitcake thrower
    place(c.plum, PLUM, [PLUM[0] + 2, PLUM[2] + 8]); place(SN.plum, PSM, [STRANGER[0], STRANGER[2]]);
    c.plum.setFace("smile", false, blinkAt(f, 0.1)); breathe(c.plum, f, 3);
    SN.plum.setFace("angry", false, false);
    const thr = W(4, 3), hit = W(4, 6);
    const cake = w.cakeFly; cake.visible = false;
    const str = w.extras[2];
    if (si >= shotIdx("plum-throw") && si <= shotIdx("splat")) {
      const wind = clamp01((f - thr + 6) / 6), rel = clamp01((f - thr) / 4);
      SN.plum.armR.rotation.x = -2.2 * wind + 2.6 * rel;
      cake.visible = true;
      const a = SN.plum.armR.localToWorld(new THREE.Vector3(1.6, 0.2, 0.2));
      const b = new THREE.Vector3(STRANGER[0], 4.6, STRANGER[2] + 0.9);
      const t = clamp01((f - thr) / Math.max(1, hit - thr));
      if (f < thr) { SN.plum.root.updateMatrixWorld(true); cake.position.copy(a); }
      else { cake.position.copy(a.lerp(b, t)); cake.position.y += Math.sin(t * Math.PI) * 2.2; cake.rotation.set(t * 6, t * 4, 0); }
      if (f >= hit) { cake.position.set(STRANGER[0], 4.5, STRANGER[2] + 0.95); cake.rotation.set(0, 0, 0.3); }
    }
    place(str, STRANGER, [STRANGER[0] + 1, STRANGER[2] + 8]);
    str.setFace(f >= hit ? "shocked" : "smile", false, false);
    if (f >= hit && f < hit + 40) { const k = popIn(f - hit, 6); str.hips.rotation.x = -0.3 * k; str.armL.rotation.z = -2.2; str.armR.rotation.z = 2.2; }
    if (si > shotIdx("splat")) { place(str, [RING[2][0], 0, RING[2][1]], [0, 4]); cake.visible = false; }
    if (after("all-moving")) { place(c.plum, [-10, 0, 4.5], [0, 14]); alive(SN.plum, f, 5); }

    // ---- the baker snowman's stall
    place(SN.baker, BSM, [BSM[0] + 3, BSM[2] + 10]); place({ root: w.stall }, STALL, [STALL[0] + 3, STALL[2] + 10]);
    SN.baker.setFace("grin", talking(f, [[W(5, 3), W(5, 8)]]), false);
    SN.baker.armR.rotation.z = 0.9 + Math.sin(f * 0.4) * 0.2; // waving customers over
    w.stall.position.y = 0;

    // ---- Dot's screaming snowman
    place(SN.dot, DSM, [DSM[0] - 2, DSM[2] + 8]);
    const scream = (f >= W(6, 2) && f < W(6, 2) + 24) || (f >= W(6, 5) && f < W(6, 5) + 18);
    SN.dot.setFace(scream ? "scream" : "neutral", false, false);
    if (scream) { SN.dot.armL.rotation.z = 1.8; SN.dot.armR.rotation.z = -1.8; SN.dot.hips.position.y = 0.2 + Math.sin(f * 2) * 0.05; }
    else if (f > 6) alive(SN.dot, f, 2.2, 0.5);

    // ---- the hero and the hero's snowman (stands perfectly still until midnight)
    place(c.hero, HERO, [HERO[0] + 1, HERO[2] + 8]);
    place(SN.hero, HSM, [HSM[0] - 0.5, HSM[2] + 8]);
    if (si < shotIdx("except-mine")) { hide(c.hero); }
    let he: Expr = "smile";
    let heroBlinks = false; // the hero never blinks until the snowman does (planted)
    const SM = SN.hero;
    SM.setFace("neutral", false, false);
    // Dot's test props
    w.carrotProp.visible = false; w.scarfProp.visible = false;
    if (si >= shotIdx("carrot") && si < shotIdx("scarf")) { SM.carrot.visible = false; }
    if (shot === "carrot") {
      const give = W(11, 5);
      if (f < give) { w.carrotProp.visible = true; c.dot.prop.add(w.carrotProp); w.carrotProp.position.set(0, 0, 0.6); w.carrotProp.rotation.set(0, 0, 0); }
      else { SM.carrot.visible = true; SM.carrot.scale.set(1, 1, 1.35); }
    } else if (si >= shotIdx("carrot")) { SM.carrot.visible = true; SM.carrot.scale.set(1, 1, 1.35); } else { SM.carrot.visible = true; SM.carrot.scale.set(1, 1, 1); }
    const scarfOn = si >= shotIdx("scarf") && f >= W(11, 9);
    if (scarfOn) { w.scarfProp.visible = true; SM.hips.add(w.scarfProp); w.scarfProp.position.set(0, 3.55, 0); }
    if (shot === "except-mine") { he = "smug"; crossed(c.hero); faceTo(c.hero, camXZ[0], camXZ[1]); }
    if (shot === "same-bow") { he = "smile"; c.hero.head.rotation.z = 0.12; faceTo(c.hero, camXZ[0], camXZ[1]); }
    if (shot === "cute") { he = "grin"; faceTo(c.hero, camXZ[0], camXZ[1]); hipsOnHands(c.hero); }
    if (shot === "dot-wrong") { he = "smile"; }
    if (shot === "i-laughed") { he = "happy"; faceTo(c.hero, camXZ[0], camXZ[1]); c.hero.hips.position.y = Math.abs(Math.sin(f * 0.8)) * 0.12; c.hero.hips.rotation.x = 0.12; c.hero.armL.rotation.x = -0.9; c.hero.armR.rotation.x = -0.9; }
    if (shot === "dot-why" || shot === "i-tickled") he = "nervous";
    if (shot === "tickle" && f >= W(12, 2)) { he = "happy"; c.hero.hips.position.y = Math.abs(Math.sin(f * 0.8)) * 0.1; }
    if (shot === "clock" || shot === "sm-moves") he = "nervous";
    // midnight: the snowman moves; the hero copies it a beat later, against their will
    const armUp = W(15, 1), heroArm = W(15, 5), smBlink = W(15, 8), heroBlink = W(15, 11);
    if (f >= midnight) {
      const k = popIn(f - midnight, 8);
      faceTo(SM, camXZ[0], camXZ[1]); SM.root.rotation.y *= k;
      SM.setFace(f >= armUp ? "smug" : "neutral", false, f >= smBlink && f < smBlink + 5);
      if (f >= armUp) SM.armR.rotation.z = 1.9 * popIn(f - armUp, 8);
      if (f >= heroArm) { c.hero.armR.rotation.z = 2.7 * popIn(f - heroArm, 8); he = "shocked"; }
      if (f >= heroBlink && f < heroBlink + 5) heroBlinks = true;
      if (shot === "hero-arm" || shot === "hero-blink") faceTo(c.hero, camXZ[0], camXZ[1]);
    }
    if (after("dot-shock")) { he = "nervous"; faceTo(c.hero, camXZ[0], camXZ[1]); SM.setFace("smug", false, false); }
    if (shot === "copy-sync") {
      const tilt = Math.sin((f - SHOTS[si].a) * 0.12) * 0.3;
      SM.head.rotation.z = tilt; c.hero.head.rotation.z = tilt; SM.armR.rotation.z = 0.6; c.hero.armR.rotation.z = 0.6; he = "neutral";
    }
    if (shot === "built-me") {
      faceTo(SM, HERO[0], HERO[2] + 2); SM.armR.rotation.set(0, 0, 0); SM.armL.rotation.z = -0.4;
      const pat = Math.sin(f * 0.5) * 0.12; SM.armR.rotation.z = 0.35 + pat; // a stick hand patting the hero's head
      he = "sad"; c.hero.head.rotation.x = 0.12 + Math.max(0, pat);
    }
    if (shot === "who-built-you") {
      faceTo(SM, camXZ[0], camXZ[1]); faceTo(c.hero, camXZ[0], camXZ[1]);
      SM.armR.rotation.set(0, -1.2, 0.2); c.hero.armR.rotation.x = -1.55; // both point at the lens, in sync
      SM.setFace("wink", false, false); he = "wink";
    }
    breathe(c.hero, f, 1);
    c.hero.setFace(he, false, heroBlinks && he !== "wink");

    // ---- Dot
    if (shot === "dot-scream") {
      place(c.dot, DOT6, [DSM[0], DSM[2] + 4]); c.dot.setFace(scream ? "shocked" : "nervous", false, false);
      if (scream) { c.dot.armL.rotation.set(0, 0, -2.6); c.dot.armR.rotation.set(0, 0, 2.6); }
    } else if (after("dot-wrong")) {
      place(c.dot, DOT, [HSM[0], HSM[2] + 3]);
      let de: Expr = "suspicious", dt: [number, number][] = [];
      if (shot === "dot-wrong") { hipsOnHands(c.dot); faceTo(c.dot, camXZ[0], camXZ[1]); }
      if (shot === "carrot") { faceTo(c.dot, HSM[0], HSM[2]); c.dot.armR.rotation.x = -1.4; c.dot.root.position.x -= 1.0; de = "smile"; }
      if (shot === "scarf") { faceTo(c.dot, HSM[0], HSM[2]); c.dot.root.position.x -= 1.0; c.dot.armL.rotation.x = -1.3; c.dot.armR.rotation.x = -1.3; de = "smile"; }
      if (shot === "tickle") { faceTo(c.dot, HSM[0], HSM[2]); c.dot.root.position.x -= 1.2; de = "grin"; c.dot.armL.rotation.x = -1.4 + Math.sin(f * 1.4) * 0.3; c.dot.armR.rotation.x = -1.4 - Math.sin(f * 1.4) * 0.3; }
      if (shot === "dot-why") { de = "suspicious"; faceTo(c.dot, camXZ[0], camXZ[1]); dt = [[W(13, 0), WE(13, 3)]]; }
      if (shot === "i-tickled") { de = "suspicious"; c.dot.armR.rotation.x = -1.5; c.dot.armR.rotation.y = 0.4; dt = [[W(13, 6), WE(13, 9)]]; faceTo(c.dot, HERO[0], HERO[2]); }
      if (f >= midnight) { de = "shocked"; }
      if (after("dot-shock")) { armsUp(c.dot, f); faceTo(c.dot, camXZ[0], camXZ[1]); }
      c.dot.setFace(de, talking(f, dt), de !== "shocked" && blinkAt(f, 0.8));
      breathe(c.dot, f, 5);
    } else hide(c.dot);
    c.dot.prop.children.forEach((m) => { if (shot !== "carrot") c.dot.prop.remove(m); });

    // ---- the rest of the town
    w.extras.forEach((e, i) => {
      if (i === 0 || i === 2 || i === 5) return;
      const s = e.root.userData.seed as number;
      place(e, [RING[i][0], 0, RING[i][1]], [0, 4]);
      let ee: Expr = i % 3 === 0 ? "smile" : i % 3 === 1 ? "happy" : "grin";
      if (f >= midnight) ee = i % 2 ? "shocked" : "nervous";
      e.setFace(ee, false, blinkAt(f, s)); breathe(e, f, s);
    });
    if (si > 2) { place(hb, [RING[0][0], 0, RING[0][1]], [0, 4]); hb.setFace(f >= midnight ? "shocked" : "smile", false, false); }
    if (si > 3) { place(tb, [RING[5][0], 0, RING[5][1]], [0, 4]); hide(SN.twin); }

    // keep the lens clear: anything standing between the camera and the subject, or right against the lens, steps out
    const lx = ca.l[0] - ca.p[0], lz = ca.l[2] - ca.p[2], ld = Math.hypot(lx, lz) || 1;
    const blockers: Ob[] = [...Object.values(c), ...w.extras, ...Object.values(SN), ...w.genSnow, { root: w.statueG }, { root: w.stall }];
    for (const o of blockers) {
      const ox = o.root.position.x - ca.p[0], oz = o.root.position.z - ca.p[2];
      if (o.root.position.y < -100) continue;
      const t = (ox * lx + oz * lz) / ld, perp = Math.abs(ox * lz - oz * lx) / ld;
      if (Math.hypot(ox, oz) < 3.2 || (t > 0 && t < ld - 3.0 && perp < 2.4)) hide(o);
    }
    w.root.updateMatrixWorld(true);
    this.stickers.forEach((s) => poseSticker(s, f));
  }
}
