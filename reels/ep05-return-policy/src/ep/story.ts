// Episode 5 "The Return Policy": shot plan + per-frame direction, anchored to the recorded narration with W(line, word).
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
export const TOTAL = Math.ceil(WS[WS.length - 1].e * FPS) + 8; // tight tail: "...the same thing:" runs into "In this town"

type V = [number, number, number];
type Shot = { a: number; name: string; look: V; yaw: number; dist: number; h: number; fov: number; push: number };
const S = (a: number, name: string, look: V, yaw: number, dist: number, h: number, push = 0.06, fov = 50): Shot => ({ a: Math.max(0, a), name, look, yaw, dist, h, fov, push });
const X = LOT, K = LOT.desk, SH = LOT.shelf;

export const SHOTS: Shot[] = [
  S(0, "hook", [K, 3.6, 0], 0, 17.8, 1.0),
  S(W(0, 5) - 2, "hook-bro", [K, 4.3, 0], -8, 8.6, 0.2, 0.09),
  S(W(0, 9) - 2, "store", [X.store, 6.4, -1], 0, 24, -0.8),
  S(W(1, 0) - 2, "no-questions", [K - 2.4, 3.6, 0], 8, 10, 0.2, 0.07),
  S(W(1, 3) - 2, "receipt", [K + 2.5, 3.6, 0.5], -6, 10, 0.2, 0.08),
  S(W(2, 0) - 2, "sticky", [X.dot, 3.3, 2.5], 0, 12.5, 0.5),
  S(W(2, 6) - 2, "dot-toaster", [X.dot, 3.4, 2.5], -8, 9.6, 0.3, 0.08),
  S(W(3, 0) - 2, "listener", [X.dot, 3.2, 2.5], 0, 12.5, 0.6),
  S(W(4, 0) - 2, "mayor", [X.mayor, 3.7, 3], 0, 13, 0.4),
  S(W(4, 4) - 2, "bigger", [X.mayor, 6.0, 1.5], 0, 21, -1.6),
  S(W(4, 8) - 2, "mistake", [X.mayor, 8.0, 1.5], 14, 27, -2.8),
  S(W(5, 0) - 2, "plum-gus", [X.plum, 3.5, 2.5], 0, 12.5, 0.5),
  S(W(5, 5) - 2, "plum-receipt", [X.plum + 1.5, 3.6, 2.5], 10, 9.6, 0.2, 0.09),
  S(W(6, 0) - 2, "gus-shelf", [SH - 1.6, 4.2, -3], 0, 13, 0.3, 0.08),
  S(W(7, 0) - 2, "max", [X.hero, 3.3, 3], 0, 12.5, 0.4),
  S(W(7, 5) - 2, "day-29", [X.hero + 1.5, 2.3, 3], -8, 7.6, 0.2, 0.1),
  S(W(8, 0) - 2, "lick", [X.hero + 1.3, 2.6, -2.6], 14, 8.8, 0.3, 0.08),
  S(W(8, 3) - 2, "bite", [X.hero, 3.8, 3], 0, 12, 0.3),
  S(W(8, 7) - 2, "calls-kevin", [X.hero + 1.5, 2.4, 3], 6, 7.8, 0.1, 0.1),
  S(W(9, 0) - 2, "not-kevin", [X.hero - 1.6, 3.8, 3], -6, 9, 0.1, 0.12),
  S(W(10, 0) - 2, "drag", [X.hero, 3.2, 4.5], 0, 16.5, 0.6),
  S(W(10, 5) - 2, "arrive", [X.store, 5.6, 0], 0, 22, -0.6),
  S(W(11, 0) - 2, "on-counter", [K, 3.7, 0], 0, 17.8, 0.9),
  S(W(11, 8) - 2, "refund", [K + 2.7, 3.7, 0], -8, 9.6, 0.1, 0.09),
  S(W(12, 0) - 2, "scan-1", [K - 0.8, 4.0, 0], 4, 12.5, 0.4),
  S(W(12, 4) - 3, "nothing-1", [K, 4.4, 0], 0, 8, 0.1, 0.09),
  S(W(13, 0) - 2, "scan-2", [K - 0.8, 4.1, 0], -8, 11.5, 0.2),
  S(W(13, 4) - 3, "nothing-2", [K - 2.6, 4.0, 0], 8, 8.6, 0.1, 0.09),
  S(W(14, 0) - 2, "scan-me", [K + 0.3, 3.8, 0], 0, 17.4, 0.6, 0.07),
  S(W(15, 0) - 3, "beep", [K + 2.7, 4.4, 0], 0, 10, 0.1, 0.12),
  S(W(16, 0) - 2, "pocket", [K, 4.0, 0], 0, 8.6, 0.2, 0.05),
  S(W(16, 6) - 2, "pulls-out", [K + 0.4, 4.4, 0], 8, 10, 0.2, 0.09),
  S(W(17, 0) - 2, "face-on-it", [K, 4.7, 5], 0, 8.2, 0, 0.05),
  S(W(17, 6) - 2, "name-kevin", [K, 3.9, 5], 0, 7.4, 0, 0.08),
  S(W(17, 9) + 13, "horror", [K + 2.7, 4.0, 0], -6, 8.4, 0.1, 0.14),
  S(W(18, 0) - 2, "reason", [K - 2.6, 3.8, 0], 8, 9.2, 0.1, 0.08),
  S(W(19, 0) - 2, "bossy", [K + 1.2, 4.0, 0], 0, 11.5, 0.2, 0.08),
  S(W(20, 0) - 2, "max-toaster", [X.store, 2.6, 4], 0, 10.5, 0.4),
  S(W(21, 0) - 2, "my-shelf", [SH, 4.6, -3], 0, 17.5, 0.3),
  S(W(21, 6) + 13, "customer", [SH + 0.6, 4.2, -2], -16, 16, 0.8),
  S(W(21, 11) - 2, "same-thing", [SH, 5.0, -3], 0, 9.6, 0, 0.12),
];
const BITE = W(8, 4), KICKS = [W(4, 6), W(4, 8), BITE, W(15, 0), W(17, 9)];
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
const PX = (ch: Char, s: number, y = 0) => { ch.root.scale.setScalar(s); ch.root.position.y = y; };
const HERO_K = 2.9, LADY_K = -2.9, TOP = 2.3; // marks at the desk; TOP = desk surface height

export class Director {
  stickers: Sticker[] = [];
  constructor(public w: World) {
    const Y = "#ffd23f", RED = "#ff4f6d", WH = "#ffffff", GR = "#7dffb0", H = X.hero;
    const add = (t: string, col: string, size: number, a: number, d: number, p: V) => { const s = makeSticker(t, col, size, a, d, new THREE.Vector3(...p)); (s as Sticker & { base: V }).base = p; this.stickers.push(s); w.root.add(s.sprite); };
    add("REFUND!", WH, 1.8, 0, 32, [K + 1.8, 7.7, 1]);
    add("30 DAYS", Y, 2.6, W(0, 10), 30, [X.store, 14.2, 0]);
    add("NOPE", GR, 1.2, W(1, 1), 24, [K - 2.4, 7.1, 0.5]);
    add("STICKY", RED, 1.5, W(2, 4), 24, [X.dot + 1.2, 5.7, 3.4]);
    add("DING!", Y, 1.3, W(2, 9), 20, [X.dot + 0.3, 6.6, 3.4]);
    add("MM-HMM", WH, 1.3, W(3, 7), 26, [X.dot + 0.9, 6.3, 3.4]);
    add("UPGRADE", GR, 2.6, W(4, 6), 26, [X.mayor - 0.2, 14.0, 3]);
    add("HELP", RED, 2.4, W(4, 9), 34, [X.mayor + 1.0, 16.2, 3]);
    add("60 YEARS", Y, 1.7, W(5, 3), 26, [X.plum, 7.3, 3]);
    add("AHA!", GR, 1.3, W(5, 7), 34, [X.plum + 1.0, 7.0, 3]);
    add("USED", RED, 1.4, W(6, 1), 30, [SH - 1.4, 8.2, -2]);
    add("DAY 29", Y, 1.2, W(7, 5), 28, [H + 1.5, 4.8, 3.6]);
    add("SLURP", WH, 1.2, W(8, 1), 28, [H + 1.0, 5.1, -1.5]);
    add("CHOMP", RED, 1.7, BITE, 26, [H + 1.0, 7.6, 3.5]);
    add("KEVIN!", Y, 1.3, W(8, 10), 20, [H + 1.5, 5.0, 3.5]);
    add("NOT KEVIN", RED, 1.5, W(9, 3), 24, [H - 1.6, 7.1, 3.5]);
    add("DAY 30", Y, 1.8, W(10, 2), 30, [H, 7.4, 4.5]);
    add("REFUND", GR, 1.3, W(11, 9), 28, [K + 2.7, 7.3, 0.5]);
    add("???", RED, 0.9, W(12, 4), 24, [K + 1.25, 5.5, 0.9]);
    add("NOT FOUND", RED, 1.5, W(13, 4), 24, [K - 2.6, 7.2, 0.5]);
    add("BEEP", GR, 1.6, W(15, 0), 27, [K + 2.7, 7.5, 1]);
    add("TOO BOSSY", RED, 1.8, W(19, 0), 34, [K + 1.0, 6.9, 1]);
    add("YAY", Y, 1.3, W(20, 1), 32, [X.store + 0.2, 5.2, 4.5]);
  }

  update(f: number, cam: THREE.PerspectiveCamera) {
    const w = this.w, c = w.cast, sh = SHOTS[shotAt(f)], shot = sh.name, ca = camAt(f), sf = f - sh.a;
    const is = (...n: string[]) => n.includes(shot);
    Object.values(c).forEach((ch) => { rest(ch); ch.root.scale.setScalar(1); });
    cam.position.set(...ca.p); cam.fov = ca.fov; cam.up.set(0, 1, 0); cam.lookAt(...ca.l); cam.rotateZ(ca.roll); cam.updateProjectionMatrix();
    w.sun.target.position.set(ca.l[0], 0, ca.l[2]); w.sun.position.set(ca.l[0] + 18, 44, ca.l[2] + 34);
    const { hero: he, max: M, dot: D, lady: L } = c, T = w.toaster;
    T.g.visible = w.receipt.visible = w.laser.visible = w.tongue.visible = w.stool.visible = false; w.bigReceipt.visible = is("face-on-it", "name-kevin");
    T.toast.position.y = 0; T.g.scale.setScalar(1); T.g.rotation.set(0, 0, 0); w.receipt.rotation.set(0, 0, 0); w.receipt.scale.setScalar(1);
    const toaster = (x: number, y: number, z: number, ry = 0) => { T.g.visible = true; T.g.position.set(x, y, z); T.g.rotation.y = ry; };
    const receipt = (x: number, y: number, z: number, s = 1, rz = 0) => { w.receipt.visible = true; w.receipt.position.set(x, y, z); w.receipt.scale.setScalar(s); w.receipt.rotation.z = rz; };
    const small = (ch: Char, x: number, z: number, ry = 0, y = 0) => { at(ch, x, z, ry); PX(ch, 0.62, y); };
    const carry = (ch: Char) => { ch.armL.rotation.set(-1.25, 0, 0.12); ch.armR.rotation.set(-1.25, 0, -0.12); };
    const lady = (e: Expr, tk = false, ry = 0.45) => { at(L, K + LADY_K, 0, ry); L.setFace(e, tk, blink(f, 4)); };

    // ---- the hook: somebody else's brother goes back
    if (is("hook", "hook-bro", "no-questions", "receipt")) {
      if (!is("receipt")) lady(is("no-questions") ? "smug" : "smile", is("no-questions") && talk(f, W(1, 0), WE(1, 2)), is("no-questions") ? 0.15 : 0.45);
      if (is("no-questions")) { L.armL.rotation.z = -0.9; L.armR.rotation.z = 0.9; L.head.rotation.z = 0.12; }
      if (!is("no-questions", "hook-bro")) { at(c.kid, K + HERO_K - 0.2, 0, is("receipt") ? -0.1 : -0.45); c.kid.setFace("grin", is("hook") && talk(f, 0, 26), false); }
      if (is("hook")) c.kid.armL.rotation.x = -1.4 + Math.sin(f * 0.5) * 0.15;
      if (is("receipt")) { c.kid.armR.rotation.set(-1.9, 0, 0); receipt(K + HERO_K + 1.05, 4.7 + Math.sin(f * 0.3) * 0.06, 1.7, 1, -0.08); }
      if (is("hook", "hook-bro")) { small(c.kidbro, K, 0.1, 0, TOP + (is("hook") ? (1 - popIn(f, 7)) * 2 : 0)); c.kidbro.setFace(is("hook-bro") ? "shocked" : "nervous", false, false); if (is("hook-bro")) up(c.kidbro, f); }
    }
    if (is("store")) { at(c.kid, X.store - 2.4, 3, 0.2); walk(c.kid, f); c.kid.setFace("happy", false, false); small(c.kidbro, X.store + 1.8, 3, -0.2); c.kidbro.setFace("sad", false, false); }
    // ---- Dot trades in her sticky brother
    if (is("sticky")) { at(D, X.dot - 1.6, 2.5, 0.35); D.setFace("angry", false, blink(f, 1)); hips(D); small(c.sticky, X.dot + 1.5, 3, -0.25); c.sticky.setFace("happy", false, false); up(c.sticky, f); }
    if (is("dot-toaster")) { at(D, X.dot, 2.2); carry(D); D.setFace(f < W(2, 9) ? "smile" : "happy", false, false); toaster(X.dot, 1.75, 4.1); T.g.scale.setScalar(0.85); T.toast.position.y = 0.55 * popIn(f - W(2, 9), 6); }
    if (is("listener")) {
      at(D, X.dot - 1.7, 2.4, 0.5); D.setFace("grin", talk(f, W(3, 0), W(3, 7)), false); D.armR.rotation.x = -0.9 + Math.sin(f * 0.35) * 0.35; D.armL.rotation.x = -0.5 - Math.sin(f * 0.35) * 0.25;
      w.stool.visible = true; w.stool.position.set(X.dot + 1.6, 0, 2.8); toaster(X.dot + 1.6, 2.06, 2.8, -0.25); T.toast.position.y = f >= W(3, 7) ? 0.35 + Math.abs(Math.sin((f - W(3, 7)) * 0.3)) * 0.25 : 0;
    }
    // ---- the mayor upgrades
    if (is("mayor")) { at(c.mayor, X.mayor - 1.3, 3, 0.1); hips(c.mayor); c.mayor.setFace("smug", false, false); small(c.bro, X.mayor + 1.8, 3.2, -0.15); c.bro.setFace("sad", false, blink(f, 2)); }
    if (is("bigger")) { at(c.mayor, X.mayor - 2.3, 3.8, 0.35); c.mayor.setFace("grin", false, false); c.mayor.armR.rotation.x = -1.3; at(c.giant, X.mayor + 1.3, 0.2, -0.1); PX(c.giant, 2.05 * popIn(sf + 3, 9)); c.giant.setFace("smile", false, false); }
    if (is("mistake")) {
      at(c.giant, X.mayor, 0.2, 0.1); PX(c.giant, 2.05, Math.abs(Math.sin(f * 0.25)) * 0.5); c.giant.setFace("happy", false, false); c.giant.armL.rotation.z = -2.95; c.giant.armR.rotation.z = 2.95;
      const y = 11.1 + c.giant.root.position.y; at(c.mayor, X.mayor + 2.4, 0.9, 0.1); c.mayor.root.position.y = y + 1.0; c.mayor.root.rotation.z = 1.5 + Math.sin(f * 0.4) * 0.1; c.mayor.setFace("scream", false, false); c.mayor.armL.rotation.z = -1.2 + Math.sin(f * 0.8) * 0.5; c.mayor.armR.rotation.z = 1.2 + Math.sin(f * 0.8) * 0.5;
    }
    // ---- sixty years late
    if (is("plum-gus")) { at(c.plum, X.plum + 1.5, 2.5, -0.3); c.plum.setFace("suspicious", false, false); cross(c.plum); at(c.gus, X.plum - 1.5, 2.5, 0.2); c.gus.setFace("happy", false, false); c.gus.armR.rotation.z = 2.4 + Math.sin(f * 0.5) * 0.3; }
    if (is("plum-receipt")) { at(c.plum, X.plum + 1.5, 2.5, 0.1); c.plum.setFace(f < W(5, 7) ? "shocked" : "grin", false, false); c.plum.armR.rotation.x = -1.9; receipt(X.plum + 2.75, 4.7, 4.2, 1, -0.1); }
    if (is("gus-shelf", "my-shelf", "customer", "same-thing")) {
      at(c.gus, SH - 2.8, -3.2, 0.1); PX(c.gus, 0.92, 1.9); c.gus.setFace(is("gus-shelf") ? "cry" : "sleepy", false, false); if (!is("gus-shelf")) c.gus.head.rotation.z = 0.15;
      small(c.sticky, SH + 2.8, -3.2, -0.1, 1.9); c.sticky.setFace(is("gus-shelf") ? "happy" : "smile", false, blink(f, 5));
    }
    // ---- meet Max
    w.jam.visible = true;
    if (is("max", "day-29", "calls-kevin", "not-kevin")) {
      if (!is("day-29", "calls-kevin")) { at(he, X.hero - 1.6, 3, is("max") ? 0.3 : 0.1); he.setFace(is("max") ? "nervous" : "angry", is("not-kevin") && talk(f, W(9, 0), WE(9, 4)), false); if (is("not-kevin")) hips(he); }
      if (!is("not-kevin")) { small(M, X.hero + 1.5, 3, is("max") ? -0.2 : 0); M.setFace(is("max") ? "grin" : is("day-29") ? "smug" : "happy", is("calls-kevin") && talk(f, W(8, 7), WE(8, 10)), false); if (is("max")) up(M, f); if (is("calls-kevin")) M.armL.rotation.set(-1.5, 0, -0.4); }
    }
    if (is("lick")) { small(M, X.hero + 2.35, -2.45, -1.25); M.setFace("happy", false, false); w.tongue.visible = true; M.hips.rotation.x = 0.1; M.head.rotation.x = Math.sin(f * 0.5) * 0.16; }
    if (is("bite")) {
      const b = f >= BITE, sw = Math.sin(f * 0.7) * 0.2; at(c.mail, X.hero - 1.2, 3, 0.1); c.mail.setFace(b ? "scream" : "smile", false, false); c.mail.armR.rotation.z = b ? 1.45 + sw * 0.5 : 0.1; c.mail.armL.rotation.z = b ? -2.4 + sw : 0; if (b) c.mail.hips.position.y = Math.abs(Math.sin(f * 0.4)) * 0.3;
      const k = clamp01((f - BITE + 9) / 9); small(M, X.hero + 3.0 - k * 0.5, 3.1, -0.9, 0.2 + k * 1.1); M.setFace(b ? "angry" : "grin", false, false); if (b) M.root.rotation.z = 0.25 + sw; if (b) up(M, f);
    }
    // ---- day thirty
    if (is("drag")) { const x = X.hero + 2.2 - sf * 0.035; at(he, x - 2.9, 4.6, -0.7); walk(he, f); he.setFace("angry", false, false); he.armL.rotation.x = 0.9; he.hips.rotation.x = 0.12; small(M, x + 0.2, 4.6, 0.3, 0.55); M.root.rotation.z = -1.15; M.setFace("happy", false, false); M.armL.rotation.z = -2.6; }
    if (is("arrive")) { at(he, X.store - 1.5, 4 - sf * 0.05, Math.PI); walk(he, f); small(M, X.store + 1.2, 4 - sf * 0.05, 0.1); M.setFace("grin", false, false); up(M, f); }
    // ---- the desk
    if (is("on-counter", "scan-1", "nothing-1", "scan-2", "nothing-2", "scan-me", "beep", "pocket", "pulls-out", "horror", "reason", "bossy")) {
      const heroIn = is("on-counter", "refund", "scan-me", "beep", "horror", "bossy"), ladyIn = is("on-counter", "scan-1", "scan-2", "nothing-2", "scan-me", "reason");
      const drop = is("on-counter") ? (1 - popIn(f - W(11, 1), 8)) * 1.6 : 0;
      if (!is("beep", "horror", "reason", "nothing-2")) { small(M, K, 0.1, 0, TOP + drop); M.setFace(is("pocket", "bossy") ? "smug" : is("pulls-out", "nothing-1") ? "grin" : "smile", is("bossy") && talk(f, W(19, 0), WE(19, 1)), false); }
      if (heroIn) { at(he, K + HERO_K, 0, is("beep", "horror") ? 0 : -0.4); }
      if (ladyIn) lady(is("nothing-2", "scan-1", "scan-2") ? "suspicious" : "smile", is("reason") && talk(f, W(18, 0), WE(18, 2)), is("reason", "nothing-2") ? 0.2 : 0.6);
      if (is("on-counter")) { he.setFace("grin", false, false); carry(he); }
      if (is("scan-1", "scan-2")) { L.armR.rotation.set(-1.5, 0, 0.55); w.laser.visible = true; w.laser.scale.x = 1.5; w.laser.position.set(K, TOP + 1.7 + Math.sin(f * 0.35) * 1.1, 0.78); }
      if (is("nothing-1")) { M.head.rotation.z = Math.sin(f * 0.3) * 0.15; }
      if (is("nothing-2")) { L.head.rotation.z = 0.14; L.armR.rotation.x = -0.9; }
      if (is("scan-me")) { const t = clamp01((f - W(14, 2) + 4) / 8); lady("suspicious", false, 0.6 + 0.25 * t); L.armR.rotation.set(-1.5, 0, 0.55 - 0.1 * t); he.setFace("smile", false, false); M.head.rotation.y = 0.5 * t; M.setFace("smug", false, false); w.laser.visible = f > W(14, 3); w.laser.scale.x = 2.0; w.laser.position.set(K + HERO_K - 0.2, 4.2 + Math.sin(f * 0.35) * 0.7, 1.25); }
      if (is("beep")) { he.setFace(f < W(15, 0) + 4 ? "smile" : "shocked", false, false); w.laser.visible = f < W(15, 0) + 14; w.laser.scale.x = 2.6; w.laser.position.set(K + HERO_K, 4.1, 1.0); }
      if (is("pocket")) { M.armR.rotation.set(0.15, 0, -0.35 + Math.sin(f * 0.5) * 0.12); M.head.rotation.x = 0.1; }
      if (is("pulls-out")) { M.armR.rotation.z = 2.5; receipt(K + 1.55, TOP + 3.0 + popIn(f - W(16, 6), 8) * 0.7, 0.5, 0.95, -0.1); }
      if (is("horror")) { he.setFace("scream", false, false); he.head.rotation.z = Math.sin(f * 1.3) * 0.04; up(he, f); }
      if (is("reason")) L.head.rotation.z = -0.08;
      if (is("bossy")) { he.setFace("angry", ((f >> 2) & 1) === 0, false); he.armL.rotation.set(-1.5, 0, -0.2 + Math.sin(f * 0.6) * 0.2); cross(M); }
    }
    if (is("refund")) { at(he, K + HERO_K, 0, -0.15); he.setFace("grin", talk(f, W(11, 8), WE(11, 10)), false); he.armR.rotation.z = 0.6; }
    if (w.bigReceipt.visible) { w.cover.visible = f < W(17, 9); w.bigReceipt.position.set(K, 4.6, 5); w.bigReceipt.rotation.z = Math.sin(f * 0.12) * 0.03; }
    if (is("max-toaster")) { small(M, X.store, 4.2 + sf * 0.02, 0); walk(M, f); carry(M); M.setFace("happy", false, false); toaster(X.store, 1.05, 5.45 + sf * 0.02); T.g.scale.setScalar(0.55); T.toast.position.y = 0.5 * popIn(f - W(20, 3), 6); }
    // ---- the hero's new home
    if (is("my-shelf", "customer", "same-thing")) {
      at(he, SH, -3.2, is("customer") ? 0.25 : 0); PX(he, 0.95, 1.9);
      he.setFace(is("my-shelf") ? "sad" : is("customer") ? "neutral" : "grin", is("same-thing") && talk(f, W(21, 11), WE(21, 14)), is("my-shelf") && blink(f, 1));
      if (is("customer")) { at(c.kid, SH + 2.6, 2.6, Math.PI + 0.45); PX(c.kid, 0.9); walk(c.kid, f); }
      if (is("same-thing")) { he.armR.rotation.set(-0.9, 0, -0.75); he.hips.rotation.x = 0.08; }
    }
    w.tag.visible = !is("gus-shelf"); w.desk.visible = !w.bigReceipt.visible;
    w.root.updateMatrixWorld(true);
    this.stickers.forEach((s) => { s.sprite.position.set(...(s as Sticker & { base: V }).base); poseSticker(s, f); });
  }
}
