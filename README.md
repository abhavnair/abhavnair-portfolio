# Abhav Rajit Nair | Portfolio

Personal portfolio of Abhav Rajit Nair: strategy and sustainability consultant, founder of the International Matrix Foundation, UN Millennium Fellow, and Electrical and Computer Engineering student.

**Live site:** https://abhavnair.github.io/abhavnair-portfolio/

## Overview

A minimalist, scroll-driven portfolio on a white background. The page responds to the cursor and to scrolling, and works on desktop and mobile.

## Features

- Loading intro with a progress counter and a curtain reveal
- Draggable ID card on a lanyard in the hero, with rope physics
- Interactive dot field background that reacts to the cursor and ripples on click or tap
- Hero name whose letters change weight with the cursor, plus floating shapes and a live clock
- Scrolling ticker of roles and a moving strip of associated organisation logos
- About section with a photo that reveals as you scroll
- Stats that count up and fill a progress line as you scroll
- Projects, Global work, Experience and Skills shown as boxed cards, each with a photo carousel beside it
- Cursor spotlight on cards and live indicators on ongoing roles
- Mobile layout with a full-screen menu and touch-friendly interactions
- Respects reduced-motion settings

## Structure

```
.
├── index.html     # Page content and structure
├── style.css      # Styles, layout and responsive rules
├── script.js      # Interactions: loader, lanyard physics, dot field, carousels
├── logo.png       # Header, loader and ID card logo
├── photo.jpg      # About section and ID card photo
├── logos/         # logo1.png to logo10.png (Associated with strip)
├── photos/        # Carousel photos (see below)
└── README.md
```

## Images to add

All filenames are lowercase and case-sensitive on GitHub Pages. Missing images are skipped without breaking the site.

| Location | Files |
|---|---|
| Root | `logo.png`, `photo.jpg` |
| `logos/` | `logo1.png` to `logo10.png` |
| `photos/` | `projects-1.jpg` to `projects-3.jpg` |
| `photos/` | `global-1.jpg` to `global-3.jpg` |
| `photos/` | `experience-1.jpg` to `experience-3.jpg` |
| `photos/` | `skills-1.jpg` to `skills-3.jpg` |

## Run locally

No build step or dependencies. Open `index.html` in a browser.

To serve it locally instead:

```bash
python3 -m http.server 8000
```

Then visit http://localhost:8000.

## Deploy with GitHub Pages

1. Push all files and folders to the repository root.
2. Go to Settings, then Pages.
3. Under "Build and deployment", choose "Deploy from a branch", select `main` and `/ (root)`, then save.
4. After the build finishes, the site is live. Hard refresh (Cmd+Shift+R) if you see an old version.

## Updating content

- Text, projects, timeline entries and skills are all in `index.html`.
- Colours, fonts and spacing are set by the variables at the top of `style.css`.
- Interactions and animations are in `script.js`.

## Built with

- HTML, CSS and vanilla JavaScript (no frameworks)
- Fonts from Google Fonts: Bricolage Grotesque and Hanken Grotesk

## Contact

- Email: abhavnairofficial@gmail.com
- LinkedIn: https://www.linkedin.com/in/abhavnair
- GitHub: https://github.com/abhavnair
- Medium: https://medium.com/@abhavnairofficial

## License

All content, including text, images and personal information, is © Abhav Rajit Nair. All rights reserved.
