# Registry research files

What enters the wine registry is first written here, one JSON file per producer, so it can be read, corrected and loaded again. `node scripts/registry-load.mjs` checks every file; with `--write` it loads them. The checks are in `lib/registry/sheet.ts`, which also defines the format as TypeScript types.

- `cache/<producer-slug>/`: the producer's site as downloaded by `node scripts/registry-crawl.mjs` (`documents.json`, and `digest.md` with only the wine pages). Not in git. Sheets are compiled from the digest, in batches, with the `registry-ingest` skill.
- `skipped.json`: producers whose site gave nothing to compile, with the reason.
- `denominations/*.json`: arrays of denominations, from the official production rules.
- `producers/<region>/<producer-slug>.json`: one sheet per producer.

## How a sheet is compiled

These are the instructions for whoever fills a sheet, person or model.

**Facts come from two places only:** the producer's own website (wine pages, technical sheets, the "about" page) and the official production rules of the denomination. Nothing is taken from wine databases, shops, apps, guides or reviews, and nothing is filled from memory. A fact that is not stated on one of those pages is left out: an empty field is correct, a guessed one is not. This matters because venues and guests will be told these facts as true.

**Every fact records its source.** For each filled field of a label, `sources` has an entry with the same name: `{ "type": "producer_sheet", "url": "<the page it was read on>" }`. Use `production_rules` for what comes from the denomination's rules, `label_text` for what is read on the label image.

**The profile is a deduction**, and is marked as such by the loader. It is how the wine should taste given its grapes, zone, altitude and cellar work, on the scales defined in `docs/WINE-METHOD.md` sections 5 to 7 and 10. Read those definitions before filling it; use the whole scale, not just 3. Aromas go in `aromas`, three to eight, most evident first, each with its family and whether it is primary, secondary or tertiary. If the producer publishes tasting notes, let them guide the deduction, and do not copy their text into `tasting_notes`: write one or two plain sentences of your own in Italian.

**The story told to the guest** goes in `profile.narrative`: up to six chapters, each `{ "title": "…", "text": "…" }`, shown one screen at a time when the wine is presented. Like the profile it is our own work, in Italian, speaking to one guest as "tu", never to the table as "voi".

- `place`: where the wine comes from: the denomination's zone, the town if the sheet has it, the sea or the hills it faces.
- `maker`: the history of the estate. Only when the producer has a `history`; retell it, do not add to it.
- `land`: the terroir: soil, altitude, exposure, age of the vines, and what they give this wine.
- `grape`: the grapes explained to someone who has never heard of them: what kind of wine each gives, what the denomination's rules ask of them, and what a mention on the label (superiore, riserva, classico) means by those rules.
- `cellar`: only a way of working that is worth telling and changes the taste: drying the grapes, amphora, long skin contact, years in wood, second fermentation in the bottle. A wine simply fermented and kept in steel has no cellar chapter.
- `glass`: the heart of the story: what is smelled and tasted, from the label's `aromas` and profile, in the order a taster meets them, and why the wine tastes that way. This is the chapter every wine with a profile has.

Leave out what a guest at the table has no use for: yields, training systems, filtration, bottle counts, harvest dates, analytical figures, unless one of them explains something that can be tasted. Guide recognitions and the dishes the wine goes with are shown by the screen from their own data: do not write them.

It should make the guest want the bottle and leave them knowing one thing more than before: warm, concrete, never a brochure. The tone is free, the facts are not. Every fact in it is already in this label's fields, in the producer's fields, or in the denomination's entry under `denominations/` (plain geography anyone can check on a map is fine). No legends, founders, dates, awards or rankings that the sheet does not hold, and no "the best", "unique", "excellence". A chapter with nothing in the sheet to stand on is left out: the screen simply skips it. Titles stay under 40 characters, texts under 260.

Do not repeat. The screen already shows, next to the text, the grapes with their shares, the days and months as bars, the aromas, the serving temperature and the dishes the wine goes well with (those come from the pairing rules): a text that lists the same numbers again is wasted. Say what they mean instead: why that soil, what steel instead of wood does to this grape, what the rule behind a word on the label asks. Within one producer every wine gets its own angle and its own sentences: no title or opening used twice, no paragraph that would fit the bottle next to it by changing a name. 

**No awards, no scores, no guide ratings.** They are entered separately with a verifiable link.

**Vintages.** Add an entry only for years the producer's site documents (for example a technical sheet stating the alcohol of that vintage). `drink_from` and `drink_until` are deductions and may be filled.

**Which wines.** Every wine in the producer's current range that is bottled under its name: still, sparkling and sweet. Skip grappa, oil, gift boxes and bag-in-box.

## Format

```json
{
  "producer": {
    "name": "Cantina di esempio",
    "slug": "cantina-di-esempio",
    "province": "KR",
    "municipality": "Cirò Marina",
    "website": "https://…",
    "producer_type": "estate",
    "hectares": 40,
    "bottles_per_year": 250000,
    "own_grapes_only": true,
    "history": "Two or three sentences, your own words."
  },
  "producer_sources": { "hectares": "https://…", "bottles_per_year": "https://…", "history": "https://…" },
  "labels": [
    {
      "name": "Nome del vino come in etichetta, senza annata",
      "wine_type": "red",
      "denomination": "ciro",
      "mentions": ["classico", "superiore"],
      "grape_varieties": [{ "name": "Gaglioppo", "percent": 100 }],
      "aging_months": 12,
      "oak": "large_cask",
      "sources": {
        "mentions": { "type": "producer_sheet", "url": "https://…" },
        "grape_varieties": { "type": "producer_sheet", "url": "https://…" },
        "aging_months": { "type": "producer_sheet", "url": "https://…" },
        "oak": { "type": "producer_sheet", "url": "https://…" }
      },
      "profile": {
        "color": "ruby", "color_intensity": 3,
        "aroma_intensity": 3, "aroma_complexity": 3, "aroma_quality": 3,
        "sweetness": 1, "alcohol": 4, "softness": 3, "acidity": 3, "tannin": 4,
        "sapidity": 3, "body": 4, "flavor_intensity": 4, "persistence": 3, "flavor_quality": 3,
        "tannin_quality": "dense", "effervescence": "still",
        "balance": 2, "balance_leaning": "hardness", "aging_potential": "y5_10",
        "tasting_notes": "…",
        "narrative": { "place": { "title": "…", "text": "…" }, "grape": { "title": "…", "text": "…" } },
        "serving_temp_min": 16, "serving_temp_max": 18, "glass_type": "large_red",
        "opening": "open_ahead", "opening_minutes": 30,
        "meal_stages": ["main"]
      },
      "aromas": [{ "family": "red_fruit", "origin": "primary", "descriptor": "ciliegia" }],
      "vintages": [{ "year": 2021, "abv": 13.5, "drink_from": 2024, "drink_until": 2031 }]
    }
  ]
}
```

`wine_type` is one of `red`, `white`, `rose`, `sparkling`, `dessert`. `denomination` is the slug of an entry in `denominations/`, or `null` for a table wine. `slug` is lower case, without accents, words joined by dashes. Every other field of a label and its allowed values are listed in `types/registry.ts` (`WineLabel`, `WineProfile`); the closed vocabularies are the constant lists at the top of that file.
