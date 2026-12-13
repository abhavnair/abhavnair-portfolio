# Abhav Rajit Nair | Portfolio

Personal portfolio of Abhav Rajit Nair: strategy and sustainability consultant, founder of the International Matrix Foundation, UN Millennium Fellow, and Electrical and Computer Engineering undergraduate.

**Live site:** https://abhavnair.github.io/abhavnair-portfolio/

## Overview

A minimalist, scroll-driven portfolio on a white background. The page responds to the cursor and to scrolling, and works on desktop and mobile.

## Features

- Interactive dot field background that reacts to the cursor and ripples on click or tap
- Hero name whose letters get bolder as the cursor approaches
- Rotating role headline (click to cycle)
- Introduction statement that lights up word by word as you scroll
- Stats that count up and fill a progress line as you scroll
- Scrolling ribbon of organisations
- Projects grid with a featured project and cards that fade in as you reach them
- Global work timeline that focuses on the entry at the centre of the screen
- Experience, education and skills sections
- Mobile layout with a full-screen menu and touch-friendly interactions
- Respects reduced-motion settings

## Structure

```
.
├── index.html   # Page content and structure
├── style.css    # Styles, layout and responsive rules
├── script.js    # Interactions: dot field, scroll effects, menu
└── README.md
```

## Run locally

No build step or dependencies. Open `index.html` in a browser.

To serve it locally instead:

```bash
python3 -m http.server 8000
```

Then visit http://localhost:8000.

## Deploy with GitHub Pages

1. Push `index.html`, `style.css` and `script.js` to the repository root.
2. Go to Settings, then Pages.
3. Under "Build and deployment", choose "Deploy from a branch", select `main` and `/ (root)`, then save.
4. After the build finishes, the site is live. Hard refresh (Cmd+Shift+R) if you see an old version.

## Updating content

- Text, projects, timeline entries and skills are all in `index.html`.
- Colours, fonts and spacing are set by the variables at the top of `style.css`.
- Interactions are in `script.js`.

## Built with

- HTML, CSS and vanilla JavaScript (no frameworks)
- Fonts from Google Fonts: Bricolage Grotesque and Hanken Grotesk

## Contact

- Email: abhavnairofficial@gmail.com
- LinkedIn: https://www.linkedin.com/in/abhavnair
- GitHub: https://github.com/abhavnair
- Medium: https://medium.com/@abhavnairofficial

## License

All content, including text and personal information, is © Abhav Rajit Nair. All rights reserved.
