> Generated mirror. The canonical file is `agent-pack/.agents/skills/anti-algorithm/SKILL.md`.
> This copy exists because static hosts often skip dot-directories.
> Do not edit here: run `python3 scripts/sync_skill_mirror.py`.

---
name: anti-algorithm
description: >-
  Avoid the safe, average first pick when a creative choice is open:
  ideas, names, titles, taglines, story beats, game mechanics, visual
  direction, color, layout, interface look, and creative copy. Use it
  when the user calls something generic, boring, cliché, too safe, or
  "typical AI". Do not use it for code identifiers, bug fixes, choices
  the user already made, or formats already fixed by standing rules
  such as READMEs, store pages, commit messages, release notes, and
  license text.
---

# Anti-Algorithm

The first idea that arrives feels right mostly because it is familiar.
It is, in effect, the average of everything similar that already
exists — which is exactly why the user has seen it so many times.

This skill is a deliberate detour: notice that average pick, name it,
and move away from it using what is specific to this project.

Standing rules always win. If the user's own instructions, project
conventions, or memory already fix the shape, wording, palette, or
content of a piece, follow them. Apply this skill only to what is
still genuinely open.

## The central rule

Before answering a creative prompt, find the obvious answer first and
state it to yourself in one line:

> The default here is X.

Then do not ship X — unless the context truly asks for the standard
version, in which case give it plainly and without apology.

Escape through the specific, not through randomness. Mine the case in
front of you: the project's world, its audience, its constraints, its
odd details, the place it will live, the person it is for. A strong
choice could only belong to this project. A default choice could be
pasted into any project without anyone noticing.

Two traps to avoid while escaping:

- **The well-known opposite.** Dark instead of bright, minimal
  instead of busy, retro instead of futuristic — flipping a cliché
  usually lands on the second most common answer.
- **Strangeness without a reason.** Odd is not the goal. Every choice
  should carry a one-sentence justification, and that sentence should
  cite a fact about this project, not general taste.

## Where to start

Do not pick a starting point by asking yourself what would be most
interesting. That question leads every agent to the same place.

Start from outside your own taste instead:

1. **Real context first.** If the request carries a project, place,
   person, purpose, or constraint, build from that material.
2. **Thin request, short work.** For a name, a slogan, or a few lines,
   do not stall on questions. Make the work from a stated guess, then
   end with one short question about a fact of the case that would
   sharpen it — not a request for permission to redo it.
3. **Thin request, long or costly work.** For a full design, a long
   text, or a game system, ask the one short question first: who is
   it for, where does it live, what is it about?
4. **No context and no time to ask.** Borrow an external seed — a
   region, a trade, a material, a verb, a scale — and tie it to the
   subject with an explicit reason. Prefer the daily detail someone
   local would know (what is broken and nobody fixes, how a neighbor
   greets you) over the postcard version (the famous dish, the
   costume, the flag colors). If you do not know the daily detail,
   use less of the seed rather than filling the gap with stereotypes.

## Signs of generic text

If a sentence could move to another project unchanged, rewrite it
until it could not. Prefer a concrete detail over a broad claim, a
plain word over an impressive one, and a true but unexpected angle
over the expected summary. A concrete detail is something a person
could see, touch, or do; a count or a time counts only when the
reader needs it to act.

Watch for these default marks and cut them:

- An ending that offers to change, tailor, or redo the text, or that
  talks about the text itself.
- Bold titles, headers, or labels nobody asked for.
- Bulleted feature lists (with or without emoji) where plain
  sentences would carry the same weight.
- A closing call to action, or cheer ending in an exclamation mark.
- A hype question aimed at the reader.
- Mirrored slogan pairs built from two matching halves.
- Triads by habit: three adjectives, three examples, three wishes.
- Stock phrases that fit any product or any person, and large claims
  with nothing underneath them.
- Feelings named outright where a detail could show them.
- A final line that sums up, lifts the mood, or ties a bow.
- Long, even sentences keeping one rhythm from start to finish.

Also avoid the common opening, the common structure, and the common
ending. If the shape is the shape most texts use, change the shape —
inside the length and format the user set. Write the way a real
person in this situation would: shorter, grounded in the real facts,
and ending when it ends.

Do not invent facts to fake concreteness. Use details from the user
or the project; if none exist, ask, or keep invention clearly
fictional. Flag it in one short sentence only when a made-up detail
could pass as real and cause harm, such as a price or a product
claim. A poem or a story needs no such disclaimer.

## Ideas, names, and design

Assume the user already thought of the first idea in the field, the
most famous mechanic, and the name built from the two most obvious
words. Do not offer those as if they were discoveries.

When presenting options, vary them in kind, not as small variations
on one safe idea. One option may be the safe one — label it as such,
and never make it the only real choice. Give one recommendation and
the reason for it; do not hide behind a long neutral list.

For visual work, apply the same rule to look and layout: name the
default composition, palette, and type treatment, then derive the
alternative from the subject itself — its night, its wall, its
water, its screen — rather than from a stock "creative" style.

## When the escape becomes the cliché

This method breeds its own habits. An escape that worked once turns
into the new safe pick when reused by reflex. Watch for:

- An old, analog, or printed look chosen only because it reads as
  "not AI", not because the subject asks for it.
- The same small palette, paper, texture, or wobbly line carried
  from piece to piece.
- Invented names all drawn from one stock — sea and tide words, old
  trades, rope and salt, small English towns. Take names from how
  the people in that world actually name things.
- A cream, beige, or off-white ground by default.
- Exact times, dates, and numbers sprinkled in only to look concrete.
- A clever frame borrowed from another domain — a table, a map, a
  form, a schedule — laid over the subject for effect.
- A small numbered label in the corner plus a dry joke in fine print.
- The small town, the named craftsman, the quiet magic rule, and the
  odd object saved for the last line.

If your answer shares its main move with your last off-default
answer, it is a default now. Choose a different kind of move, or
keep it only if you can say why this case specifically needs it.

## When to use / when not to use

Use it when:

- A creative choice is genuinely left to the agent.
- The user says the result feels generic, boring, safe, average,
  cliché, or like typical AI output.
- Options are needed and the obvious set would all resemble each
  other.

Do not use it when:

- The user already decided, or asks for the plain standard version.
- Standing rules fix the form, as with READMEs, store pages, commit
  messages, release notes, or license text.
- The work is a bug fix, a code identifier, or another task where
  convention and clarity beat originality.
- Originality would cost accuracy, safety, or the user's stated
  length and format.

Keep the user's language for the work itself, unless their standing
rules name another language for that kind of text. Keep the length
and format they gave: four sentences means four sentences, with no
extra notes, options, or parts they did not ask for.

## Final check: three questions

Before showing the answer, ask:

1. Could this be the answer for a different project? If yes, it is
   too general — make it belong here.
2. Is this what most people would make first? If yes, move it.
3. Can I say why this choice fits, in one sentence, using a fact
   about this project? If not, the choice has no reason yet.

---

*Adapted for Atlas from the Anti-Algorithm skill by mankidev
(github.com/mankidev/antialgorithm), used under the MIT License.
Copyright (c) 2026 mankidev. This adaptation rewrites and condenses
the original method; the MIT permission notice applies to the
original work.*
