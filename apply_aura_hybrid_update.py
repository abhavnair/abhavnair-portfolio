#!/usr/bin/env python3
"""Run in the folder that holds index.html, script.js and style.css:  python3 apply_aura_hybrid_update.py
Backs up each file as *.bak, then applies exact replacements. Any replacement whose target is not found exactly once is reported and skipped."""
import re, shutil, sys

H, J, C = "index.html", "script.js", "style.css"
R = []  # (file, old, new, regex?)
def rep(f, old, new, rx=False): R.append((f, old, new, rx))

# ---------------- index.html ----------------
rep(H, r'''<span class="au-kick">Personal AI assistant</span>''', r'''<span class="au-kick">Hybrid AI assistant</span>''')
rep(H, r'''<p class="au-tag">Abhav's personal AI assistant. She lives in the corner of this site, flies around every ten seconds, and answers almost anything.</p>''',
 r'''<p class="au-tag">Abhav's hybrid AI assistant. She searches this site on your device with a sentence-transformer model, hands harder questions to Gemini 3.5 Flash Lite through a secure Cloudflare Worker, and can talk out loud.</p>''')
rep(H, r'''<ul class="au-stats"><li><b>30</b><span>jokes</span></li><li><b>80+</b><span>topics</span></li><li><b>5</b><span>quiz rounds</span></li><li><b>24/7</b><span>online</span></li></ul>''',
 r'''<ul class="au-stats"><li><b>2</b><span>AI layers</span></li><li><b>384</b><span>embedding dimensions</span></li><li><b>0</b><span>API keys in the browser</span></li><li><b>24/7</b><span>online</span></li></ul>''')
ARCH = '''<ol class="au-arch rv" aria-label="How Aura answers"><li><b>Ask</b><span>Type or speak a question. It is read in your browser first.</span></li><li><b>Search locally</b><span>all-MiniLM-L6-v2 (Transformers.js) compares it with this portfolio, on your device. Clear matches are answered straight from the page.</span></li><li><b>Generate</b><span>Otherwise the question, the best page excerpts and recent chat go to Gemini 3.5 Flash Lite through a Cloudflare Worker.</span></li><li><b>Reply</b><span>The answer appears with a link to the matching section, and can be read aloud.</span></li></ol>
    <p class="au-tech">Built with JavaScript, Transformers.js, all-MiniLM-L6-v2, Google Gemini API (Gemini 3.5 Flash Lite), Cloudflare Workers, Web Speech API, HTML5 and CSS3.</p>
    '''
CARDS = '''<div class="au-grid">
      <article class="au-card rv"><i>01</i><h4>Hybrid brain</h4><p>Not just a rule-based chatbot. Local semantic retrieval comes first, and a generative model steps in when the page has no answer.</p></article>
      <article class="au-card rv"><i>02</i><h4>Local semantic search</h4><p>The all-MiniLM-L6-v2 sentence-transformer runs in your browser through Transformers.js. It finds meaning, and forgives typos like projcets or wat r his skils.</p></article>
      <article class="au-card rv"><i>03</i><h4>Gemini 3.5 Flash Lite</h4><p>Answers are written from your question, the retrieved portfolio excerpts and the last few turns of the conversation.</p></article>
      <article class="au-card rv"><i>04</i><h4>Key stays server-side</h4><p>A custom Cloudflare Worker is the API proxy. The Gemini key lives in a Worker secret and never reaches your browser.</p></article>
      <article class="au-card rv"><i>05</i><h4>Voice</h4><p>She reads replies aloud and listens through the microphone with the Web Speech API. Spoken mode keeps the conversation hands-free.</p></article>
      <article class="au-card rv"><i>06</i><h4>Moods</h4><p>Her face laughs at jokes, looks confused at questions she cannot answer, celebrates a perfect score, then yawns, looks around and naps when you go quiet.</p></article>
      <article class="au-card rv"><i>07</i><h4>Tour and page awareness</h4><p>Say show me around and she flies to each section with one line about it. As you scroll she comments, such as asking if you want the story behind a project.</p></article>
      <article class="au-card rv"><i>08</i><h4>Games and quiz</h4><p>A five-question quiz, hangman, word scramble, trivia categories, a daily challenge with a streak, riddles and a catch-me game.</p></article>
      <article class="au-card rv"><i>09</i><h4>Outfits and surprises</h4><p>Seasonal looks such as a Christmas hat, Diwali lights or Onam flowers, hidden phrases, the Konami code and soft beeps tied to the sound button.</p></article>
      <article class="au-card rv"><i>10</i><h4>Accessible</h4><p>Full keyboard control with Alt+A to open and Alt+M to talk, a larger-text option, spoken mode and screen-reader announcements.</p></article>
      <article class="au-card rv"><i>11</i><h4>Local tools</h4><p>Maths and equations, unit conversions, timers and dates, plus dark mode, sound and 3D controls, all instant and on your device.</p></article>
      <article class="au-card rv"><i>12</i><h4>Remembers you</h4><p>Tell her your name or teach her new answers. They stay on your device only and she can forget on request.</p></article>
    </div>'''
rep(H, r'<div class="au-grid">.*?</div>', ARCH + CARDS, rx=True)
rep(H, r'''<button type="button">Dark mode</button>''', r'''<button type="button">Dark mode</button><button type="button">How do you work?</button><button type="button">Show me around</button>''')
PROJ = '''<article class="pc rv"><span class="yr">Dec 2026</span><h3>Aura</h3><small>Hybrid AI assistant with voice, moods and a guided tour</small><p>Aura is a hybrid assistant, not just a rule-based chatbot. Every question is first matched against the portfolio on the visitor's device, and only questions the site cannot answer reach a generative model.</p><ul class="pl"><li><b>Local semantic retrieval:</b> the all-MiniLM-L6-v2 sentence-transformer, run in the browser with Transformers.js, finds the most relevant portfolio passages.</li><li><b>Generative layer:</b> Gemini 3.5 Flash Lite writes answers from the question, the retrieved information and the conversation history.</li><li><b>Secure proxy:</b> a custom Cloudflare Worker forwards requests, and the API key is kept in server-side environment secrets.</li><li><b>Voice and interface:</b> speech output and microphone input through the Web Speech API, with a custom animated assistant interface.</li><li><b>Alive on the page:</b> emotions, idle yawns and naps, a guided tour, page-aware comments, outfits, typo-tolerant matching and keyboard-accessible controls.</li><li><b>Games and tools:</b> quiz, hangman, word scramble, trivia, a daily challenge, maths, timers and website controls, all running locally.</li></ul><span class="tags">JavaScript, Transformers.js, all-MiniLM-L6-v2, Gemini API, Cloudflare Workers, Web Speech API, HTML5, CSS3</span></article>'''
rep(H, r'''<article class="pc feat rv"><span class="yr">Nov 2026</span>''', PROJ + r'''<article class="pc feat rv"><span class="yr">Nov 2026</span>''')

# ---------------- script.js ----------------
rep(J, r'''I'm Aura, Abhav's personal AI assistant. I live inside this page. I know Abhav's work best, and I can handle some general questions too, though I'm not a full AI model so my general knowledge is limited.''',
 r'''I'm Aura, Abhav's hybrid AI assistant. I search this page on your device with a sentence-transformer model, and for questions the page does not cover I ask Gemini 3.5 Flash Lite through a secure proxy. Ask how do you work for the details.''')
rep(J, r'''I can tell you about Abhav's projects, experience, skills and global work, jump you to a section, and answer some general questions too, like the date, simple maths, definitions of ESG or Responsible AI, and a few fun things.''',
 r'''I can answer questions about Abhav's projects, experience, skills and global work by searching this site, use Gemini for anything it does not cover, jump you to a section, and also do maths, quizzes, jokes, timers, voice and more.''')
rep(J, r'''I'm a small, rule-based assistant, so I don't have feelings, but I do try my best to be helpful.''', r'''I'm a hybrid AI assistant, not a person, so I don't have feelings, but I do try my best to be helpful.''')
rep(J, r'''I'm a small rule-based one, while bigger chatbots use large language models.''', r'''I'm a hybrid one: local semantic search over this site plus Gemini 3.5 Flash Lite for open questions.''')
rep(J, r'''I'm rule-based, so I only know what's built into me. Teach me anything I'm missing.''', r'''I'm a hybrid: I search this page on your device, and hand harder questions to Gemini 3.5 Flash Lite. Ask how do you work for details.''')
rep(J, r'''I'm his personal AI assistant, written in plain JavaScript and living in your browser.''', r'''I'm his personal hybrid AI assistant: JavaScript in your browser, local semantic search, and Gemini through a Cloudflare Worker.''')
rep(J, r'''Warming up my smarter brain. This only happens once.''', r'''Loading my on-device semantic search model (all-MiniLM-L6-v2). This only happens once.''')
rep(J, r'''Heads up: when I can't answer from my own knowledge, your question is sent to Google Gemini through a small server to get an answer. Please don't share personal details.''',
 r'''Heads up: when this page does not cover a question, it is sent with the most relevant page excerpts to Gemini 3.5 Flash Lite through a Cloudflare Worker. Please don't share personal details.''')
rep(J, r'''(Answered with AI. Double-check anything important.)''', r'''(Generated by Gemini 3.5 Flash Lite, using this site as context. Double-check anything important.)''')
rep(J, r'''const direct = (h) => ({ t: h.c.text,''', r'''const direct = (h) => ({ t: h.c.text + "\n\n(Found on this page by Aura's local search.)",''')
rep(J, r'''OTHER\n- Small talk, greetings by time of day, up-arrow to bring back earlier questions''', r'''VOICE AND LIFE\n- Voice replies, microphone input and hands-free spoken mode\n- Show me around for a guided tour, plus hangman, scramble, trivia, daily challenge and catch me\n- Outfits (wear christmas), larger text, Alt+A to open me, Alt+M to talk and a few hidden surprises\n\nOTHER\n- Small talk, greetings by time of day, up-arrow to bring back earlier questions''')
KBNEW = r'''KB.push(
      { k: [/\b(how (do|does) (you|aura) work|architecture|gemini|cloudflare|worker|minilm|semantic|embeddings?|hybrid|api proxy|api key|powered by|what model|which model)\b/], t: "I'm a hybrid assistant. 1) Your question is matched against this page on your device with all-MiniLM-L6-v2 (Transformers.js), and clear matches are answered straight from the page. 2) Otherwise the question, the best page excerpts and recent chat are sent to Gemini 3.5 Flash Lite through a Cloudflare Worker, which keeps the API key in server-side secrets. Maths, quizzes, jokes, timers and site controls run locally in your browser.", b: [B("Meet Aura", "#aura"), B("See project", "#work")], n: ["Tell me a joke", "Show his projects", "Quiz me"] },
      { k: [/\b(aura project|about aura|aura assistant|your project)\b/], t: "Aura is one of Abhav's projects: a hybrid AI assistant combining local semantic retrieval (all-MiniLM-L6-v2 with Transformers.js) and Gemini 3.5 Flash Lite behind a Cloudflare Worker proxy, with Web Speech API voice and a custom animated interface.", b: [B("See project", "#work"), B("Meet Aura", "#aura")], n: ["How do you work?", "Show his projects"] }
    );
    const MATHRE = '''
rep(J, r'''const MATHRE = ''', KBNEW)

# ---------------- style.css ----------------
CSS = '''
/* Aura hybrid architecture block */
.au-arch{list-style:none;counter-reset:aus;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,13rem),1fr));gap:1rem;margin:1.6rem 0 0;padding:0}
.au-arch li{counter-increment:aus;position:relative;padding:1.1rem 1.2rem 1.2rem;background:#fff;border-left:3px solid var(--ac);border-radius:0 14px 14px 0;box-shadow:0 6px 24px rgba(0,0,0,.08)}
.au-arch li::before{content:counter(aus);display:block;font:800 1.5rem var(--d);color:var(--ac);margin-bottom:.2rem}
.au-arch b{display:block;font:700 1.05rem var(--d);margin-bottom:.25rem}
.au-arch span{display:block;color:var(--mut);font-size:.92rem;line-height:1.5}
.au-tech{margin:1rem 0 0;color:var(--mut);font-size:.9rem;max-width:52rem}
html[data-th=dark] .au-arch li{background:#141519;box-shadow:0 6px 24px rgba(0,0,0,.5)}
'''
def append_css(): 
    with open(C, "a", encoding="utf-8") as f: f.write(CSS)

# ---------------- run ----------------
data, bad = {}, 0
for f in (H, J, C):
    try: data[f] = open(f, encoding="utf-8").read()
    except FileNotFoundError: sys.exit(f"Missing {f}. Run this in the website folder.")
for f, old, new, rx in R:
    t = data[f]
    n = len(re.findall(old, t, flags=re.S)) if rx else t.count(old)
    if n != 1: print(f"SKIPPED in {f} (found {n}x): {old[:70]!r}"); bad += 1; continue
    data[f] = re.sub(old, lambda m: new, t, count=1, flags=re.S) if rx else t.replace(old, new, 1)
if "Aura hybrid architecture block" not in data[C]: data[C] += CSS
for f in (H, J, C):
    shutil.copy(f, f + ".bak"); open(f, "w", encoding="utf-8").write(data[f])
print("Done." if not bad else f"Done with {bad} skipped replacement(s). Send me the SKIPPED lines.")
