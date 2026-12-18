# Episode 1: Midnight Presents

Made with `.claude/skills/roblox-reels` (based on its `hat-town` template). The script, cast, twist and shot plan are in [SCRIPT.md](SCRIPT.md), and the approval stills are in `preview/`.

```bash
npm install
node stills.mjs out/stills/a_ 20,285,1045 0.5    # stills (uses the preinstalled headless Chromium)
```
| Path | What it is |
|---|---|
| `story/script.txt` | Narration, one line per script line |
| `src/ep/story.ts` | Shot plan and per-frame direction, anchored to word times with `W(line, word)` |
| `src/ep/world.ts` | The pastel midnight town square, tree, clock tower, snow, fireworks, confetti |
| `src/ep/chars.ts` | The cast (oversized heads, decal faces) and the living presents |
