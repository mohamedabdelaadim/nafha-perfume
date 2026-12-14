# Nafha

Landing page for a fictional Gulf oud and perfume house. A scroll story through four scents, with a bottle that turns 360 degrees as you scroll.

![Nafha home page](screenshot.png)

**Live:** https://nafha-oud.vercel.app

## Effects
- A scroll-scrubbed 360 degree bottle turn (WebP image sequence from an AI-generated video, upscaled with Real-ESRGAN)
- The liquid in the bottle is recoloured per scent by a small WebGL shader and one mask atlas, so no extra frame sets are downloaded
- The whole page recolours per scent as you scroll
- Word-by-word headings and a wordmark intro
- Arabic and English with a full right-to-left layout; respects reduced motion

## Tech stack
Vite, plain JavaScript, GSAP + ScrollTrigger, Lenis, self-hosted fonts. Static build, no backend.

## Run locally
```
npm install
npm run dev
```

## Notes
The brand, prices, figures and people are invented and marked as samples. Forms send nothing. Photo sources are in [PHOTOS.md](PHOTOS.md), design decisions in [DESIGN.md](DESIGN.md).

Demo concept by Mohamed Abdelaadim: [github.com/mohamedabdelaadim](https://github.com/mohamedabdelaadim)
