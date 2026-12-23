# QA: Episode 6 "Nine O'Clock"
- 1080x1920, 30 fps, 1945 frames, 64.83 s, H.264 + AAC 48 kHz stereo, -14.5 LUFS, peak -1.4 dBFS
- No black, white or frozen frames; no silences
- Found and fixed: the ground flashed the wrong colour for single frames (884, 1765). Full re-render; `flashcheck.py` no longer flags them. Remaining flags are knocking arms and the CLANG screen shake
- Speech recognition on the mix matches the script
- First and last frame match for the loop
- Music is original, synthesized in `audio/mix.py`
- Not checked: playback on a phone with app buttons on top
