// Shot plan + per-frame direction. The voice is the clock: every cut, pop and face change is anchored to a word
// start from words.json with W(line, word). One shot per phrase, hard cuts every 1-3 s, full-body medium-wides,
// every hold creeps in, impacts get a 7-frame flip-kick.
import * as THREE from "three";
import words from "./words.json";
import { smooth, makeSticker, poseSticker, Sticker, popIn, clamp01 } from "./kit";
import { World } from "./world";
import { Char, Expr, Present } from "./chars";

export const FPS = 30;
type Word = { w: string; line: number; s: number; e: number };
const WS = words as Word[];
const byLine: Word[][] = [];
for (const w of WS) (byLine[w.line] ||= []).push(w);
export const W = (l: number, i: number) => Math.round(byLine[l][i].s * FPS);
export const WE = (l: number, i: number) => Math.round(byLine[l][i].e * FPS);
export const TOTAL = Math.ceil((WS[WS.length - 1].e + 1.4) * FPS);

type V = [number, number, number];
type Shot = { a: number; name: string; look: V; yaw: number; dist: number; h: number; fov: number; push?: number; drift?: number; lookTo?: V };
// camera = look + (sin yaw, ., cos yaw) * dist, raised by h; push = fraction of dist crept in over 2 s; drift = yaw degrees over 2 s
const S = (a: number, name: string, look: V, yaw: number, dist: number, h: number, fov = 50, push = 0.06, drift = 0, lookTo?: V): Shot => ({ a, name, look, yaw, dist, h, fov, push, drift, lookTo });

// stage marks
export const HERO: V = [2.4, 0, 8], DOT: V = [7.4, 0, 8], GIFT: V = [4.9, 0, 9.4];
export const GUS: V = [-9, 0, -1.5], GUSG: V = [-6.4, 0, -0.4];
export const MAYOR: V = [9.4, 0, -1.8], MAYG: V = [6.6, 0, -0.6];
export const PLUM: V = [-7.5, 0, 7.5], PLUMG: V = [-4.9, 0, 8.6];
export const HOOKG: V = [0.6, 0, 3.2];
const up = (v: V, y: number): V => [v[0], y, v[2]];
const mid = (a: V, b: V, y: number): V => [(a[0] + b[0]) / 2, y, (a[2] + b[2]) / 2];

export const SHOTS: Shot[] = [
  S(0, "hook-gift", up(HOOKG, 2.6), 8, 9.5, 1.2, 50, 0.1),                              // a present pops open, clock at 12 behind
  S(W(0, 3) - 2, "pile-pop", [0, 3.2, -3], -4, 17, 3.5, 52, 0.08),                     // "Christmas presents open themselves"
  S(W(0, 7) - 2, "clock", [0, 22, -20], 0, 13, 0, 46, 0.05),                         // "at midnight"
  S(W(0, 10) - 2, "judge", up(GUSG, 1.6), -8, 7, 1.0, 46, 0.08),                        // "and judge what you bought"
  S(W(1, 0) - 2, "bad-score", [-2.2, 2.6, -0.8], 18, 10, 1.6, 50, 0.07),               // "One bad gift, one bad score"
  S(W(2, 0) - 2, "gus-wide", mid(GUS, GUSG, 2.7), 6, 11, 1.6, 50, 0.06),               // "Grandpa Gus bought socks again"
  S(W(2, 5) - 2, "gus-score", mid(GUS, GUSG, 2.4), -20, 9, 1.0, 48, 0.08),             // "Two out of ten"
  S(W(2, 9) - 2, "gus-yawn", up(GUSG, 2.0), 14, 7.5, 0.8, 46, 0.08),                   // "The box yawned"
  S(W(3, 0) - 2, "mayor-proud", mid(MAYOR, MAYG, 3.0), -6, 11.5, 0.4, 50, 0.06),       // "The mayor bought a golden statue of himself"
  S(W(3, 8) - 2, "mayor-zero", up(MAYG, 2.2), 16, 7.5, 0.6, 46, 0.08),                 // "Zero"
  S(W(3, 11) - 3, "mayor-hit", mid(MAYOR, MAYG, 2.6), 24, 11, 1.4, 52, 0.05),           // "The box spat it out"
  S(W(4, 0) - 2, "plum-cake", mid(PLUM, PLUMG, 2.8), 8, 11, 1.4, 50, 0.06),            // "One fruitcake got minus four"
  S(W(4, 5) - 2, "box-leaves", up(PLUMG, 2.0), 70, 12, 1.2, 50, 0.04),                 // "and its box moved out of town"
  S(W(5, 0) - 2, "crowd-scared", [0, 3.4, 0], 0, 24, 5, 52, 0.06),                     // "Everybody here is scared of midnight"
  S(W(5, 6) - 5, "except-me", up(HERO, 3.2), -14, 8.2, -0.6, 50, 0.1),                 // "Except me" (low angle hero)
  S(W(6, 0) - 2, "ten-ten", mid(HERO, GIFT, 2.8), 10, 10.5, 1.2, 50, 0.07),            // "Every gift I give gets ten out of ten"
  S(W(7, 0) - 2, "dot-doubt", mid(HERO, DOT, 2.9), -4, 13, 1.6, 50, 0.06),             // "My best friend Dot said that's impossible"
  S(W(8, 0) - 2, "dot-worst", up(DOT, 3.0), -18, 8.5, 0.8, 50, 0.08),                  // "So she made me buy the worst thing in the store"
  S(W(8, 11) - 2, "mitten", mid(HERO, DOT, 2.9), 12, 12, 1.4, 50, 0.07),               // "One used gray mitten"
  S(W(9, 0) - 2, "midnight-open", up(GIFT, 2.2), 4, 9.5, 1.0, 48, 0.08),               // "Midnight. The box opened."
  S(W(9, 4) - 2, "mitten-ten", mid(HERO, DOT, 3.6), 0, 14, 1.0, 52, 0.06),             // "Ten out of ten. Fireworks."
  S(W(10, 0) - 2, "potato", up(GIFT, 2.2), -10, 9.5, 1.0, 48, 0.08),
  S(W(10, 3) - 2, "rock", up(GIFT, 2.2), 12, 9.5, 1.0, 48, 0.08),
  S(W(10, 6) - 2, "empty", up(GIFT, 2.2), -4, 9.2, 1.0, 48, 0.08),                     // "An empty box. Ten, and it cried."
  S(W(11, 0) - 2, "dot-how", up(DOT, 3.0), -20, 8.5, 0.4, 50, 0.08),                   // "How?" Dot screamed.
  S(W(11, 3) - 2, "who-judges", mid(HERO, DOT, 2.9), 8, 12.5, 1.4, 50, 0.06),          // "Who even judges you?"
  S(W(12, 0) - 2, "last-chime", [0, 22, -20], 0, 13, 0.5, 44, 0.1),                    // "Then the clock hit its last chime"
  S(W(12, 7) - 2, "head-pop", up(HERO, 3.6), 10, 8.5, 0.4, 52, 0.08),                  // "and my head went pop"
  S(W(13, 0) - 2, "dot-stares", up(DOT, 3.2), -24, 8.5, 0.6, 50, 0.08),                // "Dot stared at the bow on my head"
  S(W(13, 8) - 2, "bow-insert", up(HERO, 4.6), -6, 7.2, 1.8, 46, 0.08),                // "The one I never take off"
  S(W(14, 0) - 2, "presents-bow", [1.8, 3.0, 2.0], 0, 18, 3.2, 52, 0.06),                // "Presents never judge their own"
  S(W(15, 0) - 2, "not-a-kid", up(HERO, 3.2), 16, 8.5, 0.6, 50, 0.08),                 // "I'm not a kid who buys presents"
  S(W(15, 7) - 2, "i-am-one", up(HERO, 3.6), -8, 7.6, 0.2, 50, 0.1),                   // "I am one."
  S(W(16, 0) - 2, "what-did-you-get", up(HERO, 3.0), 0, 9.5, 1.0, 50, 0.1),            // "So, what did you get me?" (to camera; clock behind)
];
const KICKS = [W(3, 11), W(12, 11), W(9, 8)];
export const FLASH_AT = W(12, 10);
export const shotAt = (f: number) => { let i = 0; while (i + 1 < SHOTS.length && SHOTS[i + 1].a <= f) i++; return i; };

export const camAt = (f: number) => {
  const s = SHOTS[shotAt(f)], t = (f - s.a) / 60;
  const yaw = ((s.yaw + (s.drift ?? 0) * t) * Math.PI) / 180;
  const dist = s.dist * (1 - Math.min(0.3, (s.push ?? 0.06) * t));
  const l = s.look;
  const p: V = [l[0] + Math.sin(yaw) * dist, l[1] + s.h, l[2] + Math.cos(yaw) * dist];
  let kick = 0;
  for (const kf of KICKS) { const d = f - kf; if (d >= 0 && d < 7) kick += (d % 2 ? -1 : 1) * (1 - d / 7) * 0.2; }
  return { p, l: [l[0] + kick, l[1] + kick * 0.6, l[2]] as V, fov: s.fov, roll: kick * 0.04 };
};

// ---------------- direction ----------------
const faceTo = (c: { root: THREE.Object3D }, x: number, z: number) => { c.root.rotation.y = Math.atan2(x - c.root.position.x, z - c.root.position.z); };
const place = (c: { root: THREE.Object3D }, v: V, look?: [number, number]) => { c.root.position.set(v[0], v[1], v[2]); c.root.rotation.set(0, 0, 0); if (look) faceTo(c, look[0], look[1]); };
const talking = (f: number, wins: [number, number][]) => wins.some(([a, b]) => f >= a && f < b) && ((f >> 2) & 1) === 0;
const blinkAt = (f: number, seed: number) => ((f + Math.floor(seed * 37)) % 71) < 3;
const rest = (c: Char) => { c.armL.rotation.set(0, 0, 0); c.armR.rotation.set(0, 0, 0); c.head.rotation.set(0, 0, 0); c.hips.rotation.set(0, 0, 0); c.hips.position.set(0, 0, 0); c.legL.rotation.set(0, 0, 0); c.legR.rotation.set(0, 0, 0); c.lid.rotation.set(0, 0, 0); };
const breathe = (c: Char, f: number, seed: number) => { c.hips.position.y = Math.sin(f * 0.09 + seed) * 0.03; };
const hipsOnHands = (c: Char) => { c.armL.rotation.z = -0.55; c.armR.rotation.z = 0.55; c.armL.rotation.x = 0.3; c.armR.rotation.x = 0.3; };
const armsUp = (c: Char, f: number) => { c.armL.rotation.z = -2.6 + Math.sin(f * 0.6) * 0.15; c.armR.rotation.z = 2.6 - Math.sin(f * 0.6) * 0.15; };
const crossed = (c: Char) => { c.armL.rotation.x = -1.2; c.armL.rotation.z = 0.7; c.armR.rotation.x = -1.2; c.armR.rotation.z = -0.7; };
const point = (c: Char, f: number) => { c.armR.rotation.x = -1.55 + Math.sin(f * 0.3) * 0.04; };

// open a gift at frame `at`: lid pops in 5 frames, content rises over 10
const openAt = (p: Present, f: number, at: number, e0: Expr, e1: Expr, judgeAt = 1e9, talk = false) => {
  const t = f - at;
  const open = t < 0 ? 0 : popIn(t, 6);
  const rise = t < 3 ? 0 : clamp01((t - 3) / 10);
  const e = f >= judgeAt ? e1 : e0;
  p.pose(open, smooth(rise), e, talk, false);
  // a hop on opening
  p.body.position.y = t >= 0 && t < 10 ? Math.sin((t / 10) * Math.PI) * 0.5 : 0;
  p.body.scale.set(1, 1, 1);
};
const hide = (p: { root: THREE.Object3D }) => { p.root.position.set(0, -200, 0); };

const RING: [number, number][] = [[-13, -2], [-11, -9], [-6, -12.5], [6, -12.5], [11, -9], [13, -2], [-16.5, 4], [16.5, 4], [-9.5, -15], [9.5, -15], [-15.5, -6.5], [15.5, -6.5]]; // the crowd stands behind the action, never between camera and cast

export class Director {
  stickers: Sticker[] = [];
  constructor(public w: World) {
    const R = w.root, G = w.gifts, c = w.cast;
    const add = (s: Sticker) => { this.stickers.push(s); R.add(s.sprite); };
    const Y = "#ffd23f", RED = "#ff4f6d", GRN = "#5ff0a0", WH = "#ffffff";
    add(makeSticker("3/10", Y, 1.3, 14, 36, () => w.pile[0].top().set(HOOKG[0] + 0.2, 4.6, HOOKG[2])));
    add(makeSticker("1/10", RED, 1.3, W(1, 3), 34, new THREE.Vector3(-2.6, 5.2, -0.4)));
    add(makeSticker("2/10", Y, 1.4, W(2, 5), 40, () => G.gus.top().add(new THREE.Vector3(-0.3, 1.0, 0))));
    add(makeSticker("ZZZ", WH, 1.0, W(2, 10), 30, () => G.gus.top().add(new THREE.Vector3(0.6, 0.6, 0))));
    add(makeSticker("0", RED, 1.6, W(3, 8), 30, () => G.mayor.top().add(new THREE.Vector3(0, 0.6, 0))));
    add(makeSticker("-4", RED, 1.5, W(4, 3), 34, () => G.plum.top().add(new THREE.Vector3(0, 0.6, 0))));
    add(makeSticker("BYE", WH, 1.0, W(4, 8), 30, () => G.plum.top().add(new THREE.Vector3(0, 0.4, 0))));
    add(makeSticker("10/10", GRN, 1.5, W(6, 5), 44, () => G.heroGift.top().add(new THREE.Vector3(0, 0.9, 0))));
    add(makeSticker("???", Y, 1.1, W(7, 6), 26, () => c.dot.headTop().add(new THREE.Vector3(0, 0.6, 0))));
    add(makeSticker("10/10", GRN, 1.8, W(9, 4), 40, () => G.mitten.top().add(new THREE.Vector3(0, 1.4, 0))));
    add(makeSticker("10", GRN, 1.4, W(10, 2), 18, () => G.potato.top().add(new THREE.Vector3(0, 0.8, 0))));
    add(makeSticker("10", GRN, 1.4, W(10, 5), 18, () => G.rock.top().add(new THREE.Vector3(0, 0.8, 0))));
    add(makeSticker("10", GRN, 1.4, W(10, 9), 30, () => G.empty.top().add(new THREE.Vector3(0, 0.8, 0))));
    add(makeSticker("!!!", RED, 1.0, W(11, 0), 22, () => c.dot.headTop().add(new THREE.Vector3(-1.9, -1.4, 0))));
    add(makeSticker("POP!", Y, 1.6, W(12, 11), 28, () => c.hero.headTop().add(new THREE.Vector3(0.7, -0.2, 0))));
    add(makeSticker("?", Y, 1.2, W(16, 5), 40, () => c.hero.headTop().add(new THREE.Vector3(1.6, 1.0, 0))));
  }

  update(f: number, cam: THREE.PerspectiveCamera) {
    const w = this.w, c = w.cast, G = w.gifts, si = shotAt(f), shot = SHOTS[si].name;
    Object.values(c).forEach(rest); w.extras.forEach(rest);
    const ca = camAt(f);
    cam.position.set(...ca.p); cam.fov = ca.fov; cam.up.set(0, 1, 0); cam.lookAt(...ca.l);
    cam.rotateZ(ca.roll); cam.updateProjectionMatrix();
    const camXZ: [number, number] = [ca.p[0], ca.p[2]];
    w.poseSnow(f);

    // clock: 12 in the rule montage, 11:58 -> 11:59 in the story, 12 from "Midnight."
    const storyStart = W(2, 0), mid12 = W(9, 0) - 2;
    w.clockFace.map = f < storyStart - 2 ? w.clockTexes[2] : f < W(5, 0) - 2 ? w.clockTexes[0] : f < mid12 ? w.clockTexes[1] : w.clockTexes[2];

    // ---- the pile under the tree: pops open in sequence during the rule montage
    w.pile.forEach((p, i) => {
      const at = i === 0 ? 1e9 : W(0, 4) + i * 3;
      const montage = f < storyStart - 2;
      const open = f >= W(9, 0) || (montage && f >= at);
      const e: Expr = shot === "presents-bow" ? "happy" : shot === "crowd-scared" ? "suspicious" : open ? (i % 3 === 0 ? "suspicious" : i % 3 === 1 ? "smug" : "angry") : "neutral";
      p.pose(open ? popIn(f - (montage ? at : W(9, 0)), 6) : 0, 0, e, false, blinkAt(f, i * 0.3));
      p.body.position.y = 0; p.body.rotation.set(0, 0, 0);
      if (shot === "presents-bow") { p.body.rotation.x = 0.35 * smooth((f - SHOTS[si].a) / 10); }
    });
    // the hook gift (pile[0] moved to the front)
    const hook = w.pile[0];
    hook.root.position.set(...HOOKG); hook.root.rotation.y = 0.1;
    if (f < SHOTS[1].a) { openAt(hook, f, 8, "suspicious", "angry", 14); }

    // ---- hero
    place(c.hero, HERO, [GIFT[0] + 1, GIFT[2] + 6]);
    let he: Expr = "smile", htalk: [number, number][] = [];
    const popAt = W(12, 11) - 1;
    const lidOpen = f >= popAt ? popIn(f - popAt, 7) : 0;
    c.hero.lid.rotation.x = -1.25 * lidOpen;
    w.heroGlow.visible = f >= popAt; w.beams.visible = f >= popAt;
    w.beams.rotation.y = f * 0.02; w.beams.scale.setScalar(f >= popAt ? 0.6 + 0.4 * popIn(f - popAt, 10) : 0.001);
    if (shot === "except-me") { he = "smug"; crossed(c.hero); faceTo(c.hero, camXZ[0], camXZ[1]); }
    if (shot === "ten-ten") { he = f >= W(6, 5) ? "grin" : "smug"; hipsOnHands(c.hero); }
    if (shot === "dot-doubt" || shot === "dot-worst") { he = "smug"; crossed(c.hero); }
    if (shot === "mitten") { he = "smile"; }
    if (shot === "midnight-open" || shot === "mitten-ten") { he = f >= W(9, 4) ? "grin" : "smile"; if (f >= W(9, 4)) armsUp(c.hero, f); }
    if (shot === "potato" || shot === "rock" || shot === "empty") he = "grin";
    if (shot === "dot-how" || shot === "who-judges") { he = "smug"; hipsOnHands(c.hero); }
    if (shot === "last-chime") he = "smile";
    if (shot === "head-pop") { he = f >= popAt ? "shocked" : "smile"; faceTo(c.hero, camXZ[0], camXZ[1]); }
    if (shot === "dot-stares") he = "nervous";
    if (shot === "bow-insert") { he = "nervous"; faceTo(c.hero, camXZ[0], camXZ[1]); }
    if (shot === "presents-bow") { he = "happy"; }
    if (shot === "not-a-kid") { he = "smile"; faceTo(c.hero, camXZ[0], camXZ[1]); hipsOnHands(c.hero); }
    if (shot === "i-am-one") { he = "wink"; faceTo(c.hero, camXZ[0], camXZ[1]); c.hero.armL.rotation.z = -2.5; }
    if (shot === "what-did-you-get") { he = f >= W(16, 4) ? "grin" : "smug"; faceTo(c.hero, camXZ[0], camXZ[1]); point(c.hero, f); }
    if (shot === "crowd-scared" || si < 13) place(c.hero, [60, 0, 60]); // the hero enters on "Except me"
    breathe(c.hero, f, 1);
    c.hero.setFace(he, talking(f, htalk), he !== "wink" && blinkAt(f, 0.3));
    if (f >= popAt) w.poseConfetti(f, popAt, c.hero.headTop().add(new THREE.Vector3(0, -1, 0))); else w.confetti.visible = false;
    if (shot === "what-did-you-get" || shot === "i-am-one" || shot === "not-a-kid" || shot === "dot-stares") w.confetti.visible = false;

    // ---- Dot
    if (si >= 16) {
      place(c.dot, DOT, [HERO[0] + 1, HERO[2] + 5]);
      let de: Expr = "suspicious", dt: [number, number][] = [];
      if (shot === "dot-doubt") { crossed(c.dot); de = "suspicious"; }
      if (shot === "dot-worst") { de = "smug"; faceTo(c.dot, camXZ[0], camXZ[1]); c.dot.armR.rotation.x = -1.3; c.dot.prop.add(w.gifts.mitten.contents.children[0] ?? new THREE.Group()); }
      if (shot === "mitten") { de = "smug"; c.dot.armR.rotation.x = -1.3; }
      if (shot === "midnight-open") de = "smug";
      if (shot === "mitten-ten" || shot === "potato" || shot === "rock" || shot === "empty") de = "shocked";
      if (shot === "dot-how") { de = "scream"; dt = [[W(11, 0), WE(11, 0) + 4]]; armsUp(c.dot, f); faceTo(c.dot, camXZ[0], camXZ[1]); }
      if (shot === "who-judges") { de = "angry"; dt = [[W(11, 3), WE(11, 6)]]; c.dot.armR.rotation.x = -1.5; c.dot.armR.rotation.y = 0.3; }
      if (shot === "last-chime" || shot === "head-pop") de = "shocked";
      if (shot === "dot-stares") { de = "shocked"; faceTo(c.dot, HERO[0] + 2, HERO[2] + 7); c.dot.head.rotation.x = -0.2; }
      if (si >= 30) { de = "shocked"; armsUp(c.dot, f); }
      c.dot.setFace(de, talking(f, dt), de !== "shocked" && de !== "scream" && blinkAt(f, 0.8));
      breathe(c.dot, f, 5);
    } else place(c.dot, [70, 0, 70]);
    // the mitten goes back in its box after Dot shows it
    if (shot !== "dot-worst") { const m = c.dot.prop.children[0]; if (m) G.mitten.contents.add(m); }
    c.dot.prop.children.forEach((m) => { m.position.set(0, 0, 0); m.rotation.set(0, 0, 0); });

    // ---- hero's gifts at the gift mark (one at a time)
    ["heroGift", "mitten", "potato", "rock", "empty"].forEach((k) => hide(G[k]));
    const putGift = (k: string) => { place(G[k], GIFT, [camXZ[0], camXZ[1]]); return G[k]; };
    if (shot === "ten-ten") openAt(putGift("heroGift"), f, W(6, 2), "neutral", "happy", W(6, 5));
    if (shot === "mitten") { const p = putGift("mitten"); p.pose(0, 0, "neutral", false, blinkAt(f, 0.2)); }
    if (shot === "midnight-open" || shot === "mitten-ten") openAt(putGift("mitten"), f, W(9, 2), "suspicious", "happy", W(9, 4));
    if (shot === "potato") openAt(putGift("potato"), f, SHOTS[si].a + 2, "suspicious", "happy", W(10, 2));
    if (shot === "rock") openAt(putGift("rock"), f, SHOTS[si].a + 2, "suspicious", "happy", W(10, 5));
    if (shot === "empty") openAt(putGift("empty"), f, SHOTS[si].a + 2, "suspicious", "cry", W(10, 9));
    if (shot === "dot-how" || shot === "who-judges") { const p = putGift("empty"); p.pose(1, 0, "cry", false, false); }
    if (si >= 26 && si < 30) { const p = putGift("mitten"); p.pose(1, 1, "happy", false, false); }
    w.poseFireworks(f, W(9, 8) - 4);

    // ---- Grandpa Gus and the socks
    place(c.gus, GUS, [GUSG[0] + 2, GUSG[2] + 8]);
    place(G.gus, GUSG, [GUS[0] + 4, GUS[2] + 9]);
    let ge: Expr = "smile";
    if (si >= 3 && si <= 7) {
      openAt(G.gus, f, Math.min(W(0, 9), W(2, 2)) + 2, "suspicious", f >= W(2, 9) ? "sleepy" : "angry", W(2, 5));
      if (f >= W(2, 5)) ge = "sad";
      if (f >= W(2, 9)) { ge = "sad"; c.gus.head.rotation.x = 0.15; }
      if (shot === "judge") { openAt(G.gus, f, SHOTS[3].a + 3, "neutral", "suspicious", SHOTS[3].a + 10); }
    } else G.gus.pose(0, 0, "neutral");
    c.gus.armR.rotation.x = -0.4;
    breathe(c.gus, f, 2);
    c.gus.setFace(ge, false, blinkAt(f, 0.6));
    if (si >= 13) { place(c.gus, [-6, 0, 2], [0, 14]); c.gus.setFace(si >= 30 ? "shocked" : shot === "crowd-scared" ? "nervous" : "neutral", false, false); place(G.gus, [-4.2, 0, 3.0], [0, 16]); G.gus.pose(f >= W(9, 0) ? 1 : 0, 0, si >= 30 ? "happy" : "neutral"); }

    // ---- the mayor and his golden statue
    place(c.mayor, MAYOR, [MAYG[0] - 2, MAYG[2] + 8]);
    place(G.mayor, MAYG, [MAYOR[0] - 4, MAYOR[2] + 9]);
    let me: Expr = "smug";
    hipsOnHands(c.mayor);
    const spit = W(3, 11);
    const st = w.statueFly;
    st.visible = false;
    if (si >= 8 && si <= 10) {
      openAt(G.mayor, f, W(3, 2), "suspicious", "angry", W(3, 8));
      // statue rises out of the box, then is spat at the mayor
      const g0 = new THREE.Vector3(MAYG[0], G.mayor.h + 0.4, MAYG[2]);
      st.visible = true;
      const rise = smooth(clamp01((f - W(3, 2) - 3) / 10));
      const t = clamp01((f - spit) / 9);
      const tgt = new THREE.Vector3(MAYOR[0] - 0.2, 4.0, MAYOR[2] + 0.3);
      const p = g0.clone().add(new THREE.Vector3(0, rise * 1.3, 0)).lerp(tgt, t); p.y += Math.sin(t * Math.PI) * 1.8;
      st.position.copy(p); st.rotation.set(0, -0.6, -t * 4);
      if (f >= spit + 9) { st.position.set(MAYOR[0] + 1.6, 0.4, MAYOR[2] + 1.2); st.rotation.set(0, 0.4, Math.PI / 2); }
      if (f >= W(3, 8)) me = "shocked";
      if (f >= spit + 8) { me = "shocked"; const k = popIn(f - spit - 8, 6); c.mayor.root.rotation.x = -0.55 * k; c.mayor.root.position.z -= 0.4 * k; c.mayor.armL.rotation.z = -2.4; c.mayor.armR.rotation.z = 2.4; }
      if (shot === "mayor-proud") { me = "smug"; c.mayor.armR.rotation.set(-1.4, 0, 0); }
    } else G.mayor.pose(0, 0, "neutral");
    breathe(c.mayor, f, 4);
    c.mayor.setFace(me, false, me !== "shocked" && blinkAt(f, 0.5));
    if (si >= 13) { place(c.mayor, [8.5, 0, 1.5], [0, 14]); c.mayor.root.rotation.x = 0; c.mayor.setFace(si >= 30 ? "shocked" : shot === "crowd-scared" ? "nervous" : "smug", false, false); place(G.mayor, [6.4, 0, 3.2], [0, 16]); G.mayor.pose(0, 0, si >= 30 ? "happy" : "neutral"); }

    // ---- Mrs Plum, the fruitcake and the box that moves out
    place(c.plum, si < 11 ? [-17, 0, 10] : PLUM, [PLUMG[0] + 2, PLUMG[2] + 8]);
    place(G.plum, si < 11 ? [-15, 0, 11] : PLUMG, [PLUM[0] + 4, PLUM[2] + 9]);
    w.suitcase.visible = false;
    let pe: Expr = "smile";
    if (si >= 11 && si <= 12) {
      const leave = W(4, 7);
      openAt(G.plum, f, W(4, 1) - 4, "suspicious", "angry", W(4, 3));
      if (f >= W(4, 3)) pe = "nervous";
      if (f >= leave) {
        // lid shut, suitcase out, hops away toward the west road
        const t = f - leave;
        G.plum.pose(0, 0, "angry");
        w.suitcase.visible = true;
        G.plum.root.position.set(PLUMG[0] - t * 0.14, Math.abs(Math.sin(t * 0.32)) * 0.9, PLUMG[2] - t * 0.05);
        G.plum.root.rotation.y = -Math.PI / 2 + 0.3;
        pe = "shocked"; c.plum.armR.rotation.z = 2.5 + Math.sin(f * 0.5) * 0.2;
        faceTo(c.plum, G.plum.root.position.x, G.plum.root.position.z);
      }
    } else G.plum.pose(0, 0, "neutral");
    breathe(c.plum, f, 3);
    c.plum.setFace(pe, false, blinkAt(f, 0.1));
    if (si >= 13) { place(c.plum, [-9.5, 0, 4], [0, 14]); c.plum.setFace(si >= 30 ? "shocked" : shot === "crowd-scared" ? "nervous" : "smile", false, false); hide(G.plum); }

    // ---- townsfolk around the plaza (crowd), plus a sad customer for "one bad score"
    w.extras.forEach((e, i) => {
      const s = e.root.userData.seed as number;
      const [x, z] = RING[i];
      place(e, [x, 0, z], [0, 4]);
      let ee: Expr = i % 3 === 0 ? "smile" : i % 3 === 1 ? "neutral" : "happy";
      if (f < storyStart - 2 && i % 2 === 0) ee = "nervous";
      if (shot === "crowd-scared" || (si >= 13 && si < 19)) ee = i % 2 ? "nervous" : "sad";
      if (si >= 19 && si < 30) ee = i % 2 ? "shocked" : "happy";
      if (si >= 30) { ee = "shocked"; if (i % 3 === 0) armsUp(e, f + i * 5); }
      e.setFace(ee, false, blinkAt(f, s));
      breathe(e, f, s);
    });
    // the customer next to the bad-score present (shot 4) and in the hook
    const cu = w.extras[0];
    if (si === 4) { place(cu, [-3.9, 0, 0.6], [2, 10]); cu.setFace(f >= W(1, 3) ? "sad" : "nervous", false, false); }
    if (si === 0) { place(cu, [HOOKG[0] - 2.2, 0, HOOKG[2] - 0.6], [HOOKG[0] + 2, HOOKG[2] + 8]); cu.setFace(f >= 14 ? "sad" : "smile", false, false); cu.armR.rotation.x = -0.3; }
    if (si === 4) { const p = w.pile[1]; p.pose(1, 0, f >= W(1, 3) ? "angry" : "suspicious"); }

    w.root.updateMatrixWorld(true);
    this.stickers.forEach((s) => poseSticker(s, f));
  }
}
