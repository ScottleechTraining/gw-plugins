# Web polish rules: the code and the check

Canonical home for the 20 rules. `web-polish/SKILL.md` lists them in one line each. `/gw-freebie-forge` and `ig-carousel` point here. Do not copy these rules into another command or skill. Link here.

Source: "20 Design Polish Tips to Give Claude" by Charles (charles-polish, charles-design-principles), handed over by Scott on 2026-12-14. Restated for Scott's stack. Each rule: what it is, how to build it, how to check it.

"Script" means `scripts/polish_check.js` catches it. "Eyes" means read the screenshot.

---

## Running the script

The script is one expression. Evaluate it in the loaded page and read the JSON.

```js
// Node + Playwright. Use the page's real URL or a file:// path.
const { chromium } = require('playwright');
const src = require('fs').readFileSync('<plugin>/skills/web-polish/scripts/polish_check.js', 'utf8');
const browser = await chromium.launch();
for (const width of [375, 1280]) {
  const page = await browser.newPage({ viewport: { width, height: 800 } });
  await page.goto(url, { waitUntil: 'networkidle' });
  const result = await page.evaluate(src);
  console.log(width, result.verdict, JSON.stringify(result.findings, null, 2));
  await page.screenshot({ path: `polish-${width}.png`, fullPage: true });
  await page.close();
}
await browser.close();
```

On Scott's machine use Edge with `--headless=new`, a unique `--user-data-dir` per run, and `127.0.0.1` in place of `localhost`. Kill every server and browser process the run started, even on failure. In a browser tool, paste the file's contents into the console or a JavaScript-eval call.

Rule 14 also gets one run at 320 wide. A FAIL at any width is a FAIL.

---

## 1. Fewer alignment lines (Eyes)

Every left edge on the page is a line the eye has to track. Fewer lines, calmer page.

- One container width and one side padding for the whole page. Set them once as tokens.
- Inside a section, text, buttons, form fields and cards start on the same left edge. An indent needs a reason (a list, a quote).
- Centered and left-aligned blocks do not mix inside one section.
- An icon beside a heading sits in the gutter or the heading and body both shift. Never let the icon push only the heading in.

Check: on the 1280 screenshot, count the distinct left edges in each section. More than three, find the stray one and move it onto an existing edge. Optical fixes are allowed: a button with a visible border may sit 1px out so its text lines up.

## 2. Meta tags and a preview image (Script)

Scott's coaches pass links around in group texts and staff threads. The preview is the first impression.

```html
<title>Program Audit: Find the Hole in Your Week | Gridiron Warrior</title>
<meta name="description" content="One sentence, under 155 characters, that says what the coach gets.">
<link rel="canonical" href="https://scottleechtraining.com/tools/program-audit/">
<meta property="og:type" content="website">
<meta property="og:url" content="https://scottleechtraining.com/tools/program-audit/">
<meta property="og:title" content="Program Audit: Find the Hole in Your Week">
<meta property="og:description" content="Same promise as the description.">
<meta property="og:image" content="https://scottleechtraining.com/tools/program-audit/og.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.ico">
<meta name="theme-color" content="#1a2742">
```

- Title under 60 characters. Description under 155.
- `og:image` is an absolute https URL to a file that exists: 1200x630, JPEG, under 300KB, headline readable at thumbnail size. If no image exists, build one from the page's hero and brand tokens and save it beside the page. Never point at a missing file.
- A page that is `noindex` on purpose (unlisted Insiders pages, review pages) stays `noindex`. It still gets the Open Graph tags, because members share those links too.
- Title and description are coach-facing copy. Voice rules apply. Scott approves them with the rest of the page.

## 3. Motion never drops below 24 fps (Eyes)

- Animate `transform` and `opacity` only. Never `width`, `height`, `top`, `left`, `margin`, or `padding`.
- No animated `box-shadow`, `filter: blur()` or `backdrop-filter` on a large area. Fade a pre-rendered pseudo-element instead.
- No scroll handlers that read layout and then write it. Use `IntersectionObserver` or CSS scroll-driven animation.
- `will-change` only on the element that is about to move, removed after.
- Durations: 150 to 250ms for interface feedback, up to 400ms for a larger move.

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation-duration: .01ms !important; animation-iteration-count: 1 !important; transition-duration: .01ms !important; scroll-behavior: auto !important; }
}
```

Check: trigger every animation and watch it at 375 wide. If the session has a performance trace tool, record one and confirm no frame runs longer than 42ms during the animation. Otherwise confirm by code review that only `transform` and `opacity` animate.

## 4. One gray temperature (Script)

A gray is never neutral. It leans blue (cool) or leans yellow-red (warm). Mixing them is the thing nobody can name.

- Build every neutral from the brand's dark anchor. Toolbox pages: the anchor is `--ink:#1a2742`, so every gray is cool. `--steel:#5b6472` and `--line:#d1d5db` already are. Do not add `#777`, `#eee`, `#f5f5f0` or any warm stone gray.
- Define the neutrals once as tokens. No raw gray hex in a component.
- A page on warm paper (an editorial look) flips the whole set warm. One side per page.

```css
/* cool set built on GW ink */
--n-900:#1a2742; --n-600:#5b6472; --n-400:#8a92a0; --n-200:#d1d5db; --n-100:#eceef2; --n-50:#f6f7f9;
```

## 5. Button text never wraps (Script)

```css
.btn { white-space: nowrap; }
.btn-row { display: flex; flex-wrap: wrap; gap: 12px; }   /* the row wraps, the label does not */
```

- If the label does not fit at 320 wide, shorten the label. Do not shrink the font below the scale.
- A full-width button on phones is fine: `width:100%` under 480 wide.
- A two-line button with a label and a sublabel on purpose is a layout choice. Each line still gets `nowrap`.

## 6. Eased gradients (Script)

A two-stop fade to transparent leaves a visible line where it ends. Spread the change along an ease curve.

Alpha ramp for a fade from solid to nothing. Multiply the starting alpha by each factor:

| Stop | 0% | 19% | 34% | 47% | 56.5% | 65% | 73% | 80.2% | 86.1% | 91% | 95.2% | 98.2% | 100% |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Factor | 1 | .738 | .541 | .382 | .278 | .194 | .126 | .075 | .042 | .021 | .008 | .002 | 0 |

```css
/* photo scrim on GW ink, 80% at the bottom fading up */
.hero::after {
  background: linear-gradient(to top,
    rgba(26,39,66,.80) 0%,   rgba(26,39,66,.59) 19%,  rgba(26,39,66,.433) 34%,
    rgba(26,39,66,.306) 47%, rgba(26,39,66,.222) 56.5%, rgba(26,39,66,.155) 65%,
    rgba(26,39,66,.101) 73%, rgba(26,39,66,.06) 80.2%, rgba(26,39,66,.034) 86.1%,
    rgba(26,39,66,.017) 91%, rgba(26,39,66,.006) 95.2%, rgba(26,39,66,.002) 98.2%,
    rgba(26,39,66,0) 100%);
}
```

- Fade to the same color at zero alpha. A navy scrim ends at navy with alpha 0, never at black with alpha 0.
- A gradient between two solid colors gets at least three eased middle stops, or `linear-gradient(in oklab, ...)` where every target browser supports it.
- Stripes and hard-stop patterns are exempt. They are meant to be hard.

## 7. Truncate file names in the middle (Eyes)

Applies wherever a file name, a long ID or a path shows in a tight space (member downloads, upload lists, the Vault).

```html
<span class="fname"><span class="fname-start">GW-Inseason-Week-07-Team-Lift-</span><span class="fname-end">v3.pdf</span></span>
```
```css
.fname { display:flex; min-width:0; }
.fname-start { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; min-width:0; }
.fname-end { flex:none; white-space:nowrap; }
```

Split so the end piece carries the last 8 or so characters plus the extension. Put the full name in `title`. Titles, headlines and sentences still truncate at the end, or better, do not truncate.

## 8. Slashed zeros in codes (Eyes)

Applies to anything a coach has to type back: Summit ticket codes, promo codes, access codes, order numbers.

```css
.code { font-variant-numeric: slashed-zero tabular-nums; font-feature-settings: "zero" 1; letter-spacing: .04em; }
```

Oswald, Anton and Barlow have no slashed zero. For codes use a mono face that does (`ui-monospace, "SF Mono", "Cascadia Mono", "JetBrains Mono", Consolas, monospace`) and confirm in the screenshot that the zero carries a slash or a dot. Better when Scott controls the code: generate codes without 0, O, 1, I and l at all.

## 9. Fade overlapping things as one group (Eyes)

When stacked avatars, overlapping cards or a badge on a photo fade in, each child at 50% shows the one behind it.

```css
.stack { opacity: 0; transition: opacity .2s; isolation: isolate; }   /* opacity on the wrapper */
.stack.is-in { opacity: 1; }
.stack > * { /* no opacity here */ }
```

Check: freeze the fade halfway (DevTools animation panel, or set the wrapper to `opacity:.5`) and look for shapes showing through each other.

## 10. Highlights extend past the text (Eyes)

A selected or hovered row in a list, a nav or a table gets its background by growing outward, not by pushing the content in.

```css
.row { padding: 10px 12px; margin-inline: -12px; }   /* padding and negative margin cancel */
.row:hover, .row[aria-selected="true"] { background: var(--n-100); }
```

Check: the icon and text of the selected row sit on the same vertical edge as the heading above and the rows around it. Confirm the negative margin does not cause sideways scroll (rule 14).

## 11. Status colors come from the palette (Eyes)

- Use the project's tokens. Toolbox pages: `--high:#dc2626`, `--low:#10b981`, `--amber:#f59e0b`. Never the keywords `red` or `green`, never a framework default, never a second red.
- A project with no status tokens gets them derived once: same lightness and saturation range as the brand accent, hue moved to red, amber, green. Then they become tokens.
- Status text on a status tint passes 4.5 to 1 contrast.
- Color is never the only signal. Pair it with a word or an icon (see rule 17).

## 12. Five font sizes at most (Script)

One scale, set as tokens, used everywhere on the page.

```css
:root {
  --fs-xs: .8125rem;                        /* 13  labels, captions */
  --fs-sm: 1rem;                            /* 16  body */
  --fs-md: 1.25rem;                         /* 20  lead, card titles */
  --fs-lg: clamp(1.5rem, 1.2rem + 1.5vw, 2rem);      /* section heads */
  --fs-xl: clamp(2.25rem, 1.6rem + 3.2vw, 3.75rem);  /* hero */
}
```

- A `clamp()` step counts as one size.
- Need a sixth level of emphasis? Use weight, case, color or spacing. Not a new size.
- Body text is never under 16px on a phone. Form inputs are 16px or larger so iOS does not zoom.
- The script counts computed sizes per viewport: 6 or 7 is a WARN, 8 or more is a FAIL.

## 13. Never remove the focus ring (Script)

```css
:focus-visible { outline: 2px solid var(--gold, #c0902f); outline-offset: 2px; }
:focus:not(:focus-visible) { outline: none; }   /* the only allowed removal: mouse clicks */
```

- Never `outline: none` or `outline: 0` on `:focus`, on `*`, or on a bare tag without a `:focus-visible` style that puts a ring back.
- The ring passes 3 to 1 contrast against what is behind it. Gold on navy passes. Gold on white is weak: use ink there.
- Custom controls (a div acting as a button) get `tabindex="0"`, a role, and the same ring.

Check: Tab through the whole page. Every stop is visible. The script also focuses each control and flags any that do not change.

## 14. Nothing scrolls sideways (Script)

```css
html, body { max-width: 100%; }
img, video, svg, canvas, iframe { max-width: 100%; height: auto; }
p, li, a, h1, h2, h3, td { overflow-wrap: anywhere; }      /* long links and emails break */
.flex-child, .grid-child { min-width: 0; }                 /* lets text shrink inside flex and grid */
.table-wrap { overflow-x: auto; }                           /* a wide table scrolls in its own box */
```

- Never `width: 100vw` on a section. It includes the scrollbar. Use `width: 100%`.
- Find the element that is too wide and fix it. `overflow-x: hidden` on the body hides the symptom, breaks `position: sticky`, and earns a WARN. If a decorative element must bleed, clip its own parent with `overflow-x: clip`.

Check: script at 320, 375 and 768. `document.documentElement.scrollWidth` equals the viewport width at all three.

## 15. Image swaps never flash (Eyes)

When a tab, a carousel, a hover or a theme change replaces one image with another, the old one stays until the new one is ready.

```js
async function swapImage(img, nextSrc) {
  const next = new Image();
  next.src = nextSrc;
  try { await next.decode(); } catch (e) { /* show it anyway */ }
  img.src = nextSrc;
}
```

- Every `img` carries `width` and `height` attributes or an `aspect-ratio`, so nothing jumps while it loads.
- For a crossfade, stack both images in one grid cell and fade the top one in. Never fade one out to the page background and the next one in.
- Preload the images a visitor is about to see: the next slide, the hover state.
- The image's box gets a background close to the image's average color, not the page background.

Check: throttle the network to Slow 4G, trigger every swap, and watch for a blank frame.

## 16. No thin fonts on small text (Script)

- Under 18px: weight 400 or heavier. On a dark background: 500 reads better than 400.
- Weights 300 and lighter only at 24px and up.
- Load only the weights the page uses.

## 17. Urgency in words (Eyes)

Applies to Summit ticket deadlines, early-bird pricing, cart closes, registration cutoffs.

- The text states the fact: "Early-bird price ends Friday, June 12" or "3 days left". Color supports it. Color is never the whole message.
- Inside the last week, switch from the date to the count: "Ends tomorrow", "Ends tonight at midnight ET".
- Include the time zone on anything that closes at a clock time.
- Only real deadlines and real limits. No invented countdown, no fake "2 seats left". The date comes from the project's source of truth (the Summit wiki entity page, the offer file), never from memory.

Check: view the page in grayscale. The deadline still reads as a deadline.

## 18. svh for full-screen sections (Script)

`100vh` on a phone is the height with the address bar hidden, so the bottom of a full-screen section sits under the bar and the page jumps as it hides.

```css
.hero { min-height: 100vh; min-height: 100svh; }   /* first line is the fallback for old browsers */
```

- `svh` for anything that should fit the first screen and hold still: heroes, sign-in screens, full-screen modals.
- `dvh` only when the element should resize as the bar moves, such as an app shell with a pinned bottom bar. Expect it to reflow.
- Tailwind: `min-h-svh`, not `min-h-screen`.
- Prefer `min-height` over `height` so tall content can grow.

## 19. Tinted shadows on color (Script)

A black shadow on navy or gold reads as dirt. The shadow takes the hue of the surface it falls on.

```css
/* on white or near-white: ink-tinted, never pure black */
--shadow-on-light: 0 1px 2px rgba(26,39,66,.08), 0 8px 24px rgba(26,39,66,.10);
/* on GW navy (#1a2742): a darker navy */
--shadow-on-ink:   0 8px 24px rgba(8,13,26,.55);
/* on GW gold (#c0902f): a deep brown from the same hue */
--shadow-on-gold:  0 8px 24px rgba(74,52,8,.38);
```

Recipe for any surface: keep the hue, raise saturation a little, drop lightness to 10 to 15 percent, then set alpha. Two soft layers beat one hard one.

## 20. Hanging quote marks (Eyes)

The opening mark of a pull quote or testimonial sits in the margin so the first letter lines up with the lines below.

```css
.pullquote { hanging-punctuation: first; }
@supports not (hanging-punctuation: first) {
  .pullquote { text-indent: -0.42em; }    /* tune per font until the first letter sits on the edge */
}
```

Use real curly quotes. Check on the screenshot: the first letter of line one and the first letter of line two share one left edge. Applies to display quotes only, not to quotation marks inside body paragraphs.

---

## Slide subset (ig-carousel)

Carousel slides are static 1080x1350 images, so only the visual rules carry over: 1, 4, 6, 12, 16, 19, 20. They are written out in prose in the Polish pass section of `skills/ig-carousel/SKILL.md`, because that file stays prose only and the pack spec in `references/style-packs.md` outranks them. Rules about focus, scrolling, viewport units, meta tags and motion do not apply to an exported slide.

## Does not apply (say so in the report)

- No file names shown: skip 7.
- No codes or IDs shown: skip 8.
- No deadline or limit on the page: skip 17.
- No animation at all: skip 3 and 9.
- No image swap: skip 15.
- No quote: skip 20.
