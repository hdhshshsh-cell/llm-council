// one check still per shot: node sheet.mjs -> out/chk/*.jpg (frame 65% into each shot)
import fs from "fs"; import { execFileSync } from "child_process";
const src = fs.readFileSync("src/ep/story.ts", "utf8"), w = JSON.parse(fs.readFileSync("src/ep/words.json")), B = [];
for (const x of w) (B[x.line] ||= []).push(x);
const W = (l, i) => Math.round(B[l][i].s * 30);
const WE = (l, i) => Math.round(B[l][i].e * 30);
const a = [...src.matchAll(/^  S\((.+?), "([\w-]+)"/gm)].map((m) => [Math.max(0, new Function("W", "WE", `return ${m[1]}`)(W, WE)), m[2]]);
const total = Math.ceil(w.at(-1).e * 30) + 8, list = a.map(([s], i) => Math.round(s + ((a[i + 1]?.[0] ?? total) - s) * 0.65));
fs.mkdirSync("out", { recursive: true });
fs.writeFileSync("out/shots.json", JSON.stringify({ total, shots: a.map((x) => x[0]), names: a.map((x) => x[1]) }));
console.log(a.map(([s, n], i) => `${i}:${n}@${s}(${((a[i + 1]?.[0] ?? total) - s) / 30 | 0}.${Math.round((((a[i + 1]?.[0] ?? total) - s) / 30 % 1) * 10)}s)`).join(" "));
fs.rmSync("out/chk", { recursive: true, force: true }); fs.mkdirSync("out/chk");
execFileSync("node", ["stills.mjs", "out/chk/a_", list.join(","), "0.25"], { stdio: "inherit" });
