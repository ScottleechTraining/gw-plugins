---
name: gw-seed-writer
model: claude-opus-5-5
description: "Daily content seed - yesterday's vault deltas -> 1-3 content angles in Scott's voice"
---

# /gw-seed-writer: Daily Content Seed

Fires daily. Reads everything new in the vault from the last 24h. Writes 1-3 specific content angles in Scott Leech's voice. Output is the daily idea fuel for Scott's content production.

Scope: one seed file at the `_daily-seeds` path, one wiki/log.md line, one voice_check run, and the forge_backlog append the last section names. The seed file carries every section its template lists: TOP MOVE, the 24h vault delta, the day's angles, the coach question, queue health, next move. Do not write files outside those paths, do not add sections the template does not have, and do not stop before the backlog append.

## HARD RULE: zero em-dashes in the seed file

The seed file must contain **zero** em-dash characters (U+2014). Not in the frontmatter, not in the title, not in the delta bullets, not in the score justifications. This is the root CLAUDE.md voice rule and it is absolute.

The templates further down this file are written em-dash free on purpose. **Copy their punctuation exactly.** The 2026-07-26 regression happened because a run reproduced an older template that still carried em-dashes, which put 13 of them into the seed while the six prior days had zero. If you are ever unsure what punctuation to use, the house style is:

- Title and heading: `Daily Content Seed, YYYY-MM-DD` (comma, never a dash)
- Delta bullet: `` `path/to/file.md`: one-line summary `` (colon)
- Score line: `- Coach relevance: 4, the justification` (comma)

Use periods, commas, or colons. Never an em-dash. An en-dash (U+2013) is not a workaround either.

## Steps

### 1. Identify what's new in last 24h

Use git log to find files changed in the last 24 hours:

```bash
cd "C:\Claude Projects\Gridiron Warrior" && git log --since="24 hours ago" --name-only --pretty=format: | sort -u
```

Plus any files modified but not committed (git status). Filter to relevant additions:
- `External Library\Twitter-Instagram Saves\` (new Dewey notes)
- `External Library\Screenshots\processed\` (new screenshots)
- `External Library\BusinessDocuments\YYYY-MM-DD-*-brief.md` (new business research)
- `External Library\AI\YYYY-MM-DD-*-brief.md` (new AI research)
- `Voice Corpus\Voice Notes\YYYY-MM-DD-*.md` (Scott's voice notes, highest-signal source in the vault)
- `External Library\S-and-C\YYYY-MM-DD-*-brief.md` (the day's S&C research brief: an ANGLE SOURCE since 2026-10-26, Scott's ruling in `wiki/system/decisions.md`; the old `Research\NotebookLM\*-research-brief.md` path is retired)

### 1a. Two more source lanes (F5 and F6, 2026-09-10)

The 24-hour delta above is lane 1. Two bounded lanes sit beside it. Neither is a quota, neither adds to the read cap in Step 3, and both feed the same gates and rubric.

**Lane 2, coach demand (F5).** Run from the vault directory:

```bash
python -m scripts.gwqueue.demand_signals list --limit 3
```

It prints at most three approved, generalized coach questions from `wiki/business/coach-demand-signals.md` (withdrawn records never print; an empty library prints nothing and the run continues as before). A signal is evidence of the problem, never of the answer and never a voice source. Cite it in Source material as `[[business/coach-demand-signals#<signal_id>]]` plus the permitted GW answer source. Never write it as "a coach told me"; never name a person, school, or situation from it. A question with no supported answer is a teaching gap: say so in the seed, do not invent the answer.

**Lane 3, older teaching (F6).** At most one named archive question per run, only for a reason you can state (a lane-2 question an older lesson answers, a current or recurring decision point, fresh research that changes an older explanation, or a thin delta with one specific unresolved decision). Run:

```bash
python -m scripts.gwqueue.evergreen_map lookup "<the coaching decision in a few words>"
```

It prints at most three map entries from `wiki/business/evergreen-teaching-map.md` with their exact source, ingredients, and the already-covered topics that overlap. Open at most two of the named sources, read the passage, and apply the four outcomes in the plugin's `ig-carousel/references/archive-retrieval.md`: new supported application (write the angle, with the difference stated), existing resource already answers it (say so, no angle), explicit reuse request (Scott's path, not this one), insufficient distinction (no angle, reason recorded). An old lesson is never "new research" and an old event never happened this week. At most one archive-derived angle per run, and it competes under the same gates and rubric.

### 2. Internalize the CLAUDE.md voice rules

CLAUDE.md is already in session context. Do not re-Read it. Internalize:
- Voice rules: short sentences, active verbs, plain language
- No em-dashes ever
- Banned words and phrases: read `plugins/gw-command-center/references/banned-words.md` (it is not in session context)
- Signature phrases
- Sign-off: "Keep the Fire Burning, / Leech"

### 3. Synthesize 1-3 angles

**Angle-quality gate (every angle must clear all four before it gets scored, this is pass/fail, not a tally):**

1. **Names a specific mistake or decision.** The angle points at one concrete coaching error or fork-in-the-road choice ("you're squatting Thursday and killing Friday", "you count reps instead of load"), NOT a vague theme ("conditioning matters", "toughness"). If you can't state the mistake in one sentence, the angle isn't ready.
2. **Passes the ICP filter.** Would a time-strapped HS football or S&C coach stop scrolling? It has to hit a real pain (kids getting dominated, no time to program, letting athletes down), not just be interesting to you.
3. **Teachable in one pack.** It fits a thread, a carousel, or one email. If it needs a course outline or three sessions to land, it's too big, split it or send it to `/gw-film-study-brief` instead of forcing it into a seed.
4. **Not a duplicate.** Before writing, check `queue-state.json`'s `forge_backlog` and the last few days in `_daily-seeds/` for the same angle. If it's already queued or was seeded this week, skip it. Also check `Deliverables/ready/` folder names for the angle's core lesson. A fresh spin on a shipped topic passes only if it carries a decision, number, or rule the shipped pack lacks; name the shipped slug and the new piece on the Gates line (`duplicate: pass, new vs <slug>: <piece>`). A re-run of a pending one is noise.

An angle that fails any gate gets cut, not scored. Only survivors go through the scoring block below.

**Claim boundary before the hook (F2, 2026-09-09).** Before scoring, name the one claim the hook rests on and give it a category from the plugin's `ig-carousel/references/claim-boundaries.md`: research finding, Scott practice, coaching application, hypothetical example, reported experience. Then:
- A research hook keeps the finding's population and time window in the body sketch ("grip tests 12 percent weaker 15 seconds after a max effort"), and states only the outcome that was measured. "Receivers pay for it in drops" is an application; write it as one.
- A hook that reads as a real event (a coach who said something, a kid who did something, a practice that went wrong) needs a source that documents that event. Without one, write the pattern, not the incident. Second person implies a real event as strongly as first person.
- A body bullet that proposes a use of the evidence starts with `Application:`. A bullet that describes an invented scene starts with `Illustrative:`. A bullet that quotes what Scott runs cites the voice note or transcript. Plain research bullets carry no prefix. These prefixes are ordinary bullet text; the harvester reads them into the body sketch unchanged, and Forge reads them as categories.
- A missing dose, day, or threshold stays missing. Do not fill it to make the angle sound complete.
- A required teaching ingredient the sources do not hold (the second alternative for a comparison, the criteria for a decision guide, the steps of a worked example, the checks for a card) gets its own bullet starting with `Needs:`. The seed says "we have the decision criteria" or "someone must supply the criteria"; it never implies the second when the first is true. When the gap belongs to a coach-demand signal, cite the signal id in the same bullet so the gap report can join it. A `Needs:` bullet with no durable id is reported as unanchored. Before you write a `Needs:` bullet for one of Scott's own numbers or rules (a box size, a rest time, a set count, a start stance), grep `Voice Corpus\Course Transcripts\` and `wiki\system\decisions.md` for the drill or the number (Scott 2026-12-08: "look in there first before you ask me again"). When his material holds it, cite the file and write no `Needs:` bullet. Rules: the plugin's `ig-carousel/references/teaching-readiness.md` (F4).
- The steps, cues, or fault sort a lesson teaches must come from Scott's own material (voice note, transcript, or a wiki page in his voice). When they exist only in an External Library brief, the `sources` gate FAILS: write the `Needs:` bullet, give the angle no Forge command, and make TOP MOVE ask Scott for a short voice note on that lesson. Attributed research findings inside a lesson Scott's own material already supports still pass (`idea-quality.md` sources gate: External Library is provenance only; skill tune 2026-10-11).
This adds no label to the template and changes no score. It stops the escalation at the first step, where it is cheapest.
- Sourced angles first (Scott 2026-12-01). When two candidate angles compete for a slot, the one whose lesson already sits in Scott's own material wins. A `Needs:` angle takes a slot only when no sourced candidate is left. A `Needs:` bullet no longer becomes a ruling the next morning: the digest batches coaching-number questions on Mondays, 5 at most.

**When the day's deltas are thin:** fewer good angles beats padded weak ones. One angle that clears the gate is a better output than three that limp through. **Zero angles is an acceptable output**: when nothing in the 24h delta clears the gate, write the seed file with zero angles and a one-line reason (e.g. "only new material was 2 competitor Dewey saves, no Scott-original hook"). Do not manufacture an angle to hit a count.

On a zero-angle day the file still opens with the `## TOP MOVE` heading, with the one-line reason under it in place of a winner. The job gate greps the file for that token.

**Read budget (HARD CAPS, do not exceed):**

- **Max 10 individual Read tool calls total for this entire step.** This is a synthesis task, not an archival pass.
- **Do NOT Glob or Grep the whole vault.** Use the git log output from Step 1 as the sole source of "what's new."
- **Voice notes: read all** (highest-signal source. Scott's own words, usually 1-3 files max).
- **S&C research brief: read it fully if it exists** (1 file) and treat its `## GW Application` bullets as angle candidates, attributed to the brief. Same sources gate as every angle: the lesson's steps, cues or fault sort still have to exist in Scott's own material, or the angle gets a `Needs:` bullet and no Forge command. Scott's ruling 2026-10-26.
- **Research briefs (business + AI): read both fully** if they exist (1-2 files max), for context, queue health and the coach question ONLY. Never build an angle from a business or AI brief (Scott, 2026-10-26: angles come from the S&C brief, not from business or AI).
- **Dewey notes: do NOT read individually.** The new-Dewey-row summary is already in `wiki/log.md` from `/gw-dewey-daily`'s log entry. Read THAT line to get domain counts, top authors, and one-line takeaways. Only open an individual Dewey note if a specific row is mentioned by name and you genuinely need the body.
- **Screenshots: do NOT read processed notes individually.** Count from the git log file list. If a specific screenshot looks critical for an angle (rare), open one.
- **CLAUDE.md: already in your project context, do NOT re-Read it.** Just internalize the voice rules from your existing context.

If your read count hits 10 mid-pass, STOP reading and synthesize with what you have. The output quality plateaus after the top ~5 sources anyway.

Look for:
- **Cross-domain mashups** (Dewey save + business framework + GW concept = a thread)
- **Scott's own voice notes amplified** (a Pocket voice note becomes the seed for an email)
- **Counter-intuitive takes** (research finding + Scott's typical viewpoint = a "myth-bust" angle)
- **Timely tie-ins** (Summit is approaching, August is coming, recent podcast episode)

For each angle, output:

```markdown
### Angle [N]: [one-line hook]

**Format**: Twitter thread | IG carousel | Email | Reel
**Source material**: <wikilink to new vault item(s)>
**Hook (first line in Scott's voice)**:
> ...

**Body sketch** (3-5 bullet points of the teaching points, in Scott's voice):
- ...
- ...

**CTA**: <which product to point to: Insiders / GW 2.0 / Contact Prep / Scores and Stops / Summit / GW Schools / Summer in a Day>

**Rubric**: gw-idea-quality-v1
**Gates**: audience+lesson: pass | claims: pass | sources: pass | duplicate: pass | route: forge
**Scores** (0-4 each):
- Coach relevance: N, <the named coach's situation and its consequence>
- Decision specificity: N, <the one choice or mistake this resolves>
- Reader payoff: N, <the next step, question, comparison, or reference he leaves with>
- Source support: N, <what permitted material supports the actual lesson; narrower if it only supports part>
- Moment of use: N, <the current or recurring decision point>
- **Total: N/20**
**Action proposal**: save | share | conversation | conversion | unresolved
**Business connection**: <verified offer> | general trust | none
**Effort**: low | medium | high
**Family**: in-season load | conditioning | session design | monitoring and standards | practice planning | staff coordination | speed and acceleration | strength technique | nutrition and recovery | culture and leadership | contact prep | business and fundraising

**Next command** (pick exactly one):
- `/gw-content-forge "<this angle's hook>"`: when the angle is ready to expand into a full content pack (3 threads, 2 carousels, 3 reel ideas, 1 email)
- `/gw-film-study-brief "<topic>"`: when the angle is really a Film Study research question, not a publish-ready angle
- **Manual: leech-letter-editor skill**: when the angle is Saturday Leech Letter material (Scott writes these himself; do not auto-route)
- **Manual: gw-substack-forge skill**: when the angle deserves a long-form Substack article
- **Manual: ig-carousel skill**: only for a one-off visual with no teaching body behind it (a statcard, a promo tile, a Summit graphic). An angle with a **Format** of IG carousel and a body sketch routes to /gw-content-forge instead: the pack lands in _inbox and /gw-carousel-batch builds the carousel from it overnight.
- **Manual: Kit broadcast draft**: when the angle is a one-off promo email (kit-guardrails: draft only, never auto-send)

**Confidence**: high | medium | low
```

**Labels are the harvest contract.** The backlog appender reads each angle as the block between its `### Angle N:` heading and the next heading, and takes the format, sources, body, CTA, score and confidence from the bold labels exactly as printed above (`**Format**:`, `**Source material**:`, `**Body sketch**`, `**CTA**:`, `**Total: N/20**`, `**Confidence**:`). Keep those spellings and keep every field inside its own angle block. The TOP MOVE `Run:` line may repeat the winner's command; that is one idea, not two. Contract: `scripts/gwqueue/IDEA-CONTEXT.md` in the vault. Nothing here adds a field or changes the scoring.

Density: every line in an angle must change what Scott would publish. One line per delta bullet, one clause per score justification, no restating the source. The 1-3 angle range and the 3-5 body-sketch bullets are limits, not targets. Do not pad a thin day to fill the template.

### 3a. Pick today's TOP MOVE

**The grading sheet is `gw-idea-quality-v1`** (F3, 2026-09-10): the plugin's `ig-carousel/references/idea-quality.md` is the rubric, and the block above is its exact seed form. Run the five gates first; a gate failure is written as `fail` and the angle gets no Forge command, whatever it would have scored. Score the five dimensions 0 to 4 with one reason each tied to this idea; the total is the sum. Revenue, urgency, voice, and ease are no longer scored: the action proposal, business connection, and effort lines carry that information without ranking on it. A useful idea with `Business connection: none` can win the day.

The `**Family**` line (F7) names the coaching decision the angle helps with, from that list and only that list; pick the decision the reader makes, not the topic word. It is a label for batch variety, never a score. Rules: the plugin's `ig-carousel/references/portfolio-selection.md`.

Qualification: 15 to 20 with every dimension at least 2 and every gate passed gets its `/gw-content-forge` command. 11 to 14, or any dimension below 2, is a repair candidate: keep it in the seed with `**Next command**: repair: <what is missing>` and no Forge command, so it never becomes filler. 0 to 10 is cut before it reaches the file. Zero qualifying angles is still a valid day.

After all angles are scored, pick the single qualifying angle with the highest **Total** score and mark it `**TOP MOVE**` at the top of the angles section. Ties: higher Reader payoff, then higher Source support, then the lower angle number.

### 3b. The AI-asked question (one per day)

Separate from the angles: write ONE question a time-strapped high school football coach would type into ChatGPT or Perplexity this week. Seasonal beats generic ("how do I keep my linemen hydrated in august camp" in August, not "is hydration important"). Then say where GW should send that coach:

- If an existing page answers it, name the page (a Toolbox tool, a resource page, /inseason, a course page).
- If nothing on the site answers it, mark `GAP` and say in one line what the page would be. GAP entries are candidates for the next freebie or tool build, not an instruction to build one tonight.

Dedup first: do not repeat one of the 15 tracked questions in `wiki/business/aeo-citation-tracking.md` or a question seeded in the last 14 days of `_daily-seeds/`. Why this exists: AI answer engines cite pages that answer one question cleanly, and AI-search visitors convert at 9x organic rates (2026-08-03 AI brief).

### 3c. Voice gut-check before writing

Every angle's hook and body MUST pass this check:
- No em-dashes
- No banned words or phrases (read `plugins/gw-command-center/references/banned-words.md`)
- Sounds like a coach in the trenches, not a marketer
- Could plausibly be the first line of a Leech Letter

If an angle doesn't pass, kill it and try another. Better to produce 1 strong angle than 3 weak ones.

### 4. Final em-dash self-check, THEN write the seed file

**Do this before the file is saved, not after.** Read back the full draft you are about to write and scan it character by character for em-dashes (U+2014) and en-dashes (U+2013). Check every one of these, because they are where the regression landed:

1. The `title:` frontmatter line
2. The `# Daily Content Seed` H1
3. Every bullet in "What landed in the vault yesterday"
4. Every one of the four score lines in every angle
5. Every hook and every body-sketch bullet

If you find even one, rewrite that sentence with a period, comma, or colon and scan again. Repeat until the count is zero. Only then write the file.

State the result explicitly in your output before saving, so the check is visible and cannot be silently skipped:

```
Em-dash self-check: 0 found in draft. Writing file.
```

If the count is not zero, you have not finished. Do not save a draft with a known em-dash in it and plan to clean it up afterwards.

Then save to `C:\Claude Projects\Gridiron Warrior\Deliverables\_daily-seeds\YYYY-MM-DD.md`:

```markdown
---
title: Daily Content Seed, YYYY-MM-DD
tags: [daily-seed, content-pipeline]
date: YYYY-MM-DD
sources_scanned: <N>
angles_generated: <1-3>
top_move_angle: <angle number, 1-3>
top_move_score: <N/20>
pipeline: gw-seed-writer
---

# Daily Content Seed, YYYY-MM-DD

## TOP MOVE

**Angle [N]: [the winner's hook]** (score: N/20)

Run: `<the winner's next_command from Step 3>`

## What landed in the vault yesterday (24h delta)

<bullet list of new files with one-line summary each>

## Today's content angles

<the 1-3 angles, scored per Step 3. The TOP MOVE angle gets a `**TOP MOVE**` label inline>

## Coach question of the day

**Q:** <the question, phrased the way a coach would type it into an AI>
**Send them to:** <existing GW page> (or `GAP: <one line on what the page would be>`)

## Queue health

- Business queue: <N topics remaining>
- AI queue: <N topics remaining>
- S&C queue: <N topics remaining>
- (warn here if any is below 5; fill every N from one `python "C:\Claude Projects\Gridiron Warrior\scripts\queue_status.py"` run. Never Read the `_topic-queue.md` files to count: they are UTF-16LE and a raw read shows them as empty)

## Next move

The TOP MOVE above is today's recommendation. Other angles are backup if the top one doesn't land or Scott vetoes.
```

### 5. Append to wiki log

```
2026-MM-DD /gw-seed-writer: N angles generated from M sources
```

Do NOT run `git commit`. The `gw-daily-closeout` job commits all approved daily-output paths once, after the morning digest, via `scripts/git_safe_commit.py`. This skill's job ends at writing the seed file and the wiki/log.md line.

## Voice check (runtime enforcement)

After writing the seed file, run the voice-check guard against the output. **`--strict` is mandatory here**: without it the guard scores em-dashes as a warning you are allowed to accept, which is exactly how 13 of them shipped on 2026-07-26. With it, an em-dash is a hard blocker.

```bash
python "C:\Claude Projects\Gridiron Warrior\scripts\voice_check.py" "C:\Claude Projects\Gridiron Warrior\Deliverables\_daily-seeds\YYYY-MM-DD.md" --strict
```

Exit codes:
- `0` clean, done.
- `1` warnings (possible offer-stack drift), review and decide whether to fix or accept.
- `2` blockers (banned words OR em-dashes, because `--strict` is on), fix the seed file, then re-run the check.

The guard parses the canonical banned-words list from CLAUDE.md, so it stays in sync if Scott updates the list. The check is mandatory before this command reports done.

---

## After writing the daily seed: append forge ideas to backlog

The appender harvests the `/gw-content-forge "..."` lines straight from the seed file you just wrote, so there is nothing to fill in. Run:

```bash
cd "C:/Claude Projects/Gridiron Warrior"
python -m scripts.gwqueue.append_forge_ideas --from-seed today
```

It uses the same canonical slug as the nightly backfill and only appends slugs not already in `forge_backlog`. Report the module's `appended N new` line. Do NOT re-implement the append inline: two inline slugify copies hard-cut long slugs at 80 chars, diverged from the canonical word-boundary trim, and produced duplicate backlog rows (fixed 2026-08-09).
