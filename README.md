# MotionSites — launch film

A 15-second launch film for [motionsites.ai](https://motionsites.ai), built as one deterministic HTML file and rendered frame by frame.

**Watch:** open `index.html` (needs a local server for the video, or serve the folder), or play `assets/motionsites-launch.mp4` directly.

| | |
|---|---|
| Runtime | 15.000 s · 30 beats at 120 BPM |
| Picture | 1920 × 1080 · 60 fps · H.264 High · CRF 16 · 4.99 MB |
| Sound | AAC 256 kbps, written in code with `OfflineAudioContext` |
| Method | every frame computed by `window.seek(t)`; no CSS animation, no timers, no state carried between frames |

## Storyboard

| Beats | Time | Scene |
|---|---|---|
| 1–4 | 0.0 | **Hook.** "BUILDING A SITE / TAKES WEEKS." The wrong word is struck out, the caret rises and types MINUTES. in violet. |
| 4–9 | 2.0 | **Library.** The template grid, search typing "alpine", the first card lifting. |
| 9–14 | 4.5 | **Detail.** Alpine Home preview and the action panel; the scrollbar thumb becomes the through-line. |
| 14–19 | 7.0 | **Build.** A prompt card unfolds into a full page; the caret becomes the LIVE dot. |
| 19–24 | 9.5 | **Traction.** 0 → 1,000,000 monthly visitors; one bar on an eight-month axis. |
| 24–30 | 12.0 | **Payoff.** The caret becomes the logo stem; name, milestone, thank you. |

The through-line object is **the caret**: typing cursor → scrollbar thumb → button caret → LIVE dot → chart bar → logo stem. It is one DOM element for the whole film.

## Rebuild

```bash
# 1. bundle font + logo into one offline file
cd render && node build.js                     # writes ../launch.html

# 2. frames: 2700 stills at 180 fps (frame n = n / 180 s)
node render.js start=0 end=2700 fps=180 out=<frames dir> quality=97

# 3. score: deterministic Web Audio render to WAV
node audio.js                                  # writes ../assets/score.wav

# 4. motion blur, 60 fps, mux
ffmpeg -framerate 180 -i <frames>/f_%05d.jpg -i ../assets/score.wav \
  -filter_complex "[0:v]tmix=frames=3,select='eq(mod(n,3),2)',setpts=N/(60*TB)[v]" \
  -map "[v]" -map 1:a -r 60 -c:v libx264 -crf 16 -preset slow -pix_fmt yuv420p \
  -profile:v high -c:a aac -b:a 256k -movflags +faststart -shortest \
  ../assets/motionsites-launch.mp4
```

`tmix` averages three half-frame steps (1/60 s of shutter) and every cut lands on a multiple of three subframes, so no cut is ever blended across scenes.

Requires Node 20+, Chrome, `playwright-core` and ffmpeg.

## Files

```
index.html          launch page (video, sound toggle, facts)
film.html           the film itself: one self-contained HTML file, seekable
src/anim.js         timeline: scenes, camera, caret, cursor, count-up
src/anim.css        fixed 1920x1080 layout
src/anim.html       markup
render/build.js     inlines the font and logo
render/render.js    Playwright frame renderer
render/times.js     stills at explicit times
render/audio.js     the 120 BPM score
assets/             logo, Roboto Flex, poster, scored film
```

## Limits

- The MotionSites interface is rebuilt as vectors from the real site (nav, categories, template names, detail panel). It is a reproduction, not a screen recording, and it does not claim to be pixel-identical.
- The only performance figure used is the one supplied: 1,000,000 monthly visitors eight months after launch. No monthly series is invented, so the chart carries one bar and eight ticks.
- The film is an independent piece of work; the MotionSites name and logo belong to their owner.
