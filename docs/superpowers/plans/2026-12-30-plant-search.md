# Plant search: implementation plan

**Goal:** a cat + dog plant search with a readable full list on the cat plant article in FI, SV and EN.
**Architecture:** one data file, one pure matching module shared by browser and tests, one renderer for the existing `article.widget` slot. No new requests, no libraries, no `?v=` bump (`article.*` keys are not in main.js).
**Tech:** Node 24, `node --test`, plain JS/CSS. **Spec:** `docs/superpowers/specs/2026-12-30-plant-search-design.md`. **Execution:** inline in one session, worktree branch `plant-search`.

## Global constraints
- Levels `now|call|mild|none`; never "safe" as a verdict; no medicine names; no em dash in FI/SV; phones (06) 321 7300 and 0600 399 299.
- Only the three cat plant pages (plus llms-full, article lists if the date changes) may differ after a build.

## Review focus (each has a test in task 2 or 3)
1. "lilja" / "lily": Lilium is listed first and nothing harmless opens by itself.
2. "liljat", "orkideat", "hyasintin", "onko amaryllis myrkyllinen kissalle?": still found.
3. "amarylis", "anopinkieli" without dots/hyphens, "ronsylilja": found, wrong spelling only as a suggestion.
4. "xyz", one letter, only spaces, "<b>": not-found text or nothing, no crash, no HTML injected.
5. Finnish "pääsiäislilja" (daffodil) vs English "Easter lily" (Lilium): each reaches the right plant.

## Tasks
1. **Data** `widgets/plant-data.js`: `PLANTS [{ id, la, fi[], sv[], en[], cat:{l,s[]}, dog:{l,s[]}, note?, src[] }]`, `SIGNS`, `NOTES`, `LEVELS`. First name = shown name. Test: ids unique, all names filled, codes known, 2+ sources, `none` has no signs, no name shared by two plants unless listed in `SHARED`.
2. **Matching** `widgets/plant-match.js`: `norm(s)`, `find(index, query) -> { open: id|null, hits: id[], close: id[] }`, danger-sorted. Tests = review focus 1 to 5.
3. **Render** `widgets/plant-search.js` (`render(t, lang)`, `CSS`, `CLIENT_JS`), `.css`, `.client.js`; hook in `build-articles.js` WIDGETS and the article's `widget`. Tests: missing key throws; list contains every plant once; user text only through `textContent`.
4. **EN texts** + article edits (safe section points to the search). Preview, browser check at 375 px and desktop, then Assaf approves list + EN.
5. **FI/SV**: writer, critic, editor per language; names and signs included. Preview again. Push on "push", purge cache, check live, request indexing, note the recheck date.
