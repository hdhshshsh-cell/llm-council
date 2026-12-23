// Episode 8 "Forty-Two": shot plan + per-frame direction, anchored to the recorded narration with W(line, word).
import * as THREE from "three";
import words from "./words.json";
import { makeSticker, poseSticker, Sticker, popIn, clamp01, smooth } from "./kit";
import { World, LOT, slot } from "./world";
import { Char, Expr } from "./chars";

export const FPS = 30;
type Word = { w: string; line: number; s: number; e: number };
const WS = words as Word[], byLine: Word[][] = [];
for (const w of WS) (byLine[w.line] ||= []).push(w);
export const W = (l: number, i: number) => Math.round(byLine[l][i].s * FPS);
export const WE = (l: number, i: number) => Math.round(byLine[l][i].e * FPS);
export const TOTAL = Math.ceil(WS[WS.length - 1].e * FPS) + 8; // the last shot is the opening shot

type V = [number, number, number];
type Shot = { a: number; name: string; look: V; yaw: number; dist: number; h: number; fov: number; push: number };
const S = (a: number, name: string, look: V, yaw: number, dist: number, h: number, push = 0.06, fov = 50): Shot => ({ a: Math.max(0, a), name, look, yaw, dist, h, fov, push });
const X = LOT, O = LOT.out, P = LOT.shop, V = LOT.wall, G = LOT.gus, M = LOT.mayor, BK = LOT.baker;
const HOOK = { look: [O, 5.4, 0] as V, yaw: 0, dist: 21, h: 0.4 };

export const SHOTS: Shot[] = [
  S(0, "hook", HOOK.look, HOOK.yaw, HOOK.dist, HOOK.h, 0.05),
  S(W(0, 5) - 2, "trade", [P + 0.4, 4.3, 0], 16, 15.5, 1.0, 0.07),
  S(W(0, 9) - 2, "anything", [O, 8.5, 2], -10, 20, -3.5, 0.03),
  S(W(1, 0) - 2, "little-shop", [P, 5.4, -2], 0, 19, 1.2, 0.08),
  S(W(2, 0) - 2, "worst-birthday", [BK + 0.2, 4.6, 0], 0, 16.5, 0.3, 0.06),
  S(W(2, 6) - 2, "oven", [BK, 6.6, -1], -6, 24, -1.0, 0.07),
  S(W(3, 0) - 2, "wedding", [G, 4.6, 0], 0, 17.5, 0.4, 0.06),
  S(W(3, 6) - 2, "sandwich", [G, 3.9, 1], 5, 10.5, 0.2, 0.08),
  S(W(3, 9) - 2, "still-mad", [G - 0.4, 4.0, 1], -4, 12.5, 0.2, 0.07),
  S(W(4, 0) - 2, "mayor-slip", [M, 4.0, 1], 0, 16, 0.4, 0.05),
  S(W(4, 4) - 2, "mistakes", [P + 0.2, 4.5, 0], 14, 14.5, 0.9, 0.07),
  S(W(4, 7) - 2, "again", [M, 4.0, 1], 0, 16, 0.4, 0.05),
  S(W(5, 0) - 2, "but-me", [O - 1.2, 3.9, 3], 0, 9.4, 0.1, 0.07),
  S(W(5, 2) - 2, "never", [O, 4.0, 3], 0, 14.5, 0.3, 0.06),
  S(W(6, 0) - 2, "the-man", [P - 0.4, 4.7, -1], 10, 17, 1.4, 0.07),
  S(W(6, 8) - 2, "welcome", [P + 0.2, 6.0, -3.4], 0, 10.5, 0, 0.08),
  S(W(6, 10) + 14, "back", [P, 3.8, 3], 180, 9.6, 0.1, 0.09),
  S(W(7, 0) - 2, "a-plan", [O, 3.9, 3], 4, 13.5, 0.2, 0.07),
  S(W(8, 0) - 2, "ask-him", [P - 0.8, 4.6, -1], 18, 15, 0.8, 0.07),
  S(W(8, 4) - 2, "told-me", [P + 0.2, 6.0, -3.2], -5, 9.4, -0.1, 0.07),
  S(W(8, 9) - 2, "not-to-tell", [P, 3.8, 3], 176, 9.4, 0.1, 0.08),
  S(W(9, 0) - 2, "look-around", [P + 2.6, 5.0, -3], 8, 15.5, 0.4, 0.05),
  S(W(9, 4) - 2, "a-jar", [V + 0.3, 3.8, 0], 10, 12.5, 0.4, 0.07),
  S(W(9, 9) - 2, "my-face", [V - 0.4, 4.3, 1], 0, 6.4, 0, 0.09),
  S(W(10, 0) - 2, "not-one", [V - 0.2, 5.4, 1], -10, 13, -2.4, 0.05),
  S(W(10, 3) - 2, "forty-one", [V, 9.4, -2], 0, 27.5, -0.6, 0.04),
  S(W(11, 0) - 2, "plan-three", [V, 4.0, 2], 0, 11.5, 0.2, 0.06),
  S(W(11, 2) - 2, "open-one", [V, 4.4, 2], 0, 10.5, 0.4, 0.1),
  S(W(12, 0) - 2, "same-shop", [P, 5.2, -1], 0, 21, 2.0, 0.06),
  S(W(12, 8) - 2, "all-alone", [P, 4.6, 3], 180, 17, 1.6, 0.05),
  S(W(12, 12) - 2, "crying", [P, 3.8, 3], 180, 9, 0, 0.06),
  S(W(13, 0) - 2, "i-said", [P + 0.2, 4.6, -1], 18, 15, 0.7, 0.05),
  S(W(13, 3) - 2, "one-best-friend", [P, 3.9, 3], 180, 8.6, 0, 0.07),
  S(W(13, 6) - 2, "please", [P + 0.2, 6.0, -3.2], 0, 9.6, 0, 0.08),
  S(W(14, 0) - 2, "i-looked", [V - 1.6, 3.9, 2], 0, 9.8, 0.1, 0.06),
  S(W(14, 3) - 4, "dot", [V + 1.6, 3.9, 2], 0, 9.6, 0.1, 0.06),
  S(W(15, 0) - 2, "price", [V + 1.4, 3.4, 2], 0, 10, 0, 0.08),
  S(W(15, 3) - 2, "tag", [V + 0.95, 3.4, 3.2], 0, 6.2, 0, 0.05),
  S(W(16, 0) - 2, "dot-said", [V + 1.6, 3.9, 2], -4, 9.2, 0.1, 0.05),
  S(W(16, 6) - 2, "get-sad", [V, 3.8, 2], 0, 13, 0.2, 0.06),
  S(W(17, 0) - 2, "same-thing", [V + 1.6, 4.0, 2], 4, 8.2, 0, 0.05),
  S(W(18, 0) - 2, "thought", [V, 4.6, 1], 0, 19, 1.2, 0.05),
  S(W(18, 4) - 2, "long-time", [V - 1.6, 4.0, 2], 4, 8.8, 0, 0.05),
  S(W(19, 0) - 2, "put-back", [V, 4.0, 2], 0, 11.5, 0.2, 0.07),
  S(W(19, 5) - 2, "lid-on", [V, 4.0, 3.4], 0, 7.2, 0.2, 0.07),
  S(W(20, 0) - 6, "forty-two", [V, 9.4, -2], 0, 27.5, -0.6, 0.09),
  S(W(21, 0) - 2, "after-that", [O + 14.5, 4.6, 2], -10, 16.5, 0.3, 0.06),
  S(W(21, 5) - 2, "ice-cream", [O + 14.7, 4.1, 2], 6, 14, 0.1, 0.07),
  S(W(22, 0) - 2, "best-day", [O + 14.7, 4.6, 2], -4, 15, 0, 0.05),
  S(W(22, 6) - 2, "loop", HOOK.look, HOOK.yaw, HOOK.dist * 1.04, HOOK.h, 0.05),
];
export const SLIP1 = W(4, 2) + 1, SLIP2 = W(4, 9) + 1, OPEN = W(11, 3), TAG = W(15, 3), LID = W(19, 8), PLACE = W(20, 0) + 2, OVEN = W(2, 8);
const KICKS = [SLIP1 + 10, SLIP2 + 10, OVEN, PLACE];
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
const up = (c: Char, f: number) => { c.armL.rotation.z = -2.6 + Math.sin(f * 0.6) * 0.15; c.armR.rotation.z = 2.6 - Math.sin(f * 0.6) * 0.15; c.hips.position.y = Math.abs(Math.sin(f * 0.3)) * 0.25; };
const carry = (c: Char) => { c.armL.rotation.set(-1.25, 0, 0.3); c.armR.rotation.set(-1.25, 0, -0.3); };
const cheeks = (c: Char) => { c.armL.rotation.set(-2.3, 0, 0.35); c.armR.rotation.set(-2.3, 0, -0.35); };
export class Director {
  stickers: Sticker[] = [];
  constructor(public w: World) {
    const Y = "#ffd23f", RED = "#ff4f6d", WH = "#ffffff", GR = "#7dffb0";
    const add = (t: string, col: string, size: number, a: number, d: number, p: V) => { const s = makeSticker(t, col, size, a, d, new THREE.Vector3(...p)); (s as Sticker & { base: V }).base = p; this.stickers.push(s); w.root.add(s.sprite); };
    add("SOLD", GR, 1.8, W(0, 7), 22, [P, 9.8, 0]);
    add("WORST", RED, 1.5, W(2, 4), 22, [BK - 2.1, 7.4, 0]);
    add("BIGGER", Y, 2.6, OVEN, 26, [BK, 15.4, 0]);
    add("AWW", WH, 1.5, W(3, 4), 20, [G, 7.6, 0]);
    add("YUM", GR, 1.4, W(3, 8), 26, [G + 0.2, 7.4, 1]);
    add("60 YEARS", RED, 1.4, W(3, 12) - 2, 18, [G - 0.4, 8.1, 1]);
    add("OOPS", WH, 1.8, SLIP1 + 9, 16, [M, 7.6, 1]);
    add("OOPS", RED, 2.1, SLIP2 + 9, 24, [M, 7.8, 1]);
    add("HUH?", WH, 1.3, W(6, 10) + 18, 20, [P, 7.0, 3]);
    add("PLAN 1", Y, 1.7, W(8, 0), 28, [P, 9.6, -1]);
    add("PLAN 2", Y, 1.8, W(9, 0) + 12, 32, [P + 2.6, 10.0, -1]);
    add("PLAN 3", Y, 1.5, W(11, 0), 22, [V, 7.7, 2]);
    add("x41", RED, 3.0, W(10, 3) + 4, 34, [V, 18.8, 0]);
    add("x42", Y, 3.0, PLACE + 4, 40, [V, 18.8, 0]);
    add("BEST DAY EVER", Y, 1.8, W(22, 3), 24, [O + 14.5, 9.0, 2]);
  }

  update(f: number, cam: THREE.PerspectiveCamera) {
    const w = this.w, c = w.cast, sh = SHOTS[shotAt(f)], shot = sh.name, ca = camAt(f), sf = f - sh.a, he = c.hero, dot = c.dot, kp = c.keeper;
    const is = (...n: string[]) => n.includes(shot);
    Object.values(c).forEach((ch) => { rest(ch); ch.root.scale.setScalar(1); });
    cam.position.set(...ca.p); cam.fov = ca.fov; cam.up.set(0, 1, 0); cam.lookAt(...ca.l); cam.rotateZ(ca.roll); cam.updateProjectionMatrix();
    // ---- light: sunny street, candle-warm shop, and one cold memory
    const mem = is("same-shop", "all-alone", "crying", "i-said", "one-best-friend", "please"), atWall = ca.l[0] > V - 20 && ca.l[0] < V + 20, inShop = ca.l[0] > P - 20 && ca.l[0] < P + 20, heavy = atWall && f > W(14, 3) && f < W(20, 0) - 6;
    w.hemi.color.set(mem ? "#bccaff" : inShop || atWall ? "#ffe9d8" : "#ffffff"); w.hemi.groundColor.set(mem ? "#6f76bc" : inShop || atWall ? "#a07ac0" : "#e6f0e0"); w.hemi.intensity = mem ? 1.9 : heavy ? 1.6 : 1.95;
    w.sun.color.set(mem ? "#a9bcff" : "#fff4e0"); w.sun.intensity = mem ? 1.1 : heavy ? 1.1 : inShop || atWall ? 1.4 : 2.0;
    const flip = sh.yaw > 100 ? -1 : 1; w.sun.target.position.set(ca.l[0], 0, ca.l[2]); w.sun.position.set(ca.l[0] + 15, 42, ca.l[2] + 30 * flip);
    w.lamp.intensity = 0; const glow = (x: number, y: number, z: number, k: number, col = "#ffd27a") => { w.lamp.color.set(col); w.lamp.position.set(x, y, z); w.lamp.intensity = k; };
    if (inShop && !mem) glow(P, 9, 2 * flip, 40); if (mem) glow(P, 9, 1, 22, "#9fc0ff");
    // ---- sets and props
    w.front.visible = sh.yaw > 100; w.behind.visible = !w.front.visible; w.tagFace.visible = f >= W(15, 0); for (const o of [w.cone1, w.cone2, w.ship, w.hand.g, w.hand2.g, w.rays, w.sandwich, w.flowers, w.banana, w.cake, w.oven, w.hat, w.arch, w.veil]) o.visible = false;
    w.hand.lid.position.set(0, 1.46, 0); w.hand.lid.rotation.set(0, 0, 0); w.hand.blob.visible = true; w.hand.g.rotation.set(0, 0, 0); w.hand.g.scale.setScalar(1);
    w.mine.forEach((j, i) => { j.g.visible = true; j.blob.rotation.set(f * 0.03 + i, f * 0.02 + i * 2, 0); });
    const missing = f >= PLACE ? -1 : 41; if (missing >= 0) w.mine[missing].g.visible = false; if (atWall && f > W(9, 9) && f < PLACE && !is("forty-one", "not-one")) w.mine[32].g.visible = f > W(20, 0) - 7 ? true : false;
    const jarAt = (x: number, y: number, z: number, s = 1, ry = 0) => { w.hand.g.visible = true; w.hand.g.position.set(x, y, z); w.hand.g.scale.setScalar(s); w.hand.g.rotation.y = ry; w.hand.blob.rotation.set(f * 0.05, f * 0.04, 0); };
    const keeper = (z = -3.6) => { at(kp, P, z); kp.root.scale.setScalar(1.22); kp.root.position.y = 0.6; kp.setFace("smile", false, blink(f, 4)); };
    const cones = (hx: number, dx: number, z: number) => { he.armR.rotation.set(-1.55, 0, 0.1); dot.armR.rotation.set(-1.55, 0, 0.1); w.cone1.visible = w.cone2.visible = true; w.cone1.position.set(hx + 1.4, 3.5, z + 1.75); w.cone2.position.set(dx + 1.4, 3.5, z + 1.75); };

    // ---- the first frame and the last one: two friends, two ice creams, and a tag nobody reads
    if (is("hook", "loop")) { const z = 3; at(he, O - 2.3, z, 0.12); at(dot, O + 1.7, z, -0.08); cones(O - 2.3, O + 1.7, z); he.setFace("happy", false, false); dot.setFace("smile", false, false); dot.armL.rotation.set(-0.25, 0, -0.12); const p = is("loop") ? f - TOTAL : f; he.hips.position.y = Math.abs(Math.sin(p * 0.2)) * 0.12; dot.hips.position.y = Math.abs(Math.sin(p * 0.2 + 1)) * 0.12; w.cone1.position.y += he.hips.position.y; w.cone2.position.y += dot.hips.position.y; }
    if (is("trade")) { keeper(); at(c.bro, P - 1.4, 2.6, Math.PI - 0.5); c.bro.armL.rotation.x = c.bro.armR.rotation.x = -1.5; w.hand2.g.visible = true; const k = smooth((f - W(0, 5)) / 16); w.hand2.g.position.set(P - 1.0 + k * 0.6, 3.35 + Math.sin(k * 3.1) * 0.8, 0.6 - k * 1.8); kp.armR.rotation.x = -1.4; w.ship.visible = true; w.ship.scale.setScalar(1.5 * (popIn(f - W(0, 7), 8) || 0.001)); w.ship.position.set(P + 3, 4.4, -1.2); }
    if (is("anything")) { const y = 1.5 + sf * 0.16 + sf * sf * 0.008; w.ship.visible = true; w.ship.scale.setScalar(3.4); w.ship.position.set(O, y + 1.8, 2); at(c.bro, O, 3.4); c.bro.root.position.y = y; c.bro.setFace("happy", false, false); up(c.bro, f); glow(O, y - 1, 3, 30, "#ff9a3c"); }
    if (is("little-shop")) { keeper(); kp.armR.rotation.z = 2.3 + Math.sin(f * 0.4) * 0.25; }
    // ---- what everyone gave up
    if (is("worst-birthday")) { at(c.baker, BK - 1.9, 0.6, 0.15); c.baker.setFace("cry", false, false); c.baker.head.rotation.x = 0.1; w.hat.visible = w.cake.visible = true; }
    if (is("oven")) { w.oven.visible = f >= OVEN - 3; w.oven.scale.setScalar(popIn(f - OVEN + 3, 8) || 0.001); at(c.baker, BK - 0.2, 3.4, 0); c.baker.setFace("happy", false, false); if (f > OVEN) up(c.baker, f); glow(BK, 5, 3, f > OVEN ? 40 : 0, "#ff9a3c"); }
    if (is("wedding")) { w.arch.visible = w.veil.visible = w.flowers.visible = true; at(c.gus, G - 1.7, 0, 0.3); at(c.plum, G + 1.7, 0, -0.3); c.gus.setFace("happy", false, false); c.plum.setFace("happy", false, false); carry(c.plum); w.flowers.position.set(G + 1.25, 2.9, 1.6); glow(G, 7, 5, 26, "#ffe08a"); }
    if (is("sandwich")) { at(c.gus, G, 1); carry(c.gus); c.gus.setFace(f < W(3, 8) ? "neutral" : "happy", false, false); w.sandwich.visible = true; w.sandwich.position.set(G, 2.35, 3.0); w.sandwich.scale.setScalar(0.85); }
    if (is("still-mad")) { w.veil.visible = true; at(c.plum, G - 1.4, 1.6, 0.1); c.plum.setFace("angry", false, false); cross(c.plum); at(c.gus, G + 1.9, -1.2, -0.2); carry(c.gus); c.gus.setFace("happy", ((f >> 2) & 1) === 0, false); w.sandwich.visible = true; w.sandwich.scale.setScalar(0.6); w.sandwich.position.set(G + 1.55, 2.6, 0.6); }
    if (is("mayor-slip", "again")) {
      const t = f - (is("again") ? SLIP2 : SLIP1); w.banana.visible = true; const j = t < 0 ? 0 : t; w.banana.position.set(M + 0.4 + Math.min(j, 12) * 0.22, 0.05 + Math.max(0, Math.sin((Math.min(j, 12) / 12) * Math.PI)) * 1.4, 3.6);
      const k = clamp01(t / 10); at(c.mayor, M + (t < 0 ? t * 0.14 : 0.4) - 0.2, 1.4, t < 0 ? 0.9 : 0.9 - 0.9 * k); if (t < 0) { const s = Math.sin(f * 0.5); c.mayor.legL.rotation.x = s * 0.6; c.mayor.legR.rotation.x = -s * 0.6; c.mayor.setFace("smug", false, false); } else { c.mayor.root.rotation.z = (Math.PI / 2) * k; c.mayor.root.position.set(M + 2.4 * k, 1.0 * k + Math.sin(k * Math.PI) * 2.0, 1.4); c.mayor.setFace(k < 1 ? "shocked" : "sad", false, false); c.mayor.armL.rotation.z = -1.2; c.mayor.armR.rotation.z = 1.2; }
    }
    if (is("mistakes")) { keeper(); at(c.mayor, P - 1.6, 2.6, Math.PI - 0.6); c.mayor.armL.rotation.x = c.mayor.armR.rotation.x = -1.5; [w.hand2].forEach((q) => { q.g.visible = true; q.g.position.set(P + 0.2, 3.35, -0.9); }); kp.armR.rotation.x = -1.2; kp.setFace("smug", false, false); }
    // ---- but me
    if (is("but-me")) { at(he, O - 1.2, 3); he.setFace("neutral", false, sf > 8 && sf < 11); }
    if (is("never")) { at(he, O - 1.7, 3, 0.15); at(dot, O + 1.7, 3, -0.2); cross(he); he.setFace("smug", talk(f, W(5, 2), WE(5, 5)), false); dot.setFace(f > W(5, 4) ? "nervous" : "smile", false, false); dot.armL.rotation.set(0.35, 0, -0.1); }
    if (is("the-man", "ask-him")) { keeper(); at(he, P - 2.3, 2.2, Math.PI - 0.6); if (is("ask-him")) he.armR.rotation.x = -1.5 + Math.sin(f * 0.5) * 0.12; }
    if (is("welcome")) { keeper(); kp.setFace("happy", false, false); kp.armR.rotation.z = 2.4 + Math.sin(f * 0.45) * 0.3; }
    if (is("back", "not-to-tell")) { at(he, P, 3, Math.PI); he.setFace(is("back") ? "shocked" : "suspicious", false, is("not-to-tell") && sf > 9 && sf < 12); if (is("not-to-tell")) he.head.rotation.z = 0.18; }
    if (is("a-plan")) { at(he, O - 1.5, 3, 0.35); at(dot, O + 1.5, 3, -0.35); he.setFace("angry", false, false); cross(he); dot.setFace("nervous", false, false); }
    if (is("told-me")) { keeper(); kp.setFace("smug", talk(f, W(8, 6), W(8, 9)), false); kp.armR.rotation.set(-2.2, 0, -0.45); }
    if (is("look-around")) { const x = P + 0.6 + sf * 0.05; at(he, x, 1.8, 1.1); const s = Math.sin(f * 0.35); he.legL.rotation.x = s * 0.4; he.legR.rotation.x = -s * 0.4; he.hips.rotation.x = 0.2; he.armL.rotation.x = he.armR.rotation.x = -1.0; he.setFace("suspicious", false, false); }
    // ---- my shelf
    if (is("a-jar")) { at(he, V - 1.9, 1.6, Math.PI - 0.9); he.armR.rotation.x = he.armL.rotation.x = -1.5; const k = smooth((f - W(9, 6)) / 14); jarAt(V - 0.4 + 0.3 * (1 - k), 3.2 + (1 - k) * 0.9, 0.4 - (1 - k) * 2.0, 1.15); glow(V, 6, 5, 9, "#a8ecff"); }
    if (is("my-face")) { jarAt(V - 0.4, 3.4, 1.6, 1.25, Math.sin(f * 0.08) * 0.1); glow(V, 6, 5, 20, "#7de3ff"); }
    if (is("not-one")) { at(he, V - 0.6, 2.2, 0.1); he.setFace(f < W(10, 2) ? "nervous" : "shocked", false, false); carry(he); he.head.rotation.x = -0.12; jarAt(V - 0.6, 2.2, 3.8, 0.95); }
    if (is("forty-one", "forty-two")) { at(he, V - 1.6, 4.5, Math.PI); if (is("forty-two")) at(dot, V + 1.6, 4.5, Math.PI); glow(V, 10, 8, 60, "#9fdcff"); if (is("forty-two") && f >= PLACE) { const k = popIn(f - PLACE, 9); w.mine[41].g.scale.setScalar(0.95 * k * (1 + 0.25 * Math.max(0, 1 - (f - PLACE) / 14))); } else w.mine[41].g.scale.setScalar(0.95); }
    if (is("plan-three", "open-one")) {
      at(he, V, 2); carry(he); jarAt(V, 2.3, 3.7); he.setFace(is("plan-three") ? "angry" : f < OPEN ? "nervous" : "shocked", false, false);
      if (is("open-one") && f >= OPEN) { const t = f - OPEN; w.hand.lid.position.set(t * 0.12, 1.46 + t * 0.32 - t * t * 0.006, 0); w.hand.lid.rotation.z = -t * 0.25; w.rays.visible = true; w.rays.position.set(V, 3.4, 3.7); w.rays.scale.setScalar(Math.min(1, t / 6)); w.rays.children.forEach((m, i) => (m.scale.x = 0.8 + 0.5 * Math.sin(f * 0.3 + i * 1.7))); glow(V, 4.0, 6.5, 26, "#c4f1ff"); }
    }
    // ---- the memory: the same shop, colder, and nobody next to me
    if (mem) {
      keeper(); kp.setFace("neutral", false, blink(f, 4));
      if (is("same-shop")) { at(he, P, 3.4, Math.PI); he.head.rotation.x = 0.25; }
      if (is("all-alone")) { at(he, P, 3, Math.PI); he.setFace("sad", false, false); he.head.rotation.x = 0.12; kp.root.visible = false; }
      if (is("crying")) { at(he, P, 3, Math.PI); he.setFace("cry", false, false); he.hips.position.y = Math.abs(Math.sin(f * 0.5)) * 0.05; kp.root.visible = false; }
      if (is("i-said")) { at(he, P - 1.7, 2.4, Math.PI - 0.6); he.armR.rotation.x = -1.6; }
      if (is("one-best-friend")) { at(he, P, 3, Math.PI); he.setFace("cry", talk(f, W(13, 3), W(13, 6)), false); kp.root.visible = false; }
      if (is("please")) { kp.setFace("sad", false, false); kp.head.rotation.x = 0.12; w.hand.g.visible = false; }
    }
    // ---- Dot
    const pair = (hz = 2) => { at(he, V - 1.6, hz, 0.25); at(dot, V + 1.6, hz, -0.25); };
    const tagUp = (k: number) => dot.armL.rotation.set(-0.95 * k, 0, 0.1 * k);
    w.tag.rotation.set(0, 0, 0);
    if (is("i-looked")) { at(he, V - 1.6, 2, 0.9 * smooth((f - W(14, 1)) / 10)); he.setFace("nervous", false, false); he.armR.rotation.x = he.armL.rotation.x = -0.3; }
    if (is("dot")) { at(dot, V + 1.6, 2, 0); dot.setFace("smile", false, sf > 14 && sf < 17); dot.armR.rotation.z = 2.4 + Math.sin(f * 0.4) * 0.25; dot.armL.rotation.x = 0.6; }
    if (is("price", "tag")) { at(dot, V + 1.6, 2, 0); dot.setFace(f < W(15, 1) ? "smile" : "nervous", false, false); const k = smooth((f - W(15, 0) - 2) / 10); tagUp(k); w.tag.rotation.x = 0.95 * k + Math.sin(f * 0.18) * 0.04; w.tag.rotation.z = Math.sin(f * 0.15) * 0.08; }
    if (is("dot-said", "same-thing")) { at(dot, V + 1.6, 2, -0.1); dot.setFace("sad", talk(f, W(16, 2), W(16, 5)) || talk(f, W(17, 0), WE(17, 7)), blink(f, 3)); if (is("same-thing") && f > WE(17, 7) - 4) dot.setFace("smile", false, false); }
    if (is("get-sad")) { pair(); he.setFace("cry", false, false); he.head.rotation.x = 0.1; dot.setFace("sad", talk(f, W(16, 6), WE(16, 10)), false); dot.armR.rotation.set(0, 0, 0); dot.armL.rotation.z = -0.55; }
    if (is("thought")) { pair(1.4); he.setFace("sad", false, false); dot.setFace("sad", false, false); carry(he); jarAt(V - 1.2, 2.2, 3.1, 0.9); w.hand.blob.visible = false; w.rays.visible = true; w.rays.position.set(V + 0.0, 0, -9); w.rays.scale.setScalar(0.001); he.head.rotation.x = 0.15; glow(V, 5, 7, 8, "#c4f1ff"); w.hand.blob.visible = true; }
    if (is("long-time")) { at(he, V - 1.6, 2, 0.1); const t = f - W(18, 6); he.head.rotation.y = 0.6 * smooth(t / 8); he.setFace(t < 14 ? "sad" : "smile", false, blink(f, 2)); }
    if (is("put-back", "lid-on")) {
      if (is("put-back")) pair(); else at(he, V, 1.6); const x = is("put-back") ? V - 1.25 : V, z = is("put-back") ? 3.75 : 3.4; carry(he); jarAt(x, 2.3, z); he.setFace("smile", false, false); dot.setFace("happy", false, false);
      const k = smooth((f - LID + 8) / 10); if (is("put-back")) { w.hand.lid.visible = false; w.hand.blob.position.y = 0.72 + 1.5 * (1 - smooth((f - W(19, 2)) / 18)); } else { w.hand.lid.visible = true; w.hand.lid.position.y = 1.46 + 2.0 * (1 - k); } glow(x, 4.5, z + 4, 12, "#c4f1ff");
    } else { w.hand.lid.visible = true; w.hand.blob.position.y = 0.72; }
    if (is("lid-on")) w.hand.blob.position.y = 0.72;
    // ---- the best day ever
    if (is("after-that", "ice-cream", "best-day")) {
      const Q = O + 14.5, z = 2; at(he, Q - 2.1, z, 0.3); at(dot, Q + 1.7, z, -0.3); cones(Q - 2.1, Q + 1.7, z); w.cone1.position.x += 0.45; w.cone2.position.x -= 0.5; he.setFace(is("ice-cream") ? "happy" : "smile", false, false); dot.setFace("happy", false, false);
      if (is("best-day")) { for (const [ch, p] of [[he, 0], [dot, 1.2]] as [Char, number][]) { ch.hips.position.y = Math.abs(Math.sin(f * 0.28 + p)) * 0.6; ch.setFace("happy", false, false); } w.cone1.position.y += he.hips.position.y; w.cone2.position.y += dot.hips.position.y; dot.armL.rotation.z = -2.3; he.armL.rotation.z = -2.3; }
    }
    w.root.updateMatrixWorld(true);
    this.stickers.forEach((s) => { s.sprite.position.set(...(s as Sticker & { base: V }).base); poseSticker(s, f); });
  }
}
