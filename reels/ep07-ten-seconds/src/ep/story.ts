// Episode 7 "Ten Seconds": shot plan + per-frame direction, anchored to the recorded narration with W(line, word).
import * as THREE from "three";
import words from "./words.json";
import { makeSticker, poseSticker, Sticker, popIn, clamp01, smooth } from "./kit";
import { World, LOT, WALL } from "./world";
import { Char, Expr } from "./chars";

export const FPS = 30;
type Word = { w: string; line: number; s: number; e: number };
const WS = words as Word[], byLine: Word[][] = [];
for (const w of WS) (byLine[w.line] ||= []).push(w);
export const W = (l: number, i: number) => Math.round(byLine[l][i].s * FPS);
export const WE = (l: number, i: number) => Math.round(byLine[l][i].e * FPS);
export const TOTAL = Math.ceil(WS[WS.length - 1].e * FPS) + 8; // "Eight" cuts straight into the opening shot

type V = [number, number, number];
type Shot = { a: number; name: string; look: V; yaw: number; dist: number; h: number; fov: number; push: number };
const S = (a: number, name: string, look: V, yaw: number, dist: number, h: number, push = 0.06, fov = 50): Shot => ({ a: Math.max(0, a), name, look, yaw, dist, h, fov, push });
const X = LOT, B = LOT.bath, HA = LOT.hall, SH = LOT.shard;
const HOOK = { look: [HA - 0.95, 4.4, -3] as V, yaw: 0, dist: 18, h: 0.9 };

export const SHOTS: Shot[] = [
  S(0, "hook", HOOK.look, HOOK.yaw, HOOK.dist, HOOK.h, 0.05),
  S(W(0, 3) - 2, "dot-mirror", [X.dot - 1.2, 4.0, -3], 13, 16, 0.6, 0.07),
  S(W(0, 7) - 2, "dot-splat", [X.dot - 1, 3.9, 1], 6, 12, 0.4, 0.07),
  S(W(1, 0) - 2, "useful", [X.bro, 4.4, 0], -6, 16, 0.4, 0.06),
  S(W(2, 0) - 2, "baker-mirror", [X.baker - 1.2, 4.0, -3], 13, 16, 0.6, 0.07),
  S(W(2, 4) - 2, "burns", [X.baker + 0.3, 4.0, -6], 4, 11.5, 0.2, 0.08),
  S(W(3, 0) - 2, "gus-mirror", [X.gus - 1.2, 4.0, -3], 13, 16, 0.6, 0.06),
  S(W(3, 5) - 2, "gus-asleep", [X.gus + 0.3, 3.8, -6], 4, 12, 0.2, 0.06),
  S(W(3, 9) - 2, "he-is", [X.gus - 1.2, 1.9, 1], 8, 13.5, 1.6, 0.08),
  S(W(4, 0) - 2, "plum-mirror", [X.plum - 1.2, 4.0, -3], 13, 16, 0.6, 0.07),
  S(W(4, 6) - 2, "tissue", [X.plum - 1, 3.9, 1], 6, 12, 0.3, 0.07),
  S(W(5, 0) - 2, "mayor-mirror", [X.mayor - 1.2, 4.6, -3], 13, 17, 0.4, 0.06),
  S(W(5, 5) - 2, "handsome", [X.mayor + 0.3, 5.0, -6], 3, 11, 0, 0.08),
  S(W(6, 0) - 2, "but-me", [B - 1.4, 3.8, 1], 4, 9.5, 0.1, 0.07),
  S(W(6, 2) - 2, "last-night", [B - 0.9, 4.0, -3], 13, 17, 0.6, 0.06),
  S(W(6, 8) - 2, "running", [B + 0.2, 3.6, -6], 2, 11, 0.2, 0.08),
  S(W(7, 0) - 2, "behind", [B + 0.6, 4.2, -8], 2, 13.5, 0.5, 0.09),
  S(W(8, 0) - 2, "made-plan", [B - 1, 3.8, 1], -6, 10.5, 0.2, 0.07),
  S(W(9, 0) - 2, "plan-one", [B - 1, 4.0, 1], 6, 14, 0.6, 0.07),
  S(W(9, 4) - 2, "cant-chase", [B - 1, 4.0, 1], -4, 9.6, 0.1, 0.08),
  S(W(10, 0) - 2, "very-still", [B - 0.9, 4.0, -3], 13, 17, 0.6, 0.05),
  S(W(10, 4) - 2, "looked-again", [B - 1.4, 3.9, 1], 10, 9.5, 0.1, 0.06),
  S(W(10, 7) - 2, "still-running", [B + 0.2, 3.7, -6], 2, 12, 0.2, 0.07),
  S(W(10, 9) - 2, "closer", [B + 0.6, 4.4, -7], 0, 11, 0.2, 0.1),
  S(W(11, 0) - 2, "plan-two", [B - 0.8, 4.2, -2], 9, 16, 0.6, 0.06),
  S(W(11, 5) - 2, "blanket", [B - 0.8, 4.0, 0], -6, 14.5, 0.2, 0.07),
  S(W(12, 0) - 2, "ten-later", [B - 1.3, 4.3, -3], 4, 17, 0.3, 0.06),
  S(W(12, 3) - 2, "pulled", [B + 0.9, 4.2, -4], -8, 16.5, 0.4, 0.07),
  S(W(12, 7) - 2, "inside", [B - 1.4, 3.9, 1], 4, 9, 0.1, 0.09),
  S(W(13, 0) - 2, "plan-three", [B - 1, 4.4, 1], -8, 13, -0.6, 0.08),
  S(W(13, 2) - 2, "smash", [B - 0.4, 4.0, -3], 10, 15.5, 0.5, 0.06),
  S(W(14, 0) - 2, "bad-plan", [SH - 0.4, 3.9, 2], 4, 9.6, 0.1, 0.06),
  S(W(14, 2) - 2, "twelve", [SH, 6.4, WALL], -5, 19, -0.4, 0.05),
  S(W(14, 7) - 2, "all-of-them", [SH + 0.2, 4.5, WALL], 4, 8.6, 0.2, 0.08),
  S(W(15, 0) - 2, "dot-said", [B + 1.7, 3.8, 1], 4, 10.5, 0.2, 0.06),
  S(W(15, 5) - 2, "whats-chasing", [B, 3.8, 1], 0, 15.5, 0.4, 0.07),
  S(W(16, 0) - 2, "did-not-want", [B - 1.4, 3.8, 1], -6, 9.8, 0.1, 0.06),
  S(W(16, 6) - 2, "i-looked", [B - 0.7, 4.0, -3], 13, 16, 0.4, 0.08),
  S(W(17, 0) - 2, "small", [B, 3.6, -7], 0, 13, 0.3, 0.09),
  S(W(17, 3) - 2, "gold-bow", [B + 0.2, 5.0, -7], 0, 7.6, 0.1, 0.07),
  S(W(17, 8) - 2, "it-was-me", [B, 3.8, -7], 0, 10.5, 0.1, 0.09),
  S(W(18, 0) - 2, "not-chasing", [B - 0.9, 4.0, -3], 12, 16, 0.5, 0.06),
  S(W(18, 5) - 2, "pointing", [B, 3.9, -6], -4, 10.5, 0.1, 0.09),
  S(W(19, 0) - 2, "behind-me", [HA - 0.4, 4.4, 4], 0, 14, 0.4, 0.04),
  S(W(20, 0) - 2, "turned", [HA - 0.9, 4.2, 5], 0, 11, 0.2, 0.07),
  S(W(20, 5) - 2, "old-mirror", [HA - 1.6, 4.6, -4], 14, 22, 1.4, 0.07),
  S(W(21, 0) - 2, "nobody", [HA - 0.9, 4.4, -3], 4, 17, 1.4, 0.09),
  S(W(22, 0) - 2, "no-me", [HA - 0.6, 4.2, -3], 24, 14, 0.6, 0.06),
  S(W(22, 2) - 2, "empty-room", [HA, 4.0, -8], 0, 13, 0.3, 0.1),
  S(W(23, 0) - 2, "every-mirror", [HA - 1.6, 4.0, 1.4], 8, 10.5, 0.2, 0.05),
  S(W(23, 7) - 2, "realise", [HA - 1.6, 4.4, 1.4], 0, 7.6, 0, 0.05),
  S(W(24, 0) - 2, "ten", HOOK.look, 0, 23, 1.4, 0.05),
  S(W(25, 0) - 2, "nine", HOOK.look, 0, 20.5, 1.1, 0.05),
  S(W(26, 0) - 2, "eight", HOOK.look, 0, 18.6, 0.95, 0.05),
];
export const SPLAT = W(0, 8) + 3, SNEEZE = W(4, 5) - 1, PULL = W(12, 6) + 2, HIT = W(13, 3) - 1, REVEAL = W(17, 9), FALL = W(3, 10);
const KICKS = [HIT, PULL];
export const FLASH_AT = -100;
export const shotAt = (f: number) => { let i = 0; while (i + 1 < SHOTS.length && SHOTS[i + 1].a <= f) i++; return i; };

export const camAt = (f: number) => {
  const s = SHOTS[shotAt(f)], t = (f - s.a) / 60, yaw = (s.yaw * Math.PI) / 180, dist = s.dist * (1 - Math.min(0.3, s.push * t)), l = s.look;
  const p: V = [l[0] + Math.sin(yaw) * dist, Math.max(0.7, l[1] + s.h), l[2] + Math.cos(yaw) * dist];
  let kick = 0;
  for (const kf of KICKS) { const d = f - kf; if (d >= 0 && d < 7) kick += (d % 2 ? -1 : 1) * (1 - d / 7) * 0.2; }
  return { p, l: [l[0] + kick, l[1] + kick * 0.6, l[2]] as V, fov: s.fov, roll: kick * 0.03 };
};

// ---------------- direction ----------------
const at = (c: Char, x: number, z: number, ry = 0) => { c.root.position.set(x, 0, z); c.root.rotation.set(0, ry, 0); c.root.visible = true; };
const talk = (f: number, a: number, b: number) => f >= a && f < b && ((f >> 2) & 1) === 0;
const blink = (f: number, seed: number) => (f + seed * 37) % 71 < 3;
const rest = (c: Char) => { for (const g of [c.armL, c.armR, c.legL, c.legR, c.head, c.hips, c.lid]) g.rotation.set(0, 0, 0); c.hips.position.set(0, 0, 0); c.root.visible = false; };
const cross = (c: Char) => { c.armL.rotation.set(-1.2, 0, 0.7); c.armR.rotation.set(-1.2, 0, -0.7); };
const hips = (c: Char) => { c.armL.rotation.set(0.3, 0, -0.55); c.armR.rotation.set(0.3, 0, 0.55); };
const cheeks = (c: Char) => { c.armL.rotation.set(-2.3, 0, 0.35); c.armR.rotation.set(-2.3, 0, -0.35); };
const run = (c: Char, f: number, k = 0.62) => { const s = Math.sin(f * k); c.legL.rotation.x = s * 0.95; c.legR.rotation.x = -s * 0.95; c.armL.rotation.set(-s * 1.1 - 0.3, 0, -0.15); c.armR.rotation.set(s * 1.1 - 0.3, 0, 0.15); c.hips.position.y = Math.abs(Math.cos(f * k)) * 0.32; c.hips.rotation.x = 0.16; };
const hold = (c: Char) => { c.armL.rotation.set(-1.25, 0, 0.3); c.armR.rotation.set(-1.25, 0, -0.3); };

export class Director {
  stickers: Sticker[] = [];
  constructor(public w: World) {
    const Y = "#ffd23f", RED = "#ff4f6d", WH = "#ffffff", GR = "#7dffb0";
    const add = (t: string, col: string, size: number, a: number, d: number, p: V) => { const s = makeSticker(t, col, size, a, d, new THREE.Vector3(...p)); (s as Sticker & { base: V }).base = p; this.stickers.push(s); w.root.add(s.sprite); };
    add("10 SEC LATER", Y, 1.7, W(0, 7) - 1, 26, [X.dot - 1, 8.0, 1]);
    add("DRY", GR, 1.6, W(1, 2), 24, [X.bro, 9.6, 0]);
    add("NOPE", RED, 1.5, W(2, 5), 26, [X.baker + 0.3, 6.9, -5]);
    add("ZZZ", WH, 1.4, W(3, 7), 26, [X.gus + 1.5, 6.9, -5]);
    add("THUD", WH, 1.6, FALL + 3, 18, [X.gus - 1, 5.6, 1]);
    add("ACHOO", GR, 1.5, SNEEZE, 26, [X.plum + 0.2, 7.0, -4]);
    add("WOW", Y, 1.5, W(5, 5), 30, [X.mayor + 0.2, 8.3, -5]);
    add("PLAN 1", Y, 1.7, W(9, 0), 30, [B - 1, 8.0, 1]);
    add("PLAN 2", Y, 1.8, W(11, 0), 30, [B - 0.8, 9.6, -2]);
    add("PLAN 3", Y, 1.7, W(13, 0), 20, [B - 1, 8.8, 1]);
    add("CRASH", WH, 2.2, HIT, 18, [B, 9.2, -3]);
    add("x12", RED, 2.0, W(14, 5), 24, [SH, 12.9, WALL + 1]);
    add("10", RED, 3.0, W(24, 0) - 1, 32, [HA - 0.95, 11.0, -3]);
    add("9", RED, 3.0, W(25, 0) - 1, 38, [HA - 0.95, 10.4, -3]);
    add("8", RED, 3.0, W(26, 0) - 1, TOTAL - W(26, 0) + 6, [HA - 0.95, 9.9, -3]);
  }

  update(f: number, cam: THREE.PerspectiveCamera) {
    const w = this.w, c = w.cast, m = w.mir, sh = SHOTS[shotAt(f)], shot = sh.name, ca = camAt(f), sf = f - sh.a, he = c.hero, me = m.hero, it = w.it;
    const is = (...n: string[]) => n.includes(shot);
    [...Object.values(c), ...Object.values(m), it].forEach((ch) => { rest(ch); ch.root.scale.setScalar(1); });
    cam.position.set(...ca.p); cam.fov = ca.fov; cam.up.set(0, 1, 0); cam.lookAt(...ca.l); cam.rotateZ(ca.roll); cam.updateProjectionMatrix();
    // ---- light: warm while it's a joke, blue once it isn't
    const night = f >= W(6, 0) - 2, first = is("hook"), hall = first || f >= W(19, 0) - 2, blue = night || first;
    w.hemi.color.set(blue ? "#b4bcff" : "#fff8ee"); w.hemi.groundColor.set(blue ? "#5a4f9a" : "#e6cfc4"); w.hemi.intensity = hall ? 1.85 : night ? 1.7 : 1.75;
    w.sun.color.set(blue ? "#c4ccff" : "#ffeed6"); w.sun.intensity = hall ? 0.9 : night ? 1.2 : 1.6;
    w.sun.target.position.set(ca.l[0], 0, ca.l[2]); w.sun.position.set(ca.l[0] + 14, 40, ca.l[2] + 34);
    w.lamp.intensity = w.glassLamp.intensity = 0;
    const glow = (l: THREE.PointLight, x: number, y: number, z: number, k: number, col: string) => { l.color.set(col); l.position.set(x, y, z); l.intensity = k; };
    if (hall) { glow(w.lamp, HA + 4.4, 7.5, 1, 34, "#ffb45e"); glow(w.glassLamp, HA, 6, WALL - 5, 40, "#8fb8ff"); }
    else if (night) { is("small", "gold-bow", "it-was-me") ? glow(w.glassLamp, B, 7.5, WALL + 3, 26, "#ffe2b8") : glow(w.glassLamp, B, 6, WALL - 3, 34, "#8fd0ff"); glow(w.lamp, B - 4, 7, 6, 26, "#ffc890"); }
    // ---- props off
    for (const o of [w.cone, w.coneM, w.loaf, w.loafM, w.tissue, w.umbrella, w.hammer, w.blanket, ...w.smoke, ...w.drops, ...w.chips]) o.visible = false;
    w.jag.visible = f >= HIT;
    /** someone at a mirror: the real one in three-quarter back view on the left, their next ten seconds in the glass */
    const pair = (k: string, x: number, e: Expr) => { at(c[k], x - 2.9, -0.4, Math.PI - 0.75); c[k].setFace(e, false, blink(f, 1)); at(m[k], x + 0.3, WALL - 2.6, -0.08); };

    // ---- the rule
    if (is("dot-mirror", "dot-splat")) {
      const drop = (g: THREE.Group, x: number, y: number, z: number, flip: number) => { g.visible = true; g.position.set(x, y, z); g.rotation.set(flip, 0, flip ? 0.12 : 0); };
      if (is("dot-mirror")) { pair("dot", X.dot, "smile"); c.dot.armR.rotation.x = -1.4; drop(w.cone, X.dot - 1.35, 3.4, -1.1, 0); m.dot.setFace("cry", false, false); m.dot.armL.rotation.z = -0.7; m.dot.armR.rotation.z = 0.7; drop(w.coneM, X.dot + 0.3, 6.4, WALL - 2.6, Math.PI); }
      else { at(c.dot, X.dot - 1, 1, 0.08); const k = clamp01((f - SPLAT + 8) / 8), hit = f >= SPLAT; c.dot.setFace(hit ? "cry" : "smile", false, false); c.dot.armR.rotation.x = hit ? 0 : -1.4 - k * 1.5; if (hit) { c.dot.armL.rotation.z = -0.7; c.dot.armR.rotation.z = 0.7; c.dot.hips.position.y = -0.12 * Math.max(0, 1 - (f - SPLAT) / 6); } drop(w.cone, X.dot - 1 + (hit ? 0 : 1.35 * (1 - k)), hit ? 6.4 : 3.6 + 4.2 * Math.sin((k * Math.PI) / 1.45), hit ? 1 : 2.4 - 1.4 * k, hit ? Math.PI : k * Math.PI); }
    }
    if (is("useful")) {
      at(c.bro, X.bro, 0, 0.1); c.bro.setFace("smug", false, false); c.bro.armR.rotation.x = -1.5; w.umbrella.visible = true; w.umbrella.position.set(X.bro + 1.3, 3.4, 1.4); w.umbrella.rotation.z = 0.1;
      w.drops.forEach((d, i) => { const x = ((i * 37) % 100) / 100, t = (f * 0.09 + ((i * 61) % 100) / 100) % 1, dx = (x - 0.5) * 8, stop = Math.abs(dx - 1.3) < 2.6 ? 7.6 : 0.4; const y = 14 - t * 14; d.visible = y > stop; d.position.set(X.bro + dx, y, 0.6 + ((i * 13) % 10) / 6); });
    }
    // ---- everybody's little uses
    if (is("baker-mirror", "burns")) {
      pair("baker", X.baker, "smug"); hold(c.baker); w.loaf.visible = true; w.loaf.position.set(X.baker - 1.75, 2.9, -1.6); w.loaf.rotation.y = -0.75;
      hold(m.baker); m.baker.setFace("shocked", false, false); w.loafM.visible = true; w.loafM.position.set(X.baker + 0.3, 2.6, WALL - 0.95);
      w.smoke.forEach((s, i) => { const t = (f / 40 + i / 6) % 1; s.visible = true; s.position.set(X.baker + 0.3 + Math.sin(t * 6 + i) * 0.7, 3.9 + t * 3.4, WALL - 1.1); s.scale.setScalar(0.5 + t); s.rotation.set(t * 2, t * 3, 0); });
    }
    if (is("gus-mirror", "gus-asleep")) { pair("gus", X.gus, "suspicious"); m.gus.setFace("sleepy", false, false); m.gus.head.rotation.set(0.12, 0, 0.32 + Math.sin(f * 0.1) * 0.06); m.gus.hips.rotation.z = 0.06; }
    if (is("he-is")) { const k = clamp01((f - FALL + 4) / 9); at(c.gus, X.gus + 1.4, 1, 0); c.gus.root.rotation.z = (Math.PI / 2) * k * k; c.gus.root.position.y = 1.0 * k; c.gus.setFace("sleepy", false, false); }
    if (is("plum-mirror")) { pair("plum", X.plum, "neutral"); const k = f < SNEEZE ? clamp01((f - sh.a) / 20) : -1; m.plum.setFace(k >= 0 ? "nervous" : "scream", false, false); m.plum.head.rotation.x = k >= 0 ? -0.3 * k : 0.35; m.plum.hips.rotation.x = k >= 0 ? -0.1 * k : 0.25; if (k < 0) m.plum.root.position.y = 0.2 * Math.max(0, 1 - (f - SNEEZE) / 8); }
    if (is("tissue")) { at(c.plum, X.plum - 1, 1, 0.06); c.plum.setFace(f < W(4, 8) ? "smug" : "wink", false, false); c.plum.armR.rotation.set(-1.5, 0, 0.3 + Math.sin(f * 0.5) * 0.1); w.tissue.visible = true; w.tissue.position.set(X.plum + 0.75, 4.0, 2.9); w.tissue.rotation.set(0, 0, Math.sin(f * 0.5) * 0.15); w.tissue.scale.setScalar(popIn(sf, 7) || 0.01); }
    if (is("mayor-mirror", "handsome")) { pair("mayor", X.mayor, "grin"); hips(c.mayor); m.mayor.setFace(f > W(5, 6) ? "wink" : "smug", false, false); const u = Math.sin(f * 0.25) * 0.1; m.mayor.armR.rotation.z = 2.4 + u; m.mayor.armL.rotation.set(0.3, 0, -0.55); m.mayor.head.rotation.z = -0.1; }

    // ---- but me
    const mirrorRun = (near: number, side = 1.7) => { at(me, B + 0.1, WALL - 3.4, 0); run(me, f); me.setFace("scream", false, false); at(it, B + side, WALL - near, -0.12); run(it, f + 3); };
    if (is("but-me")) { at(he, B - 1.4, 1, 0.05); he.setFace("neutral", false, sf > 8 && sf < 11); }
    if (is("last-night")) { pair("hero", B, f < W(6, 6) ? "sleepy" : "shocked"); at(me, B + 0.3, WALL - 4.5, 0); run(me, f); me.setFace("scream", false, false); }
    if (is("running")) { at(me, B + 0.2, WALL - 4 + 0.02 * sf, 0); run(me, f); me.setFace("scream", false, false); }
    if (is("behind")) { mirrorRun(13.5, 1.9); me.root.position.x = B - 0.7; }
    if (is("made-plan")) { at(he, B - 1, 1, 0); he.setFace(f < W(8, 3) ? "nervous" : "smug", false, false); cross(he); }
    if (is("plan-one")) { at(he, B - 1, 1, 0); he.setFace("angry", false, false); if (f > W(9, 2)) { cross(he); he.legL.rotation.z = -0.12; he.legR.rotation.z = 0.12; } }
    if (is("cant-chase")) { at(he, B - 1, 1, 0); he.setFace("smug", talk(f, W(9, 4), W(9, 11)), false); he.armR.rotation.set(-2.2, 0, -0.35 + Math.sin(f * 0.6) * 0.08); }
    if (is("very-still")) { pair("hero", B, "neutral"); he.armL.rotation.z = he.armR.rotation.z = 0; mirrorRun(10.5); }
    if (is("looked-again")) { at(he, B - 1.4, 1, 0.9 - 0.9 * smooth(sf / 12)); he.setFace("suspicious", false, false); }
    if (is("still-running")) mirrorRun(9.5);
    if (is("closer")) { mirrorRun(6.2, 1.6); me.root.position.set(B - 1.0, 0, WALL - 3.0); it.armL.rotation.set(-1.5, 0, 0.1); it.armR.rotation.set(-1.5, 0, -0.1); }
    // ---- the blanket
    const clothOn = is("plan-two", "blanket", "ten-later", "pulled");
    if (clothOn && !(is("pulled") && f > PULL + 9)) {
      const b = w.blanket; b.visible = true; const drop = is("plan-two") ? 1 - popIn(f - W(11, 2) + 4, 12) : 0, suck = is("pulled") ? clamp01((f - PULL) / 9) : 0;
      const press = is("ten-later") ? smooth((f - W(12, 0) - 4) / 16) : is("pulled") ? 1 - suck : 0, P = (b.geometry as THREE.PlaneGeometry).attributes.position as THREE.BufferAttribute, q = w.blanketBase;
      const bumps: [number, number, number, number][] = [[-1.9, 1.5, 0.55, 1.5], [1.9, 1.5, 0.55, 1.5], [0, 0.55, 0.95, 1.1]]; // two hands and a head, from the other side
      for (let i = 0; i < P.count; i++) {
        const x = q[i * 3], y = q[i * 3 + 1]; let z = Math.sin(x * 2.1 + 0.4) * 0.09 * (1 + (4.3 - y) * 0.14) + Math.sin(f * 0.07 + x) * 0.03;
        for (const [bx, by, r, k] of bumps) { const d = Math.hypot(x - bx - Math.sin(f * 0.17) * 0.12, y - by) / r; z += press * k * Math.exp(-Math.pow(d, 3)); }
        const pull = suck * suck; P.setXYZ(i, x * (1 - pull * 0.9), y * (1 - pull * 0.85), z - pull * (3 + 2.5 * Math.exp(-(x * x + y * y) / 4)));
      }
      P.needsUpdate = true; b.geometry.computeVertexNormals(); b.position.y = 4.2 + drop * 12;
    }
    if (is("plan-two")) mirrorRun(5.5);
    if (is("plan-two")) { at(he, B - 3.0, 0, Math.PI - 0.8); const k = clamp01((f - W(11, 2)) / 10); he.armL.rotation.x = he.armR.rotation.x = -2.7 * (1 - k * 0.6); he.setFace("angry", false, false); }
    if (is("blanket")) { at(he, B - 1.2, 1.6, 0.05); hips(he); he.setFace("smug", false, false); }
    if (is("ten-later")) { at(he, B - 3.3, 0.6, 0.1); he.setFace("happy", false, false); hips(he); }
    if (is("pulled")) { at(he, B + 2.9, 0.4, Math.PI + 0.9); he.setFace("shocked", false, false); if (f > PULL) { he.armL.rotation.z = -1.2; he.armR.rotation.z = 1.2; he.hips.position.y = 0.3 * Math.max(0, 1 - (f - PULL) / 10); } }
    if (is("inside")) { at(he, B - 1.4, 1, 0); he.setFace("scream", false, false); cheeks(he); he.hips.position.x = Math.sin(f * 2.2) * 0.04; }
    // ---- the hammer
    if (is("plan-three")) { at(he, B - 1, 1, 0.1); he.setFace("angry", false, false); he.armR.rotation.set(-2.6, 0, 0.15); w.hammer.visible = true; w.hammer.position.set(B + 0.6, 4.5, 1.9); w.hammer.rotation.set(0.1, 0, -0.25 + Math.sin(f * 0.4) * 0.08); }
    if (is("smash")) {
      const k = clamp01((f - HIT + 7) / 7); at(he, B - 2.5, -0.6, Math.PI - 0.6); he.setFace("scream", false, false); he.armR.rotation.x = -2.9 + 1.5 * k * k; w.hammer.visible = true; w.hammer.position.set(B - 1.3, 4.6 - k * 0.6, -1.4 - k * 0.6); w.hammer.rotation.set(-0.9 * k - 0.1 + 0, -0.5, 0);
      if (f < HIT) mirrorRun(5.5);
      w.chips.forEach((q, i) => { const t = (f - HIT) / 30; q.visible = t >= 0; const a = i * 2.4, r = 2 + (i % 5) * 1.3; q.position.set(B + Math.cos(a) * r * t * 1.6 + ((i % 7) - 3) * 0.5, Math.max(0.15, 4.4 + Math.sin(a) * 1.6 + (3 + (i % 4)) * t - 13 * t * t), WALL + 0.6 + t * (4 + (i % 6) * 1.6)); q.rotation.set(t * 7 + i, t * 5, i); });
    }
    w.mini.forEach(({ g }) => (g.visible = is("twelve", "all-of-them")));
    if (is("bad-plan")) { at(he, SH - 0.4, 2, 0); he.setFace("nervous", false, false); w.hammer.visible = true; he.armR.rotation.x = -0.9; w.hammer.position.set(SH + 1.0, 1.6, 3.3); w.hammer.rotation.set(0.2, 0, -0.1); }
    if (is("twelve", "all-of-them")) {
      w.mini.forEach(({ me: a, it: b, g }, i) => { rest(a); rest(b); a.root.visible = b.root.visible = true; run(a, f + i * 5); run(b, f + i * 7 + 2); a.setFace("scream", false, false); g.scale.setScalar(is("twelve") ? popIn(f - W(14, 2) - i * 2 + 6, 6) || 0.001 : 1); b.root.visible = is("all-of-them") || f > W(14, 5) + i; });
      if (is("twelve")) { at(he, SH + 2.6, 2.4, Math.PI + 0.5); he.setFace("shocked", false, false); }
    }
    // ---- Dot asks the obvious question
    if (is("dot-said")) { at(c.dot, B + 1.7, 1, -0.15); c.dot.setFace("suspicious", talk(f, W(15, 2), W(15, 5)), false); hips(c.dot); }
    if (is("whats-chasing")) { at(c.dot, B + 1.7, 1, -0.45); at(he, B - 1.7, 1, 0.45); c.dot.setFace("smug", talk(f, W(15, 5), WE(15, 9)), false); c.dot.armL.rotation.set(-1.3, 0, -0.5); he.setFace(f < W(15, 7) ? "neutral" : "nervous", false, false); }
    if (is("did-not-want")) { at(he, B - 1.4, 1, 0); he.setFace("nervous", false, sf < 24); he.head.rotation.y = Math.sin(sf * 0.35) * 0.4; cheeks(he); }
    const shade = (k: number) => { at(it, B, WALL - 5.5 + k, 0); };
    if (is("i-looked")) { pair("hero", B, "nervous"); me.root.visible = false; at(it, B + 0.5, WALL - 9, 0); }
    if (is("small")) { shade(sf * 0.02); it.hips.position.y = Math.sin(f * 0.15) * 0.04; }
    // the shape keeps its shadow until the word "bow", then the bow lights up, then all of me does
    if (is("gold-bow")) { at(me, B + 0.2, WALL - 5, 0); at(it, B + 0.2, WALL - 5, 0); }
    if (is("it-was-me")) { at(f < REVEAL ? it : me, B, WALL - 5, 0); me.setFace("nervous", false, false); }
    const bowOnly = is("gold-bow"); me.lid.children.forEach((o) => (o.visible = true));
    [me.hips].forEach((h) => h.children.forEach((o) => { if (o !== me.head) o.visible = !bowOnly; })); me.head.children.forEach((o) => { if (o !== me.lid) o.visible = !bowOnly; });
    if (bowOnly) { me.lid.children.forEach((o) => (o.visible = o instanceof THREE.Group && f > W(17, 5) - 1)); it.lid.children.forEach((o) => (o.visible = !(o instanceof THREE.Group) || f <= W(17, 5) - 1)); } else it.lid.children.forEach((o) => (o.visible = true));
    const point = (ch: Char, k: number) => { ch.armR.rotation.set(-1.45 * k, 0, 0.12); };
    if (is("not-chasing")) { pair("hero", B, "shocked"); at(me, B + 0.4, WALL - 2.8, -0.1); me.setFace("sad", false, blink(f, 2)); me.head.rotation.y = Math.sin(sf * 0.35) * 0.35; }
    if (is("pointing")) { at(me, B, WALL - 2.8, 0); me.setFace("shocked", false, false); point(me, smooth((f - W(18, 7) + 6) / 8)); }

    // ---- the hallway
    if (is("behind-me")) { at(he, HA - 1.6, 4, 0); he.setFace("nervous", false, false); he.head.rotation.y = -0.35 * smooth((f - W(19, 2)) / 10); }
    if (is("turned")) { at(he, HA - 1.4, 5, Math.PI * smooth((f - W(20, 1)) / 16)); he.setFace("nervous", false, false); }
    if (is("old-mirror")) at(he, HA - 2.6, 2.5, Math.PI);
    /** the frame the film ends on is the frame it starts on: me, the mirror, and nobody in it */
    if (is("hook", "ten", "nine", "eight")) { at(he, HA - 2.5, 1.0, Math.PI - 0.22); }
    if (is("nobody")) { at(he, HA - 2.4, 1.6 - Math.min(0.8, sf * 0.02), Math.PI - 0.22); he.head.rotation.z = 0.18 * smooth((f - W(21, 3)) / 10); }
    if (is("no-me")) { at(he, HA - 1.6, -0.2, Math.PI - 0.55); he.setFace("sad", false, false); he.armR.rotation.set(-2.3, 0, 0.35 * Math.sin(f * 0.45)); }
    if (is("every-mirror")) { at(he, HA - 1.6, 1.4, 0.05); he.setFace(f < W(23, 4) ? "neutral" : "nervous", false, blink(f, 1)); }
    if (is("realise")) { at(he, HA - 1.6, 1.4, 0); he.setFace("shocked", false, false); }
    // ---- whatever a mirror in the background is showing. Only the last one is ever empty.
    const back = (k: string, x: number) => { at(m[k], x, WALL - 5, Math.PI); };
    if (is("dot-splat")) back("dot", X.dot + 0.6);
    if (is("he-is")) { back("gus", X.gus + 0.4); m.gus.root.rotation.set(0, 0, 0); m.gus.setFace("sleepy"); m.gus.head.rotation.z = 0.3; }
    if (is("tissue")) back("plum", X.plum + 0.8);
    if (is("but-me", "made-plan", "plan-one", "cant-chase", "looked-again", "plan-three")) { at(me, B + 1.5, WALL - 7, Math.PI - 0.2); run(me, f); }
    if ((is("pulled") && f > PULL + 6) || (is("smash") && f >= HIT)) at(it, B + 0.6, WALL - 6, 0);
    if (is("inside", "dot-said", "whats-chasing", "did-not-want")) at(it, B + (is("dot-said") ? -1.2 : is("whats-chasing") ? 0 : 1.7), WALL - (is("inside") ? 2.5 : 7), 0);
    w.root.updateMatrixWorld(true);
    this.stickers.forEach((s) => { s.sprite.position.set(...(s as Sticker & { base: V }).base); poseSticker(s, f); });
  }
}
