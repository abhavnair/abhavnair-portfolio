# Abhav Rajit Nair

Strategy and sustainability consultant · Founder, International Matrix Foundation · UN Millennium Fellow · Electrical and Computer Engineering student.

[**Live site →**](https://abhavnair.github.io/abhavnair-portfolio/) · [Research paper (Zenodo)](https://zenodo.org/records/25568098) · DOI [10.5281/zenodo.25568098](https://doi.org/10.5281/zenodo.25568098) · ORCID [0009-0006-5794-1145](https://orcid.org/0009-0006-5794-1145)

A framework-free portfolio (HTML, CSS, JavaScript) with its own physics engine, a hybrid AI assistant and a 3D page mode. This README is organised in three zoom levels: **L0** the whole system, **L1** each subsystem, **L2** the internals, folded under *Zoom in* sections. On GitHub, any diagram can be opened full screen with the expand control in its top-right corner.

---

## Contents

1. [L0: System at a glance](#l0-system-at-a-glance)
2. [L1: Site engine](#l1-site-engine)
3. [L1: Aura, the hybrid assistant](#l1-aura-the-hybrid-assistant)
4. [Evaluation](#evaluation)
5. [Research](#research)
6. [Repository map](#repository-map)
7. [Design decisions and known limits](#design-decisions-and-known-limits)

---

## L0: System at a glance

```mermaid
flowchart LR
  V([Visitor]) --> B
  subgraph B["Browser: static site on GitHub Pages"]
    direction TB
    H["index.html + style.css"]
    S["script.js"]
    S --> SITE["Site engine<br/>loader, lanyard physics, Lenis,<br/>map, 3D mode, carousel"]
    S --> AURA["Aura<br/>rules, semantic search,<br/>voice, tour, games"]
  end
  AURA -. "lazy, once" .-> CDN[("jsDelivr<br/>Transformers.js + MiniLM")]
  AURA -- "only if unresolved,<br/>after consent" --> W
  subgraph E["External services"]
    direction TB
    W["Cloudflare Worker<br/>origin check, rate limit, secrets"]
    W --> G["Gemini 3.5 Flash Lite"]
    W -. "optional" .-> T["Tavily web search"]
  end
```

| Layer | Technology | Notes |
|---|---|---|
| Markup, styling | HTML5, CSS3 with custom properties | Light and dark themes via `html[data-th]`, remembered in `localStorage` |
| Behaviour | Vanilla JavaScript, two IIFEs in `script.js` | No framework, no build step |
| Rendering | Canvas 2D (dot field, world map), SVG (lanyard strap, Aura), CSS 3D transforms | |
| Smooth scroll | Lenis 1.1.18 (CDN) | Skipped when reduced motion is on; native scroll otherwise |
| Physics | Verlet integration with distance constraints | Lanyard and ID card |
| Audio, speech | Web Audio API, Web Speech API | Sound toggle, Aura's voice and mic |
| On-device ML | Transformers.js 2.17.2, `Xenova/all-MiniLM-L6-v2` (quantised, 384 dimensions) | Loaded on demand |
| Server | Cloudflare Worker (free tier) | Holds API keys, relays to Gemini and Tavily |
| Only runtime dependencies | Google Fonts, Lenis, Transformers.js | All degrade gracefully |

---

## L1: Site engine

```mermaid
flowchart TD
  L["Loader<br/>cinematic reveal, progress bar"] --> HERO["Hero<br/>video, dot field, name, ID card"]
  HERO --> SC["Scroll engine<br/>Lenis + section wipes + reveals"]
  SC --> SEC["Sections<br/>About, Numbers, Projects, Global work,<br/>Experience, Skills, Aura, Research, Contact"]
  SEC --> X["Optional modes<br/>3D fly-through, dark theme, sound"]
  SEC --> AU["Aura layer<br/>fixed, above every section"]
```

| Feature | How it works |
|---|---|
| **Loader** | Letterbox bars, light streak, film grain and a shiny progress bar, then a split-screen reveal. The page is `body.loading` until it finishes, and Aura and the page-awareness observers stay idle during it |
| **ID card and lanyard** | Black glossy card on a 12-point Verlet rope. Opening burst, settle, then only moves when touched. Pull it anywhere and it stretches, thins and recoils |
| **Hero** | Looping video (hero only, paused off-screen by IntersectionObserver), per-letter cursor-reactive name, dot field with click ripples, scroll-driven exit |
| **Reveals** | One IntersectionObserver per concern (reveals, counters, video, footer). About text reveals word by word once, with no scroll scrubbing, so mobile stays smooth |
| **Global map** | Canvas map with World and India views. Each pin links to its timeline entry through `goHash()`, which also drives section wipes |
| **Projects** | Cards with 3D tilt, plus the Aura project card with a link to the technical case study |
| **Research** | A standalone working-paper card, then a 3D Medium carousel |
| **Accessibility** | Reduced-motion paths for every animation, keyboard operation for the ID card and carousel, ARIA live regions in Aura |

<details>
<summary><b>Zoom in: lanyard physics (L2)</b></summary>

<br>

The rope is 12 points. Point 0 is pinned to the anchor. The card hangs from the last point and is rotated by a damped spring that reads the angle of the last rope segment.

```mermaid
flowchart TD
  A["Per frame"] --> B["Integrate points 1..11<br/>velocity = (x - prevX) * damping<br/>damping = 0.5^dt, velocity clamped<br/>add gravity 2400 * dt^2"]
  B --> C["Add the opening 'burst' drive<br/>faded in after 6 s, off while dragging"]
  C --> D["Relax distance constraints<br/>6 passes over all segments<br/>correction factor 0.55"]
  D --> E{"Dragging?"}
  E -- yes --> F["Pin last point to pointer"]
  E -- no --> G["Free"]
  F --> H["Card angle spring<br/>accel = (target - angle) * 140 - vel * 7"]
  G --> H
  H --> I["Render: card transform,<br/>strap path, strap width"]
  I --> J["Width = 24 / sqrt(stretch)<br/>clamped to 6..24 px"]
```

- **Why constraints, not springs:** a distance constraint is stable at large stretch. Stretching the strap across the screen and releasing it recoils without exploding.
- **Elasticity:** each segment may exceed its rest length. The pull is corrected a fraction (0.55) per pass, so the strap visibly stretches and then returns.
- **Weights:** the pinned end gets weight 0, the card end 0.5, so the card drags the rope more than the rope drags the anchor.
- **Strap thinning:** the visible width falls with the square root of total length over rest length, which gives the "stretched rubber" look without changing the rope model.

</details>

<details>
<summary><b>Zoom in: 3D fly-through mode (L2)</b></summary>

<br>

Turning on 3D tilts the whole page into a floor you fly along. The hard part is not the transform. It is stopping the transformed content from inflating the scrollable area, which made the end of the page scroll forever.

```mermaid
flowchart TD
  T["Click 3D"] --> C1["html.d3 on<br/>force dark theme, remember previous"]
  C1 --> M["main wrapped in #mainclip<br/>display:block, overflow:clip, contain:paint"]
  M --> R["rAF loop: paint()"]
  R --> P{"Scroll moved,<br/>or still easing?"}
  P -- no --> SK["Skip frame"]
  P -- yes --> TF["main.style.transform =<br/>perspective, rotateX(tilt), rotateZ(sway)<br/>transform-origin follows scroll"]
  TF --> HUD["Update grid offset, section HUD, depth ruler"]
  PH{"Phone profile?"} --> |yes| L["tilt 26 deg, perspective 1700,<br/>no glow, no blur, no extra layers,<br/>hero video paused"]
  PH --> |no| D["tilt 55 deg, perspective 1100,<br/>full glow"]
```

| Parameter | Desktop | Phone (width 900px or less, or coarse pointer) |
|---|---|---|
| Tilt | 55° | 26° |
| Perspective | 1100px | 1700px |
| Origin anchor | 50% of viewport | 56% of viewport |
| Sway | up to 3° | up to 0.8° |
| Extras | Glow, grid floor, fog, depth ruler | Reduced: no box-shadow glow, no backdrop blur or filters inside `main`, no `will-change`, particles and fog hidden |

`#mainclip` is `display: contents` normally, so it changes nothing in the regular layout. Only `html.d3` makes it a clipping box. Idle frames return early (`paint.did`) so a still page costs nothing.

</details>

<details>
<summary><b>Zoom in: Medium 3D carousel (L2)</b></summary>

<br>

The horizontal swipe is the browser's own scroll-snap, so touch inertia, trackpads and keyboards feel native. The 3D look is a pure function of each card's distance from the centre, recomputed on scroll.

```mermaid
flowchart LR
  S["scroll event"] --> RAF["requestAnimationFrame<br/>(one per frame)"]
  RAF --> D["For each card:<br/>d = (cardCentre - viewCentre) / cardWidth"]
  D --> TR["transform: perspective(900px)<br/>translateZ(-|d| * 70px)<br/>rotateY(-d * 34deg)<br/>scale(1 - 0.07 * |d|)"]
  D --> OP["opacity = 1 - 0.26 * |d|"]
  D --> ON["|d| under 0.5 gets class .on"]
```

- Cards are anchors. A side card moves to the centre first and only the centred card opens its link, so a swipe never opens an article by accident.
- Mouse drag is added for desktop (pointer events, snap disabled while dragging, snap to nearest on release). Touch and trackpad use native scroll.
- Left and right arrow keys and two buttons move one card at a time. Article data (title, link, cover) lives in one `MEDIUM` array.

</details>

---

## L1: Aura, the hybrid assistant

Aura is the assistant in the corner of the page. She tries the cheapest method that can answer, and only leaves the browser when nothing local can.

```mermaid
flowchart TD
  Q["Visitor input<br/>(120 characters max)"] --> P["Normalise, repair typos, parse commands"]
  P --> R{"Rule or tool<br/>can answer?"}
  R -- yes --> L["Local reply<br/>text, links or a page action"]
  R -- no --> I["Rank up to 4 passages<br/>MiniLM cosine, or keyword fallback"]
  I --> S{"Top score"}
  S -- "0.70 or more" --> L2["Answer straight from the page,<br/>with a See button"]
  S -- "0.42 to 0.70" --> C1["Escalate with up to 4 passages"]
  S -- "under 0.42" --> C2["Escalate without passages"]
  C1 --> K{"Consent given,<br/>under 25 calls?"}
  C2 --> K
  K -- no --> F["Usable excerpt or<br/>'I skipped the cloud request'"]
  K -- yes --> W["Worker: Gemini, optional Tavily"]
  W -- ok --> A["Answer + up to 3 source links"]
  W -- "error or timeout" --> F
```

| Capability | Where it runs | Cloud request |
|---|---|---|
| About Abhav: projects, experience, skills, contact | Rules, then semantic search of the live page | No (unless unresolved) |
| Maths: expressions, factorials, percentages, linear and quadratic equations | Recursive-descent parser and solver | No |
| Tools: timers, dates and countdowns, text tools, unit conversions | Rules | No |
| Games: quiz, hangman, word scramble, trivia, daily challenge, catch-me | Rules | No |
| Site control: sections, theme, sound, 3D mode, tour | Rules | No |
| General or current-events questions | Semantic search, then Gemini, then optional Tavily | Yes, after consent |
| Memory: your name, answers you teach her | `localStorage` on your device | No |

<details>
<summary><b>Zoom in: one cloud request, end to end (L2)</b></summary>

<br>

```mermaid
sequenceDiagram
  autonumber
  participant U as Visitor
  participant A as Aura (browser)
  participant M as MiniLM (in browser)
  participant W as Cloudflare Worker
  participant T as Tavily
  participant G as Gemini 3.5 Flash Lite
  U->>A: question
  A->>A: rules, maths, commands (no match)
  A->>M: embed question
  M-->>A: 384-d vector
  A->>A: cosine against passage vectors, keep top 4
  alt top score at least 0.70
    A-->>U: passage + See button
  else escalate
    A->>U: consent prompt (first time per chat)
    U-->>A: allow
    A->>W: question, up to 4 passages (if score at least 0.42), last 3 AI exchanges
    W->>W: origin check, 8 KB cap, per-IP rate limit
    opt time-sensitive question
      W->>T: search (3 results, basic depth, 6 s timeout)
      T-->>W: results
    end
    W->>G: system instruction + evidence + question
    G-->>W: answer
    W-->>A: answer, searched flag, sources
    A-->>U: reply labelled as AI, up to 3 source links
  end
```

Client limits: 25 cloud calls per page session, a 14 second timeout, and a rate-limit reply with a retry message. A new chat aborts any request still in flight, so a late answer never lands in a cleared conversation.

</details>

<details>
<summary><b>Zoom in: semantic index (L2)</b></summary>

<br>

```mermaid
flowchart LR
  DOM["Live DOM<br/>#words, hero text, stats,<br/>project cards, timeline,<br/>experience, skills, research"] --> CH["buildChunks()<br/>title + text, clipped at 520 chars,<br/>fixed contact entry"]
  CH --> EM["embed each passage<br/>mean pooling + L2 normalise"]
  EM --> V[("vectors in memory")]
  Q["question"] --> QE["embed question"] --> DOT["dot product with every vector<br/>(unit length, so equals cosine)"]
  V --> DOT --> TOP["top 4 passages"]
  CH -. "model unavailable" .-> KW["keyword rank<br/>stop-words removed, length-normalised"] --> TOP
```

- **Built from the page itself.** Passages come from the rendered DOM, so editing the site updates Aura's knowledge with no second copy to maintain. Project descriptions are kept together with their technology tags, which measurably improved retrieval (see Evaluation).
- **Loaded on demand.** The model downloads once, when the chat first opens, and is skipped on Data Saver and 2g or 3g connections. If it is unavailable, keyword search keeps Aura useful.
- **Thresholds are similarity cut-offs, not probabilities.** They were set by hand and are not calibrated.

</details>

<details>
<summary><b>Zoom in: Cloudflare Worker (L2)</b></summary>

<br>

```mermaid
flowchart TD
  R["POST from the browser"] --> O{"Origin on the allow-list?"}
  O -- no --> X1["403"]
  O -- yes --> Z{"Body 8 KB or less?"}
  Z -- no --> X2["413"]
  Z -- yes --> RL{"Sliding-window limit<br/>per IP?"}
  RL -- over --> X3["429 retry message"]
  RL -- ok --> V["Validate and trim<br/>question, excerpts, history"]
  V --> S{"Needs fresh info?"}
  S -- yes --> TV["Tavily: 3 results,<br/>basic depth, 6 s timeout"]
  S -- no --> GM
  TV --> GM["Gemini generateContent<br/>system instruction, evidence, question"]
  GM --> OUT["answer, searched, sources"]
```

- API keys are Worker secrets. They never appear in the page, the repository or the network traffic from the browser.
- CORS is restricted to the site's own origin, and the Worker also rejects other origins itself, because CORS alone does not stop non-browser clients.
- The system instruction tells the model to use the supplied evidence for questions about Abhav, say so when the evidence does not contain the answer, and never invent contact details.

</details>

<details>
<summary><b>Zoom in: voice and hands-free mode (L2)</b></summary>

<br>

```mermaid
stateDiagram-v2
  [*] --> Idle
  Idle --> Listening: Mic tap or Spoken mode
  Listening --> Review: transcript (manual mic)
  Review --> Thinking: confirm
  Review --> Idle: cancel
  Listening --> Thinking: transcript (hands-free)
  Thinking --> Speaking: reply
  Speaking --> Listening: hands-free, 450 ms later
  Speaking --> Idle: reply finished (manual)
  Listening --> Idle: 2 silent attempts, or a fatal error
  Idle --> [*]
```

- **Voice choice:** every installed voice is scored (US English, natural, neural and premium names rank up, male-named voices rank down). She falls back to the browser default rather than staying silent, and a first-tap unlock primes speech on phones.
- **Chunked speech:** replies are spoken in sentence chunks of about 170 characters with a guard timer, which avoids engines that cut off long utterances.
- **Loop safety:** system messages are not spoken, a fatal mic error stops the loop with one message, and two silent attempts end spoken mode, so she can never listen forever.
- **Consent:** the first mic use and hands-free mode each show a notice that audio may be processed online.

</details>

<details>
<summary><b>Zoom in: the guided tour engine (L2)</b></summary>

<br>

The tour is data: an ordered `TOUR` array where each stop names a section, a flight move, a shout and lines tagged with an emotion.

```mermaid
flowchart TD
  ST["Start: top-bar button or 'Show me around'"] --> ST2["close chat, body.ap-tour"]
  ST2 --> LOOP["For each stop"]
  LOOP --> A["Scroll to section"]
  LOOP --> B["Fly the move<br/>(Web Animations API)"]
  A --> J["Shout during the flight"]
  B --> J
  J --> LN["For each line:<br/>set face, show bubble"]
  LN --> W{"Voice on?"}
  W -- yes --> SP["wait for speech to end"]
  W -- no --> TM["wait by reading time"]
  SP --> NX
  TM --> NX{"Next, Stop,<br/>or timer"}
  NX --> LOOP
  NX -- "last stop" --> END["Home, confetti, 'Tour complete'"]
```

| Move | Technique |
|---|---|
| zoomies | Exit one edge at speed, re-enter from the other |
| loop | Circle path with the body rotated 360° |
| dive | Rise, fall past the target, squash on landing (`scale: 1.3 .7`) |
| backflip, spin | Rotation keyframes with scale pulses |
| peek | Slide behind the screen edge, wait, overshoot back in |
| orbit | Ellipse around the viewport with continuous rotation |
| wobble | Sinusoidal offsets on top of a straight path, alternating tilt |
| upside | Rotate 180° for the journey, then flip upright |
| bounce, finale | Decaying hops, then a loop with confetti |

Position uses the individual `translate`, `rotate` and `scale` properties, so the moves compose without fighting the speech bubble or the idle float animation. With reduced motion on, every move degrades to a plain glide. The random 10 second flights and the page-awareness prompts are paused for the duration of a tour or game.

</details>

<details>
<summary><b>Zoom in: personality, accessibility and privacy (L2)</b></summary>

<br>

- **Expressions:** SVG face layers for laugh, confusion, party, yawn, sleep, wink, wow, love, cool, dizzy, shy, nervous and happy, switched by context (a joke, an unknown question, a perfect quiz score, a tour line).
- **Idle behaviour:** looks around after about 20 s, yawns after about 40 s, naps after about 70 s, and wakes on any input.
- **Page awareness:** an IntersectionObserver notices which section or project is on screen and offers a relevant question, at most once per item and not more often than every 15 s.
- **Outfits:** Christmas, Diwali and Onam variants.
- **Keyboard and screen readers:** focus is trapped inside the open panel, replies are announced through an ARIA live region, and text size can be enlarged.
- **Privacy controls:** cloud use needs explicit consent per chat. Clearing the chat resets that consent, the history and any in-flight request. Her memory (your name, taught answers) stays in `localStorage`.

</details>

---

## Evaluation

Measured on the deployed code, in Chromium 131 on Linux, with the real quantised MiniLM model and a **simulated** cloud service. Live answer quality, live search results and the production Worker were outside these tests. Full detail is in the [technical case study](Aura_Technical_Case_Study.pdf).

| Test | Result |
|---|---|
| Component checks (13 maths, 8 routing) | **21 / 21** passed |
| Retrieval, main set (24 facts asked twice) | first result **36 / 48**, within top four **39 / 48** |
| Retrieval, follow-up set (24 new facts) | first result **24 / 24** |
| Semantic search latency, warm index (60 prompts) | median **14.2 ms**, 95th percentile 20.8 ms |
| Keyword search latency | median 0.4 ms |
| Model start-up with 47 passages | 8.29 s in one run, assets served locally |
| Time to display a local reply | 658.4 ms standard motion, 106.6 ms reduced motion (deliberate pacing pauses) |

**Which path handled each of 60 scripted questions**

| Question group | Prompts | Local rules | Cloud requests |
|---|---|---|---|
| Named portfolio questions | 24 | 24 | 0 |
| Indirect portfolio questions | 24 | 9 | 15 |
| Outside the available facts | 12 | 7 | 5 |
| **Overall** | **60** | **40** | **20** |

**Index design experiment.** Attaching technology tags to the project description (instead of separate entries) kept 50 passages instead of 56 and raised MiniLM top-four matches from 39 to 42 of 48.

---

## Research

**When Rules Answer Too Soon: Evaluating Retrieval and Cloud Escalation in a Browser-Based Assistant.** Working paper v1.0, 23 December 2026. DOI [10.5281/zenodo.25568098](https://doi.org/10.5281/zenodo.25568098).

```mermaid
flowchart LR
  P["60 scripted prompts<br/>(archived browser run)"] --> R1["Rules answered 40"]
  R1 --> F["11 of 33 local replies to<br/>factual questions lacked the<br/>expected text"]
  F --> X["5 of those 11: a separate search<br/>of the same input ranked a<br/>relevant passage first"]
  X --> E["Offline replay: replace selected<br/>rule replies with keyword-ranked passages"]
  E --> O["32 new questions, 16 facts<br/>matching replies rose 9 to 16<br/>same 14 questions escalated"]
```

The paper separates three things an evaluator usually blurs: the answer displayed, the evidence available to a retriever, and the evidence transmitted after escalation. It reports that a numeric substring produced one false positive and that a post hoc check requiring the intended passage reduced the improvement to 15. It makes no claim about human-rated answer quality or live service savings.

---

## Repository map

```
.
├── index.html                      content, structure, section ids used by the tour and the semantic index
├── style.css                       theming, layout, 3D mode, Aura, carousel, research section
├── script.js                       site engine (IIFE 1) + Aura add-on (IIFE 2) + carousel (IIFE 3)
├── aura-worker.js                  Cloudflare Worker source (secrets are not stored here)
├── Aura_Technical_Case_Study.pdf   12-page engineering case study
├── Project-ANCHOR.pdf              strategy document for Project ANCHOR
├── medium-covers/                  cover-1.jpg to cover-6.jpg for the carousel
├── video/                          hero.mp4, hero-mobile.mp4 (9:16), poster.jpg
├── logos/  photos/                 affiliation logos, section photos
├── logo.png  photo.png  id-photo.jpg  preview.jpg
└── LICENSE
```

---

## Design decisions and known limits

- **Rules before models.** A deterministic parser is faster, free and exactly right for maths. Models are reserved for what rules cannot express. The cost, shown by the paper, is that an early rule can answer confidently and still miss the fact the visitor wanted.
- **Retrieval from the live DOM.** One source of truth, but retrieval quality depends on how the HTML is structured, which is why passage construction was tested as an experiment.
- **Secrets on a server, consent in the browser.** The Worker keeps keys private and rate limits requests. The browser asks before sending anything.
- **Static hosting.** The Worker's in-memory rate limiter is best-effort per isolate, so it limits casual abuse rather than a determined one.
- **Unverified here:** answer quality from live Gemini and Tavily, behaviour on every phone model, and the 3D mode on low-memory devices. The thresholds 0.70 and 0.42 are hand-set, not calibrated.

---

## Connect

[Email](mailto:abhavnairofficial@gmail.com) · [LinkedIn](https://www.linkedin.com/in/abhavnair) · [GitHub](https://github.com/abhavnair) · [Medium](https://medium.com/@abhavnairofficial) · [ORCID](https://orcid.org/0009-0006-5794-1145)

Made with Coke Zero.

## License

© 2027 Abhav Rajit Nair. All rights reserved. No part of this site may be copied or reproduced without written permission.
