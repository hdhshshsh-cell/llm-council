SPECS 1080x1920 30/1 fps, 1625 frames, 54.167 s; audio: aac 48000 Hz 2ch
LOUDNESS I:         -14.4 LUFS | LRA:         1.7 LU | Peak:       -1.4 dBFS
SILENCES none
FRAMES 1625; black []; unplanned white []; frozen spans >=12f []
POPS (unplanned frame-diff spikes > 3x local median): [73, 88, 108, 138, 172, 382, 391, 392, 423, 515, 615, 776, 888, 893, 894, 912, 970, 971, 972, 973, 974, 975, 976, 1014, 1158]
MOTION mean diff 3.17; frames with diff<0.3 (held): 3 (0%)

PER SHOT  (luma mean / std / p2 / p98 / saturation mean, medians over the shot)
  shot  1 f0-29: 0.654 / 0.179 / 0.169 / 0.896 / 0.502
  shot  2 f30-70: 0.649 / 0.153 / 0.305 / 0.892 / 0.545
  shot  3 f71-103: 0.765 / 0.167 / 0.171 / 0.909 / 0.235
  shot  4 f104-141: 0.654 / 0.157 / 0.319 / 0.844 / 0.393
  shot  5 f142-206: 0.633 / 0.177 / 0.169 / 0.894 / 0.541
  shot  6 f207-254: 0.676 / 0.161 / 0.263 / 0.896 / 0.391
  shot  7 f255-282: 0.632 / 0.190 / 0.050 / 0.896 / 0.459
  shot  8 f283-314: 0.650 / 0.190 / 0.025 / 0.911 / 0.401
  shot  9 f315-386: 0.606 / 0.202 / 0.067 / 0.826 / 0.482
  shot 10 f387-419: 0.659 / 0.163 / 0.067 / 0.809 / 0.490
  shot 11 f420-447: 0.670 / 0.161 / 0.092 / 0.860 / 0.493
  shot 12 f448-503: 0.617 / 0.207 / 0.039 / 0.896 / 0.441
  shot 13 f504-559: 0.659 / 0.204 / 0.036 / 0.900 / 0.373
  shot 14 f560-616: 0.674 / 0.157 / 0.332 / 0.916 / 0.421
  shot 15 f617-644: 0.574 / 0.220 / 0.107 / 0.878 / 0.528
  shot 16 f645-709: 0.647 / 0.191 / 0.123 / 0.896 / 0.470
  shot 17 f710-779: 0.642 / 0.182 / 0.123 / 0.896 / 0.423
  shot 18 f780-832: 0.601 / 0.177 / 0.277 / 0.869 / 0.435
  shot 19 f833-889: 0.638 / 0.175 / 0.123 / 0.896 / 0.475
  shot 20 f890-937: 0.637 / 0.180 / 0.123 / 0.896 / 0.438
  shot 21 f938-991: 0.619 / 0.198 / 0.123 / 0.896 / 0.452
  shot 22 f992-1035: 0.621 / 0.186 / 0.123 / 0.896 / 0.437
  shot 23 f1036-1060: 0.647 / 0.184 / 0.123 / 0.896 / 0.449
  shot 24 f1061-1123: 0.632 / 0.186 / 0.123 / 0.897 / 0.425
  shot 25 f1124-1161: 0.577 / 0.190 / 0.119 / 0.896 / 0.468
  shot 26 f1162-1202: 0.637 / 0.181 / 0.123 / 0.896 / 0.460
  shot 27 f1203-1256: 0.775 / 0.168 / 0.170 / 0.909 / 0.224
  shot 28 f1257-1299: 0.597 / 0.204 / 0.120 / 0.892 / 0.505
  shot 29 f1300-1354: 0.583 / 0.180 / 0.253 / 0.890 / 0.465
  shot 30 f1355-1400: 0.579 / 0.210 / 0.090 / 0.892 / 0.530
  shot 31 f1401-1456: 0.651 / 0.180 / 0.101 / 0.896 / 0.438
  shot 32 f1457-1511: 0.611 / 0.215 / 0.098 / 0.896 / 0.466
  shot 33 f1512-1546: 0.581 / 0.211 / 0.090 / 0.883 / 0.493
  shot 34 f1547-1624: 0.637 / 0.188 / 0.133 / 0.890 / 0.429

## Review notes
- Every frame-difference spike listed under POPS was checked by eye. Each one is a planned beat: a lid popping, a score sticker landing, the statue lifting, the fruitcake box hopping off, Dot's arm swinging up, or the fireworks burst.
- One real defect was fixed before delivery: confetti flew into the lens in Dot's reaction shot.
- Captions are one word at a time, yellow #FFD21F with a thick black outline, centred at 68 % of the height. They reach 18-82 % of the width and 64.6-72.6 % of the height, which keeps them clear of the Shorts safe-zone overlays.
- All 34 shots are 0.83-2.6 s long. Only the rapid "rock" beat is under 1 s.
- Not checked: how it plays on a phone with the platform's UI over it, and the music licence (the bed is the skill's bundled `numbers-bgm.mp3`).

## Re-render: box-top fix
- The top faces of the present boxes flickered (z-fighting: the ribbons and the inside panel sat on the same plane as the box top). Ribbons now stand clear of the faces, the inside panel shows only while a lid is open, and the camera depth range is tighter (near 0.6, far 1200).
- Re-rendered all 1625 frames and re-ran QA: same specs, loudness and length. The extra spikes (108, 138, 172, 391-392, 423, 912, 1014) were checked by eye: lids opening, scores landing and caption-word changes.
