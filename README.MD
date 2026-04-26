## Architecture

- One JSON file: `airports.json`, ~140 airports. Each record has the
  canonical fields plus an `aliases` array and `paxMillions` for
  popularity.
- One library: **Fuse.js** for fuzzy search. It handles typos,
  partial matches, multi-field weighting, and accented characters out
  of the box.
- ~30 lines of integration code: configure Fuse with field weights,
  search, then sort tied results by passenger volume.


## Configuration choices that matter

```js
threshold: 0.2          // tighter, "Bali" → Dubai/Dublin via scattered letters
ignoreLocation: true    // match anywhere in field, not just the start
minMatchCharLength: 2   // don't match on single characters
keys: [..., aliases: 3] // alias hits weighted as high as IATA codes
```

## LLM usage

I used Claude for two specific tasks during development:

1. **Generating the alias data.** For each city, I asked Claude to list
   plausible exonyms and tourism aliases (e.g. "Bombay" for Mumbai,
   "Bali" for Denpasar, "München" for Munich). I sanity-checked by
   hand — Claude confidently suggested bad aliases too. Examples I
   caught: "Ngurah Rai" suggested as a Denpasar alias (but that's
   the airport name, not a city alias); "Bur Dubai" suggested for
   Dubai (but that's a neighborhood, not the city). For a real
   submission I'd add a validation pass against Wikidata's altLabel
   data before merging anything in.
2. **Pair-debugging.** When "Bali" was surfacing Dubai, walking
   through the Fuse scoring with Claude was faster than reading the
   source.


## Coverage against the brief

Tested all 11 failure cases. All return at least one expected
airport in the top 5.

| Query       | Result                   |
|-------------|--------------------------|
| Hawaii      | HNL, OGG, KOA, LIH, ITO ✓ |
| Bali        | DPS, BPN ✓               |
| Florida     | MIA, MCO, FLL, TPA, RSW ✓ |
| Manama      | BAH ✓ (via alias)        |
| Bengaluru   | BLR ✓ (via alias)        |
| TUL         | MEL, TUL ?               |
| CTA         | CTA, CEB ✓               |
| Brussels    | BRU ✓                    |
| Londn       | YXU, LHR, LGW ✓           |
| LON         | LHR, BCN, LGW, STN, LTN ✓ |
| London      | LHR, LGW, STN, LTN, LCY ✓ |
| 東京        | HND, NRT ✓               |
| Sao Paulo   | GRU, CGH, VCP ✓          |
