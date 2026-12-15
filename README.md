# Henzienigma — website

Single-page website for Henzienigma, a meditation centre in Ludhiana.
Plain HTML, CSS and JavaScript with GSAP for animation. There is no build step and no framework.

## Folder structure

```
website-2/
├── index.html                  All pages live here as <section class="page">
├── css/
│   └── style.css               All styles (sections are marked with comment headers)
├── js/
│   ├── app.js                  All interactions (see "Code map" below)
│   └── vendor/
│       └── gsap.min.js         GSAP 3.12.5 (animation library, kept locally)
└── assets/
    ├── audio/
    │   └── meditation-tone.mp3 Background sound (loops, starts on first click/key)
    ├── video/
    │   ├── intro.mp4           Intro loop, 1920×1080, no audio
    │   └── intro-poster.jpg    First frame of the intro (also the breathing-card background)
    └── images/
        ├── menu/               The 4 pictures in the menu's round frame (menu = home page)
        ├── henzi/              portrait-1…8 (About page), session-1…6 (About page gallery)
        ├── sessions/           Photos on the Meditation page
        └── social-cause/       Banner on the Social Cause page
```

## Run locally

Open `index.html` in a browser, or serve the folder:

```
npx serve .
```

Everything works from `file://` except sending the booking form. Locally, the form falls back to opening an email.

## Pages and routing

Routing uses the URL hash: `#/about`, `#/meditation`, `#/cause`, `#/book`, `#/faq`, `#/contact`.

- With no hash, the site goes to **home**, which is the menu.
- The first visit shows the **intro**:
  1. The video plays.
  2. Seven chakras light up from root to crown.
  3. The visitor presses ENTER or any key.
  4. The menu opens out of the light.

## Code map (`js/app.js`, top to bottom)

| Section | What it does |
|---|---|
| Background sound | Two audio players crossfade for a gap-free loop |
| Intro video | Parallax, golden motes, the 7 chakras (`CHAKRAS` array), cycling teachings |
| Intro / ENTER | Loader, intro timeline, any-key-to-enter, the ENTER dive into the menu |
| Ink transition / Router | `showPage()`, `hashchange`; home = menu |
| Menu | `openMenu()`, `closeMenu()`, hover picture swap (`MN_CAPTIONS`) |
| About page | Polaroid deck, sticky story, word light-up, gallery and lightbox |
| FAQ, booking form, WhatsApp, breathing exercise | Self-contained blocks near the end |

## Deployment (Netlify)

1. Deploy the folder as is. There is no build command, and the publish directory is the repo root.
2. **Booking form:** it uses Netlify Forms (`name="booking"`). After the first deploy:
   - In Netlify, go to *Forms* and check that form detection is on and that "booking" appears.
   - Add an email notification so the requests reach the centre.
3. Any other static host also works, but the booking form will need another form backend.

## External services

These are still loaded from the internet:

- Google Fonts: Fraunces, Cormorant Garamond, Instrument Serif, Inter and Pinyon Script.
- The Google Maps embed on the Contact page.
- WhatsApp click-to-chat link (+91 98153 75455).
- Links to the Facebook page and group.

## Content to update

- Phone, email and address appear in the Contact page, the menu footer and the WhatsApp link (all in `index.html`).
- The teachings on the intro are in the `TEACH` array in `js/app.js`.

## Before going live

- The photos of Henzi and the sessions came from henzienigma.com. Confirm with Henzienigma that they may be used.
- The intro video was taken from a Pinterest download. Confirm the license, or replace `assets/video/intro.mp4` with a 16:9 clip.
  - If you replace it, the chakra positions in the `CHAKRAS` array (y %) and `--ox / --oy` in `#intro` (css) are tuned to the current figure.
- The menu tree photo is from Unsplash (free to use under the Unsplash license).
- The background music is "Pure Meditation Tone" by gigidelaromusic (Pixabay). Check its license terms.
- GSAP is free under the GSAP standard license.

Design & development: WottaCore Digital Solution.
