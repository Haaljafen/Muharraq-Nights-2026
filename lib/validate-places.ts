import { PLACE_TYPES } from "./types";

/**
 * Validates the parsed contents of data/places.json.
 * Returns human-readable errors (which break the build) and warnings (which don't).
 */
export function validatePlaces(data: unknown): { errors: string[]; warnings: string[]; ids: string[] } {
  const errors: string[] = [];
  const warnings: string[] = [];
  const placeIds = new Map<string, string>(); // id -> where it was first seen
  const otherIds = new Map<string, string>();

  const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
  const ID = /^[a-z0-9]+(-+[a-z0-9]+)*$/;

  function checkKeys(o: Record<string, unknown>, where: string, allowed: string[]) {
    for (const k of Object.keys(o)) {
      if (!allowed.includes(k)) errors.push(`${where}: unknown field "${k}" (typo? allowed: ${allowed.join(", ")})`);
    }
  }
  function str(o: Record<string, unknown>, key: string, where: string) {
    if (typeof o[key] !== "string" || !(o[key] as string).trim()) errors.push(`${where}: "${key}" is missing or empty`);
  }
  function id(o: Record<string, unknown>, where: string, seen: Map<string, string>) {
    const v = o.id;
    if (typeof v !== "string" || !v) return errors.push(`${where}: "id" is missing`);
    if (!ID.test(v)) errors.push(`${where}: id "${v}" may only use lowercase a–z, 0–9 and dashes`);
    const first = seen.get(v);
    if (first) errors.push(`${where}: id "${v}" is already used by ${first}`);
    else seen.set(v, where);
  }
  function date(v: unknown, field: string, where: string): string | null {
    if (v === null || v === undefined) return null;
    if (typeof v !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(v)) {
      errors.push(`${where}: "${field}" must be a date like "2026-12-16" or null, got ${JSON.stringify(v)}`);
      return null;
    }
    const d = new Date(v + "T00:00:00Z");
    if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== v) {
      errors.push(`${where}: "${field}" ${v} is not a real date`);
      return null;
    }
    return v;
  }

  if (!isObj(data) || !Array.isArray(data.categories)) {
    return { errors: ['The file must look like { "categories": [ ... ] }'], warnings, ids: [] };
  }
  checkKeys(data, "top level", ["categories"]);
  if (data.categories.length === 0) errors.push("There are no categories");

  data.categories.forEach((c, ci) => {
    const cw = `category #${ci + 1}${isObj(c) && typeof c.name_en === "string" ? ` (${c.name_en})` : ""}`;
    if (!isObj(c)) return errors.push(`${cw}: must be an object`);
    checkKeys(c, cw, ["id", "name_en", "name_ar", "locations"]);
    id(c, cw, otherIds);
    str(c, "name_en", cw);
    str(c, "name_ar", cw);
    if (!Array.isArray(c.locations)) return errors.push(`${cw}: "locations" must be a list`);

    c.locations.forEach((l, li) => {
      const lw = `${cw} → location #${li + 1}${isObj(l) && typeof l.name_en === "string" ? ` (${l.name_en})` : ""}`;
      if (!isObj(l)) return errors.push(`${lw}: must be an object`);
      checkKeys(l, lw, ["id", "name_en", "name_ar", "places"]);
      id(l, lw, otherIds);
      // Both names "" means "no location": its places are listed straight under the category.
      if (!(l.name_en === "" && l.name_ar === "")) {
        str(l, "name_en", lw);
        str(l, "name_ar", lw);
      }
      if (!Array.isArray(l.places)) return errors.push(`${lw}: "places" must be a list`);
      if (l.places.length === 0) warnings.push(`${lw}: has no places, so it won't be shown`);

      const names = new Set<string>();
      l.places.forEach((p, pi) => {
        const pw = `${lw} → place #${pi + 1}${isObj(p) && typeof p.name_en === "string" ? ` (${p.name_en})` : ""}`;
        if (!isObj(p)) return errors.push(`${pw}: must be an object`);
        checkKeys(p, pw, ["id", "name_en", "name_ar", "type", "available_from", "available_to"]);
        id(p, pw, placeIds);
        str(p, "name_en", pw);
        str(p, "name_ar", pw);
        if (!PLACE_TYPES.includes(p.type as never)) {
          errors.push(`${pw}: "type" must be one of ${PLACE_TYPES.map((t) => `"${t}"`).join(", ")}, got ${JSON.stringify(p.type)}`);
        }
        const from = date(p.available_from, "available_from", pw);
        const to = date(p.available_to, "available_to", pw);
        if (from && to && from > to) errors.push(`${pw}: available_from (${from}) is after available_to (${to})`);
        const key = String(p.name_en).toLowerCase();
        if (names.has(key)) warnings.push(`${pw}: same name appears twice in this location`);
        names.add(key);
      });
    });
  });

  return { errors, warnings, ids: [...placeIds.keys()] };
}
