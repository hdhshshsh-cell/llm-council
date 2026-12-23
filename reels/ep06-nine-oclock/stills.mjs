// one bundle, many stills (run from the project folder): node stills.mjs <outprefix> <f1,f2,...> [scale]
// Uses the system headless shell (BROWSER env or the preinstalled Playwright one) when Remotion cannot download its own.
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "path";
const [pre, list, scale = "0.5"] = process.argv.slice(2);
const browserExecutable = process.env.BROWSER || "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const opts = { serveUrl, id: process.env.COMP || "Episode", browserExecutable, chromiumOptions: { gl: "swangle" }, timeoutInMilliseconds: 240000 };
const composition = await selectComposition(opts);
const frames = list.split(",").map(Number);
const t0 = Date.now();
for (let i = 0; i < frames.length; i += 4) {
  await Promise.all(frames.slice(i, i + 4).map((frame) => renderStill({ ...opts, composition, frame, output: `${pre}${String(frame).padStart(4, "0")}.jpg`, imageFormat: "jpeg", jpegQuality: 88, scale: Number(scale) })));
}
console.log("done", frames.length, "stills", (Date.now() - t0) / 1000, "s");
