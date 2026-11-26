# Wikipedia credits trial: 5 movies from data.js

Tried on the five movies already in `js/data.js`: Dune: Part Two, The Substance, Past Lives, Flow, Anora. Sample: `wiki-credits-sample.json`.

## Where the data came from
- **English Wikipedia article pages only.**
- **Wikidata could not be reached** from this session (its API and pages were blocked by the network), so nothing in the sample comes from it.
- **Thai Wikipedia could not be reached either.** I couldn't find or open Thai pages for these titles, so there are no Thai titles, Thai release dates or Thai names yet.

## What was available (all 5 movies)
- Director, writers, producers, production companies, distributors per region
- Release dates with place (festival premiere plus country releases)
- Runtime
- Key crew: director of photography, editor, composer (when there is one)
- Cast with character names: 11 to 22 people per film (Flow has none, because it is a dialogue-free animal film)

## People count per movie (from Wikipedia)
| Movie | Cast | Crew credits | Unique people |
|---|---|---|---|
| Dune: Part Two | 17 | 12 | 35 |
| The Substance | 11 | 5 | 18 |
| Past Lives | 13 | 4 | 21 |
| Flow | 0 | 3 | 5 |
| Anora | 22 | 2 | 26 |

These are far below the real number. A film like Dune has well over 1,000 people in its full credits. Wikipedia lists only the headline names.

## What was missing
- The full crew. Beyond the infobox, only Dune's article names department heads (production design, costumes, VFX).
- Actor photos, so `cast[].img` is left empty.
- Anything in Thai (see above).
- Flow: no cast and almost no animation crew.

## Things it found wrong or thin in data.js
- Dune: writer should be Villeneuve **and** Spaihts. Runtime is 165, not 166.
- Flow: co-writer Matīss Kaža is missing.
- Past Lives and Anora: `studio` holds the US distributor (A24, Neon), not the production company.

## Recommendation
Wikipedia is fine for "who made it" and the main cast. For full cast and crew, Thai titles, Thai release dates and photos, TMDB (already planned in `js/tmdb.js`) is much stronger, since its `/credits` endpoint returns the full list with photos. Wikidata is still worth a retry from a network that allows it, because it gives IDs that link people across movies.
