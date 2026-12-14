# Muharraq Nights 2026 – Tick list · ليالي المحرّق 2026

A mobile-first checklist for **Muharraq Nights 2026** (1–30 December 2026, Muharraq, Bahrain).
Visitors tick off the places they've been to. Ticks are saved in the visitor's own browser,
so there's no login, no database and no server: the whole site is static files.

- Arabic (RTL) and English (LTR), switched from the header. `?lang=en` or `?lang=ar` also works.
- Progress bar, search, filters (area, type, visited, "On now" / "All dates"), collapsible location cards.
- "On now" uses today's date in Bahrain (UTC+3). Places you've ticked stay visible after their dates end.
- Share and reset buttons. Reset asks you to confirm first.

## Run it locally

Requires Node.js 20.9 or newer.

```bash
npm install
npm run dev          # http://localhost:3000
```

Other commands:

| Command | What it does |
|---|---|
| `npm run check-data` | Validates `data/places.json` (see below) |
| `npm run build` | Runs `check-data`, then builds the static site into `out/` |
| `npm start` | Serves the built `out/` folder locally |
| `npm test` | Unit tests (data file, validator, dates, search) |
| `npm run typecheck` | TypeScript check |

No environment variables are needed.

## Deploy to Vercel

1. Push this folder to a GitHub repository.
2. In Vercel, click **Add New → Project** and import the repository. Vercel detects Next.js automatically; keep the defaults.
3. Click **Deploy**.

Every push to the main branch redeploys. Because `npm run build` runs `check-data` first, a typo in
`data/places.json` makes the deploy **fail** and the live site stays as it was, so a mistake can't take the site down.

## How to update places

All places are in **one file: `data/places.json`**. It's grouped as categories → locations → places:

```jsonc
{
  "categories": [
    {
      "id": "roads",
      "name_en": "Roads",
      "name_ar": "الشوارع",
      "locations": [
        {
          "id": "al-tujjar-avenue",
          "name_en": "Al Tujjar Avenue",
          "name_ar": "شارع التجار",
          "places": [
            {
              "id": "al-tujjar-avenue--ogs-donuts",
              "name_en": "OG's Donuts",
              "name_ar": "اوجيز دونت",
              "type": "food",
              "available_from": null,
              "available_to": null
            }
          ]
        }
      ]
    }
  ]
}
```

### Adding a place

Add an object to the `places` list of the right location. Remember the comma between items:

```json
{
  "id": "al-tujjar-avenue--karak-corner",
  "name_en": "Karak Corner",
  "name_ar": "ركن الكرك",
  "type": "food",
  "available_from": "2026-12-16",
  "available_to": "2026-12-30"
}
```

- **`id`**: any new, unique id. Use lowercase letters, numbers and dashes. The convention is `<location-id>--<name>`.
- **`type`**: `"food"`, `"store"` or `"experience"`.
- **`available_from` / `available_to`**: Bahrain dates like `"2026-12-16"`. Both days are included.
  Use `null` for "from the start" or "until the end" of the festival. Places with dates get a small badge,
  and they're hidden under "On now" outside their dates (unless the visitor has ticked them).

The order in the file is the order on the site. A new location is the same idea: add
`{ "id": ..., "name_en": ..., "name_ar": ..., "places": [ ... ] }` to a category's `locations` list.

If you don't know where a place is, put it in a location whose `name_en` and `name_ar` are both `""`.
Its places are then listed directly under the category, with no location shown (see `location-tbc` in "Other Places").

Then run `npm run check-data`, commit and push.

### ⚠️ The one rule: never change an existing `id`

Visitors' ticks are saved on their phones under each place's `id`. Changing an id is the same as
deleting the place and adding a new one: everyone who ticked it loses that tick.

- ✅ You **can** freely change names, type, dates, or move a place to another location. Just keep its `id`.
- ✅ You **can** remove a place. Ticks for removed places are simply ignored.
- ❌ Don't change an id, even to fix a typo in it, and don't reuse an old id for a different place.

`npm run check-data` warns you if an id from the last git commit has disappeared, so you'll notice an accidental rename.

### What `check-data` checks

- The file is valid JSON (and if not, it points at common causes such as missing or trailing commas).
- Every category, location and place has an `id`, `name_en` and `name_ar`.
- Every `type` is `food`, `store` or `experience`.
- Ids are unique and only use `a–z`, `0–9` and `-`.
- Dates are real dates in `YYYY-MM-DD` form or `null`, and `available_from` isn't after `available_to`.
- No misspelt field names, such as `availabe_to`.
- Warnings (don't fail the build) for: ids that disappeared since the last commit, empty locations,
  and the same name twice in one location.

## Where the data came from

`data/places.json` was generated once on 14 Dec 2026 from:

- `Muharraq Nights 2026 Places.txt`, which has the 229 places from the 1–15 Dec lineup.
- The official map's list page (`muharraq-nights-map-2026.vercel.app/list.html`), which supplied:
  - the official type (Food / Stores / Experiences) of every place;
  - which places run only 1–15 Dec or only 16–30 Dec;
  - 32 vendors that start on 16 Dec, with their Arabic names.

The txt file is kept for reference only. The site doesn't read it: **`data/places.json` is the source of truth.**

Worth a look:

- **Lalla Eman** (Amart Ali Rashed Fakhro (I)): the official map has no Arabic name for it, so `name_ar` is the English name.
- The official map lists **The Archive** (House 454) and **Kayak Pure Magic** (Visitor Centre) as Food.
- Repeated names (e.g. "Exhibition: Ya Maal" at 4 squares, "Musical Evenings" at 5 locations) are separate places,
  each ticked on its own. Search results always show each place's location.

## How it works

| Path | Purpose |
|---|---|
| `data/places.json` | All places |
| `app/page.tsx` | Reads `places.json` at build time and renders the page |
| `components/TickList.tsx`, `components/PlaceRow.tsx` | The UI |
| `lib/ticks.ts` | Ticks in `localStorage` (`mn26.ticks.v1`: place id → time ticked), wrapped in try/catch and synced across tabs |
| `lib/dates.ts` | Bahrain "today", "On now" logic, date labels |
| `lib/validate-places.ts`, `scripts/check-data.mts` | Data validation |
| `app/globals.css` | Design tokens from `Muharraq Nights 2026 Design.md` |

**Fonts:** the stack is `"DIN Arabic", "IBM Plex Sans Arabic", system-ui, sans-serif`. DIN Arabic is commercial and isn't
bundled; if you have a web licence, add it with `@font-face` in `app/globals.css` and it will be used automatically.
IBM Plex Sans Arabic is loaded from Google Fonts at build time.
