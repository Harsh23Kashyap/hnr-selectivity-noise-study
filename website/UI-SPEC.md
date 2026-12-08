# UI spec: HNR scheduling under noisy selectivity estimates

## Audience and job

A database researcher who knows continuous-query scheduling, reading for five minutes. The page answers one question: when a data stream scheduler ranks operators by estimated selectivity and the estimates are wrong, how much of HNR's advantage over SRPT is left? The visitor can pick one of the 20 sealed seeds, compare HNR, HR and SRPT at exact and noisy estimates, and export that comparison as a file a bundled checker verifies.

## Direction

- Product: a reproduction and extension of a 2008 TODS scheduling paper, with one seed-level inspector.
- Character: exact, operational, unhurried.
- World: the operator console of a stream system, where a run queue lists operators by priority and a packet trace scrolls past. Neutrals are a cool graphite ramp with a slight green cast, like an old terminal bezel under fluorescent light.
- Moment: the seed dumbbell strip, the one measured chart.
- Signature: the run-queue ticket. Each policy row in the inspector reads like a queue entry: a mono figure on the right, a short rule on the left in the policy's role color. Used only in the inspector.

## Type pairing

Avenir Next Condensed at weight 500 for headings and labels (falls back to Avenir Next, then system sans), Iowan Old Style for text (falls back to Charter, Georgia), Menlo for every figure, with tabular numerals. Scale: 14, 16, 20, 25, 32 px in rem. Headings at 500, text at 400. No uppercase labels.

## Palette with contrast

Declared in palette.json and checked by the QA runner.

- Light: page #f3f5f3, raised #ffffff, text #1d2729 (13.94:1 on page), muted text #4b5a5c (6.57:1), chart line #7d8c8b (3.2:1), accent #5c4427, an umber like a worn rack label (8.29:1), noisy marker #3f6b7a, a slate blue (5.33:1). Decorative hairlines between sections use the text color at 12% opacity and carry no meaning.
- Dark: page #111a1b, raised #182426, text #e3ebe9 (14.59:1 on page), muted #a6b5b3 (8.32:1), chart line #6b8285 (4.34:1), accent #d2ab7f (8.31:1), noisy marker #8fc1cf (9.01:1).
- The accent marks the exact-estimate point and the selected seed. The slate blue marks the noisy point. The first accent tried (#186c75) was claimed and later failed the registry check against a teal registered earlier, so the site moved to umber. Nothing else carries color.

## Spacing

4 px grid; steps 8, 16, 24, 32, 48. Section gap 48, card padding 24, list row gap 8.

## Layout archetype

Run-queue split. First screen: left column holds the question, the finding with its denominator, the control result and the one action; right column holds the inspector already showing a saved seed. Below: the paper, our extension, the chart, then disclosures for methods and limits, evidence, sources and licenses. Columns stack at narrow widths and at 200% text.

```
| question            | inspector: seed [100 v]  sigma [0.5 v] |
| finding (C1)        |  HNR  ---------------- 101.2 | ...      |
| control (C5)        |  HR   ...                               |
| [Export comparison] |  SRPT ...                               |
|-------------------------------------------------------------- |
| paper | our extension | dumbbell strip (20 seeds)              |
| disclosures                                                    |
```

## Signature visualisation

Seed dumbbell strip: one row per seed (20 rows), x axis is HNR's gain over SRPT, a filled accent dot at exact estimates and an open slate-blue dot at the chosen noisy sigma, joined by a hairline. The selected seed's row gets a light band. Built from the research object itself: the paper's headline is a gain over SRPT, and our question is how far that gain moves when estimates are noisy.

## Control states

Select boxes and buttons are 44 px tall with a 3 px focus ring in the text color. Buttons: raised surface with a hairline, accent text; hover deepens the hairline; disabled is muted text. Loading text sits in a status line with aria-busy; failure shows a plain sentence and a Retry button.

## Motion

One finite playback: "Step through the 20 seeds" moves the inspector selection once through every seed at 900 ms per step, then stops. It is started by the visitor, pauses on a second press and when the tab is hidden, and is hidden under reduced motion (the static chart already shows every seed). No other animation.

## Copy tone

Plain sentences, numbers with denominators, the setting named in every heading. Claim text comes verbatim from claims.json. Inspector figures come from the validated rows, projected by build/project_data.py and compared back by build/check_projection.py. No model-generated or scraped text is shown, so no redaction is needed.

## References and the decision each informed

1. Unslop signs list (Damir Sokolovsky, CC BY 4.0, commit 620163e): one accent used once or twice per screen, hairlines instead of shadows, no uppercase tracked labels.
2. The paper's own Figure 6 (average slowdown by policy against load): the chart compares policies on one metric, so the inspector keeps one metric (average slowdown) and the chart one derived quantity (gain over SRPT).
3. The /ui skill's type and spacing scale: the 1.25 ratio and the 4 px steps above.
4. Unix `top` and router console run queues: the queue-ticket row with a mono figure aligned right.
