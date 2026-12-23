// Shared direction helpers: word anchors, camera, poses, stickers.
import * as THREE from "three";
import words from "./words.json";
import { makeSticker, poseSticker, Sticker } from "./kit";
import { Char, Expr } from "./chars";
import type { Base } from "./base";

export const FPS = 30;
type Word = { w: string; line: number; s: number; e: number };
const WS = words as Word[], byLine: Word[][] = [];
for (const w of WS) (byLine[w.line] ||= []).push(w);
export const W = (l: number, i: number) => Math.round(byLine[l][i].s * FPS);
export const WE = (l: number, i: number) => Math.round(byLine[l][i].e * FPS);
export const TOTAL = Math.ceil(WS[WS.length - 1].e * FPS) + 8;
export const FLASH_AT = -100;
export type V = [number, number, number];
export type Shot = { a: number; name: string; look: V; yaw: number; dist: number; h: number; fov: number; push: number };
export const S = (a: number, name: string, look: V, yaw: number, dist: number, h: number, push = 0.06, fov = 50): Shot => ({ a: Math.max(0, a), name, look, yaw, dist, h, fov, push });

export const at = (c: Char, x: number, z: number, ry = 0, e?: Expr, talking = false) => { c.root.position.set(x, 0, z); c.root.rotation.set(0, ry, 0); c.root.visible = true; if (e) c.setFace(e, talking, false); };
export const talk = (f: number, a: number, b: number) => f >= a && f < b && ((f >> 2) & 1) === 0;
export const rest = (c: Char) => { for (const g of [c.armL, c.armR, c.legL, c.legR, c.head, c.hips, c.lid]) g.rotation.set(0, 0, 0); c.hips.position.set(0, 0, 0); c.root.visible = false; c.root.scale.setScalar(1); c.setFace("smile"); };
export const cross = (c: Char) => { c.armL.rotation.set(-1.2, 0, 0.7); c.armR.rotation.set(-1.2, 0, -0.7); };
export const up = (c: Char, f: number) => { c.armL.rotation.z = -2.6 + Math.sin(f * 0.6) * 0.15; c.armR.rotation.z = 2.6 - Math.sin(f * 0.6) * 0.15; c.hips.position.y = Math.abs(Math.sin(f * 0.3)) * 0.25; };
export const carry = (c: Char) => { c.armL.rotation.set(-1.25, 0, 0.3); c.armR.rotation.set(-1.25, 0, -0.3); };
export const walk = (c: Char, f: number, k = 0.45) => { const s = Math.sin(f * k); c.legL.rotation.x = s * 0.7; c.legR.rotation.x = -s * 0.7; c.armL.rotation.x = -s * 0.6; c.armR.rotation.x = s * 0.6; c.hips.position.y = Math.abs(s) * 0.12; };
export const wave = (c: Char, f: number) => { c.armR.rotation.z = 2.4 + Math.sin(f * 0.45) * 0.3; };

export class Rig {
  stickers: Sticker[] = [];
  constructor(public base: Base, public shots: Shot[], public kicks: number[]) {}
  add(t: string, col: string, size: number, a: number, d: number, p: V) { const s = makeSticker(t, col, size, a, d, new THREE.Vector3(...p)); (s as Sticker & { base: V }).base = p; this.stickers.push(s); this.base.root.add(s.sprite); }
  shot(f: number) { let i = 0; while (i + 1 < this.shots.length && this.shots[i + 1].a <= f) i++; return this.shots[i]; }
  begin(f: number, cam: THREE.PerspectiveCamera, shift: V = [0, 0, 0]) {
    const s = this.shot(f), t = (f - s.a) / 60, yaw = (s.yaw * Math.PI) / 180, dist = s.dist * (1 - Math.min(0.3, s.push * t)); let kick = 0;
    for (const kf of this.kicks) { const d = f - kf; if (d >= 0 && d < 7) kick += (d % 2 ? -1 : 1) * (1 - d / 7) * 0.2; }
    const l: V = [s.look[0] + shift[0], s.look[1] + shift[1], s.look[2] + shift[2]];
    cam.position.set(l[0] + Math.sin(yaw) * dist, Math.max(0.7, l[1] + s.h), l[2] + Math.cos(yaw) * dist); cam.fov = s.fov; cam.up.set(0, 1, 0); cam.lookAt(l[0] + kick, l[1] + kick * 0.6, l[2]); cam.rotateZ(kick * 0.03); cam.updateProjectionMatrix();
    Object.values(this.base.cast).forEach(rest); return { s, l, sf: f - s.a };
  }
  end(f: number) { this.base.root.updateMatrixWorld(true); this.stickers.forEach((s) => { s.sprite.position.set(...(s as Sticker & { base: V }).base); poseSticker(s, f); }); }
}
