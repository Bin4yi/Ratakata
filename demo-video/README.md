# Ratakata demo video

A Remotion project that builds the under-2-minute demo video: 1920×1080, 30 fps.

## Build

```bash
cd demo-video
npm install
npm run voice          # import voice + music from voice/incoming and music/incoming
npm run render         # out/ratakata-demo.mp4 (with music)
npm run render:nobgm   # out/ratakata-demo-nobgm.mp4
npm run studio         # live preview / scrubbing in the browser
```

## How it fits together

| Part | Where |
|---|---|
| Narration text, voice style, pronunciation | `narration.json` (scenes d01–d12) |
| Scene timing | `src/timeline.ts`: each scene lasts as long as its recorded line (`public/voice/durations.json`) plus a short pause, with a minimum per scene |
| Word-synced hits | `wordAt(scene, wordIndex)` in `src/fx.tsx`: slams, chips and SFX land on the spoken word |
| Scenes | `src/shots/Story.tsx` (intro, problem, Kamala, outro), `Discover.tsx` (camera scan + trade data), `Steps.tsx` (learn, market, approve, sell, why AI, tech hub, languages) |
| Map intro + logo | `src/MapIntro.tsx`; layers in `public/brand` (made by `scripts/split-logo.py`) |
| Real app screens | `public/screens`, captured from the running app by `../scripts/capture-demo-screens.mjs` |
| Clips, images, music, voice | `public/clips` (c01–c08), `public/img`, `public/music/bgm.mp3`, `public/voice` |
| Sound effects | `public/sfx` (Mixkit free licence, see `ATTRIBUTION.md`) |

The prompts used to make the voice, music and clips are in [VOICE_AND_MUSIC.md](VOICE_AND_MUSIC.md). A missing clip falls back to its still image.

## Assets (not in git)

Media files are kept out of the repository. Get the `ratakata_demo_assets` folder from the team drive, or rebuild each part:

| Folder | How to get it |
|---|---|
| `public/clips/c01–c08.mp4` | Veo clips from the prompts in `VOICE_AND_MUSIC.md` (mute, H.264) |
| `public/voice/*.mp3`, `public/music/bgm.mp3` | Put Gemini recordings in `voice/incoming` and `music/incoming`, then run `npm run voice` |
| `public/screens/*.png` | `node scripts/capture-demo-screens.mjs` from the repo root, with the app running on :3100 |
| `public/img/*.png` | `node scripts/gen-images.mjs` (Meta image model); `thumb-kamala.png` is a frame from clip c03 |
| `public/brand/*.png` | `python ../scripts/make-logo-assets.py`, then `python scripts/split-logo.py` |
| `public/sfx/*.mp3` | Copy from the video-shotcraft template (`template/public/audio`); licences in `public/sfx/ATTRIBUTION.md` |
| `public/fonts/*.woff2` | Google Fonts (OFL): Fraunces 700, Inter 400/600/700, Noto Sans Sinhala 400/700, Noto Sans Tamil 700 |

## Credits

- Motion techniques and helper code are adapted from [video-shotcraft](https://github.com/Vincentwei1021/video-shotcraft) (Apache-2.0; licence in `src/vendor/LICENSE-video-shotcraft.txt`): slam and impact hits, scan brackets, whip pans with motion blur, the quad split, the integration hub and the trailer bumper.
- Remotion is free for individuals and small teams. Larger companies need a Remotion company licence.
