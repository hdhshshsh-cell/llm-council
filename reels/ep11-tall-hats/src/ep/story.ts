// Episode 11 "Tall Hats": shot plan + per-frame direction, anchored to the recorded narration with W(line, word).
import * as THREE from "three";
import { smooth, clamp01, popIn } from "./kit";
import { World, X } from "./world";
import { S, W, WE, Rig, Shot, V, at, talk, cross, up, walk, wave } from "./rig";
import type { Char, Expr } from "./chars";

const A = X.st, T = X.two, K = X.bakery, U = X.lunch, H = X.hall;
const HOOK: V = [A, 8.0, 0];
export const SHOTS: Shot[] = [
  S(0, "hook", HOOK, 0, 24, -1.4, 0.05),
  S(W(0, 4) - 2, "important", [T, 9.4, 1], -8, 22, -6.5, 0.05),
  S(W(0, 8) - 2, "taller", [T, 6.6, 3], 0, 17, 0, 0.05),
  S(W(1, 0) - 2, "fake-it", [T, 5.6, 3], 0, 15, 0.2, 0.06),
  S(W(1, 4) - 2, "tried", [T, 4.6, 3], 0, 14, 0.3, 0.07),
  S(W(2, 0) - 2, "baker", [K, 5.8, 0], 0, 18.5, 0.2, 0.07),
  S(W(3, 0) - 2, "gus", [T, 4.4, 3], 0, 9.2, 0.5, 0.09),
  S(W(3, 10) - 2, "gus-sleeps", [T, 3.0, 2], 0, 13, 1.0, 0.07),
  S(W(4, 0) - 2, "mayor", [T, 8.6, 1], 0, 21, -5.5, 0.04),
  S(W(4, 6) - 2, "airplanes", [T, 24.5, 1], 0, 17, -1.5, 0.05),
  S(W(5, 0) - 2, "but-me", [T, 4.0, 3], 0, 10, 0.1, 0.07),
  S(W(5, 2) - 2, "smallest", [T - 0.2, 5.5, 3], 0, 6.6, 0.4, 0.07),
  S(W(6, 0) - 2, "monday", [T, 5.4, 3], 0, 12.5, 0.1, 0.06),
  S(W(7, 0) - 2, "tuesday", [T, 5.8, 3], 0, 16, 0, 0.05),
  S(W(7, 7) - 2, "wednesday", [T, 10.0, 0], 0, 29, -5, 0.05),
  S(W(8, 0) - 2, "a-plan", [T, 4.1, 3], 0, 10.4, 0.1, 0.07),
  S(W(9, 0) + 6, "cut", [T, 6.0, 3], 0, 15.5, 0, 0.06),
  S(W(9, 4) - 2, "double", [T, 9.0, 2], 0, 24, -3.5, 0.04),
  S(W(10, 0) - 2, "unimportant", [T, 4.4, 3], 0, 13, 0.2, 0.06),
  S(W(10, 7) - 2, "mud", [T, 4.0, 3], 0, 14.5, 0.8, 0.06),
  S(W(10, 14) - 2, "faster", [T, 12.0, 0], 0, 31, -8, 0.04),
  S(W(11, 0) - 2, "to-mayor", [T, 6.2, 3], 0, 17, 0.2, 0.06),
  S(W(11, 7) - 2, "on-head", [T, 6.4, 3], 0, 16, 0, 0.06),
  S(W(11, 13) - 2, "nothing", [T, 4.6, 3], 0, 10, 0.2, 0.08),
  S(W(12, 0) - 2, "stared", [T, 5.2, 2], 0, 19.5, 0.6, 0.06),
  S(W(12, 6) - 2, "what-did", [T, 5.2, 1], 0, 17.5, 0.2, 0.08),
  S(W(12, 10) - 2, "nothing-i", [T, 4.1, 4], 0, 10, 0.1, 0.07),
  S(W(13, 0) - 2, "a-kid", [T, 5.0, 1], 0, 18.5, 0.6, 0.08),
  S(W(13, 9) - 2, "milo", [T, 4.1, 1], 0, 9.4, 0.1, 0.07),
  S(W(14, 0) - 2, "alone", [U, 5.4, 0], 0, 19, 1.0, 0.06),
  S(W(14, 4) - 2, "sat", [U, 4.8, 1], 0, 14.5, 0.6, 0.06),
  S(W(15, 0) - 2, "thats-it", [T - 1.6, 4.1, 3], 4, 9.8, 0.1, 0.07),
  S(W(15, 4) - 2, "nobody-ever", [T + 1.6, 4.1, 3], -4, 9.4, 0.1, 0.08),
  S(WE(15, 11) + 4, "oh", [T, 4.2, 3], 0, 13.5, 0.2, 0.05),
  S(W(16, 0) - 2, "rule-book", [H, 6.4, -1], 0, 20.5, 0.4, 0.06),
  S(W(16, 6) - 2, "wrong", [H, 7.0, -3], 0, 18.5, 0.2, 0.07),
  S(W(17, 0) - 2, "page-one", [H - 2.4, 6.9, -3], 0, 12.5, 0, 0.05),
  S(W(17, 7) - 2, "page-two", [H, 7.4, -3], 0, 22.5, 0, 0.05),
  S(W(17, 14) + 13, "somebody", [T, 6.4, 3], 0, 16.5, 0, 0.06),
  S(W(18, 3) - 3, "falls", [T, 9.0, 0], 0, 25, -4, 0.03),
  S(W(18, 6) - 2, "sticks", [T, 7.0, 1], 0, 21, 0, 0.07),
  S(W(19, 0) - 2, "begged", [T, 5.0, 3], 0, 18.5, 0.3, 0.06),
  S(W(19, 6) - 2, "loop", HOOK, 0, 24.6, -1.4, 0.05),
];
const CUT = W(9, 2) + 4, FALL = W(18, 4), TIP = W(1, 4) + 2, SHR = W(11, 15), PUT = W(11, 8);
export class Director extends Rig {
  constructor(public w: World) {
    super(w, SHOTS, [FALL + 14, TIP + 12, SHR + 6]); const Y = "#ffd23f", R = "#ff4f6d", Wh = "#ffffff";
    this.add("MONDAY", Y, 1.7, W(6, 2), 28, [T, 9.7, 3]); this.add("TUESDAY", Y, 2.0, W(7, 1), 40, [T + 1.6, 10.8, 3]); this.add("WEDNESDAY", Y, 3.2, W(7, 8), 40, [T + 2.8, 21.4, 0]);
    this.add("CRASH", R, 1.8, TIP + 12, 16, [T, 8.6, 3]); this.add("Z z z", Wh, 1.6, W(3, 11), 24, [T + 1, 6.6, 2]); this.add("PLAN 1", Y, 1.9, W(9, 0) + 8, 22, [T + 1.6, 11.0, 3]); this.add("SNIP", R, 1.7, CUT, 14, [T + 2.0, 8.8, 4]); this.add("x2", R, 2.6, W(9, 7), 20, [T + 3.6, 16, 2]);
    this.add("PLAN 2", Y, 1.6, W(10, 0), 28, [T + 1.6, 8.9, 3]); this.add("PLAN 3", Y, 1.9, W(11, 0), 28, [T, 11.8, 3]); this.add("POP", R, 1.4, SHR + 6, 16, [T, 8.2, 3]); this.add("LAST MONDAY", Y, 1.8, W(14, 2), 26, [U, 9.4, 0]); this.add("OH", Wh, 1.3, WE(15, 11) + 8, 24, [T - 1.6, 8.3, 3]);
  }
  update(f: number, cam: THREE.PerspectiveCamera) {
    const w = this.w, c = w.cast, he = c.hero, ml = c.milo, h = w.hats, { s, l, sf } = this.begin(f, cam), nm = s.name, is = (...n: string[]) => n.includes(nm);
    const near = (x: number) => Math.abs(l[0] - x) < 60; w.mood(near(K) || near(U) || near(H) ? "room" : "day", l);
    for (const o of [w.sticks, w.beacon, w.plane, w.bench, w.pots, w.mud, w.scissors, w.stump.g, w.fallen.g, w.redHat.g]) o.visible = false;
    const grown = f >= W(17, 14) + 13; w.bench.scale.x = 1; Object.values(h).forEach((q) => { q.g.visible = true; q.g.rotation.set(0, 0, 0); });
    h.hero.set(grown ? 5 : 0.45); h.dot.set(1.3); h.mayor.set(18); h.baker.set(4.4); h.plum.set(1.7); h.milo.set(grown ? 5 : 0.4);
    const sticks = (x: number, z: number) => { w.sticks.visible = true; w.sticks.position.set(x, 0, z); };
    const bench = (x: number, z: number) => { w.bench.visible = true; w.bench.position.set(x, 0, z); };
    const sit = (q: Char, x: number, z: number, ry: number, e: Expr, y = 0.05, t = false) => { at(q, x, z, ry, e, t); q.root.position.y = y; q.legL.rotation.x = q.legR.rotation.x = -1.45; };
    const crowd = (e: Expr, z = 0) => { at(c.mayor, T - 3.7, z + 1, 0.35, e); h.mayor.set(18); at(c.plum, T + 3.6, z + 1, -0.35, e); at(c.baker, T - 1.6, z - 1.6, 0.1, e); at(c.dot, T + 1.5, z - 1.6, -0.1, e); };

    if (is("hook", "loop")) { const lp = is("loop"); at(c.mayor, A + 1.5, 2.6, -0.05, "smug", lp && talk(f, W(19, 12), W(19, 12) + 30)); sticks(A + 1.5, 2.6); at(c.baker, A + 4.6, 1.2, -0.2, "happy"); at(he, A - 1.7, 3, 0.1, lp ? "happy" : "neutral"); if (lp) { at(ml, A - 4.7, 2.4, 0.2, "happy"); h.hero.set(5); h.milo.set(5); } else { bench(A - 4.7, 1.2); w.bench.scale.x = 0.6; sit(ml, A - 4.6, 1.4, 0.5, "smile", 0.05); } }
    if (is("important")) { at(c.mayor, T, 1, 0.15, "smug"); c.mayor.armL.rotation.set(0.3, 0, -0.55); c.mayor.armR.rotation.set(0.3, 0, 0.55); }
    if (is("taller")) { ["dot", "plum", "baker"].forEach((n, i) => at(c[n], T - 3.1 + i * 3.1, 3, 0, "happy")); const k = smooth(sf / 26); h.dot.set(0.8 + k * 1.2); h.plum.set(1.2 + k * 2.2); h.baker.set(1.6 + k * 3); }
    if (is("fake-it", "tried")) { at(c.plum, T, 3, 0, f < TIP ? "smug" : "shocked"); h.plum.g.visible = false; const k = clamp01((f - TIP) / 12); w.pots.visible = true; w.pots.position.set(T, 5.35, 3); w.pots.rotation.z = Math.sin(f * 0.2) * 0.05; w.pots.children.forEach((p, i) => { p.position.set(k * (i - 2) * 1.5, 0.45 + i * 0.95 + (k ? Math.sin(k * 3.14) * 1.2 - k * (4.9 + i * 0.95) : 0), k * 1.6); p.rotation.z = k * (i - 2) * 0.9; }); if (k) c.plum.head.rotation.x = 0.15; }
    if (is("baker")) { at(c.baker, K - 2.0, 1, 0.1, "happy"); h.baker.set(4.4); c.baker.armR.rotation.z = 1.9; }
    if (is("gus")) { at(c.gus, T, 3, 0, "smile"); c.gus.armR.rotation.set(-2.6, 0, -0.1); c.gus.head.rotation.x = 0.16; }
    if (is("gus-sleeps")) { bench(T, 1.4); at(c.gus, T - 2.2, 1.6, 0, "sleepy"); c.gus.root.rotation.z = -Math.PI / 2; c.gus.root.position.set(T - 2.4, 2.5, 1.6); c.gus.hips.position.x = Math.sin(f * 0.12) * 0.05; }
    if (is("mayor")) { at(c.mayor, T, 1, 0, "smug"); wave(c.mayor, f); }
    if (is("airplanes")) { at(c.mayor, T, 1, 0, "smug"); w.beacon.visible = true; w.beacon.position.set(T, 23.8, 1); w.beacon.scale.setScalar(((f >> 3) & 1) ? 1.5 : 0.9); w.plane.visible = true; w.plane.position.set(T - 5 + sf * 0.13, 27.4 + Math.sin(sf * 0.12) * 0.4, -1); w.plane.rotation.z = 0.12; w.plane.scale.setScalar(0.75); }
    if (is("but-me")) at(he, T, 3, 0, "neutral");
    if (is("smallest")) { at(he, T, 3, 0, "sad"); h.hero.g.position.y = 1.98; }
    if (is("monday")) { at(he, T, 3, 0, sf < 18 ? "neutral" : "shocked"); h.hero.set(0.45 + smooth((f - W(6, 4)) / 26) * 2.1); }
    if (is("tuesday")) { at(he, T - 1.7, 3, 0.1, "nervous"); at(c.dot, T + 1.8, 3, -0.2, "shocked"); h.hero.set(2.6 + smooth(sf / 40) * 2.2); }
    if (is("wednesday")) { at(he, T - 3.8, 3, 0, "scream"); h.hero.set(5 + smooth(sf / 30) * 10.5); }
    if (is("a-plan")) { at(he, T, 3, 0, "angry"); cross(he); h.hero.set(15); }
    if (is("cut")) { at(he, T - 0.8, 3, 0, f < CUT ? "nervous" : "smile"); at(c.dot, T + 2.5, 3.3, -0.4, "grin"); c.dot.armL.rotation.x = -2.6; const cut = f >= CUT, o = Math.abs(Math.sin(f * 0.4)) * 0.45; h.hero.set(cut ? 1.8 : 15); w.scissors.visible = true; w.scissors.position.set(T + 1.6, 7.0, 4.0); w.scissors.rotation.z = 1.1; w.scissors.children.forEach((g, i) => (g.rotation.z = (i ? -1 : 1) * (cut ? 0.05 : o))); if (cut) { const t = f - CUT; w.stump.g.visible = true; w.stump.set(12); w.stump.g.position.set(T - 1.2 - t * 0.12, 7.1 + t * 0.03, 3); w.stump.g.rotation.z = t * 0.05; } }
    if (is("double")) { at(he, T, 3, 0, sf < 10 ? "smile" : "shocked"); h.hero.set(1.8 + popIn(f - W(9, 4) - 6, 14) * 28); }
    if (is("unimportant")) { at(he, T, 3, 0, "smug"); h.hero.set(28); he.armR.rotation.set(-2.25, 0, -0.55); }
    if (is("mud", "faster")) { w.mud.visible = true; w.mud.position.set(T, 0, 3); sit(he, T, 3, 0, is("mud") ? "neutral" : "scream", -1.05); if (is("faster")) up(he, f); h.hero.set(is("mud") ? 28 : 6 + smooth(sf / 34) * 26); }
    // ---- let somebody else be important
    if (is("to-mayor")) { at(he, T - 1.9, 3, 0.6, "happy"); at(c.mayor, T + 2.2, 3, -0.4, "grin"); h.hero.set(30); h.mayor.g.visible = false; c.mayor.armL.rotation.x = c.mayor.armR.rotation.x = -1.5; }
    if (is("on-head", "nothing")) { const nt = is("nothing"), x = nt ? T : T + 1.9; at(c.mayor, x, 3, nt ? 0 : -0.2, f < SHR ? "smug" : "shocked"); if (!nt) { at(he, T - 2.0, 3, 0.7, "happy"); h.hero.g.visible = false; he.armR.rotation.x = he.armL.rotation.x = -2.3; } h.mayor.g.visible = false; const k = clamp01((f - SHR) / 6); w.redHat.g.visible = k < 1; w.redHat.set(nt ? 16 * (1 - smooth(k)) : 16); w.redHat.g.position.set(x, 5.2 + (nt ? 0 : (1 - smooth((f - PUT) / 14)) * 4), 3); w.redHat.g.rotation.set(0, 0, 0); if (nt && k >= 1) c.mayor.armL.rotation.set(-2.6, 0, 0.1); }
    if (is("stared")) { crowd("suspicious", 1); at(he, T, 5, 0, "nervous"); h.hero.set(12); }
    if (is("what-did")) { crowd("angry", 0.6); for (const n of ["mayor", "plum", "baker", "dot"]) c[n].setFace("angry", talk(f + n.length * 2, W(12, 6), WE(12, 9))); }
    if (is("nothing-i")) { at(he, T, 4, 0, "scream", talk(f, W(12, 12), WE(12, 15))); he.armL.rotation.z = -1.2; he.armR.rotation.z = 1.2; h.hero.set(12); }
    if (is("a-kid")) { const k = smooth(sf / 16); at(c.plum, T - 3.0 - k, 2, 0.8, "shocked"); at(c.baker, T + 3.0 + k, 2, -0.8, "shocked"); at(ml, T, 0, 0, "nervous"); ml.armR.rotation.z = 2.9 * smooth((f - W(13, 6)) / 10); }
    if (is("milo")) { at(ml, T, 1, 0, f < W(13, 12) ? "nervous" : "smile"); ml.armR.rotation.z = 2.9; }
    const lunch = (withMe: boolean) => { sit(ml, U + 2.0, -0.9, -0.1, withMe ? "happy" : "sad", 0.75); ml.armL.rotation.x = ml.armR.rotation.x = -0.6; w.tray1.visible = withMe; if (!withMe) ml.head.rotation.x = 0.2; };
    if (is("alone")) lunch(false);
    if (is("sat")) { lunch(true); const k = smooth((f - W(14, 4)) / 12); sit(he, U - 2.0 - (1 - k) * 4, -0.9, 0.3 * k, "happy", 0.75 + Math.sin(k * 3.14) * 0.8); h.hero.set(0.45 + smooth((f - W(14, 7)) / 14) * 0.9); ml.root.rotation.y = -0.3; }
    if (is("thats-it")) { at(he, T - 1.6, 3, 0.35, "suspicious", talk(f, W(15, 2), WE(15, 3))); h.hero.set(12); }
    if (is("nobody-ever")) { at(ml, T + 1.6, 3, -0.3, "sad", talk(f, W(15, 7), WE(15, 11))); if (f > W(15, 9)) ml.setFace("smile", talk(f, W(15, 9), WE(15, 11))); }
    if (is("oh")) { at(he, T - 1.7, 3, 0.4, sf < 12 ? "shocked" : "sad"); at(ml, T + 1.7, 3, -0.4, "smile"); h.hero.set(12); }
    // ---- the rule
    if (is("rule-book", "wrong")) { w.page2.visible = false; [["mayor", -3.4], ["gus", 0], ["plum", 3.4]].forEach(([n, x]) => { at(c[n as string], H + (x as number), 1.6, Math.PI, "neutral"); }); h.mayor.g.visible = h.plum.g.visible = false; if (is("wrong")) { ["mayor", "gus", "plum"].forEach((n, i) => (c[n].head.rotation.z = Math.sin(f * 0.15 + i) * 0.12)); for (const n of ["mayor", "gus", "plum"]) c[n].root.position.y = -1.6; } }
    if (is("page-one")) w.page2.visible = false;
    if (is("page-two")) { w.page2.visible = f >= W(17, 12); w.page2.scale.setScalar(popIn(f - W(17, 12) + 1, 8) || 0.01); }
    if (is("somebody")) { at(he, T - 1.8, 3, 0.3, "happy"); at(ml, T + 1.8, 3, -0.3, "happy"); const k = popIn(sf - 3, 16); h.hero.set(5); h.milo.set(0.4 + k * 4.6); he.armR.rotation.z = 1.2; ml.armL.rotation.z = -1.2; }
    if (is("falls")) { at(c.mayor, T, 1, 0, f < FALL ? "smug" : "shocked"); sticks(T, 1); h.mayor.g.visible = false; const k = clamp01((f - FALL + 4) / 18); w.fallen.g.visible = true; w.fallen.set(18); w.fallen.g.position.set(T + k * 1.2, 5.25 * (1 - k * k) + 0.9 * k, 1 + k * 1.5); w.fallen.g.rotation.set(0, 0, -k * k * 1.5); }
    if (is("sticks")) { at(c.mayor, T, 1, 0, "nervous"); sticks(T, 1); h.mayor.set(0.25); at(he, T - 3.4, 2.4, 0.6, "shocked"); at(ml, T + 3.4, 2.4, -0.6, "shocked"); }
    if (is("begged")) { at(c.mayor, T, 2.4, 0, "cry"); c.mayor.root.position.y = -0.9; h.mayor.set(0.25); c.mayor.armL.rotation.set(-1.5, 0, 0.6); c.mayor.armR.rotation.set(-1.5, 0, -0.6); at(he, T - 3.0, 3, 0.6, "smug"); at(ml, T + 3.0, 3, -0.6, "smile"); }
    void walk; this.end(f);
  }
}
