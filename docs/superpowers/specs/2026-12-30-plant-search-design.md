# Plant search on the "plants poisonous to cats" article: design (short)

Date: 30-12-2026. Approved by Assaf in chat ("yes" = cats and dogs).

## Why
Owners search one plant at a time ("onko amaryllis myrkyllinen kissalle", "rönsylilja kissa"), also for plants the article does not mention (inkalilja, harsokukka, jukkapalmu). Goal: type the plant, get "how soon do I need a vet?" for a cat and for a dog, with the call buttons right there.

## Goals / non-goals / anti-goals
Goals: about 80 plants common in Finnish homes, bouquets, gardens and nature; search in FI, SV, EN or Latin on every page language; small typing mistakes tolerated; full list as normal text under the search (readable without JS and by Google); phones first.
Non-goals: a separate page, one page per plant, photos or plant identification, other poisons, amounts eaten.
Anti-goals: the word "safe" as a verdict; a harmless answer opened automatically when the typed name also fits a dangerous plant ("lilja"); saving or sending what the owner types; medicine names; copying the ASPCA list (its terms forbid it: we write our own verdicts and only cite).

## Approaches
1. On the existing article (chosen): the page already gets the plant-name searches. 2. A new cat + dog page: starts from zero, splits the signals. 3. One page per plant: many thin pages.

## Decided
- Four levels per species. `now` "go to a vet now" (red lane), `call` "poisonous, call a vet" (amber), `mild` "usually only irritates" (neutral grey, NOT green: it is not an all-clear), `none` "not known to be poisonous" (green). Colour answers only "how soon" (DESIGN.md Three Lanes Rule), always with icon and words.
- Not found: "Not on our list. That does not mean it is harmless. Call us."
- Signs come from a small fixed vocabulary, so the FI/SV wording is checked once, not 80 times. Optional one-line note per plant.
- Every verdict needs two independent sources, at least one veterinary. `none` needs two sources that say so outright; otherwise the plant is left out or put one level up. Sources disagree = the more careful level.
- Wording: EN master, Assaf approves, then FI/SV writer, critic, editor. Push only on "push".

## My calls
Widget slot of the chocolate calculator (`article.widget`). Plant names and verdicts live in `widgets/plant-data.js`; interface words in `js/main.src.js` keys `article.catplants.search.*`. Several matches are listed most dangerous first; only an exact, single-plant name opens by itself. A close spelling is offered as "Did you mean", never opened.
