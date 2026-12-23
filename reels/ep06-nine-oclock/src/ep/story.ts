// Episode 6 "Nine O'Clock": shot plan + per-frame direction, anchored to the recorded narration with W(line, word).
import * as THREE from "three";
import words from "./words.json";
import { makeSticker, poseSticker, Sticker, popIn, clamp01 } from "./kit";
import { World, LOT, WALL, Tall } from "./world";
import { Char, Expr } from "./chars";

export const FPS = 30;
type Word = { w: string; line: number; s: number; e: number };
const WS = words as Word[], byLine: Word[][] = [];
for (const w of WS) (byLine[w.line] ||= []).push(w);
export const W = (l: number, i: number) => Math.round(byLine[l][i].s * FPS);
export const WE = (l: number, i: number) => Math.round(byLine[l][i].e * FPS);
export const TOTAL = Math.ceil(WS[WS.length - 1].e * FPS) + 8; // tight tail: "nobody ever opens" lands on the opening shot

type V = [number, number, number];
type Shot = { a: number; name: string; look: V; yaw: number; dist: number; h: number; fov: number; push: number };
const S = (a: number, name: string, look: V, yaw: number, dist: number, h: number, push = 0.06, fov = 50): Shot => ({ a: Math.max(0, a), name, look, yaw, dist, h, fov, push });
const X = LOT, H = LOT.hero, C = LOT.crowd, Q = LOT.side, DZ = WALL + 1.7;
const HOOK = { yaw: 52, dist: 27, h: 0.6, look: [8.6, 5.8, -0.5] as V };

export const SHOTS: Shot[] = [
  S(0, "hook", HOOK.look, HOOK.yaw, HOOK.dist, HOOK.h, 0.05),
  S(W(0, 7) - 2, "hand", [0.4, 4.6, -1.5], 38, 10.5, 1.2, 0.08),
  S(W(0, 9) - 2, "row", [-4, 6.4, 0], -48, 27, 5, 0.06),
  S(W(1, 0) - 2, "family", [X.dinner, 3.6, 0], 0, 15.5, 0.9, 0.06),
  S(W(1, 2) - 2, "waiting", [-14, 5.0, 0], -20, 21, -1.2, 0.05),
  S(W(2, 0) - 2, "used-to-it", [X.dinner, 3.6, 0.5], 6, 13.5, 0.8, 0.07),
  S(W(3, 0) - 2, "locks", [X.baker + 1.1, 3.6, -3], -6, 14.5, 0.4, 0.07),
  S(W(4, 0) - 2, "pot", [X.gus - 0.5, 3.0, -1], 0, 16, 1.6, 0.08),
  S(W(5, 0) - 2, "tv", [X.dot, 3.2, 0], 0, 18.5, 2.6, 0.06),
  S(W(6, 0) - 2, "mayor", [X.mayor, 4.6, 6], 0, 15.5, 0.2, 0.06),
  S(W(6, 5) - 2, "take-us", [X.mayor, 6.0, 6], -8, 10, 0, 0.1),
  S(W(7, 0) - 2, "never-asked", [X.mayor, 5.6, 6], 12, 11, 0.2, 0.06),
  S(W(8, 0) - 2, "my-bed", [H + 3.6, 3.2, -2], 0, 20, 1.4, 0.06),
  S(W(9, 0) - 2, "bored", [H + 4.2, 2.8, -1], 0, 9.5, 0.6, 0.06),
  S(W(9, 5) - 2, "knock-back", [H + 1.0, 3.4, DZ], 12, 10.5, 0.3, 0.07),
  S(W(10, 0) - 2, "quiet", [H + 1.7, 3.6, DZ], 0, 8.4, 0.1, 0.06),
  S(W(10, 6) - 2, "two-back", [H + 1.0, 3.5, DZ], -10, 10.5, 0.2, 0.08),
  S(W(11, 0) - 2, "i-did-three", [H + 1.4, 3.5, DZ], 14, 9.6, 0.2, 0.08),
  S(W(11, 3) - 2, "it-did-four", [0.6, 4.6, -1], 36, 13, 0.6, 0.07),
  S(W(12, 0) - 2, "both-sides", [Q, 5.0, 0], 0, 20, 0.2, 0.06),
  S(W(12, 5) - 2, "whole-year", [Q - 2.2, 3.0, 0], -6, 9.6, 0.2, 0.06),
  S(W(13, 0) - 2, "best-friend", [Q, 5.0, 0], 0, 17.5, 0.3, 0.05),
  S(W(13, 5) - 2, "no-face", [Q + 1.7, 7.6, 0], 10, 10.5, 0.2, 0.09),
  S(W(14, 0) - 2, "mayor-doors", [X.mayor + 1.5, 4.6, 6], 0, 18, 0.2, 0.06),
  S(W(14, 5) - 2, "steel", [1.9, 5.0, -1], 10, 18, 0.4, 0.08),
  S(W(15, 0) - 2, "cant-hear", [H + 1.2, 3.5, DZ], 0, 10, 0.2, 0.06),
  S(W(16, 0) - 2, "no-knock", [H + 1.0, 4.4, -2], 0, 18, 1.8, 0.05),
  S(W(17, 0) - 2, "note", [H + 0.4, 0.9, -2.2], 12, 7.6, 2.4, 0.07),
  S(W(18, 0) - 2, "note-text", [X.card, 6.0, 1], 0, 11, 0, 0.06),
  S(W(19, 0) - 2, "opens", [H - 0.7, 3.9, -3], 0, 18, 0.8, 0.07),
  S(W(20, 0) - 2, "hundreds", [C, 6.4, 6], 180, 21, 2.2, 0.04),
  S(W(20, 5) - 2, "tall", [C + 2.5, 5.0, 4], 128, 18, -2.6, 0.06),
  S(W(20, 8) - 2, "faceless", [C + 0.4, 8.5, 9], 180, 9.5, -0.6, 0.08),
  S(W(21, 0) - 2, "bends", [C + 0.3, 4.6, 1.2], 88, 17.5, 0, 0.05),
  S(W(21, 6) - 2, "holds-out", [C, 4.1, 0.9], 92, 13.5, 0.3, 0.08),
  S(W(22, 0) - 2, "soup", [C, 2.9, 1.7], 180, 5.2, 3.4, 0.08),
  S(W(23, 0) - 2, "dinner", [C, 6.2, 10], 180, 19, 1.6, 0.06),
  S(W(23, 6) - 2, "together", [C, 5.0, 1.2], 0, 19, 0.2, 0.06),
  S(W(24, 0) - 2, "go-with-them", [0, 4.8, 8], 0, 18, 0.2, 0.05),
  S(W(24, 6) - 2, "i-knock", [15.4, 4.2, -1.2], 26, 14.5, 0.6, 0.07),
  S(W(25, 0) - 2, "loop", HOOK.look, HOOK.yaw, HOOK.dist * 1.045, HOOK.h, 0.05),
];
const CLANG = W(14, 5) + 6, SWING = W(19, 2);
export const KN: number[] = [W(1, 1) + 6, W(1, 1) + 12, W(1, 1) + 18, W(10, 7) + 9, W(10, 7) + 17]; // knocks heard from inside
export const ME3 = [0, 6, 12].map((d) => W(11, 2) + d - 2), IT4 = [0, 6, 12, 18].map((d) => W(11, 5) + d - 4), BACK = [0, 7].map((d) => W(9, 7) + d);
const KICKS = [CLANG];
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
/** arm pulse for a list of knock frames: 1 at contact, 0 between */
const hit = (f: number, list: number[]) => { let k = 0; for (const a of list) { const d = Math.abs(f - a); if (d < 4) k = Math.max(k, 1 - d / 4); } return k; };

export class Director {
  stickers: Sticker[] = [];
  constructor(public w: World) {
    const Y = "#ffd23f", RED = "#ff4f6d", WH = "#ffffff", GR = "#7dffb0";
    const add = (t: string, col: string, size: number, a: number, d: number, p: V) => { const s = makeSticker(t, col, size, a, d, new THREE.Vector3(...p)); (s as Sticker & { base: V }).base = p; this.stickers.push(s); w.root.add(s.sprite); };
    add("9:00", Y, 2.2, W(0, 6) - 4, 24, [6, 16.6, 0]);
    [0, 6, 12].forEach((d, i) => add("KNOCK", WH, 1.0 + i * 0.12, W(0, 8) - 6 + d, 7, [1.8, 7.3 + i * 0.3, -1]));
    [0, 6, 12].forEach((d, i) => add("KNOCK", WH, 1.2 + i * 0.15, W(1, 1) + 6 + d, 7, [X.dinner + (i - 1) * 1.6, 7.4, -3]));
    add("MORE PEAS?", GR, 1.6, W(2, 2), 26, [X.dinner, 7.6, 0]);
    add("x11", Y, 1.6, W(3, 3), 30, [X.baker + 2.2, 7.6, -2]);
    add("BONK-PROOF", Y, 1.6, W(4, 5), 30, [X.gus - 0.4, 6.8, 0]);
    add("VOLUME 100", RED, 2.1, W(5, 5), 24, [X.dot, 8.6, 0]);
    add("THEY TAKE US", RED, 1.6, W(6, 9), 22, [X.mayor, 9.6, 6]);
    add("UHH", WH, 1.2, W(7, 2), 36, [X.mayor + 1.4, 9.2, 6]);
    [0, 1].forEach((i) => add("KNOCK", Y, 1.1, BACK[i], 7, [H - 0.4 + i, 6.7, DZ]));
    [0, 1].forEach((i) => add("KNOCK", WH, 0.95, KN[3 + i], 8, [H - 0.6 + i * 0.8, 6.8, DZ]));
    ME3.forEach((a, i) => add(`${i + 1}`, Y, 1.3, a, 6, [H - 0.2, 6.6, DZ]));
    IT4.forEach((a, i) => add(`${i + 1}`, WH, 1.6, a, 6, [2.6, 8.4, -0.5]));
    add("BEST FRIEND", Y, 1.7, W(13, 3), 24, [Q, 9.2, 1]);
    add("NEW!", GR, 1.6, W(14, 3), 24, [X.mayor + 3.2, 7.6, 7]);
    add("CLANG", WH, 2.2, CLANG, 20, [0, 9.4, 0]);
    add("...", WH, 1.6, W(16, 5), 26, [H, 7.8, -3]);
    add("SOUP", Y, 0.8, W(22, 2), 26, [C, 3.6, 3.6]);
    add("100 YEARS", Y, 2.0, W(23, 4), 26, [C, 11.6, 6]);
  }

  update(f: number, cam: THREE.PerspectiveCamera) {
    const w = this.w, c = w.cast, sh = SHOTS[shotAt(f)], shot = sh.name, ca = camAt(f), sf = f - sh.a, T = w.talls, fr = w.friend, he = c.hero;
    const is = (...n: string[]) => n.includes(shot);
    Object.values(c).forEach((ch) => { rest(ch); ch.root.scale.setScalar(1); }); T.forEach((q) => q.reset()); fr.reset();
    cam.position.set(...ca.p); cam.fov = ca.fov; cam.up.set(0, 1, 0); cam.lookAt(...ca.l); cam.rotateZ(ca.roll); cam.updateProjectionMatrix();
    // ---- light: warm rooms, blue street, and a glow that arrives with the soup
    const inside = is("family", "used-to-it", "locks", "pot", "tv", "my-bed", "bored", "knock-back", "quiet", "two-back", "i-did-three", "cant-hear", "no-knock", "note", "opens"), side = is("both-sides", "whole-year", "best-friend", "no-face"), lonely = is("cant-hear", "no-knock", "note");
    const kind = f >= W(22, 0) - 2 && f < W(24, 0) - 2;
    w.hemi.color.set(inside ? "#fff8ee" : "#a8b0ff"); w.hemi.groundColor.set(inside ? "#e6cfc4" : "#5a4a9a"); w.hemi.intensity = lonely ? 1.25 : inside ? 1.7 : side ? 1.9 : 1.75;
    w.sun.color.set(inside ? "#ffeed6" : kind ? "#ffd9a8" : "#bcc6ff"); w.sun.intensity = lonely ? 0.7 : inside ? 1.6 : 1.5;
    w.sun.target.position.set(ca.l[0], 0, ca.l[2]); const flip = sh.yaw > 100 ? -1 : 1; w.sun.position.set(ca.l[0] + 18, 44, ca.l[2] + 30 * flip);
    w.lamp.intensity = 0; const glow = (x: number, y: number, z: number, k: number, col = "#ffb45e") => { w.lamp.color.set(col); w.lamp.position.set(x, y, z); w.lamp.intensity = k; };
    // ---- set state
    w.pot.visible = true; w.gift.g.visible = w.heroBowl.g.visible = false; w.note.visible = is("note"); w.steelShow.visible = is("mayor-doors"); w.steelOut.visible = is("steel"); w.card.visible = is("note-text");
    const st = f >= W(14, 0); w.steel.forEach((m) => (m.visible = st)); w.wood.forEach((m) => (m.visible = !st)); w.door.rotation.y = is("opens") ? 1.75 * (() => { const k = clamp01((f - SWING) / 22); return k * k * (3 - 2 * k); })() : 0;
    w.rattle.forEach((d) => { d.rotation.z = 0; }); if (is("family", "used-to-it")) w.rattle[3].rotation.z = Math.sin(f * 2.4) * 0.018 * (is("family") ? hit(f, KN) : 1);
    w.locks.forEach((g, i) => g.scale.setScalar(popIn(f - W(3, 0) - i * 3, 5)));
    const tall = (q: Tall, x: number, z: number, ry: number) => { q.root.visible = true; q.root.position.set(x, 0, z); q.root.rotation.y = ry; };
    /** a visitor stooped at a street door (door plane z = -3), right hand on the wood */
    const atDoor = (q: Tall, x: number, k: number) => { tall(q, x + 0.1, 0.6, Math.PI); q.torso.rotation.x = 0.55; q.head.rotation.x = 0.25; q.armR.rotation.x = -1.35 - k * 0.3; q.armL.rotation.x = -0.35; };
    const stand = (q: Tall, x: number, z: number, ry: number, i: number) => { tall(q, x, z, ry); q.torso.rotation.z = Math.sin(f * 0.04 + i) * 0.02; };
    const pulse = (ph: number) => { const t = (f + ph) % 48; return hit(t, [4, 10, 16]); };
    /** knock on a room's door while still showing the face: stand beside it and reach across */
    const reach = (ch: Char, k: number) => { ch.armL.rotation.set(-0.55, 0, -1.15 - k * 0.35); };

    // ---- the street. The small one at the second door is the hero: the ending, hidden in the first frame
    if (is("hook", "row", "loop", "waiting")) {
      const fz = is("loop") ? f - TOTAL : f;
      for (let i = 0; i < 7; i++) { if (i === 4) continue; const x = (i - 3) * 14; const t = ((fz + i * 9) % 48 + 48) % 48; if (is("waiting")) { stand(T[i], x, 2.4, Math.PI, i); T[i].head.rotation.x = 0.35; } else atDoor(T[i], x, hit(t, [4, 10, 16])); }
      if (!is("waiting")) { at(he, 14, -0.9, Math.PI); he.armR.rotation.x = -1.6 - 0.35 * hit(((fz + 20) % 48 + 48) % 48, [4, 10, 16]); stand(fr, 21.5, 2.6, Math.PI + 0.3, 1); fr.torso.rotation.x = 0.12; }
    }
    if (is("hand")) atDoor(T[0], 0, hit(f, [0, 6, 12].map((d) => W(0, 8) - 6 + d)));
    if (is("it-did-four")) { atDoor(fr, 0, hit(f, IT4)); }
    // ---- everyone copes
    if (is("family", "used-to-it")) {
      ([[c.pa, -2.1], [c.kid, 0], [c.ma, 2.1]] as [Char, number][]).forEach(([ch, dx], i) => {
        at(ch, X.dinner + dx, 0, 0); PX(ch, ch === c.kid ? 0.85 : 0.95);
        if (is("family")) { ch.setFace(f < KN[0] ? "smile" : "shocked", false, false); if (f >= KN[0]) ch.head.rotation.y = [0.5, 0, -0.5][i]; }
        else { ch.setFace(i === 1 ? "happy" : "smile", ((f + i * 5) >> 2) % 3 === 0, false); ch.armR.rotation.x = -1.1 + Math.sin(f * 0.35 + i * 2) * 0.35; }
      });
      if (is("family")) glow(X.dinner, 8, 4, 30);
    }
    if (is("locks")) { at(c.baker, X.baker + 2.7, -1.6, -0.25); c.baker.setFace(f < W(3, 3) ? "nervous" : "smug", false, false); if (f < W(3, 3)) { c.baker.armL.rotation.set(-0.9, 0, -0.9 + Math.sin(f * 0.8) * 0.2); } else hips(c.baker); }
    if (is("pot")) { at(c.gus, X.gus + 3.4, -1.0); c.gus.root.position.y = 2.95; c.gus.root.rotation.z = Math.PI / 2; c.gus.setFace("sleepy", false, false); c.gus.hips.position.y = Math.sin(f * 0.1) * 0.05; if (hit(f, [W(4, 3), W(4, 3) + 6, W(4, 3) + 12])) c.gus.head.rotation.z = 0.05; }
    if (is("tv")) { at(c.dot, X.dot - 1.5, -0.4); at(c.bro, X.dot + 1.6, -0.4); PX(c.bro, 0.7, 1.4); PX(c.dot, 0.85, 0.6); c.dot.setFace(f < W(5, 5) ? "neutral" : "grin", false, false); c.bro.setFace("happy", false, false); up(c.bro, f); c.dot.armR.rotation.x = -1.4; glow(X.dot, 4, 3.2, 9 + 5 * Math.sin(f * 1.1), "#8fe0ff"); }
    // ---- the mayor
    if (is("mayor", "take-us", "never-asked", "mayor-doors")) {
      at(c.mayor, X.mayor, 5.2); PX(c.mayor, 1, 1.0); glow(X.mayor - 2, 7, 12, 26);
      if (is("mayor")) { c.mayor.setFace("angry", talk(f, W(6, 0), W(6, 5)), false); c.mayor.armR.rotation.z = 2.2 + Math.sin(f * 0.4) * 0.3; }
      if (is("take-us")) { c.mayor.setFace("scream", false, false); up(c.mayor, f); }
      if (is("never-asked")) { c.mayor.setFace(f < W(7, 3) ? "neutral" : "nervous", false, false); c.mayor.head.rotation.y = f < W(7, 3) ? 0 : 0.45 * Math.sin((f - W(7, 3)) * 0.18); }
      if (is("mayor-doors")) { c.mayor.setFace("grin", talk(f, W(14, 0), W(14, 5)), false); c.mayor.armR.rotation.z = 1.7; w.steelShow.position.set(X.mayor + 3.4, 0.05, 7); }
    }
    // ---- a kid, a bed, a door
    const lie = (y: number) => { at(he, H + 8.6, -1.0); he.root.position.y = y; he.root.rotation.z = Math.PI / 2; };
    w.bed.visible = is("my-bed", "bored"); w.crowdRow.visible = !is("hundreds", "tall", "faceless", "soup", "dinner");
    if (is("my-bed")) { lie(2.95); he.setFace("smile", false, blink(f, 1)); }
    if (is("bored")) { lie(2.95); he.setFace("neutral", false, sf > 16 && sf < 20); he.head.rotation.z = Math.sin(f * 0.15) * 0.06; }
    if (is("knock-back", "quiet", "two-back", "i-did-three", "cant-hear")) {
      at(he, H + 2.5, DZ, -0.25);
      if (is("knock-back")) { reach(he, hit(f, BACK)); he.setFace("smug", false, false); }
      if (is("quiet")) { he.root.rotation.y = 0; he.head.rotation.z = 0.2; he.setFace(f < W(10, 3) ? "neutral" : "suspicious", false, blink(f, 2)); }
      if (is("two-back")) { he.setFace(f < KN[3] ? "neutral" : "shocked", false, false); if (f > KN[4]) he.setFace("happy", false, false); }
      if (is("i-did-three")) { reach(he, hit(f, ME3)); he.setFace("grin", false, false); }
      if (is("cant-hear")) { he.root.position.x = H + 1.9; he.head.rotation.z = 0.28; he.setFace("sad", false, blink(f, 3)); he.armL.rotation.set(-1.2, 0, -0.5); }
    }
    if (is("no-knock")) { at(he, H + 2.6, -1.4, -0.35); he.setFace("sad", false, blink(f, 1)); he.head.rotation.x = 0.1; }
    if (is("note")) { const k = clamp01((f - W(17, 2) + 2) / 24); w.note.position.set(H + 0.1, 0.09, WALL - 0.7 + 2.9 * (1 - (1 - k) * (1 - k))); w.note.rotation.z = 0.12 * k; glow(H, 1.2, WALL + 1.2, 10 * k, "#b7c4ff"); }
    // ---- both sides of one door
    if (side) {
      const kh = hit((f - W(12, 0)) % 40, [4, 10, 16]), kf = hit((f - W(12, 0)) % 40, [22, 28, 34]);
      if (!is("no-face")) { at(he, Q - 2.35, 0, 0.3); he.armR.rotation.set(-0.3, 0, 0.5 + kh * 0.3); he.setFace(is("whole-year") ? "happy" : "smile", false, blink(f, 1)); he.head.rotation.z = -0.1; }
      tall(fr, Q + 3.1, 0, 0); fr.torso.rotation.set(0.08, 0, 0.2); fr.head.rotation.set(0.15, 0, is("no-face") ? Math.sin(f * 0.1) * 0.06 : 0.1); fr.armL.rotation.set(-0.1, 0, -0.34 - kf * 0.12);
      glow(Q - 4, 6, 5, 22);
    }
    if (is("steel")) { const k = clamp01((f - W(14, 5) + 2) / 8); w.steelOut.position.set(0, 9 * (1 - k * k), -2.6); stand(fr, 4.4, 0.6, -0.6, 0); fr.torso.rotation.x = f > CLANG ? -0.08 : 0.15; fr.head.rotation.x = 0.2; }
    // ---- it opens
    if (is("opens")) { at(he, H - 2.7, -0.2, Math.PI - 0.45); he.armR.rotation.x = -1.3 * clamp01((SWING + 14 - f) / 10); [[-1.6, -9], [1.2, -8], [3.6, -11], [-4, -12]].forEach(([dx, z], i) => stand(T[i], H + dx, z, 0, i)); glow(H, 4, WALL - 2, 26 * clamp01((f - SWING) / 20), "#9fb0ff"); }
    if (is("hundreds", "tall", "faceless", "bends", "holds-out", "soup", "dinner")) {
      const lit = is("soup", "dinner");
      T.forEach((q, i) => { const r = Math.floor(i / 7), k = i % 7; const x = (k - 3) * 4.6 + (r % 2 ? 2.3 : 0), z = 10 + r * 5.5; if (is("bends", "holds-out", "soup") && z < 12 && Math.abs(x) < 3) return; if (r === 0 && k === 3) return; stand(q, C + x, z, Math.PI, i); if (lit) { q.offer(); q.bowl.steam(f + i * 7); } q.head.rotation.x = 0.3; });
      at(he, C, -0.8, 0); he.setFace("shocked", false, false);
      const b = is("bends") ? clamp01((f - W(21, 3) + 6) / 22) : is("holds-out", "soup") ? 1 : 0, bs = b * b * (3 - 2 * b);
      tall(fr, C + (is("bends", "holds-out", "soup") ? 0.9 : 0), is("bends", "holds-out", "soup") ? 6.0 : 9.4, Math.PI); fr.head.rotation.x = 0.3; fr.torso.rotation.x = 1.0 * bs; fr.armL.rotation.set(-0.7 * bs, 0, 0); fr.armR.rotation.set(-1.35 * bs, 0, 0.0);
      if (is("bends")) { he.head.rotation.x = -0.25 * (1 - bs); he.setFace(f < W(21, 3) ? "shocked" : "nervous", false, false); }
      if (is("holds-out", "soup")) { w.gift.g.visible = true; w.gift.g.position.set(C, 2.55, 1.5); w.gift.steam(f); he.setFace("shocked", false, false); he.root.visible = !is("soup"); glow(C, 4.2, 1.5, is("soup") ? 14 : 8 * clamp01(sf / 20)); }
      if (is("dinner")) { fr.offer(); fr.bowl.steam(f); he.root.visible = true; at(he, C, 1.2, 0); glow(C, 7, 6, 90 * clamp01(sf / 18)); }
    }
    if (is("together")) {
      at(he, C - 1.7, 0.6, 0.2); he.setFace("happy", false, false); he.armL.rotation.set(-1.2, 0, 0.35); he.armR.rotation.set(-1.2, 0, -0.35); w.heroBowl.g.visible = true; w.heroBowl.g.position.set(C - 1.4, 2.2, 2.1); w.heroBowl.steam(f);
      tall(fr, C + 2.2, 0.4, -0.25); fr.torso.rotation.x = 0.45; fr.head.rotation.set(0.1, 0, 0.18 + Math.sin(f * 0.12) * 0.05); fr.armL.rotation.set(-0.7, 0, 0.1); [-6, 7].forEach((dx, i) => { stand(T[i], C + dx, -0.5, 0, i); T[i].offer(); T[i].bowl.steam(f + i * 9); }); glow(C - 1, 5, 5, 16);
    }
    // ---- and now the hero is one of them
    const step = (q: Tall, ph: number) => { const s = Math.sin(f * 0.22 + ph); q.legL.rotation.x = s * 0.35; q.legR.rotation.x = -s * 0.35; q.torso.position.y = 4.5; };
    if (is("go-with-them")) {
      const z = 6 + sf * 0.05; at(he, 0, z, 0); walk(he, f); he.armL.rotation.set(-1.2, 0, 0.35); he.armR.rotation.set(-1.2, 0, -0.35); he.setFace("happy", false, false); w.heroBowl.g.visible = true; w.heroBowl.g.position.set(0, 2.2, z + 1.5); w.heroBowl.steam(f);
      tall(fr, 3.0, z - 1.6, 0); fr.offer(); fr.bowl.steam(f); step(fr, 0); [[-3.2, -2], [-6, -5], [6.2, -5], [0, -6]].forEach(([dx, dz], i) => { tall(T[i], dx, z + dz, 0); T[i].offer(); T[i].bowl.steam(f + i * 8); step(T[i], i + 1); }); glow(0, 5, z + 4, 45);
    }
    if (is("i-knock")) { at(he, 15.6, -1.2, -2.2); he.root.rotation.y = -0.6; he.setFace("grin", false, false); reach(he, hit(f, [0, 6, 12].map((d) => W(24, 8) + d))); stand(fr, 11.0, 0.8, 0.5, 0); fr.torso.rotation.x = 0.3; glow(17, 5, 3, 22); }
    w.root.updateMatrixWorld(true);
    this.stickers.forEach((s) => { s.sprite.position.set(...(s as Sticker & { base: V }).base); poseSticker(s, f); });
  }
}
