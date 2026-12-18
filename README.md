# Language of Love

A standalone Three.js generative flower made from 22,186 multilingual text particles. The bloom is built as layered, cupped petals with a green stem and leaves. Particles assemble from a scattered field and the flower can be rotated by dragging and zoomed with the mouse wheel.

## Run locally
Serve this folder over HTTP (ES modules do not run reliably from file://):

```bash
python -m http.server 8000
```

Open http://localhost:8000.

## GitHub Pages
In repository Settings → Pages, select **Deploy from a branch**, choose **main** and **/(root)**, then save. The site uses Three.js from jsDelivr and Google Fonts. The on-screen language counter follows the visual reference; the current animation cycles a curated set of multilingual phrases rather than claiming a verified translation in every one of 117 languages.
