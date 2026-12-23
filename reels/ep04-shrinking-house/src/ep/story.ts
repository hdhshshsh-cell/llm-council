// Episode 4 "The Shrinking House": shot plan + per-frame direction, anchored to the recorded narration with W(line, word).
import * as THREE from "three";
import words from "./words.json";
import { makeSticker, poseSticker, Sticker, popIn, clamp01 } from "./kit";
import { World, LOT } from "./world";
import { Char, Expr } from "./chars";

export const FPS = 30;
type Word = { w: string; line: number; s: number; e: number };
const WS = words as Word[], byLine: Word[][] = [];
for (const w of WS) (byLine[w.line] ||= []).push(w);
export const W = (l: number, i: number) => Math.round(byLine[l][i].s * FPS);
export const WE = (l: number, i: number) => Math.round(byLine[l][i].e * FPS);
export const TOTAL = Math.ceil(WS[WS.length - 1].e * FPS) + 8; // tight tail: "...when I tell you" runs into "In this town"

type V = [number, number, number];
type Shot = { a: number; name: string; look: V; yaw: number; dist: number; h: number; fov: number; push: number };
const S = (a: number, name: string, look: V, yaw: number, dist: number, h: number, push = 0.06, fov = 50): Shot => ({ a: Math.max(0, a), name, look, yaw, dist, h, fov, push });
const X = LOT, HX = LOT.hero, BACK = -21;

export const SHOTS: Shot[] = [
  S(0, "hook", [X.rule, 5.2, 0], 0, 20, 0.5),
  S(W(0, 3) - 2, "hook-face", [X.rule - 1.4, 3.6, 1.5], -14, 10.5, 0.2, 0.08),
  S(W(0, 7) - 2, "hook-small", [X.rule - 0.7, 3.0, 0], 10, 14.5, 1.2),
  S(W(1, 0) - 2, "small-lie", [X.small, 5.4, 0], -6, 20.5, 0.6),
  S(W(1, 4) - 2, "big-lie", [X.big, 4.6, 0], 6, 19, 0.6),
  S(W(1, 7) - 1, "good-luck", [X.big - 0.5, 2.6, 0.6], 12, 13, 1.6),
  S(W(2, 0) - 2, "gus", [X.gus - 0.6, 3.6, 1.6], -8, 12, 0.6),
  S(W(2, 6) - 2, "gus-upstairs", [X.gus, 5.8, 0], 6, 21, 0.8),
  S(W(3, 0) - 2, "plum-hair", [X.plum, 3.5, 2.5], 0, 12.5, 0.5),
  S(W(3, 7) - 2, "plum-door", [X.plum, 3.4, 0], 16, 14.5, 1.0),
  S(W(4, 0) - 2, "mayor", [X.mayor, 6.2, 0], 0, 23, -0.6),
  S(W(4, 6) - 2, "mayor-hand", [X.mayor + 0.3, 3.4, 2.4], -8, 10.5, 0.4, 0.09),
  S(W(5, 0) - 2, "dinner", [X.dinner, 3.6, 1.5], 0, 17, 2.6),
  S(W(5, 6) - 2, "brutal", [X.dinner + 0.2, 3.8, 1.5], 10, 13, 1.6, 0.08),
  S(W(6, 0) - 2, "my-house", [HX, 7.6, 0], 0, 26, -3.6, 0.05),
  S(W(6, 6) - 2, "not-once", [HX, 3.5, 3], -8, 11, 0.2, 0.09),
  S(W(7, 0) - 2, "biggest", [HX, 8.6, -3], 0, 32, -4, 0.05),
  S(W(8, 0) - 2, "honest", [HX, 3.7, 3], 0, 15, 0.8),
  S(W(9, 0) - 2, "dot", [HX + 2.2, 3.4, 4], 8, 11, 0.3, 0.08),
  S(W(10, 0) - 2, "bike", [HX, 3.0, 4], 0, 13.5, 0.8),
  S(W(10, 7) - 2, "no-1", [HX - 2, 3.6, 4], -10, 9.8, 0.2, 0.09),
  S(W(10, 10) - 2, "nothing-1", [HX, 8.0, -3], 0, 28, -3.4, 0.05),
  S(W(11, 0) - 2, "cake", [HX, 3.3, 4], 0, 13, 0.6),
  S(W(11, 7) - 2, "no-2", [HX - 2, 3.6, 4], 10, 9.8, 0.2, 0.09),
  S(W(11, 10) - 2, "nothing-2", [HX, 8.0, -3], 0, 26, -3.4, 0.05),
  S(W(12, 0) - 2, "frosting", [HX - 2, 4.0, 4], 0, 8.4, 0.1, 0.1),
  S(W(13, 0) - 2, "dot-walks", [HX, 4.6, 0], 0, 19, 0.6),
  S(W(13, 7) - 3, "knock", [HX + 0.2, 3.4, -1.6], 26, 11.5, 0.6, 0.08),
  S(W(14, 0) - 2, "cardboard", [HX + 0.4, 3.7, -1.2], -30, 9.6, 0.3, 0.08),
  S(W(15, 0) - 2, "push", [HX, 5.4, -4], 58, 22, 0.6, 0.04),
  S(W(15, 3) - 2, "fall", [HX, 6.2, -7], 34, 27, 3.2, 0.04),
  S(W(16, 0) - 2, "reveal", [HX, 1.0, BACK], 0, 9, 1.6, 0.14),
  S(W(16, 4) - 2, "real-house", [HX, 1.5, BACK], 0, 13.5, 2.6),
  S(W(17, 0) - 2, "how-many", [HX + 2.1, 3.6, BACK + 0.6], 10, 9.6, 0.2, 0.09),
  S(W(18, 0) - 2, "never", [HX - 2.1, 3.7, BACK + 0.6], -8, 9.2, 0.1, 0.1),
  S(W(18, 2) + 6, "pop-gone", [HX, 0.9, BACK], 0, 7.5, 1.4),
  S(W(19, 0) - 2, "no-house", [HX, 3.6, BACK], 0, 17, 1.8),
  S(W(20, 0) - 2, "believe-me", [HX - 0.2, 3.7, BACK + 3], 0, 10, 0.1, 0.12),
];
const FALL0 = W(15, 5), FALL1 = W(15, 8) + 5, GONE = W(18, 2) + 13;
const KICKS = [W(1, 4) + 8, W(2, 7), W(3, 10), FALL1];
export const FLASH_AT = -100;
export const shotAt = (f: number) => { let i = 0; while (i + 1 < SHOTS.length && SHOTS[i + 1].a <= f) i++; return i; };

export const camAt = (f: number) => {
  const s = SHOTS[shotAt(f)], t = (f - s.a) / 60, yaw = (s.yaw * Math.PI) / 180, dist = s.dist * (1 - Math.min(0.3, s.push * t)), l = s.look;
  const p: V = [l[0] + Math.sin(yaw) * dist, Math.max(0.7, l[1] + s.h), l[2] + Math.cos(yaw) * dist];
  let kick = 0;
  for (const kf of KICKS) { const d = f - kf; if (d >= 0 && d < 7) kick += (d % 2 ? -1 : 1) * (1 - d / 7) * 0.22; }
  return { p, l: [l[0] + kick, l[1] + kick * 0.6, l[2]] as V, fov: s.fov, roll: kick * 0.03 };
};

// ---------------- direction ----------------
const at = (c: Char, x: number, z: number, ry = 0) => { c.root.position.set(x, 0, z); c.root.rotation.set(0, ry, 0); c.root.visible = true; };
const talk = (f: number, a: number, b: number) => f >= a && f < b && ((f >> 2) & 1) === 0;
const blink = (f: number, seed: number) => (f + seed * 37) % 71 < 3;
const rest = (c: Char) => { for (const g of [c.armL, c.armR, c.legL, c.legR, c.head, c.hips, c.lid]) g.rotation.set(0, 0, 0); c.hips.position.set(0, 0, 0); c.root.visible = false; };
const cross = (c: Char) => { c.armL.rotation.set(-1.2, 0, 0.7); c.armR.rotation.set(-1.2, 0, -0.7); };
const hips = (c: Char) => { c.armL.rotation.set(0.3, 0, -0.55); c.armR.rotation.set(0.3, 0, 0.55); };
const up = (c: Char, f: number) => { c.armL.rotation.z = -2.6 + Math.sin(f * 0.6) * 0.15; c.armR.rotation.z = 2.6 - Math.sin(f * 0.6) * 0.15; c.hips.position.y = Math.abs(Math.sin(f * 0.3)) * 0.25; };
const walk = (c: Char, f: number) => { const s = Math.sin(f * 0.45); c.legL.rotation.x = s * 0.6; c.legR.rotation.x = -s * 0.6; c.armL.rotation.x = -s * 0.5; c.armR.rotation.x = s * 0.5; c.hips.position.y = Math.abs(Math.cos(f * 0.45)) * 0.1; };
/** house scale through a list of [frame, new scale]; each change snaps with a small overshoot */
const steps = (f: number, from: number, list: [number, number][]) => { let s = from; for (const [a, to] of list) { const k = popIn(f - a, 7); s = s + (to - s) * k; } return Math.max(0, s); };

export class Director {
  stickers: Sticker[] = [];
  constructor(public w: World) {
    const Y = "#ffd23f", RED = "#ff4f6d", WH = "#ffffff", GR = "#7dffb0";
    const add = (t: string, col: string, size: number, a: number, d: number, p: V) => { const s = makeSticker(t, col, size, a, d, new THREE.Vector3(...p)); (s as Sticker & { base: V }).base = p; this.stickers.push(s); w.root.add(s.sprite); };
    add("I'M RICH", WH, 1.7, 0, 22, [X.rule - 1.6, 8.0, 3]);
    add("OOPS", RED, 1.3, W(0, 10), 24, [X.rule + 0.5, 6.6, 1]);
    add("-1 INCH", Y, 1.8, W(1, 2), 21, [X.small + 1.4, 8.2, 3]);
    add("POOF", WH, 2.2, W(1, 4) + 8, 14, [X.big + 1.2, 4.6, 1.5]);
    add("ZZZ", WH, 1.2, W(2, 0), 46, [X.gus + 0.9, 7.0, 2]);
    add("CRUNCH", Y, 1.9, W(2, 7), 32, [X.gus + 0.4, 12.5, 1]);
    add("LOVE IT!", GR, 1.4, W(3, 4), 30, [X.plum + 1.2, 7.0, 3]);
    add("BONK", Y, 1.6, W(3, 10), 30, [X.plum - 0.6, 7.2, 1]);
    add("I NEVER LIE", WH, 2.3, W(4, 4), 26, [X.mayor, 8.8, 3.5]);
    add("IT'S DRY", RED, 1.6, W(5, 6), 40, [X.dinner - 1.2, 7.2, 2]);
    add("UGLY TIE", RED, 1.5, W(5, 9), 28, [X.dinner + 1.5, 6.3, 3.2]);
    add("0 LIES", GR, 1.2, W(6, 6), 26, [HX, 7.6, 3]);
    add("#1", Y, 3.0, W(7, 2), 30, [HX, 11.5, 1]);
    add("HMM", WH, 1.2, W(9, 4), 28, [HX + 2.4, 6.9, 4]);
    add("NO", GR, 1.3, W(10, 9), 18, [HX - 0.6, 6.4, 4.2]);
    add("...", WH, 3.0, W(10, 10), 30, [HX, 13, 1]);
    add("NO", GR, 1.3, W(11, 9), 18, [HX - 3.2, 6.4, 4.2]);
    add("...", WH, 3.0, W(11, 10), 28, [HX, 13, 1]);
    for (let i = 0; i < 3; i++) add("KNOCK", WH, 0.95, W(13, 8) + i * 6, 6, [HX + 1.5, 6.0 + i * 0.35, -1.5]);
    add("THUNK?", Y, 1.2, W(14, 3), 28, [HX - 0.9, 6.6, -1]);
    add("WHAM", Y, 2.8, FALL1, 18, [HX, 9, -6]);
    add("0.0 LIES", GR, 1.1, W(18, 0) + 2, 12, [HX - 2.1, 6.9, BACK + 0.6]);
    add("POP", WH, 1.2, GONE, 14, [HX, 1.4, BACK + 0.6]);
  }

  update(f: number, cam: THREE.PerspectiveCamera) {
    const w = this.w, c = w.cast, e = w.extras, H = w.houses, shot = SHOTS[shotAt(f)].name, ca = camAt(f);
    const is = (...n: string[]) => n.includes(shot);
    Object.values(c).forEach(rest); e.forEach(rest);
    cam.position.set(...ca.p); cam.fov = ca.fov; cam.up.set(0, 1, 0); cam.lookAt(...ca.l); cam.rotateZ(ca.roll); cam.updateProjectionMatrix();
    w.sun.target.position.set(ca.l[0], 0, ca.l[2]); w.sun.position.set(ca.l[0] + 18, 44, ca.l[2] + 34);
    w.halo.visible = shot === "honest"; w.badHair.visible = shot === "plum-hair"; w.frosting.visible = is("cake", "no-2", "frosting");
    w.bike.visible = is("bike", "no-1"); w.plate.visible = is("cake"); w.mini.root.visible = false;

    // ---- the rule: a liar and a shrinking house
    H.rule.pose(steps(f, 1, [[14, 0.8], [W(0, 6), 0.62], [W(0, 8), 0.42], [W(0, 10), 0.2]]));
    if (is("hook", "hook-face", "hook-small")) {
      at(e[0], X.rule - 1.9, 2.6, is("hook-small") ? 0.9 : 0.1); const lying = f < 14;
      e[0].setFace(lying ? "grin" : is("hook-small") ? "sad" : f < W(0, 6) ? "nervous" : "shocked", talk(f, 0, 13), false);
      if (lying) hips(e[0]); else if (f < 24) up(e[0], f); if (is("hook-small")) e[0].head.rotation.x = 0.3;
    }
    H.small.pose(steps(f, 1, [[W(1, 2), 0.86]]));
    if (is("small-lie")) { at(e[2], X.small - 1.6, 3, 0.1); e[2].setFace(f < W(1, 2) ? "smile" : "nervous", talk(f, W(1, 0), W(1, 2)), false); }
    H.big.pose(steps(f, 1, [[W(1, 4) + 8, 0.09]]));
    if (is("big-lie", "good-luck")) {
      at(e[1], X.big - 1.7, 1.6, is("good-luck") ? 1.0 : 0.1); const hit = f >= W(1, 4) + 8;
      e[1].setFace(is("good-luck") ? "cry" : hit ? "shocked" : "grin", talk(f, W(1, 4), W(1, 4) + 7), false);
      if (is("good-luck")) e[1].head.rotation.x = 0.35; else if (hit) up(e[1], f); else e[1].armR.rotation.x = -1.4;
    }
    // ---- Grandpa Gus: asleep on his feet, loses the upstairs
    H.gus.pose(1, 1 - popIn(f - W(2, 7), 9));
    if (is("gus", "gus-upstairs")) { at(c.gus, X.gus - 1.0, 2.4); const awake = f >= W(2, 7); c.gus.setFace(awake ? "shocked" : "sleepy", false, false); if (awake) up(c.gus, f); else { c.gus.head.rotation.set(0.12, 0, 0.2 + Math.sin(f * 0.12) * 0.08); } }
    // ---- Mrs Plum and the haircut
    H.plum.pose(steps(f, 1, [[W(3, 6), 0.55]]));
    if (is("plum-hair")) {
      at(c.plum, X.plum + 1.5, 2.6, -0.45); c.plum.setFace("grin", talk(f, W(3, 2), W(3, 6)), false); c.plum.armL.rotation.set(-1.1, 0, -0.3);
      at(c.hero, X.plum - 1.6, 2.6, 0.35); c.hero.setFace("sad", false, blink(f, 1));
    }
    if (is("plum-door")) { // walks into her own tiny door, again and again
      const b = f >= W(3, 10), lunge = Math.abs(Math.sin((f - W(3, 10)) * 0.22));
      at(c.plum, X.plum, -0.6 - (b ? 0.9 : 0.9 * clamp01((f - W(3, 7)) / 18)) + (b ? lunge * 1.1 : 0), Math.PI - 0.5); walk(c.plum, f); c.plum.hips.rotation.x = 0.1;
      c.plum.setFace("angry", false, false);
    }
    // ---- the mayor's mansion
    H.mayor.pose(f < W(4, 6) - 2 ? 1 : 0);
    if (is("mayor")) { at(c.mayor, X.mayor, 3.6); hips(c.mayor); c.mayor.setFace("smug", talk(f, W(4, 2), W(4, 6)), false); }
    if (is("mayor-hand")) {
      at(c.mayor, X.mayor, 2.4); c.mayor.armR.rotation.set(-1.15, 0, 0.3); c.mayor.head.rotation.set(0.12, 0.3, 0);
      c.mayor.setFace(f < W(4, 8) ? "shocked" : "cry", false, false);
      w.mini.pose(0.085 * popIn(f - W(4, 6) + 2, 8)); w.mini.root.position.set(0, -0.05, 0.35); w.mini.root.rotation.set(1.15, 0, -0.1); // undo the arm tilt so it stands upright
    }
    // ---- the honest dinner party
    w.table.visible = is("dinner", "brutal");
    if (w.table.visible) {
      const br = is("brutal");
      ([[c.gus, -2.6, br ? "angry" : "smile"], [c.plum, 0, br ? "cry" : "happy"], [e[3], 2.6, br ? "sad" : "grin"]] as [Char, number, Expr][]).forEach(([ch, dx, ex], i) => {
        at(ch, X.dinner + dx, 0.2); ch.setFace(ex, i === 0 && br ? talk(f, W(5, 6), W(5, 8)) : !br && talk(f + i * 5, W(5, 0), W(5, 5)), false); if (br && i === 0) ch.armR.rotation.x = -1.5;
      });
    }
    // ---- the hero's perfect house
    const fell = clamp01((f - FALL0) / (FALL1 - FALL0)), wob = f >= W(15, 1) && f < FALL0 ? Math.sin((f - W(15, 1)) * 0.7) * 0.03 : 0;
    const kn = f >= W(13, 8) && f < W(13, 8) + 18 ? Math.abs(Math.sin((f - W(13, 8)) * 0.52)) * 0.012 : 0;
    w.facade.rotation.x = -(Math.PI / 2 - 0.02) * fell * fell + wob - kn; w.facade.position.y = 0.4 * fell; w.facade.visible = f < W(16, 0) - 2;
    w.tiny.pose(f < GONE ? 0.115 : 0); if (f >= GONE - 5 && f < GONE) w.tiny.pose(0.115 * (1 + 0.12 * (f - GONE + 5)));
    const he = c.hero, D = c.dot;
    if (is("my-house")) { at(he, HX, 4); hips(he); he.setFace("smug", false, false); }
    if (is("not-once")) { at(he, HX, 3); cross(he); he.setFace("smug", talk(f, W(6, 6), WE(6, 7)), false); }
    if (is("biggest")) { at(he, HX, 4); up(he, f); he.setFace("grin", false, false); }
    if (is("honest")) {
      at(he, HX, 3.4); he.setFace("happy", false, false); he.armL.rotation.set(-0.9, 0, 0.6); he.armR.rotation.set(-0.9, 0, -0.6);
      [[c.gus, -3.1], [c.plum, 3.1]].forEach(([ch, dx], i) => { const q = ch as Char; at(q, HX + (dx as number), 1.4, i ? -0.3 : 0.3); up(q, f + i * 6); q.setFace("happy", false, false); });
    }
    if (is("dot")) { at(D, HX + 2.2, 4, -0.1); cross(D); D.setFace("suspicious", false, blink(f, 2)); D.head.rotation.z = 0.1; }
    if (is("bike", "cake", "no-1", "no-2")) {
      const bk = is("bike", "no-1"); at(he, HX - 2.0, 4, is("no-1", "no-2") ? 0.1 : 0.45); at(D, HX + 1.9, 4, -0.45);
      D.setFace("angry", talk(f, bk ? W(10, 0) : W(11, 0), bk ? W(10, 7) : W(11, 7)), false);
      w.bike.position.set(HX + 0.1, 0, 5.8); w.bike.scale.setScalar(0.85);
      if (bk) D.armR.rotation.x = -1.0; else { D.armL.rotation.set(-1.35, 0, 0.2); D.armR.rotation.set(-1.35, 0, -0.2); w.plate.position.set(HX + 1.3, 2.7, 5.5); }
      const a = bk ? W(10, 9) : W(11, 9);
      he.setFace(is("no-1", "no-2") ? "smile" : "nervous", talk(f, a, a + 9), false); if (is("no-1", "no-2")) he.head.rotation.y = Math.sin(clamp01((f - a) / 14) * Math.PI * 3) * 0.3;
    }
    if (is("frosting")) { at(he, HX - 2, 4); he.setFace(f < W(12, 3) ? "smile" : "nervous", false, false); he.head.rotation.z = f < W(12, 3) ? 0 : 0.08; }
    // ---- Dot knocks
    if (is("dot-walks")) { const t = clamp01((f - SHOTS[shotAt(f)].a) / 42); at(D, HX + 1.0 - t * 0.8, 6 - t * 7, Math.PI - 0.35); walk(D, f); D.setFace("angry", false, false); at(he, HX - 2.6, 4.4, 0.6); he.setFace("nervous", false, false); }
    if (is("knock")) { at(D, HX + 0.7, -1.0, Math.PI - 0.9 + 1.5); D.root.rotation.y = 2.55; D.armL.rotation.x = -1.55 - Math.abs(Math.sin((f - W(13, 8)) * 0.52)) * 0.45; D.setFace("suspicious", false, false); }
    if (is("cardboard")) { at(D, HX + 0.5, -1.0, -0.5); D.setFace(f < W(14, 3) ? "suspicious" : "shocked", false, false); D.armR.rotation.x = f < W(14, 3) ? -1.2 : 0; }
    if (is("push", "fall")) {
      at(D, HX, -1.2, Math.PI); const k = clamp01((f - W(15, 1) + 3) / 5); D.armL.rotation.x = D.armR.rotation.x = -1.55 * k; D.hips.rotation.x = 0.14 * k; D.setFace("angry", false, false);
      at(he, HX - 3.6, 1.2, 2.6); he.setFace("shocked", false, false); if (f >= FALL0) up(he, f);
    }
    // ---- the real house
    if (is("reveal", "real-house", "how-many", "never", "pop-gone", "no-house")) {
      at(he, HX - 2.2, BACK, 0.7); at(D, HX + 2.2, BACK, -0.7); const sheet = is("reveal", "pop-gone"); he.root.visible = D.root.visible = !sheet;
      if (is("real-house")) { he.setFace("nervous", false, false); D.setFace("shocked", false, false); he.head.rotation.x = D.head.rotation.x = 0.28; }
      if (is("how-many")) { D.root.rotation.y = -0.35; he.root.visible = false; D.setFace("suspicious", talk(f, W(17, 0), WE(17, 5)), false); }
      if (is("never")) { he.root.rotation.y = 0.2; D.root.visible = false; he.setFace("smile", talk(f, W(18, 0), WE(18, 0)), false); }
      if (is("no-house")) { he.root.rotation.y = 0.35; he.setFace("cry", false, false); D.root.rotation.y = -0.45; D.setFace("shocked", false, blink(f, 3)); he.head.rotation.x = 0.15; }
    }
    if (is("believe-me")) { at(he, HX - 0.2, BACK + 3); he.setFace("grin", talk(f, W(20, 0), WE(20, 6)), false); he.armR.rotation.set(-0.9, 0, -0.75); he.hips.rotation.x = 0.06; }
    w.root.updateMatrixWorld(true);
    this.stickers.forEach((s) => { s.sprite.position.set(...(s as Sticker & { base: V }).base); poseSticker(s, f); });
  }
}
