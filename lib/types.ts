export type PlaceType = "food" | "store" | "experience";
export const PLACE_TYPES: PlaceType[] = ["food", "store", "experience"];

/** Shape of data/places.json: categories → locations → places. */
export interface PlacesFile {
  categories: {
    id: string;
    name_en: string;
    name_ar: string;
    locations: {
      id: string;
      name_en: string;
      name_ar: string;
      places: {
        id: string;
        name_en: string;
        name_ar: string;
        type: PlaceType;
        /** Inclusive Bahrain calendar dates (YYYY-MM-DD), or null for "the whole festival". */
        available_from: string | null;
        available_to: string | null;
      }[];
    }[];
  }[];
}

/** A place as the UI uses it: flat, with its location and category names. */
export interface Place {
  id: string;
  name_en: string;
  name_ar: string;
  type: PlaceType;
  available_from: string | null;
  available_to: string | null;
  location_id: string;
  location_en: string;
  location_ar: string;
  category_id: string;
  category_en: string;
  category_ar: string;
}
