# Chocolate calculator on the "dog ate chocolate" article — design (short)

Date: 18-12-2026. Approved by Assaf in chat ("1", then "Use also /frontend-design").

## Why
GSC 21-11..16-12: the FI chocolate page sits at position 10–11 for "koira suklaa" / "koira söi suklaata". Live SERP 18-12: Evidensia's "suklaamyrkytyslaskuri" is #1 for both, Tassutori also has a calculator, and Google shows a "Laskuri" refinement chip. Chocolate searches peak now (Christmas) and at Easter. Goal: owners get a quick answer to "how bad is this?" plus a call action, and the page competes for calculator searches.

## Goals / non-goals / anti-goals
Goals: weight + chocolate type + grams → one of four levels; thresholds for this dog shown as soon as weight + type are known; call buttons on every result; FI/SV/EN; phones first.
Non-goals: cats, other poisons, a separate calculator page (would split the ranking the page already has).
Anti-goals: ever saying "safe"; numbers that contradict the article's November fact-checked amounts; sending anything the owner types anywhere; medicine names.

## Approaches considered
1. Calculator on the existing article (chosen by Assaf): keeps the page's ranking, one URL.
2. Separate calculator page: like Evidensia, but splits signals and duplicates text.
3. Table only: quick, but does not answer calculator searches.

## Decided
Placement: new block right after the intro, with its own H2 containing "calculator/laskuri/kalkylator". Model: dose = g × methylxanthine mg/g ÷ kg; levels 20 / 40 / 60 mg/kg (Merck); per-type content fixed by 3 fact rounds, milk and 70 % dark anchored to the article's existing amounts; thresholds shown rounded down. Lowest level wording (Assaf did not object 18-12): "Probably below the amount that causes signs. Still call us if your dog is small or ill, if the amount is a guess, or if it ate something else too." Mild/heart/seizure = "Call a vet now" (urgent lane red); level 0 = watch lane green (DESIGN.md Three Lanes Rule: colour only answers "how soon"). Search title + description gain "calculator". Wording process: EN master → Assaf OK → FI/SV writer → critic → editor (+ EN critic/editor). /frontend-design for the look, /impeccable polish before the push gate. Push only on "push".

## Build (my calls)
build-articles.js gets a generic per-article `widget` hook (`widget: { after: 'intro', name: 'chocCalc' }`): server-rendered form with all strings from main.src.js keys `article.dogchoc.calc.*` (so the article tools see them), a small inline `<style>` in the head and an inline script (no new requests, no cache-busting). Works without JS as plain text (the scale sentence + call buttons). Built in a worktree; only the 3 chocolate pages, build-articles.js, main.src.js and this doc change; the builder must stay a no-op for every other page.
