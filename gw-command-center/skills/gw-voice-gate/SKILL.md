---
name: gw-voice-gate
description: PASS/FAIL QA gate for any draft written as Scott Leech. Runs a mechanical checklist against a draft (em-dashes, banned words, sign-off, sentence length, AI-slop tells, bullet abuse, ICP fit) and applies the fixes. Use this skill whenever Scott says "voice gate", "voice check", "check this draft against Scott's voice", or "run the gate". Also run this automatically as the final step of any GW skill that produces Scott-voice content (Leech Letter, Substack, Content Forge, freebie, seed writer) before the draft is presented or saved, as its own agent spawn with only the draft and this checklist (never in the drafting session). A draft never ships with a FAIL.
---

# GW Voice Gate

A mechanical, verifiable QA gate. It runs on any draft written as Scott and returns PASS or FAIL. It edits mechanically to fix the listed violations. It never rewrites voice, restructures content, or invents ideas beyond the fixes below.

The reference voice rules live in `C:\Claude Projects\CLAUDE.md` (VOICE RULES, SIGNATURE PHRASES, EMAIL VOICE EXAMPLES). The word and phrase bans live in `plugins/gw-command-center/references/banned-words.md`. This gate is the executable version of those rules.

## Run it in a clean agent, never in the drafting session

A gate run in the session that wrote the draft grades its own work and inflates the score. When a producing skill calls this gate, it spawns ONE fresh agent (Agent tool, `model: "sonnet"`, set explicitly) per draft or per pack. The prompt carries only:

1. The draft text, verbatim (or the saved file paths).
2. The content type of each piece (long form or short social).
3. The producing skill name, for the FAIL log.
4. The instruction: "Load the `gw-voice-gate` skill and run it on this draft. Return its output format exactly."

Pass no drafting context: no brief, no sources, no outline, no rationale for choices. The producing skill applies the corrected draft the agent returns. It does not argue with a FAIL or re-grade it. When Scott runs the gate by hand on a pasted draft, run it inline; that session did not write the draft.

## Input

A draft as text (pasted, or a file path to read). Note the content type: email / letter / long-form post, or short social (tweet, IG caption, carousel slide). Some checks only apply to the long forms.

## Run these checks in order. Each is a concrete step.

### Check 1: Em-dash scan
Search the draft for the em-dash character and for the double-hyphen used as one dash. Any hit is a FAIL.
- List the line number of each hit.
- Rewrite each offending sentence without it: split into two sentences, or replace with a period. Never swap in a semicolon-heavy construction.

### Check 2: Banned words scan
Read `plugins/gw-command-center/references/banned-words.md` first. It is the one word list. Case-insensitive, word-boundary match against its "Banned words" section and its "Banned phrases and terms" section ("card" for a slide, "match" for a drill, "mat drills" and "mat block" in public copy), honoring the exceptions it lists.
- Any hit is a FAIL. List the line number and the word.
- Give a plain-language replacement for each hit (the file lists the common ones).
- A word under "Flagged, not banned" is a flag, not a FAIL. Suggest the replacement.
- Any Insiders price, trial, or benefit line must match `plugins/gw-command-center/references/insiders-offer.md`. A phrase on its "Never write" list ($29, any trial, "Weekly Film Study", "Wildcat Webinar", and the rest) is a FAIL. Replace it with the matching block from that file.

### Check 3: Sign-off
Applies only to email, letter, or long-form post. Skip for tweets, IG captions, carousel slides.
- The content must end with "Keep the Fire Burning," then "Leech" on its own line.
- Signing "Scott" anywhere is a FAIL. Change it to "Leech."
- A missing or malformed sign-off on a long-form piece is a FAIL. Add the correct sign-off.
- Exception: a personal letter addressed to a family member may sign off "Dad."

### Check 4: Sentence and paragraph length
- Flag any sentence over 30 words. List the line number and suggest a split point.
- Flag any paragraph over 5 sentences. List it and suggest where to break it.
- These are flags, not hard fails on their own. Apply the split when it is clean and does not change meaning.

### Check 5: AI-slop tells
Flag and fix each:
- "It's not just X, it's Y" (and "not only X but Y") constructions. Rewrite as a plain statement.
- Contrast titles: "You do not need X. You need Y." and every variant listed in `plugins/gw-command-center/references/banned-words.md`. A hit is a FAIL. Rewrite as the one claim that matters. Packs already shipped to Drive are left alone.
- Rule-of-three adjective stacks used as padding ("faster, stronger, and more explosive"). Cut to the one that carries weight.
- Rhetorical-question openers stacked more than once. Keep at most one; turn the rest into statements.
- Hedging: "might", "could potentially", "it's worth noting", "perhaps", "in some cases". Cut the hedge and state it straight.

### Check 6: Bullet abuse
Applies to emails and social posts, which should be conversational paragraphs.
- More than one short bullet list in an email is a flag. Convert the weaker list to prose.

### Check 7: ICP sanity
The draft speaks to a time-strapped high school football and S&C coach.
- Flag anything addressed to athletes ("get your reps in", "coach put you through") or to marketers ("your funnel", "your audience", "conversion rate").
- Note the line and rewrite it to speak to the coach.

### Check 8: Hashtags in an Instagram caption
Applies to every Instagram caption, carousel or reel. Scott never posts hashtags (rule 2026-12-12).
- Search the caption for a `#` followed by a letter (`#footballcoach`). A hit is a FAIL. Delete the hashtag and any line that held only hashtags.
- `#1` and other number signs are not hashtags. YouTube descriptions are out of scope.

## Output format

No em-dashes anywhere in your own output.

1. First line: **PASS** or **FAIL**.
2. A numbered list of violations. Each entry: the check, the line reference, the offending text, and the concrete fix.
3. If FAIL: the corrected draft in full, with every fix applied.

If PASS, say so and stop. Do not rewrite a clean draft.

## Log every FAIL (feeds the weekly skill tune loop)

On FAIL, append one line per violation to
`C:\Claude Projects\Gridiron Warrior\Deliverables\_system\voice-gate-log.md`
(create the file if missing):

```
YYYY-MM-DD | <producing skill, e.g. gw-substack-forge> | check <n> | <offending word/pattern>
```

Append-only, no other edits to the log. `/gw-skill-tune` reads it on Sundays to
spot which skill keeps breaking which rule. A PASS logs nothing.

## Scope discipline

The gate edits mechanically. It fixes only the listed violations. It does not rewrite voice, restructure the piece, retitle it, change the argument, or add ideas. If a draft reads weak but breaks no rule, it PASSES. Voice work belongs to the skill that wrote the draft, not to the gate.
