# Abhav Rajit Nair

Strategy and sustainability consultant · Founder, International Matrix Foundation · UN Millennium Fellow · Electrical and Computer Engineering Undergraduate.

[**Live site →**](https://abhavnair.github.io/abhavnair-portfolio/)

---

## Try it

1. Watch the cinematic intro.
2. Move your cursor across the name and the dot field.
3. Pull the black ID card across the screen, let go and watch it snap back.
4. Click the role under the name to cycle titles.
5. Scroll: the name splits, the card swings away, the video pushes in.
6. Click a nav link to trigger the colour wipe.
7. Tilt a project card, then hit the moon (theme) and note (sound) buttons in the corner.

<details>
<summary><b>What's inside</b></summary>

<br>

- **Loader:** letterbox bars, light streak, film grain, shiny progress bar with a small percentage, then a split-screen reveal
- **ID card and lanyard:** black glossy card on a Verlet-rope strap. It swings once, settles, then only moves when touched. Pull it anywhere on screen and it stretches, thins and bounces back
- **Hero:** looping background video (hero only), per-letter cursor-reactive name, dot field with click ripples, scroll-driven exit
- **Motion:** smooth inertial scrolling (Lenis, desktop only), section wipe transitions, heading mask reveals, magnetic links, 3D project card tilt, context-aware cursor labels
- **About:** one-time word-by-word reveal, no scroll scrubbing, so it stays smooth on mobile
- **Stats:** staggered fade-in with a single count-up
- **Global work:** self-drawing timeline and an interactive map with World and India views. Click a place (Harvard, New York, UAE, IIT Bombay and more) to jump to the matching entry on the page
- **Skills:** chips pop in and drift
- **Footer:** socials, an inverted logo that glides into the centre and glows with the cursor, licence line
- **Aura:** a floating robot assistant (Abhav's personal AI assistant) with her own "Meet Aura" section and poster. Rule-based, no server. Answers about Abhav, general knowledge (80+ topics), maths and equations, 30 jokes, riddles, a quiz, games, timers, dates, text tools, and site controls (dark mode, sound, jump to sections). Remembers your name and taught answers on your device only. Takes a short flight every 10 seconds.
- **3D mode:** an optional "3D" button (next to sound and theme). Sections recede into a tunnel and tilt as you scroll, over a moving grid floor. Off by default, gentler on phones, hidden with reduced motion.
- **Extras:** light/dark theme (remembered), optional ambient sound (off by default), mobile menu, reduced-motion support

</details>

<details>
<summary><b>Tech notes</b></summary>

<br>

- Plain HTML, CSS and JavaScript. No framework, no build step
- Canvas 2D for the dot field and world map
- Verlet integration with distance constraints for the lanyard
- IntersectionObserver for reveals, counters, video play/pause and the footer animation
- Web Audio API for the sound toggle
- CSS custom properties drive theming and scroll-linked effects
- Only external dependencies: Google Fonts and Lenis (CDN, with a graceful fallback to native scroll)

</details>

<details>
<summary><b>Run locally</b></summary>

<br>

No build step. Open `index.html`, or serve it:

```bash
python3 -m http.server 8000
```

Then visit http://localhost:8000.

</details>

<details>
<summary><b>Deploy on GitHub Pages</b></summary>

<br>

1. Push everything to the repo root.
2. Settings → Pages → Deploy from a branch → `main` / `(root)`.
3. Hard refresh (Cmd+Shift+R) if you see an old version.

</details>

<details>
<summary><b>Files and images</b></summary>

<br>

```
.
├── index.html   content
├── style.css    styles
├── script.js    interactions
├── logo.png     header, loader, ID card, footer
├── preview.jpg  link preview image (1200x630)
├── Project-ANCHOR.pdf  strategy document linked from the Project ANCHOR card
├── photo.png    About section (transparent cut-out)
├── id-photo.jpg ID card photo
├── video/       hero.mp4 (wide), hero-mobile.mp4 (vertical 9:16), optional poster.jpg
├── logos/       logo1.png to logo10.png
└── photos/      projects-, global-, experience-, skills- (1 to 3 .jpg)
```

Filenames are lowercase and case-sensitive on GitHub Pages. Missing images and video are skipped without breaking the site.

</details>

<details>
<summary><b>Edit it</b></summary>

<br>

- Text, projects, timeline and skills: `index.html`
- Colours, fonts, spacing: variables at the top of `style.css`
- Animations, physics and the map: `script.js`

</details>

---

## Connect

[Email](mailto:abhavnairofficial@gmail.com) · [LinkedIn](https://www.linkedin.com/in/abhavnair) · [GitHub](https://github.com/abhavnair) · [Medium](https://medium.com/@abhavnairofficial)

Made with Coke Zero.

## License

© 2027 Abhav Rajit Nair. All rights reserved. No part of this site may be copied or reproduced without written permission.
