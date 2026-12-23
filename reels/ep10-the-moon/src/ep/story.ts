// Episode 10 "The Moon": shot plan + per-frame direction, anchored to the recorded narration with W(line, word).
import * as THREE from "three";
import { smooth, popIn } from "./kit";
import { World, X } from "./world";
import { S, W, WE, Rig, Shot, V, at, talk, cross, up, walk, wave, carry } from "./rig";
import type { Expr } from "./chars";

const A = X.st, K = X.baker, D = X.side, B = X.bed, Y = X.yard, Z = X.yard + 110;
const HOOK: V = [A, 8.3, 0];
export const SHOTS: Shot[] = [
  S(0, "hook", HOOK, 0, 25, -1.5, 0.05),
  S(W(0, 5) - 2, "follows", [D, 5.2, 4], 0, 20.5, 0.4, 0.0),
  S(W(1, 0) - 2, "good-luck", [A, 6.6, 2], 0, 20, 0.4, 0.06),
  S(W(1, 3) - 2, "wants-it", [A, 5.0, 3], 0, 13, 0, 0.08),
  S(W(2, 0) - 2, "baker-moon", [D, 5.2, 4], 0, 20.5, 0.4, 0.0),
  S(W(2, 5) - 2, "bread", [K, 9.0, -3], -8, 28, -3, 0.07),
  S(W(3, 0) - 2, "gus-moon", [D, 5.2, 4], 0, 20.5, 0.4, 0.0),
  S(W(3, 5) - 2, "gus-dance", [D, 4.6, 3], 0, 14.5, 0.2, 0.06),
  S(W(3, 11) - 2, "ninety", [D, 4.4, 3], 0, 13, 0.1, 0.08),
  S(W(4, 0) - 2, "mayor-moon", [D, 5.2, 4], 0, 20.5, 0.4, 0.0),
  S(W(4, 7) - 2, "changed-mind", [D, 5.2, 4], 0, 20.5, 0.4, 0.05),
  S(W(5, 0) - 2, "but-me", [A, 3.9, 3], 0, 9.6, 0.1, 0.07),
  S(W(5, 2) - 2, "every-night", [D, 5.2, 4], 0, 20.5, 0.4, 0.0),
  S(W(6, 0) - 2, "every-night-2", [A, 4.6, 3], 0, 13.5, 0.2, 0.05),
  S(W(6, 3) - 2, "closer", [A, 4.4, 3], 0, 11, 0.1, 0.07),
  S(W(7, 0) - 2, "a-plan", [A, 3.9, 3], 5, 10.4, 0.2, 0.07),
  S(W(8, 0) - 2, "walk-faster", [D, 5.2, 4], 0, 20.5, 0.4, 0.0),
  S(W(8, 4) - 2, "rolled-faster", [D, 5.2, 4], 12, 20.5, 0.4, 0.0),
  S(W(9, 0) - 2, "umbrella", [A, 5.0, 3], 0, 16, 0.4, 0.06),
  S(W(9, 8) - 2, "waited", [A + 0.5, 5.6, 3], 0, 23.5, 0.4, 0.05),
  S(W(9, 10) - 2, "polite", [A + 5, 3.4, 3], 0, 9.8, 0.2, 0.08),
  S(W(10, 0) - 2, "turned", [D, 4.6, 4], 0, 15, 0.3, 0.05),
  S(W(10, 7) - 2, "stop", [D, 3.9, 4], 0, 8.8, 0, 0.1),
  S(W(11, 0) - 2, "it-stopped", [D, 3.2, 4], 0, 10.5, 0.2, 0.05),
  S(W(12, 0) - 2, "no-moon", [A, 8.4, 0], 0, 25, -1.4, 0.05),
  S(W(12, 7) - 2, "dark", [A, 4.2, 3], 0, 14, 0.3, 0.06),
  S(W(12, 12) - 2, "blamed-me", [A, 5.0, 3], 0, 18.5, 0.5, 0.08),
  S(W(13, 0) - 2, "flashlight", [A, 4.2, 4], 14, 13, 0.4, 0.06),
  S(W(13, 5) - 2, "looking", [Y - 1, 5.2, 0], -10, 20, 1.2, 0.06),
  S(W(14, 0) - 2, "found-it", [Y - 0.2, 5.2, -1], 0, 20, 1.6, 0.08),
  S(W(14, 6) - 2, "crying", [Y + 2.0, 3.0, 0], 0, 11.8, 0.2, 0.07),
  S(W(15, 0) - 2, "why-me", [Y - 2.6, 3.8, 1], 6, 9.8, 0.1, 0.06),
  S(W(16, 0) - 2, "only-one", [Y + 1.9, 3.1, 0], -5, 11.6, 0.1, 0.07),
  S(W(16, 6) - 2, "goodnight", [Z, 6.0, 0], 0, 17.5, 0.2, 0.08),
  S(W(17, 0) - 2, "not-luck", [Y + 2.0, 3.1, 0], 0, 11.8, 0.1, 0.06),
  S(W(17, 5) - 2, "invite-me", [Y, 4.2, 0], 0, 17.5, 0.4, 0.05),
  S(WE(17, 11) - 2, "invited", [Y - 2.6, 3.8, 1], 0, 9.4, 0.1, 0.06),
  S(W(18, 0) - 2, "so-i-did", [Y + 0.3, 4.2, 0], 0, 16.5, 0.4, 0.07),
  S(W(18, 3) - 2, "sleeps", [B, 5.6, -3], 0, 19.5, 2.4, 0.06),
  S(W(18, 9) - 2, "hogs", [B - 0.6, 5.2, -3], 0, 19, 1.8, 0.07),
  S(W(19, 0) - 2, "paper", [A, 9.6, 0], 0, 23, -2.0, 0.06),
  S(W(19, 9) - 2, "nobody", [A, 5.2, 3], 0, 18.5, 0.4, 0.06),
  S(W(20, 0) - 2, "if-asks", [A, 3.9, 3], 0, 9.8, 0.1, 0.06),
  S(W(20, 10) - 4, "loop", HOOK, 0, 25.2, -1.5, 0.05),
];
export class Director extends Rig {
  constructor(public w: World) {
    super(w, SHOTS, [W(2, 9), W(10, 7), W(8, 5)]); const Yl = "#ffd23f", R = "#ff4f6d", Wh = "#ffffff";
    this.add("ME! ME!", Yl, 1.6, W(1, 3), 26, [A, 9.4, 3]); this.add("RISE!", Yl, 2.6, W(2, 9), 26, [K, 20.6, -2]); this.add("90", R, 2.0, W(3, 12), 28, [D + 2.0, 9.2, 3]); this.add("NOPE", R, 1.9, W(4, 8), 28, [D - 0.6, 10.2, 4]);
    this.add("NIGHT 7", Yl, 2.0, W(5, 6), 40, [D, 10.4, 4]); this.add("PLAN 1", Yl, 2.0, W(8, 0), 22, [D, 10.4, 4]); this.add("PLAN 2", Yl, 1.9, W(9, 0), 28, [A, 11.0, 3]); this.add("PLAN 3", Yl, 1.8, W(10, 0), 28, [D, 9.8, 4]);
    this.add("STOP!", R, 1.5, W(10, 7), 24, [D, 7.5, 4]); this.add("BONK", Wh, 1.6, W(12, 10), 20, [A, 7.6, 3]); this.add("PAPER", Yl, 2.0, W(19, 3), 28, [A, 5.0, 2]); this.add("SHH", Wh, 0.95, W(20, 3), 30, [A - 1.2, 7.3, 3]);
  }
  update(f: number, cam: THREE.PerspectiveCamera) {
    const w = this.w, c = w.cast, he = c.hero, m = w.moon, nm = this.shot(f).name, s0 = this.shot(f).a;
    const mv = ["follows", "baker-moon", "gus-moon", "mayor-moon", "every-night", "walk-faster", "rolled-faster"].includes(nm), sp = nm === "rolled-faster" ? 0.3 : nm === "walk-faster" ? 0.22 : 0.12;
    const run = mv ? (f - s0) * sp - 4 : 0;
    const { l, sf } = this.begin(f, cam, mv ? [run, 0, 0] : undefined), is = (...n: string[]) => n.includes(nm);
    const dark = f >= W(12, 0) - 2 && f < W(16, 6) - 2 || f >= W(17, 0) - 2 && f < W(18, 3) - 2;
    w.mood(is("sleeps", "hogs", "goodnight") ? "roomNight" : dark ? "dark" : "night", l);
    if (is("hook", "loop", "paper", "good-luck")) w.starG.visible = true;
    for (const o of [w.paper, w.peek, w.umb, w.torch, w.ladder, w.net, m.g, m.tear, w.bread]) o.visible = false; m.g.scale.setScalar(1); m.g.rotation.set(0, 0, 0); m.ball.rotation.set(0, 0, 0); m.armL.rotation.set(0, 0, 0); m.armR.rotation.set(0, 0, 0); m.halo.visible = true;
    const moon = (x: number, y: number, z: number, e: Expr, t = false, k = 1, ry = 0) => { m.g.visible = true; m.g.position.set(x, y, z); m.g.scale.setScalar(k); m.face.visible = true; m.g.rotation.set(0, ry, 0); m.set(e, t); m.armL.visible = m.armR.visible = true; };
    const roll = (x: number, z: number, k: number, v: number, e: Expr = "smile") => { moon(x, 2.5 * k + Math.abs(Math.sin(f * 0.25)) * 0.12, z, e, false, k, 0.35); m.ball.rotation.z = -f * v; w.glow(x, 6, z + 4, 26, "#ffe9a0"); };
    const hangPaper = (x: number, y: number, z: number) => { w.paper.visible = true; w.paper.position.set(x, y, z); w.paper.rotation.set(0, Math.sin(f * 0.05) * 0.25, Math.sin(f * 0.06) * 0.05); };

    if (is("hook", "loop")) { const p = is("loop") ? f - s0 + 12 : f; hangPaper(A, 16.4, -1); at(he, A - 1.7, 3, 0.1, is("loop") ? "smug" : "smile"); at(c.dot, A + 1.8, 3, -0.1, "happy"); he.armR.rotation.z = 0; void p; if (is("loop")) { w.peek.visible = true; w.peek.position.set(A - 2.6, 8.9, -2.72); } w.glow(A, 9, 8, 30, "#ffe9a0"); }
    // ---- everybody's turn
    if (is("follows")) { const x = D + run; at(c.dot, x + 2.4, 4, 1.0, "happy"); walk(c.dot, f, 0.3); roll(x - 2.4, 3, 1, 0.05); }
    if (is("good-luck")) { ["baker", "plum", "gus"].forEach((n, i) => { at(c[n], A - 3.3 + i * 3.3, 3, 0, "happy"); up(c[n], f + i * 5); }); moon(A, 11.4 + Math.sin(f * 0.1) * 0.2, -0.5, "happy", false, 1.0); wave2(m, f); w.glow(A, 9, 6, 34, "#ffe9a0"); }
    if (is("wants-it")) { at(c.mayor, A - 1.4, 3, 0.1, "grin"); up(c.mayor, f); at(c.plum, A + 2.2, 2, -0.2, "happy"); up(c.plum, f + 4); w.net.visible = true; w.net.position.set(A - 3.4, 0, 3.6); w.net.rotation.z = Math.sin(f * 0.3) * 0.2; w.glow(A, 9, 8, 26, "#ffe9a0"); }
    if (is("baker-moon")) { const x = D + run; at(c.baker, x + 2.4, 4, 1.0, "happy"); walk(c.baker, f, 0.3); roll(x - 2.2, 3, 1, 0.05); }
    if (is("bread")) { const k = smooth((f - W(2, 8)) / 12); w.bread.visible = k > 0.02; w.bread.position.set(K, 6 + k * 9.6, -6.5); at(c.baker, K + 3.6, 3, -0.3, k > 0.3 ? "shocked" : "happy"); if (k > 0.3) up(c.baker, f); w.glow(K, 14, 6, 60, "#ffe9a0"); }
    if (is("gus-moon")) { const x = D + run; at(c.gus, x + 2.4, 4, 1.0, "smile"); walk(c.gus, f, 0.26); c.gus.hips.rotation.x = 0.12; roll(x - 2.2, 3, 1, 0.05); }
    if (is("gus-dance", "ninety")) { at(c.gus, D, 3, Math.sin(f * 0.18) * 0.5, "happy"); up(c.gus, f); c.gus.hips.position.y = Math.abs(Math.sin(f * 0.32)) * 1.3; c.gus.legL.rotation.x = Math.sin(f * 0.32) * 0.7; c.gus.legR.rotation.x = -Math.sin(f * 0.32) * 0.7; c.gus.head.rotation.z = Math.sin(f * 0.32) * 0.15; if (is("ninety")) { c.gus.root.rotation.y = sf * 0.35; } moon(D - 0.2, 8.6, -3.4, "happy", false, 1.1); wave2(m, f); w.glow(D, 8, 7, 30, "#ffe9a0"); }
    if (is("mayor-moon")) { const x = D + run; at(c.mayor, x + 2.6, 4, 1.0, "smug"); walk(c.mayor, f, 0.3); roll(x - 2.2, 3, 1, 0.05, "suspicious"); }
    if (is("changed-mind")) { const k = Math.max(0, f - W(4, 8)); at(c.mayor, D + 2.4, 4, -0.5, k > 12 ? "sad" : "shocked"); if (k > 12) c.mayor.head.rotation.x = 0.15; const x = D - 1.6 - k * 0.12; moon(x, 2.5, 3, "neutral", false, 1, -0.6); m.ball.rotation.z = k * 0.06; w.glow(x, 6, 7, 26, "#ffe9a0"); }
    // ---- me
    if (is("but-me")) { at(he, A, 3, 0, "nervous"); moon(A + 2.7, 8.0, -4, "smile", false, 0.62); w.glow(A, 7, 8, 20, "#ffe9a0"); }
    if (is("every-night")) { const x = D + run; at(he, x + 2.6, 4, 0.8, "nervous"); walk(he, f, 0.32); roll(x - 2.3, 3, 1, 0.05); }
    if (is("every-night-2", "closer")) { const cl = is("closer"); at(he, A - (cl ? 1.6 : 1.2), 3, 0, cl ? "shocked" : "nervous"); const k = cl ? 1 + sf * 0.004 : 0.8; moon(A + (cl ? 1.6 : 1.7), cl ? 5.4 : 5.6, cl ? -0.6 : -4 + sf * 0.02, cl ? "happy" : "smile", false, k); w.glow(A, 7, 8, 24, "#ffe9a0"); }
    if (is("a-plan")) { at(he, A, 3, 0.1, "angry"); cross(he); w.glow(A, 7, 9, 24, "#ffe9a0"); }
    if (is("walk-faster")) { const x = D + run; at(he, x + 2.6, 4, 1.0, "nervous"); walk(he, f, 0.7); roll(x - 2.6, 3, 1, 0.08); }
    if (is("rolled-faster")) { const x = D + run; at(he, x + 2.4, 4, 0.8, "scream"); walk(he, f, 1.0); roll(x - 2.2, 3, 1.05, 0.13, "happy"); }
    if (is("umbrella", "waited")) { const wt = is("waited"), x = A - (wt ? 3.0 : 0); at(he, x - 1.4, 3, 0.1, wt ? "suspicious" : "nervous"); at(c.dot, x + 1.5, 3, -0.1, wt ? "neutral" : "nervous"); w.umb.visible = true; w.umb.position.set(x, 0, 2.6); w.umb.scale.setScalar(0.92); if (wt) { moon(A + 4.0, 2.4, 3, "smile", false, 0.95, -0.25); } w.glow(A + 2, 7, 9, 24, "#ffe9a0"); }
    if (is("polite")) { moon(A + 5, 2.5, 3, f > W(9, 12) ? "happy" : "smile"); m.armL.rotation.set(-1.1, 0, 0.9); m.armR.rotation.set(-1.1, 0, -0.9); m.g.rotation.z = Math.sin(f * 0.12) * 0.06; w.glow(A + 5, 7, 9, 18, "#ffe9a0"); }
    if (is("turned")) { at(he, D + 2.2, 4, -1.0 * smooth((f - W(10, 2)) / 10) + 0.6, "angry"); moon(D - 2.0, 2.6, 2.6, "smile", false, 1, 0.3); w.glow(D, 7, 9, 26, "#ffe9a0"); }
    if (is("stop")) { at(he, D, 4, -0.2, "scream"); he.armL.rotation.z = -0.9; he.armR.rotation.z = 0.9; w.glow(D - 3, 6, 9, 24, "#ffe9a0"); }
    if (is("it-stopped")) { moon(D, 2.6, 4, sf < 12 ? "shocked" : "sad"); m.g.rotation.x = sf > 12 ? 0.12 : 0; m.halo.visible = sf < 16; w.glow(D, 6, 10, Math.max(5, 22 - sf * 0.5), "#ffe9a0"); }
    // ---- lights out
    if (is("no-moon")) { at(he, A - 1.7, 3, 0, "nervous"); at(c.dot, A + 1.8, 3, 0, "shocked"); }
    if (is("dark")) { const k = smooth((f - W(12, 9)) / 8); at(c.gus, A - 3.4 + k * 2.1, 3, 1.1, k > 0.9 ? "shocked" : "neutral"); at(c.baker, A + 3.4 - k * 2.1, 3, -1.1, k > 0.9 ? "shocked" : "neutral"); c.gus.armL.rotation.x = c.gus.armR.rotation.x = c.baker.armL.rotation.x = c.baker.armR.rotation.x = -1.4; w.glow(A, 8, 9, 14, "#c0c8ff"); }
    if (is("blamed-me")) { at(he, A, 4.4, 0, "nervous"); [["mayor", -3.3, 1.6, 0.6], ["plum", 3.2, 1.6, -0.6], ["baker", -1.7, -0.6, 0.2], ["gus", 1.7, -0.6, -0.2]].forEach(([n, x, z, r]) => { const q = c[n as string]; at(q, A + (x as number), z as number, r as number, "angry"); (x as number) < 0 ? (q.armR.rotation.x = -1.5) : (q.armL.rotation.x = -1.5); }); w.glow(A, 9, 10, 26, "#c0c8ff"); }
    if (is("flashlight")) { at(he, A, 4, 0.3, "suspicious"); he.armR.rotation.x = -1.5; w.torch.visible = true; w.torch.position.set(A + 1.75, 3.0, 5.3); w.torch.rotation.y = 0.3 + Math.sin(f * 0.12) * 0.25; w.glow(A + 1, 5, 8, 20, "#fff0b0"); }
    if (is("looking")) { const x = Y - 5 + sf * 0.05; at(he, x, 2, 1.2, "nervous"); walk(he, f, 0.25); he.armR.rotation.x = -1.5; w.torch.visible = true; w.torch.position.set(x + 1.6, 3.0, 2.0); w.torch.rotation.y = 1.3 + Math.sin(f * 0.1) * 0.15; w.glow(x + 3, 6, 5, 24, "#fff0b0"); }
    const pair = (e: Expr, me: Expr, t = false) => { at(he, Y - 3.0, 1, 0.55, e); moon(Y + 2.0, 2.3, 0, me, t, 0.95, -0.25); w.glow(Y + 1, 6, 6, 26, "#ffe9a0"); };
    if (is("found-it")) { at(he, Y - 3.4, 1.4, 1.0, "shocked"); w.torch.visible = true; w.torch.position.set(Y - 1.8, 2.8, 1.6); w.torch.rotation.y = 1.5; he.armR.rotation.x = -1.4; moon(Y + 2.0, 2.3, -1, "cry", false, 0.95, -0.2); w.glow(Y + 1, 6, 5, 26, "#ffe9a0"); }
    if (is("crying", "only-one", "not-luck")) { const cr = is("crying"); pair("sad", cr ? "cry" : "sad", is("only-one") ? talk(f, W(16, 4), WE(16, 7)) : is("not-luck") && talk(f, W(17, 0), WE(17, 4))); if (!cr) { m.tear.visible = true; m.tear.position.y = -0.3 - (sf % 40) * 0.03; } m.g.position.y += Math.sin(f * (cr ? 0.5 : 0.1)) * 0.05; if (is("not-luck")) m.g.rotation.y += Math.sin(f * 0.35) * 0.15; }
    if (is("why-me")) { pair("sad", "cry"); he.setFace("sad", talk(f, W(15, 2), WE(15, 3))); he.root.rotation.y = 0.35; }
    if (is("goodnight")) { moon(Z + 0.9, 9.4, -7, "happy", false, 0.95); wave2(m, f); at(he, Z - 1.3, -1.6, 0.0, "happy", talk(f, W(16, 10), WE(16, 13))); wave(he, f); he.root.position.y = 1.6; w.glow(Z, 7, 5, 26, "#ffe9a0"); }
    if (is("invite-me")) { pair(f > W(17, 9) ? "shocked" : "sad", "nervous", talk(f, W(17, 5), WE(17, 11))); m.armL.rotation.set(-1.1, 0, 0.9); m.armR.rotation.set(-1.1, 0, -0.9); }
    if (is("invited")) { pair("smile", "nervous"); he.root.rotation.y = 0.35; if (sf > 10) he.setFace("happy"); }
    if (is("so-i-did")) { at(he, Y - 1.9, 1.2, 0.9, "happy"); he.armL.rotation.set(-1.5, 0, 0.2); he.armR.rotation.set(-1.5, 0, -0.2); moon(Y + 1.4, 2.4, 0.4, "happy", false, 0.95, -0.4); w.glow(Y, 6, 7, 32, "#ffe9a0"); }
    if (is("sleeps", "hogs")) { const hg = is("hogs"); moon(B + 1.7, 4.3 + Math.sin(f * 0.08) * 0.1, -3.6, "sleepy", false, 0.92, -0.05); m.armL.visible = m.armR.visible = false; at(he, B - 3.9, -4.6, 0.05, hg ? "nervous" : "smile"); he.root.position.y = 0.9; if (hg) { cross(he); he.hips.position.x = Math.sin(f * 1.6) * 0.05; } const k = hg ? smooth(sf / 12) : 0; w.quilt.position.set(B + k * 2.2, 2.2, -1.2); w.quilt.scale.set(1 - k * 0.42, 1 + k * 0.4, 1); w.glow(B + 1, 8, 2, 26, "#ffe9a0"); }
    if (is("paper")) { hangPaper(A, 16.4 - (1 - smooth(sf / 14)) * 0, -1); w.ladder.visible = true; w.ladder.scale.y = 0.74; w.ladder.position.set(A - 0.2, 0, 0.2); w.ladder.rotation.x = -0.06; at(he, A - 0.2, 1.2, Math.PI * 0.86, "happy"); he.root.position.y = 6.6; he.armL.rotation.x = -2.8; he.armR.rotation.x = -2.8; w.glow(A, 13, 7, 40, "#ffe9a0"); }
    if (is("nobody")) { ["mayor", "gus", "plum"].forEach((n, i) => { at(c[n], A - 3.2 + i * 3.2, 3, 0, "happy"); c[n].head.rotation.x = -0.25; }); c.mayor.armR.rotation.z = 2.4; w.glow(A, 9, 8, 28, "#ffe9a0"); }
    if (is("if-asks")) { at(he, A, 3, 0, f > W(20, 5) ? "wink" : "smug"); he.armR.rotation.set(-1.85, 0, -0.62); w.glow(A, 7, 9, 22, "#ffe9a0"); hangPaper(A + 3.4, 11.6, -9); }
    void popIn; void carry; this.end(f);
  }
}
const wave2 = (m: World["moon"], f: number) => { m.armR.rotation.z = 2.2 + Math.sin(f * 0.4) * 0.3; };
