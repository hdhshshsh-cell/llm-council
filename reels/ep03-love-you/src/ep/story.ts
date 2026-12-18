// Episode 3 "Love You": shot plan + per-frame direction. Every cut, pop and face change is anchored to a word
// start with W(line, word). Hard cuts every 1-2 s, full-body medium-wides and fast close-ups, every hold creeps in.
import * as THREE from "three";
import words from "./words.json";
import { makeSticker, poseSticker, Sticker, popIn, clamp01 } from "./kit";
import { World } from "./world";
import { Char, Expr } from "./chars";

export const FPS = 30;
type Word = { w: string; line: number; s: number; e: number };
const WS = words as Word[];
const byLine: Word[][] = [];
for (const w of WS) (byLine[w.line] ||= []).push(w);
export const W = (l: number, i: number) => Math.round(byLine[l][i].s * FPS);
export const WE = (l: number, i: number) => Math.round(byLine[l][i].e * FPS);
export const TOTAL = Math.ceil((WS[WS.length - 1].e + 1.0) * FPS);

type V = [number, number, number];
type Shot = { a: number; name: string; look: V | (() => V); yaw: number; dist: number; h: number; fov: number; push?: number };
const S = (a: number, name: string, look: V | (() => V), yaw: number, dist: number, h: number, fov = 50, push = 0.06): Shot => ({ a, name, look, yaw, dist, h, fov, push });

// stage marks: the cookie counter faces +z, customers queue behind the hero
export const COUNTER: V = [0, 0, 8], BAKER: V = [0, 0, 6.5], HERO: V = [0, 0, 10.5];
export const PLUM: V = [1.5, 0, 13.4], DOT: V = [-1.4, 0, 15.0], Q1: V = [0.9, 0, 16.8], Q2: V = [-0.5, 0, 18.6];
export const SQ: V = [0, 0, 3.5];          // the hero in the square, "by lunch"
export const BANNER: V = [0, 0, -0.8], MAYOR: V = [1.2, 0, 2.0];
export const DIS: V = [-7, 0, 12];         // the disguise corner
export const WELCOME: V = [-8, 0, -1];    // new town sign
const up = (v: V, y: number): V => [v[0], y, v[2]];
const mid = (a: V, b: V, y: number): V => [(a[0] + b[0]) / 2, y, (a[2] + b[2]) / 2];

// hero walks in at the start, and finger-guns out the door later
const heroWalkIn = (f: number): V => [-7.5 + 7.5 * clamp01(f / Math.max(1, W(1, 4) - 4)), 0, HERO[2]];
let EXIT0 = 0;
const heroExit = (f: number): V => [Math.min(7, 0.06 * Math.max(0, f - EXIT0)), 0, HERO[2]];

const ROOT_Y = 3.2;
export const SHOTS: Shot[] = [
  S(0, "walk-in", () => up(heroWalkIn(0), ROOT_Y), 62, 11, 0.8, 50, 0.08),  // You're geeked as fuck
  S(W(0, 9) - 2, "cookie-jar", [-1.0, 2.3, 8], 0, 4.6, 0.9, 46, 0.12),                 // one cookie
  S(W(1, 0) - 2, "counter-wide", mid(BAKER, HERO, 3.0), 68, 13.5, 1.4, 50, 0.07),  // You get to the counter
  S(W(1, 5) - 2, "baker-enjoy", up(BAKER, 3.4), 14, 9.6, 0.5, 50, 0.08),  // The baker hands it over: "Enjoy."
  S(W(2, 0) - 2, "and-you-say", up(HERO, 3.4), 196, 8.6, 0.4, 50, 0.08),  // And you say,
  S(W(2, 3) - 2, "love-you", up(HERO, 3.7), 180, 8.2, 0.2, 48, 0.1),  // "Love you."
  S(W(3, 0) - 2, "baker-frozen", up(BAKER, 3.8), 0, 7.6, 0.2, 48, 0.08),  // Not thanks. Not you too.
  S(W(3, 5) - 2, "love-you-loud", up(HERO, 3.6), 204, 7.8, -0.7, 48, 0.1),  // "Love you." Loud.
  S(W(3, 8) - 2, "eye-contact", mid(BAKER, HERO, 4.0), 76, 8.0, 0.0, 46, 0.08),  // Eye contact.
  S(W(4, 0) - 2, "baker-heard", up(BAKER, 3.6), -18, 8.6, 0.4, 50, 0.08),  // The baker heard it.
  S(W(4, 4) - 2, "line-heard", up(mid(PLUM, DOT, 0), 3.2), 190, 9.5, 0.9, 50, 0.08),    // The whole line heard it.
  S(W(4, 9) - 2, "plum-drop", up(PLUM, 3.0), 200, 7.6, 0.6, 50, 0.1),                  // Mrs Plum dropped her fruitcake.
  S(W(5, 0) - 2, "cant-take-back", up(HERO, 3.6), 166, 8.2, 0.4, 50, 0.08),  // You can't take it back.
  S(W(5, 5) - 2, "worse-wide", [0.5, 3.0, 12.5], 140, 16, 4.0, 50, 0.06),  // Taking it back is worse.
  S(W(6, 0) - 2, "commit", up(HERO, 3.6), 188, 8.0, 0.4, 50, 0.08),  // So you commit.
  S(W(6, 3) - 2, "kiss", up(HERO, 3.6), 200, 8.0, 0.3, 50, 0.08),  // You blow him a kiss.
  S(W(6, 8) - 2, "wink", up(HERO, 3.9), 182, 6.8, 0.1, 46, 0.1),  // You wink.
  S(W(6, 10) - 2, "finger-guns", () => up(heroExit(EXIT0 + 20), 3.0), 120, 11.5, 0.8, 50, 0.04),  // You finger gun your way out the door
  S(W(7, 0) - 2, "why", () => up(heroExit(W(7, 0)), 3.6), 172, 8.0, -0.5, 48, 0.1),  // Why the fuck did you do finger guns?
  S(W(8, 0) - 2, "dot-in-line", up(DOT, 3.6), 194, 7.0, 0.4, 50, 0.1),                 // Dot was in line.
  S(W(8, 4) - 2, "group-chat", [DOT[0] + 0.5, 3.4, DOT[2] - 1.2], 180, 3.4, 0.2, 44, 0.12), // Dot has a group chat.
  S(W(9, 0) - 2, "town-knows", [0, 2.6, 6], 0, 21, 6.5, 52, 0.06),                     // By lunch, the whole town knows.
  S(W(9, 6) - 2, "holiday", [0.6, 5.2, -0.8], 0, 19, 0.2, 50, 0.04),  // The mayor made it a holiday.
  S(W(10, 0) - 2, "one-move", up(SQ, 3.8), 0, 7.4, 0.2, 46, 0.1),  // There's only one move left.
  S(W(10, 5) - 2, "disappear", up(SQ, 3.0), 0, 12.5, 0.8, 50, 0.04),                   // You disappear.
  S(W(11, 0) - 2, "mustache", up(DIS, 4.0), 0, 6.2, 0.1, 44, 0.1),  // Fake mustache.
  S(W(11, 2) - 2, "hat", up(DIS, 4.1), 10, 6.8, 0.2, 46, 0.1),  // New hat.
  S(W(11, 4) - 2, "name-tag", [DIS[0] + 0.45, 3.0, DIS[2]], -8, 5.2, 0.3, 44, 0.1),  // New name.
  S(W(11, 6) - 2, "kevin", up(DIS, 3.2), -8, 8.6, 0.6, 50, 0.08),                      // You're Kevin now.
  S(W(12, 0) - 2, "no-cookies", up(DIS, 3.4), 14, 7.6, 0.4, 50, 0.1),                  // Kevin doesn't eat cookies.
  S(W(12, 4) - 2, "never-loved", up(DIS, 3.9), -4, 7.2, -0.6, 46, 0.1),  // Kevin has never loved anybody.
  S(W(13, 0) - 2, "new-town", [WELCOME[0] + 0.6, 3.2, WELCOME[2] + 1], 10, 14, 1.0, 50, 0.05),  // Day one. New town.
  S(W(13, 4) - 2, "counter2", mid(BAKER, HERO, 3.0), -68, 13.5, 1.4, 50, 0.07),  // Kevin just wants one cookie.
  S(W(14, 0) - 2, "new-baker", up(BAKER, 3.7), -6, 8.0, 0.3, 46, 0.08),  // New baker.
  S(W(14, 2) - 2, "enjoy2", up(BAKER, 3.4), 16, 9.6, 0.5, 50, 0.08),  // He hands it over: "Enjoy."
  S(W(15, 0) - 2, "dont", up(HERO, 3.8), 186, 7.2, 0.1, 46, 0.1),  // Don't.
  S(W(15, 1) - 2, "dont-you", up(HERO, 4.0), 174, 6.0, 0.0, 44, 0.12),  // Don't you fucking do it.
  S(W(16, 0) - 2, "love-you-2", up(HERO, 3.6), 180, 7.8, -0.4, 48, 0.1),  // "Love you."
  S(W(17, 0) - 2, "mustache-off", up(BAKER, 3.9), 0, 7.4, 0.1, 44, 0.1),  // The baker pulls off his fake mustache.
  S(W(17, 7) - 2, "same-baker", mid(BAKER, HERO, 3.2), 90, 13, 0.6, 48, 0.08),  // It's the same baker.
  S(W(18, 0) - 2, "love-you-too", up(BAKER, 3.7), -12, 8.0, 0.2, 46, 0.08),  // "Love you too," he says.
  S(W(18, 5) - 2, "plum-drops", up(PLUM, 3.0), 200, 7.6, 0.6, 50, 0.1),                // And Mrs Plum drops her fruitcake.
];
EXIT0 = W(6, 10) - 2;
const KICKS = [W(2, 3), W(16, 0), W(17, 7)];
export const FLASH_AT = -100;
export const shotAt = (f: number) => { let i = 0; while (i + 1 < SHOTS.length && SHOTS[i + 1].a <= f) i++; return i; };
const shotIdx = (n: string) => SHOTS.findIndex((s) => s.name === n);

export const camAt = (f: number) => {
  const s = SHOTS[shotAt(f)], t = (f - s.a) / 60;
  const yaw = (s.yaw * Math.PI) / 180;
  const dist = s.dist * (1 - Math.min(0.3, (s.push ?? 0.06) * t));
  const l = typeof s.look === "function" ? s.look() : s.look;
  if (s.name === "walk-in") { const h = heroWalkIn(f); l[0] = h[0]; }
  if (s.name === "finger-guns" || s.name === "why") { const h = heroExit(f); l[0] = h[0]; }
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
const walk = (c: Char, f: number, speed = 0.35) => { const s = Math.sin(f * speed); c.legL.rotation.x = s * 0.5; c.legR.rotation.x = -s * 0.5; c.armL.rotation.x = -s * 0.4; c.armR.rotation.x = s * 0.4; c.hips.position.y = Math.abs(Math.cos(f * speed)) * 0.08; };
const point = (c: Char) => { c.armR.rotation.x = -1.5; };

const RING: [number, number][] = [[-13, -2], [-11, -9], [-6, -12.5], [6, -12.5], [11, -9], [13, -2], [-16.5, 4], [16.5, 4], [-9.5, -15], [9.5, -15], [-12, 9], [12, 9]];
const TOWN: [number, number][] = [[-7, 8], [7, 8], [-9, 2], [9, 2], [-5, -2.5], [6, -3], [-3, 12], [4, 13], [-10, -6], [10, -6], [-11, 5], [11, 5]];

export class Director {
  stickers: Sticker[] = [];
  constructor(public w: World) {
    const R = w.root, c = w.cast;
    const add = (s: Sticker) => { this.stickers.push(s); R.add(s.sprite); };
    const Y = "#ffd23f", RED = "#ff4f6d", WH = "#ffffff", PK = "#ff8fb1";
    const ht = (ch: Char, x: number, y: number) => () => ch.headTop().add(new THREE.Vector3(x, y, 0));
    add(makeSticker("ZZZ", WH, 0.8, 10, 40, ht(c.hero, 0.9, 0.2)));
    add(makeSticker("<3", PK, 1.2, W(2, 3), 26, ht(c.hero, 1.1, -0.2)));
    add(makeSticker("?!", RED, 1.1, W(3, 0) + 4, 24, ht(c.baker, -1.1, 0.4)));
    add(makeSticker("THUD", Y, 1.1, W(4, 11) + 4, 28, () => new THREE.Vector3(PLUM[0] - 0.6, 1.4, PLUM[2] - 1.3)));
    add(makeSticker("MWAH", PK, 1.2, W(6, 6), 26, ht(c.hero, -1.1, -0.6)));
    add(makeSticker("PEW PEW", Y, 1.2, W(6, 12), 34, ht(c.hero, 0, 0.4)));
    add(makeSticker("WHY?!", RED, 1.2, W(7, 3), 28, ht(c.hero, 0, 0.5)));
    add(makeSticker("POOF", WH, 1.6, W(10, 6), 30, () => new THREE.Vector3(SQ[0] + 3, 3.4, SQ[2])));
    add(makeSticker("NOPE", RED, 1.1, W(12, 2), 28, ht(c.hero, 1.1, -0.3)));
    add(makeSticker("DON'T", RED, 1.0, W(15, 0), 24, ht(c.hero, 1.0, -0.5)));
    add(makeSticker("<3", PK, 1.3, W(16, 0), 28, ht(c.hero, 1.1, -0.2)));
    add(makeSticker("RIIIP", Y, 1.0, W(17, 2) + 3, 26, ht(c.baker, 0.9, 0.2)));
    add(makeSticker("<3", PK, 1.3, W(18, 0), 30, ht(c.baker, -1.1, -0.2)));
    add(makeSticker("THUD", Y, 1.1, W(18, 8) + 4, 30, () => new THREE.Vector3(PLUM[0] - 0.6, 1.4, PLUM[2] - 1.3)));
  }

  update(f: number, cam: THREE.PerspectiveCamera) {
    const w = this.w, c = w.cast, si = shotAt(f), shot = SHOTS[si].name;
    const after = (n: string) => si >= shotIdx(n);
    Object.values(c).forEach(rest); w.extras.forEach(rest);
    const ca = camAt(f);
    cam.position.set(...ca.p); cam.fov = ca.fov; cam.up.set(0, 1, 0); cam.lookAt(...ca.l);
    cam.rotateZ(ca.roll); cam.updateProjectionMatrix();
    const camXZ: [number, number] = [ca.p[0], ca.p[2]];
    w.poseSnow(f);
    w.clockFace.map = w.clockTexes[1];
    // props from earlier episodes we do not use here
    w.heroGlow.visible = false; w.beams.visible = false; w.confetti.visible = false; w.poseFireworks(f, -1000);
    w.pile.forEach((p) => { p.pose(0, 0, "sleepy", false, false); p.body.position.y = 0; });
    Object.values(w.snow2).forEach(hide); w.genSnow.forEach(hide);
    hide({ root: w.statueG }); hide({ root: w.stall }); w.carrotProp.visible = false; w.scarfProp.visible = false;
    Object.values(w.gifts).forEach((g) => hide(g));

    // the new town is a bright morning
    const day = after("new-town");
    (w.skyU.top.value as THREE.Color).set(day ? "#6fc6ff" : "#7d6ff0");
    (w.skyU.hor.value as THREE.Color).set(day ? "#ffe6f2" : "#ffc2dc");
    w.moon.visible = !day;
    w.archOld.visible = !day; w.archNew.visible = day;

    // ---- set dressing
    place({ root: w.counter }, COUNTER); if (si >= shotIdx("town-knows") && si < shotIdx("new-town")) hide({ root: w.counter });
    place({ root: w.banner }, BANNER); w.banner.visible = si >= shotIdx("holiday") && si < shotIdx("new-town");
    place({ root: w.welcome }, WELCOME, [WELCOME[0], WELCOME[2] + 10]); w.welcome.visible = day;
    w.cookie.visible = false; w.phone.visible = false;

    // ---- the baker
    const B = c.baker;
    place(B, BAKER, [BAKER[0], BAKER[2] + 10]);
    let be: Expr = "smile", bt: [number, number][] = [];
    const handOver = (a: number) => {
      const k = clamp01((f - a) / 6); B.armR.rotation.x = -1.4 * k;
      w.cookie.visible = true; B.root.updateMatrixWorld(true);
      w.cookie.position.copy(B.armR.localToWorld(new THREE.Vector3(0, -1.75, 0.35))); w.cookie.rotation.set(0, 0, 0);
    };
    if (shot === "baker-enjoy" || shot === "counter-wide") { handOver(W(1, 6)); bt = [[W(1, 12), WE(1, 12) + 4]]; be = "happy"; }
    if (si >= shotIdx("and-you-say") && si < shotIdx("baker-frozen")) { handOver(-100); }
    if (si >= shotIdx("baker-frozen") && si < shotIdx("new-town")) { be = "shocked"; B.armR.rotation.x = -1.4; w.cookie.visible = si <= shotIdx("eye-contact"); if (w.cookie.visible) handOver(-100); }
    if (shot === "eye-contact") be = "suspicious";
    if (shot === "kiss" || shot === "wink" || shot === "finger-guns") be = "nervous";
    // the new town: same baker, fake mustache and glasses
    w.bakerMus.visible = day;
    w.bakerMus.position.set(0, 1.8 * 0.36, 1.7 / 2 + 0.06); w.bakerMus.rotation.set(0, 0, 0);
    if (day) {
      be = "smile";
      if (shot === "enjoy2" || shot === "counter2") { handOver(W(14, 4)); bt = [[W(14, 8), WE(14, 8) + 4]]; be = "happy"; }
      if (si >= shotIdx("dont") && si < shotIdx("mustache-off")) { handOver(-100); be = shot === "love-you-2" ? "shocked" : "happy"; }
      const rip = W(17, 2);
      if (f >= rip) {
        const k = popIn(f - rip, 8);
        B.armL.rotation.x = -2.2 * clamp01((f - rip + 4) / 4); B.armL.rotation.z = -0.4;
        w.bakerMus.position.x -= 1.4 * k; w.bakerMus.position.y -= 0.5 * k; w.bakerMus.rotation.z = 0.9 * k;
        if (f > rip + 14) w.bakerMus.visible = false;
        be = f > rip + 6 ? "grin" : "shocked";
      }
      if (shot === "love-you-too") { be = "happy"; bt = [[W(18, 0), WE(18, 4)]]; B.head.rotation.z = 0.12; }
      if (shot === "plum-drops") be = "happy";
    }
    B.setFace(be, talking(f, bt), blinkAt(f, 0.3) && be !== "shocked");
    const offSet = si >= shotIdx("town-knows") && si < shotIdx("new-town");
    if (offSet) { hide(B); w.cookie.visible = false; }
    breathe(B, f, 7);

    // ---- the hero ("you")
    const Hh = c.hero;
    let he: Expr = "sleepy";
    let ht: [number, number][] = [];
    place(Hh, HERO, [HERO[0], HERO[2] - 10]);
    if (shot === "walk-in") { place(Hh, heroWalkIn(f), [20, HERO[2]]); walk(Hh, f, 0.28); Hh.head.rotation.z = Math.sin(f * 0.07) * 0.12; }
    if (shot === "cookie-jar") hide(Hh);
    if (shot === "counter-wide") { Hh.head.rotation.z = 0.1; }
    if (shot === "love-you") { he = "happy"; ht = [[W(2, 3), WE(2, 4)]]; }
    if (shot === "and-you-say") { he = "sleepy"; Hh.head.rotation.z = -0.1; }
    if (shot === "love-you-loud") { he = "grin"; ht = [[W(3, 5), WE(3, 6)]]; Hh.armL.rotation.z = -0.5; Hh.armR.rotation.z = 0.5; }
    if (shot === "eye-contact") { he = "smug"; Hh.root.position.z -= 0.6; }
    if (si >= shotIdx("baker-heard") && si <= shotIdx("cant-take-back")) he = "nervous";
    if (shot === "worse-wide") he = "nervous";
    if (shot === "commit") { he = "smug"; Hh.head.rotation.x = 0.15 * Math.abs(Math.sin(f * 0.35)); }
    if (shot === "kiss") {
      he = "smug"; const t0 = W(6, 4), k = clamp01((f - t0) / 5), k2 = clamp01((f - W(6, 6)) / 5);
      Hh.armR.rotation.x = -2.7 * k * (1 - k2) - 1.6 * k2; Hh.armR.rotation.z = -0.3 * k * (1 - k2);
    }
    if (shot === "wink") he = "wink";
    if (shot === "finger-guns" || shot === "why") {
      place(Hh, heroExit(f), [HERO[0], HERO[2] - 10]);
      he = "smug";
      const rec = ((f >> 2) & 1) ? 0.25 : 0;
      Hh.armL.rotation.x = -1.55 + rec; Hh.armR.rotation.x = -1.55 + rec;
      const s = Math.sin(f * 0.4); Hh.legL.rotation.x = s * 0.4; Hh.legR.rotation.x = -s * 0.4; Hh.hips.position.y = Math.abs(Math.cos(f * 0.4)) * 0.08;
      if (shot === "why") { he = "wink"; }
    }
    if (si >= shotIdx("dot-in-line") && si < shotIdx("town-knows")) hide(Hh);
    if (shot === "town-knows") { place(Hh, SQ, [0, 20]); he = "nervous"; Hh.armL.rotation.z = -0.3; Hh.armR.rotation.z = 0.3; }
    if (shot === "holiday") hide(Hh);
    if (shot === "one-move") { place(Hh, SQ, [camXZ[0], camXZ[1]]); he = "angry"; }
    if (shot === "disappear") {
      const t0 = W(10, 6), k = clamp01((f - t0 + 3) / 6);
      place(Hh, [SQ[0] + 9 * k, 0, SQ[2]], [SQ[0] + 20, SQ[2]]); walk(Hh, f, 0.9); he = "angry";
      if (k >= 1) hide(Hh);
    }
    // the disguise
    const dis = si >= shotIdx("mustache");
    w.heroMus.visible = dis; w.heroHat.visible = si >= shotIdx("hat") || (shot === "mustache" ? false : dis); w.heroTag.visible = si >= shotIdx("name-tag");
    if (shot === "mustache") { w.heroHat.visible = false; w.heroTag.visible = false; const k = popIn(f - W(11, 0), 6); w.heroMus.scale.setScalar(Math.max(0.01, k)); } else w.heroMus.scale.setScalar(1);
    if (shot === "hat") { const k = popIn(f - W(11, 2), 6); w.heroHat.position.y = 0.4 + 2.5 * (1 - k); } else w.heroHat.position.y = 0.4;
    if (shot === "name-tag") { const k = popIn(f - W(11, 4), 6); w.heroTag.scale.setScalar(Math.max(0.01, k)); } else w.heroTag.scale.setScalar(1);
    w.heroBow.visible = !w.heroHat.visible;
    if (si >= shotIdx("mustache") && si < shotIdx("new-town")) {
      place(Hh, DIS, [camXZ[0], camXZ[1]]);
      he = shot === "kevin" ? "smug" : shot === "no-cookies" ? "angry" : shot === "never-loved" ? "neutral" : "smug";
      if (shot === "kevin") hipsOnHands(Hh);
      if (shot === "no-cookies") crossed(Hh);
    }
    if (shot === "new-town") {
      const t = f - SHOTS[si].a; place(Hh, [WELCOME[0] - 1.6 + t * 0.07, 0, WELCOME[2] + 2.8], [WELCOME[0] + 10, WELCOME[2] + 2.5]); walk(Hh, f, 0.3); he = "smug";
    }
    if (shot === "counter2") he = "smug";
    if (shot === "dont") he = "nervous";
    if (shot === "dont-you") { he = "nervous"; Hh.head.rotation.z = Math.sin(f * 1.7) * 0.05; }
    if (shot === "love-you-2") { he = "happy"; ht = [[W(16, 0), WE(16, 1)]]; }
    if (shot === "mustache-off") he = "shocked";
    if (shot === "same-baker") he = "shocked";
    if (shot === "love-you-too" || shot === "plum-drops") he = "shocked";
    Hh.setFace(he, talking(f, ht), he !== "sleepy" && he !== "wink" && blinkAt(f, 0.5));
    if (shot !== "walk-in" && shot !== "finger-guns" && shot !== "why" && shot !== "disappear" && shot !== "new-town") breathe(Hh, f, 1);

    // ---- the line: Mrs Plum (fruitcake), Dot (group chat) and two more
    const P = c.plum, D = c.dot, q1 = w.extras[0], q2 = w.extras[1];
    const inLine = (si <= shotIdx("dot-in-line") + 1) || (shot === "plum-drops");
    place(P, PLUM, [PLUM[0] - 0.3, PLUM[2] - 10]); place(D, DOT, [DOT[0] + 0.3, DOT[2] - 10]);
    place(q1, Q1, [Q1[0], Q1[2] - 10]); place(q2, Q2, [Q2[0], Q2[2] - 10]);
    if (!inLine) { hide(P); hide(D); hide(q1); hide(q2); }
    if (day && shot !== "plum-drops") { hide(P); hide(D); hide(q1); hide(q2); }
    if (day) { hide(D); hide(q1); hide(q2); }
    // Plum holds the fruitcake, then drops it on "dropped" / "drops"
    const cake = w.cakeFly; cake.visible = inLine && (!day || shot === "plum-drops");
    const drop = day ? W(18, 8) : W(4, 11);
    P.armL.rotation.x = -1.0; P.armR.rotation.x = -1.0;
    const hold = new THREE.Vector3(PLUM[0], 2.6, PLUM[2] - 1.15);
    if (f < drop || (!day && si > shotIdx("plum-drop") && false)) cake.position.copy(hold);
    else { const t = f - drop; cake.position.set(hold.x, Math.max(0.35, hold.y - 0.012 * t * t * 3), hold.z - 0.25); cake.rotation.set(0, 0, Math.min(1.2, t * 0.15)); }
    if (!day && si > shotIdx("plum-drop")) { cake.position.set(hold.x, 0.35, hold.z - 0.25); cake.rotation.set(0, 0, 1.2); P.armL.rotation.x = -0.4; P.armR.rotation.x = -0.4; }
    let pe: Expr = "smile";
    if (si >= shotIdx("love-you") && !day) pe = "shocked";
    if (shot === "line-heard") pe = "shocked";
    if (day && f >= W(18, 0)) pe = "shocked";
    if (shot === "plum-drop" || shot === "plum-drops") { pe = "shocked"; P.head.rotation.x = -0.08; }
    P.setFace(pe, false, false); breathe(P, f, 3);
    let de: Expr = si >= shotIdx("love-you") ? "shocked" : "smile";
    if (shot === "dot-in-line" || shot === "group-chat") de = "grin";
    if (shot === "group-chat") {
      D.armR.rotation.x = -1.35; D.armR.rotation.z = 0.25;
      w.phone.visible = true; w.phone.position.set(DOT[0] + 0.5, 3.35, DOT[2] - 1.35); w.phone.rotation.set(-0.12, Math.PI, 0.06);
    }
    D.setFace(de, false, blinkAt(f, 0.8) && de !== "shocked"); breathe(D, f, 5);
    q1.setFace(si >= shotIdx("love-you") ? "shocked" : "neutral", false, false); q2.setFace(si >= shotIdx("love-you") ? "nervous" : "smile", false, false);

    // ---- the mayor's holiday
    const M = c.mayor;
    if (shot === "holiday") { place(M, MAYOR, [MAYOR[0] - 2, MAYOR[2] + 10]); M.setFace("happy", talking(f, [[W(9, 6), WE(9, 11)]]), false); armsUp(M, f); M.hips.position.y = Math.abs(Math.sin(f * 0.3)) * 0.2; }
    else hide(M);
    hide(c.gus);

    // ---- the rest of the town: in the background, then all staring at the hero by lunch
    w.extras.forEach((e, i) => {
      if (i < 2) return;
      const s = e.root.userData.seed as number;
      let ee: Expr = i % 3 === 0 ? "smile" : i % 3 === 1 ? "happy" : "grin";
      if (shot === "town-knows" || shot === "holiday") {
        const [x, z] = TOWN[i]; place(e, [x, 0, z], [SQ[0], SQ[2]]);
        ee = i % 2 ? "shocked" : "grin";
        if (shot === "town-knows") point(e); else { armsUp(e, f + i * 5); if (z > 4) e.root.position.z = z - 9; if (Math.abs(x) < 5.5) hide(e); }
      } else place(e, [RING[i][0], 0, RING[i][1]], [0, 8]);
      if (day) hide(e);
      e.setFace(ee, false, blinkAt(f, s)); breathe(e, f, s);
    });

    // keep the lens clear: anyone between the camera and the subject, or right against the lens, steps out
    const lx = ca.l[0] - ca.p[0], lz = ca.l[2] - ca.p[2], ld = Math.hypot(lx, lz) || 1;
    for (const o of [...Object.values(c), ...w.extras] as Ob[]) {
      if (o.root.position.y < -100) continue;
      const ox = o.root.position.x - ca.p[0], oz = o.root.position.z - ca.p[2];
      const t = (ox * lx + oz * lz) / ld, perp = Math.abs(ox * lz - oz * lx) / ld;
      if (Math.hypot(ox, oz) < 3.2 || (t > 0 && t < ld - Math.max(1.8, ld * 0.35) && perp < 2.4)) hide(o);
    }
    if (c.baker.root.position.y < -100) w.cookie.visible = false;
    if (c.plum.root.position.y < -100) w.cakeFly.visible = false;
    w.root.updateMatrixWorld(true);
    this.stickers.forEach((s) => poseSticker(s, f));
  }
}
