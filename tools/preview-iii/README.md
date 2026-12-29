# Cinematics III · offline exporter

The offline shots and the game share src/cine-iii.js. This tool renders high-resolution video copies. Live battles use the adaptive game camera. The camera, particles and geometry use a frame clock in seconds and a 900 × 1600 design space. The only imported art is the game's ravine. The Foley script synthesizes sound effects offline. No game state is read.

Use Node with @napi-rs/canvas (tested with 0.1.100), Noto Serif CJK JP, C059, Python with NumPy and SciPy, and FFmpeg with libx264. Run from this directory. Use dedicated absolute output paths outside the checkout. The gallery expects plain HTTP or HTTPS on the same origin as its media.

```bash
export OUT=/workspace/review/iii
export DEST=/workspace/Shindai-preview/cinematics-iii
mkdir -p "$OUT"
./shot Kirin still 1.2 2.92 3.6
./film Kirin Rasenshuriken Firestorm Rescue Jonin
./encode
python3 foley.py
./package
PREVIEW=http://127.0.0.1:3000/cinematics-iii/ node check.cjs
```

The check uses Playwright and Chromium. It loads the reel, selects, plays and seeks through each video, replays the last one and checks the viewport at phone and tablet sizes. The ZIP contains the five high bitrate H.264/AAC masters. The gallery and reel use smaller 1080 × 1920 copies. All run at 30 frames per second.
