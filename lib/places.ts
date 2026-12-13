import type { Place, PlacesFile } from "./types";

/** Flattens places.json into rows, keeping file order (category → location → place). */
export function flattenPlaces(file: PlacesFile): Place[] {
  return file.categories.flatMap((c) =>
    c.locations.flatMap((l) =>
      l.places.map((p) => ({
        id: p.id,
        name_en: p.name_en,
        name_ar: p.name_ar,
        type: p.type,
        available_from: p.available_from ?? null,
        available_to: p.available_to ?? null,
        location_id: l.id,
        location_en: l.name_en,
        location_ar: l.name_ar,
        category_id: c.id,
        category_en: c.name_en,
        category_ar: c.name_ar,
      })),
    ),
  );
}
