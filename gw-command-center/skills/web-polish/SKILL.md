---
name: web-polish
description: The 20-rule design polish standard for every website, web app, landing page, tool, dashboard, or HTML page built or edited for Scott. Use this skill whenever the work touches a site or a page: Villain Arc, The Ton-Mile, Rhody Sports Science, scottleechtraining.com, the Toolbox, Summit, scoresandstops.com, contact-prep-site, wod-generator, an Insiders page, a freebie, or any new site. Trigger on "build a site", "build a page", "landing page", "web app", "fix the site", "update the page", "redesign", "make it look better", "polish this", "why does this look off", "before I publish", and on any task that creates or edits HTML, CSS, JSX, TSX, or Tailwind classes. Apply the rules while building, then run the polish pass before reporting done. A page that fails the pass is not finished.
---

# Web Polish

Twenty small rules that separate a page that looks built by hand from one that looks generated. They apply to every site Scott owns, on every build and every edit. Nobody has to ask for them.

Source: "20 Design Polish Tips to Give Claude" by Charles (charles-polish and charles-design-principles), which Scott handed over on 2026-12-14 with the instruction to apply them to all website work. The rules below are restated for Scott's stack. The exact code and the check for each rule live in `references/polish-rules.md`. This file stays prose only.

## When it runs

1. **While building.** Read `references/polish-rules.md` before writing the first line of CSS. Most rules cost nothing when they are built in and an hour when they are retrofitted.
2. **Before reporting done.** Run the polish pass below on every page touched in the session.
3. **On an existing page Scott asks about.** Run the pass first, fix what fails, then do the requested work. Keep the fix scoped to the pages in the task. Never restyle a whole site unasked.

## What wins when rules collide

The project's own design system outranks this skill on taste: colors, fonts, spacing, corner radius. This skill never changes a brand token. It governs how the tokens get applied. Order of authority:

1. A direct instruction from Scott in the session.
2. The project's design tokens and its CLAUDE.md or README.
3. For Toolbox and freebie builds: Rule 4 of `/gw-freebie-forge` (the Toolbox standard).
4. This skill.

If a polish rule would break a project rule, keep the project rule and say so in the report.

## The 20 rules

Each rule has a number so a report can name it. Detail, code and the check are in the reference under the same number.

1. **Fewer alignment lines.** Every section lines up on as few vertical edges as possible. When a layout feels off, look for the one stray edge.
2. **Meta tags and a preview image.** Every public page ships a real title, a description, Open Graph and Twitter tags, and a 1200x630 preview image that exists. A coach who texts the link to his staff sees a picture and a headline. Pages marked noindex stay noindex.
3. **Motion never drops below 24 fps.** Animate transform and opacity only. Honor reduced-motion.
4. **One gray temperature.** Every neutral on the page leans the same way, warm or cool, set by the brand palette.
5. **Button text never wraps.** The row of buttons may wrap. The label may not.
6. **Eased gradients.** Every fade uses a multi-stop eased ramp. No two-stop fade to transparent.
7. **Truncate file names in the middle.** Keep the start and the end so the version and file type still show.
8. **Slashed zeros in codes.** Ticket codes, promo codes, access codes, IDs and keys show a zero that cannot be read as an O.
9. **Fade overlapping things as one group.** Put the opacity on the wrapper, never on each stacked child.
10. **Highlights extend past the text.** A selected or hovered row grows outward. Its icon and text stay on the same edge as the rows around it.
11. **Status colors come from the palette.** Success, warning and error use the project's tokens, never a framework default.
12. **Five font sizes at most.** One scale, defined once, used everywhere on the page.
13. **Never remove the focus ring.** Restyle it if needed. Never delete it.
14. **Nothing scrolls sideways.** Checked at 320, 375 and 768 pixels wide.
15. **Image swaps never flash.** The new image is decoded before the old one leaves.
16. **No thin fonts on small text.** Weight 400 or heavier below 18 pixels.
17. **Urgency in words.** A deadline says the date or the time left in text. Red alone is never the message. Only real deadlines. Never invent one.
18. **svh for full-screen sections.** Full-height sections hold still when the phone's address bar hides.
19. **Tinted shadows on color.** A shadow on a colored surface takes a darker shade of that surface. No gray smudge.
20. **Hanging quote marks.** The opening mark of a pull quote sits outside the text edge so the lines share one clean edge.

## The polish pass (run before reporting done)

1. **Run the script.** `scripts/polish_check.js` is one function that runs inside the page and returns JSON. Load the page in a headless browser at 375 pixels wide and again at 1280, evaluate the script, read the result. `references/polish-rules.md` shows the exact call. It checks rules 2, 4, 5, 6, 12, 13, 14, 16, 18 and 19 mechanically.
2. **Look at the page.** Take a screenshot at 375 and at 1280 and read both images. Rules 1, 9, 10, 15, 17 and 20 need eyes. So do rules 7 and 8 when the page shows file names or codes. For rule 3, trigger every animation and watch it.
3. **Fix every FAIL.** A WARN gets fixed or gets one line in the report saying why it stays.
4. **Re-run** until the script returns no FAIL at both widths.
5. **Report.** One line: `Polish pass: 20/20`, or the rule numbers that do not apply to this page (no file names, no codes, no deadline, no motion) and any WARN left in place with its reason.

If no headless browser is available in the session, say so, do the pass by reading the code against the reference, and mark the report `Polish pass: code review only, not rendered`.

## What this skill never does

- Change a brand color, a font family, or the copy.
- Add a deadline, a countdown, or scarcity that is not real.
- Deploy or publish. Scott approves everything outbound.
- Hide sideways scroll with `overflow-x: hidden` on the body and call rule 14 done. Find the element that is too wide.
- Rewrite pages outside the task.
