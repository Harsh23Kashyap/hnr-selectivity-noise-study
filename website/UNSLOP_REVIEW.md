# Unslop review

Reviewed against the Unslop signs list (Damir Sokolovsky, CC BY 4.0, commit 620163e) using the QA screenshots desktop-home.png and phone-text-250.png on 2026-12-05.

## Signs found and fixed

- Phone at 250% text: the inspector heading and the page headings had been capped by viewport width, so they rendered smaller than body text and the hierarchy inverted. Fixed by keeping headings on the rem scale and moving page and card padding to pixel clamps, so text keeps its width.
- Phone at 250% text: the policy table squeezed its number columns to one character wide. Fixed by giving the table a minimum width inside its labelled scroll region and putting the policy code on its own line.
- First QA run: the hidden status line counted as squeezed text, and the footer jump after loading gave a desktop layout shift of 0.149. Fixed by hiding the status after load and reserving the main area's height.

## Signs checked and absent

- Surfaces and color: no gradients, glows or blurred washes; one accent (#5c4427) marks the exact-estimate dot, the selected seed band and the primary button; the slate blue marks only the noisy dot.
- Type: headings at weight 500, sentence case labels, figures in Menlo with tabular numerals, no italics for emphasis.
- Icons: none used; no emoji.
- Copy: no greeting, no exclamation marks, no hype words; every change is stated with its reference (sigma 0 against sigma 0.5, HNR against SRPT).
- Components: one chart with two series, muted grid and mono labels; no badges or pills.
- Motion: one user-started, finite playback; hidden under reduced motion.

## Color change after review

- The registry check failed the first accent (#186c75) against an earlier teal, so the accent became umber #5c4427 and the noisy marker slate blue #3f6b7a. Contrast was rechecked (all pairs pass) and QA rerun; this change was not reviewed as a new screenshot.

## Remaining

- The chart has no inline legend; the caption names the filled and open dots. Left as is.
- Screens not opened as images in this review: tablet at 200% text, dark scheme. QA passed its overflow, narrow-column and axe checks on both.
