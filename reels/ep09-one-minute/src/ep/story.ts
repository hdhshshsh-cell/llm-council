// Episode 9 "One Minute": shot plan + per-frame direction, anchored to the recorded narration with W(line, word).
import * as THREE from "three";
import { smooth, clamp01, popIn } from "./kit";
import { World, X } from "./world";
import { S, W, WE, TOTAL, Rig, Shot, V, at, talk, cross, up, carry, walk, wave } from "./rig";
import type { Char, Expr } from "./chars";

const D = X.day, BK = X.baker, G = X.gus, B = X.bed, H = X.hall, C = X.closet, N = X.night, T = X.store;
const HOOK: V = [D, 5.3, 1];
export const SHOTS: Shot[] = [
  S(0, "hook", HOOK, 0, 19.5, 0.4, 0.05),
  S(W(0, 5) - 2, "trio", [D, 3.6, 3], 0, 13.5, 0.4, 0.08),
  S(W(1, 0) - 2, "nobody", [D, 3.6, 3], 8, 12, 0.3, 0.07),
  S(W(2, 0) - 2, "cat", [BK, 5.0, 1], 0, 14.5, 0.4, 0.07),
  S(W(2, 9) - 2, "two-stars", [BK, 6.2, 0], 0, 16, 0.2, 0.08),
  S(W(3, 0) - 2, "gus-dog", [G, 3.6, 3], 0, 13, 0.4, 0.05),
  S(W(3, 5) - 2, "whole-minute", [G, 3.4, 3], -14, 11, 0.4, 0.08),
  S(W(3, 14) - 3, "ball", [G + 1.4, 2.6, 3], 0, 8.2, 0.2, 0.08),
  S(W(4, 0) - 2, "parrot", [G, 4.6, 3], 0, 15, 0.3, 0.05),
  S(W(4, 4) - 2, "secrets", [G + 0.5, 5.0, 3], -5, 11.8, 0.1, 0.07),
  S(W(4, 7) - 2, "no-parrot", [G, 4.0, 3], 0, 12.5, 0.2, 0.06),
  S(W(5, 0) - 2, "but-me", [D, 3.9, 3], 0, 9.4, 0.1, 0.07),
  S(W(5, 2) - 2, "soup", [D, 3.3, 4.6], 0, 7.2, 0.4, 0.08),
  S(W(6, 0) - 2, "midnight", [B - 0.9, 6.0, -3], 0, 21, 1.0, 0.07),
  S(W(6, 4) - 2, "swam-up", [B + 1.6, 3.9, -4.8], 0, 7.2, 0.2, 0.09),
  S(W(6, 14) - 3, "behind-you", [B + 1.4, 4.0, 1], 0, 9.4, 0.1, 0.1),
  S(W(7, 0) - 2, "turned", [B + 1.2, 4.6, 0], 6, 15, 0.6, 0.05),
  S(W(7, 3) - 2, "nobody-there", [B, 6.6, -6], 0, 18, 0.2, 0.07),
  S(W(8, 0) - 2, "a-plan", [B + 1.4, 3.9, 2], 0, 10.4, 0.1, 0.07),
  S(W(9, 0) + 6, "lock", [H, 4.8, -3], 0, 16.5, 0.4, 0.07),
  S(W(9, 5) - 2, "inside", [H, 3.4, 3], 0, 8.4, 0.3, 0.09),
  S(W(10, 0) - 2, "closet", [C, 4.8, 0], 0, 15, 0.2, 0.09),
  S(W(10, 6) - 2, "here-too", [C, 3.9, 1.6], 0, 8.8, 0.2, 0.09),
  S(W(11, 0) - 2, "run", [N, 3.9, 6], 0, 12.5, 0.2, 0.08),
  S(W(11, 8) - 2, "across-town", [N, 5.0, 4], 0, 18, 0.6, 0.0),
  S(W(12, 0) - 2, "faster", [N, 4.2, 4], 24, 13, 0.4, 0.04),
  S(W(13, 0) - 2, "ten-seconds", [N + 1.2, 5.2, 3], 0, 16.5, 0.4, 0.07),
  S(W(13, 5) - 2, "who-is-he", [N, 3.8, 4], 0, 8.6, 0.2, 0.08),
  S(W(14, 0) - 2, "first-soup", [N, 3.4, 5.6], 0, 5.6, 0.2, 0.08),
  S(W(15, 0) - 2, "what", [N, 3.9, 4], 0, 9.4, 0.1, 0.07),
  S(W(16, 0) - 2, "number-nine", [N, 3.4, 5.6], 0, 5.9, 0.2, 0.07),
  S(W(16, 5) - 2, "new-ones", [T, 8.4, -4], 0, 21, 0.4, 0.09),
  S(W(16, 10) - 2, "wont-be-sad", [T, 3.2, 3], 0, 10, 0.2, 0.07),
  S(W(17, 0) - 2, "never-left", [N, 5.6, 2], 0, 20.5, 0.6, 0.06),
  S(W(17, 4) - 2, "none-of-us", [N, 5.8, 2], 0, 18.5, 0.3, 0.07),
  S(W(18, 0) - 2, "around-again", [N, 5.8, 0], 0, 21, 0.8, 0.07),
  S(W(18, 5) - 2, "waved", [N, 3.9, 4], 0, 9.8, 0.1, 0.06),
  S(W(19, 0) - 2, "eight", [N, 6.4, 0], 0, 20.5, 0, 0.06),
  S(W(20, 0) - 2, "goodnight", [B - 1.2, 6.2, -3], 0, 22, 1.0, 0.06),
  S(W(20, 9) - 2, "loop", HOOK, 0, 19.9, 0.4, 0.05),
];
const REVEAL = W(17, 0);
export class Director extends Rig {
  constructor(public w: World) {
    super(w, SHOTS, [W(3, 14), W(9, 0) + 16, W(11, 2)]); const Y = "#ffd23f", R = "#ff4f6d", Wh = "#ffffff", Gr = "#7dffb0";
    this.add("1 MINUTE", Y, 1.9, W(0, 8), 26, [D, 7.4, 3]); this.add("BALL", R, 1.6, W(3, 14), 18, [G + 1.4, 5.6, 3]); this.add("...", Wh, 1.6, W(3, 7), 26, [G + 1.6, 5.8, 3]);
    this.add("OH NO", R, 1.7, W(4, 5), 26, [G + 0.5, 8.4, 3]); this.add("HI", Gr, 1.1, W(5, 5), 22, [D + 1.1, 5.4, 4.6]); this.add("PLAN 1", Y, 2.0, W(9, 0) + 8, 24, [H, 11.0, -3]); this.add("PLAN 2", Y, 1.9, W(10, 0), 28, [C, 10.6, 1]); this.add("PLAN 3", Y, 1.6, W(11, 0), 22, [N, 8.4, 6]);
    this.add("0:10", R, 2.0, W(13, 1), 26, [N + 0.4, 9.2, 3]); this.add("?", Wh, 1.7, W(15, 2), 36, [N + 1.7, 6.8, 4]); this.add("GOODNIGHT", Y, 2.0, W(20, 3), 28, [B - 0.4, 12.6, -3]);
  }
  update(f: number, cam: THREE.PerspectiveCamera) {
    const w = this.w, c = w.cast, he = c.hero, { s, l, sf } = this.begin(f, cam, this.shot(f).name === "across-town" ? [(f - this.shot(f).a) * 0.24 - 9, 0, 0] : undefined), shot = s.name, is = (...n: string[]) => n.includes(shot);
    const near = (x: number) => Math.abs(l[0] - x) < 60;
    w.mood(near(B) || near(H) || near(C) ? "roomNight" : near(N) ? "night" : near(BK) || near(T) ? "room" : "day", l);
    for (const o of [w.cat.g, w.dog.g, w.parrot.g, w.bowl, w.ball, w.stars2, w.feather, w.loaf, w.cage, ...w.ghosts.map((g) => g.g), ...w.orbs]) o.visible = false;
    w.quilt.visible = true; w.soup.g.position.set(0, 0.95 + Math.sin(f * 0.12) * 0.06, 0); w.soup.g.scale.setScalar(1); w.soup.g.rotation.set(0, Math.sin(f * 0.07) * 0.15, 0); w.soup.swim(f); w.bowl.scale.setScalar(1);
    for (const p of [w.cat, w.dog, w.parrot]) { p.g.rotation.set(0, 0, 0); p.g.scale.setScalar(1); p.head.rotation.set(0, 0, 0); p.body.position.y = 0; p.wingL.rotation.z = p.wingR.rotation.z = 0; }
    const pet = (p: World["cat"], x: number, y: number, z: number, ry: number, e: Expr, t = false, k = 1) => { p.g.visible = true; p.g.position.set(x, y, z); p.g.rotation.y = ry; p.g.scale.setScalar(k); p.face(e, t); if (t) p.head.rotation.z = 0.06; };
    const bowl = (x: number, y: number, z: number, e: Expr, t = false, k = 1) => { w.bowl.visible = true; w.bowl.position.set(x, y, z); w.bowl.scale.setScalar(k); w.soup.face(e, t); };
    const hold = (e: Expr, t = false, k = 0.85) => { carry(he); const p = he.root.position; bowl(p.x, 1.35 + he.hips.position.y, p.z + 1.85, e, t, k); };
    const orb = (i: number, x: number, y: number, z: number) => { const o = w.orbs[i]; o.visible = true; o.position.set(x, y + Math.sin(f * 0.08 + i * 1.3) * 0.18, z); };
    const row = (x: number, y: number, z: number, gap: number) => { for (let i = 0; i < 8; i++) orb(i, x + (i - 3.5) * gap, y + (i % 2) * 0.5, z); };
    const ghost = (i: number, x: number, y: number, z: number, k = 1, waving = true) => { const g = w.ghosts[i]; g.g.visible = k > 0.02; g.g.position.set(x, y + Math.sin(f * 0.09 + i * 1.1) * 0.25, z); g.g.scale.setScalar(k); g.swim(f, i); if (waving) g.finR.rotation.z = 0.5 + Math.sin(f * 0.5 + i) * 0.5; g.face(i % 3 ? "smile" : "happy"); };
    const cloud = (x: number, y: number, z: number, k = 1) => { for (let i = 0; i < 8; i++) ghost(i, x + ((i % 4) - 1.5) * 2.5 + (i > 3 ? 0.5 : -0.5), y + (i > 3 ? 2.3 : 0), z, k); };

    if (is("hook", "loop")) { at(he, D, 3, 0, "happy"); hold("smile"); pet(w.dog, D - 3.7, 0, 2.6, 0.25, "happy"); pet(w.cat, D + 3.6, 0, 2.6, -0.2, "smug"); if (is("hook")) row(D, 7.0, 0.5, 1.15); else cloud(D, 7.4, 0.6, 0.8); }
    if (is("trio")) { pet(w.dog, D - 2.3, 0, 3, 0.15, "happy", talk(f, 0, 9999)); pet(w.cat, D + 2.2, 0, 3, -0.15, "smug", talk(f + 3, 0, 9999)); pet(w.parrot, D, 2.6, 0.6, 0, "smile", talk(f + 5, 0, 9999)); at(c.dot, D, 0.6, 0, "shocked"); w.parrot.g.position.y = 4.9; }
    if (is("nobody")) { at(c.dot, D - 1.6, 3, 0.6, "shocked"); c.dot.armL.rotation.set(-2.3, 0, 0.35); pet(w.dog, D + 1.9, 0, 3, -0.5, "smile", talk(f, 0, 9999)); }
    if (is("cat", "two-stars")) { const two = is("two-stars"); at(c.baker, BK - 1.8, -1.2, 0.2, two ? "cry" : f < W(2, 6) ? "happy" : "nervous"); c.baker.root.position.y = 1.5; if (!two) { carry(c.baker); w.loaf.visible = true; w.loaf.position.set(BK - 1.7, 4.2, 1.2); } pet(w.cat, BK + 2.0, 2.93, 1.4, -0.2, "smug", !two && talk(f, W(2, 3), W(2, 9))); w.stars2.visible = two; w.stars2.scale.setScalar(popIn(sf, 8) || 0.01); if (two) c.baker.head.rotation.x = 0.15; }
    if (is("gus-dog", "whole-minute")) { at(c.gus, G - 1.7, 3, 0.5, is("gus-dog") ? "happy" : "suspicious"); if (is("whole-minute")) { c.gus.hips.rotation.x = 0.25; c.gus.armL.rotation.set(-2.3, 0, 0.35); } pet(w.dog, G + 1.7, 0, 3, -0.4, "neutral"); w.dog.head.rotation.z = Math.sin(f * 0.1) * 0.15; }
    if (is("ball")) { pet(w.dog, G + 1.4, 0, 3, 0, "happy", f < W(3, 14) + 8); w.dog.body.position.y = Math.abs(Math.sin(sf * 0.4)) * 0.4; w.ball.visible = true; w.ball.position.set(G + 3.2, 0.6 + Math.abs(Math.sin(sf * 0.25)) * 1.4, 4); }
    if (is("parrot", "secrets")) { const cl = is("secrets"); at(c.mayor, G - 0.6, 3, 0, cl ? "nervous" : f < W(4, 3) ? "smug" : "shocked"); pet(w.parrot, G + 1.7, 3.1, 3, cl ? -0.2 : 0.2, "smug", talk(f, W(4, 3), W(4, 7))); w.parrot.g.scale.setScalar(0.9); if (cl) { c.mayor.armR.rotation.z = 0; } if (!cl) { at(c.plum, G - 3.9, 1, 0.5, "shocked"); at(c.baker, G + 4.3, 0.6, -0.5, "shocked"); } }
    if (is("no-parrot")) { at(c.mayor, G - 1.2, 3, 0, f < W(4, 11) ? "happy" : "smug"); c.mayor.armL.rotation.x = c.mayor.armR.rotation.x = 0.4; w.cage.visible = true; w.cage.position.set(G + 2.0, 0.1, 3); w.feather.visible = true; w.feather.position.set(G + 0.9 + Math.sin(sf * 0.1) * 0.7, 7.5 - sf * 0.09, 4); w.feather.rotation.z = Math.sin(sf * 0.1) * 0.8; }
    if (is("but-me")) { at(he, D, 3, 0, "neutral"); row(D, 6.4, -1, 1.15); }
    if (is("soup")) { at(he, D, 3, 0, "happy"); hold("happy", false, 1); }
    // ---- midnight
    if (is("midnight")) { at(he, B - 4.2, -4.4, 0, "sleepy"); he.root.position.y = 0.4; bowl(B + 1.6, 2.65, -4.8, "nervous"); row(B + 3.8, 12.6, -6.2, 1.05); w.glow(B + 1.6, 6, -2, 22, "#7de3ff"); }
    if (is("swam-up")) { const k = smooth((f - W(6, 5)) / 16); bowl(B + 1.6, 2.65, -4.8, f > W(6, 11) ? "nervous" : "neutral", talk(f, W(6, 12), WE(6, 14)), 1.05); w.soup.g.position.set(0, 0.95, -0.4 + k * 0.7); w.soup.g.scale.setScalar(0.85 + k * 0.3); w.glow(B + 1.6, 6, -1, 26, "#a8ecff"); }
    if (is("behind-you")) { at(he, B + 1.4, 1, 0, "shocked"); orb(0, B + 3.1, 5.9, -1.5); w.glow(B + 1, 5, 6, 16, "#a8ecff"); }
    if (is("turned")) { at(he, B + 1.2, 1, Math.PI * smooth(sf / 12)); he.setFace("shocked"); w.glow(B + 1, 7, 5, 16, "#a8ecff"); row(B, 12.2, -6.2, 1.15); }
    if (is("nobody-there")) { row(B, 12.2, -6.2, 1.15); bowl(B + 1.6, 2.65, -4.8, "nervous"); w.glow(B, 8, 2, 18, "#a8ecff"); }
    if (is("a-plan")) { at(he, B + 1.4, 2, 0, "angry"); cross(he); w.glow(B + 1, 6, 7, 18, "#ffd27a"); orb(0, B + 3.4, 6.6, -2); orb(1, B - 0.9, 7.1, -2); }
    if (is("lock")) { at(he, H - 0.4, -4.4, Math.PI, "angry"); he.armL.rotation.x = he.armR.rotation.x = -1.6 + Math.sin(f * 0.6) * 0.1; he.hips.rotation.x = -0.12; w.locks.scale.setScalar(1); w.locks.children.forEach((m, i) => (m.visible = f > W(9, 0) + 8 + (i >> 1) * 3)); w.glow(H, 8, 4, 30); bowl(H + 3.9, 0.05, -3.4, "nervous"); }
    if (is("inside")) { at(he, H, 2.2, 0, "nervous"); hold("nervous", talk(f, W(9, 7), WE(9, 9)), 0.95); w.locks.children.forEach((m) => (m.visible = true)); w.glow(H, 6, 7, 16); for (let i = 0; i < 8; i++) orb(i, H - 3 + i * 0.86, 6.9 + (i % 2) * 0.6, -4); }
    if (is("closet", "here-too")) { const t = is("here-too"); at(he, C, 1.2, 0, t ? "shocked" : "nervous"); hold(t ? "scream" : "nervous", talk(f, W(10, 8), WE(10, 11)), 0.95); w.glow(C, 7, 6, 14); for (let i = 0; i < 8; i++) orb(i, C - 3 + i * 0.86, (t ? 6.5 : 6.9) + (i % 2) * 0.45, 0.2); }
    // ---- running with everybody I ever lost
    if (is("run", "across-town", "faster")) {
      const g = is("run") ? 0 : 1, x = g ? N - 8 + (is("across-town") ? sf * 0.24 : 8) : N, ry = is("run") ? 0 : 1.25; at(he, x, is("run") ? 6 : 4, is("faster") ? 0.5 : ry, is("run") ? "scream" : "nervous"); walk(he, f, 0.8); carry(he);
      if (is("run")) { hold("scream"); he.root.position.z = 6; for (let i = 0; i < 8; i++) orb(i, N - 3.2 + i * 0.92, 6.4 + (i % 3) * 0.6, 1.5); }
      if (is("across-town")) { bowl(x + 1.8, 1.9 + he.hips.position.y, 4.5, "scream", false, 0.8); for (let i = 0; i < 8; i++) orb(i, x - 2.6 - i * 0.7, 5.2 + Math.sin(i * 1.7) * 1.1, 3.4); }
      if (is("faster")) { at(he, N - 0.6, 4, 0.5, f > W(12, 3) ? "shocked" : "nervous"); walk(he, f, 0.8); carry(he); bowl(N + 0.25, 1.9 + he.hips.position.y, 5.7, "suspicious", talk(f, W(12, 2), WE(12, 5)), 0.85); const k = smooth((f - W(12, 2)) / 18); orb(0, N - 3 + k * 5.2, 5.6, 3 + k * 2.4); for (let i = 1; i < 8; i++) orb(i, N - 2.6 - i * 0.4, 5 + (i % 3) * 0.8, 0.5); }
    }
    const street = (e: Expr, fish: Expr, t = false, ht = false) => { at(he, N, 4, 0, e, ht); hold(fish, t); w.glow(N + 3.5, 9, 4, 26); };
    if (is("ten-seconds")) { street("nervous", "sad"); he.hips.position.y = Math.sin(f * 0.4) * 0.05; row(N, 10.6, -1, 1.1); }
    if (is("who-is-he")) { street("nervous", "sad", false, talk(f, W(13, 9), WE(13, 11))); he.head.rotation.x = 0.18; }
    if (is("first-soup")) { street("neutral", "smile", talk(f, W(14, 3), WE(14, 5))); w.bowl.scale.setScalar(1.05); }
    if (is("what")) { street("suspicious", "sad", false, talk(f, W(15, 2), WE(15, 8))); he.head.rotation.z = 0.15; orb(0, N - 2.2, 6.4, 1.5); }
    if (is("number-nine")) { street("sad", "sad", talk(f, W(16, 2), W(16, 5))); w.bowl.scale.setScalar(1.05); }
    if (is("wont-be-sad")) { at(he, T, 3, 0, "happy"); he.root.scale.setScalar(0.72); carry(he); he.hips.position.y = Math.abs(Math.sin(f * 0.3)) * 0.2; bowl(T, 0.85 + he.hips.position.y * 0.7, 4.4, "smile", false, 0.8); }
    if (is("never-left", "none-of-us")) { const k = clamp01((f - REVEAL - 12) / 26); street("sad", "smile", talk(f, REVEAL, WE(17, 7))); if (k < 0.5) row(N, 7.4, 0.6, 1.1); cloud(N, 7.0, 0.6, popIn((f - REVEAL - 20), 14)); if (is("none-of-us")) he.setFace("shocked"); }
    if (is("around-again")) { at(he, N, 5, Math.PI * smooth(sf / 12)); w.glow(N, 8, 4, 30, "#a8f4ff"); cloud(N, 7.4, -0.6, 1); }
    if (is("waved")) { at(he, N, 4, 0, "cry"); if (f > W(18, 7)) he.setFace("happy"); wave(he, f); w.glow(N, 6, 8, 26, "#a8f4ff"); }
    if (is("eight")) { cloud(N, 5.4, 1, 1.12); w.glow(N, 6, 5, 20, "#a8f4ff"); }
    if (is("goodnight")) { at(he, B - 4.2, -4.4, 0, "happy"); he.root.position.y = 0.4; bowl(B + 1.6, 2.65, -4.8, "smile"); for (let i = 0; i < 8; i++) ghost(i, B - 4.4 + (i % 4) * 2.7, 7.9 + (i > 3 ? 2.4 : 0), -4, 0.85); w.glow(B, 8, 1, 30, "#a8f4ff"); }
    void TOTAL; void up; void (0 as unknown as Char); this.end(f);
  }
}
