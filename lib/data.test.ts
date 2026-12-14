import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { availability, bahrainToday, formatRange, formatVisited, isOnDate } from "./dates";
import { flattenPlaces } from "./places";
import { normalizeSearch, matchesQuery } from "./search";
import type { PlacesFile } from "./types";
import { validatePlaces } from "./validate-places";

const file = JSON.parse(readFileSync("data/places.json", "utf8")) as PlacesFile;

test("places.json is valid and has the expected contents", () => {
  const { errors } = validatePlaces(file);
  assert.deepEqual(errors, []);
  const places = flattenPlaces(file);
  assert.equal(places.length, 267);
  assert.equal(places.filter((p) => p.name_en === "Exhibition: Ya Maal - Ishaq Madan").length, 4);
  const madCow = places.find((p) => p.name_en === "Mad Cow")!;
  assert.deepEqual([madCow.available_from, madCow.available_to, madCow.type], ["2026-12-16", "2026-12-30", "food"]);
});

test("validator catches typos", () => {
  const bad = structuredClone(file) as any;
  const loc = bad.categories[0].locations[0];
  loc.places.push({ ...loc.places[0] }); // duplicate id
  loc.places[0].type = "Food"; // wrong case
  loc.places[0].available_from = "2026-02-30"; // not a real date
  loc.places[0].availabe_to = null; // misspelt field
  const { errors } = validatePlaces(bad);
  assert.ok(errors.some((e) => e.includes("already used")), "duplicate id");
  assert.ok(errors.some((e) => e.includes('"type" must be one of')), "bad type");
  assert.ok(errors.some((e) => e.includes("not a real date")), "bad date");
  assert.ok(errors.some((e) => e.includes('unknown field "availabe_to"')), "misspelt field");

  const reversed = structuredClone(file) as any;
  Object.assign(reversed.categories[0].locations[0].places[0], { available_from: "2026-12-20", available_to: "2026-12-10" });
  assert.ok(validatePlaces(reversed).errors.some((e) => e.includes("is after")));
});

test("availability uses inclusive Bahrain calendar days", () => {
  const p = { available_from: "2026-12-01", available_to: "2026-12-15" };
  assert.equal(isOnDate(p, "2026-12-15"), true);
  assert.equal(isOnDate(p, "2026-12-16"), false);
  assert.equal(availability(p, "2026-12-16"), "ended");
  assert.equal(availability({ available_from: "2026-12-16", available_to: null }, "2026-12-14"), "upcoming");
  // 21:30 UTC on the 15th is already the 16th in Bahrain.
  assert.equal(bahrainToday(new Date("2026-12-15T21:30:00Z")), "2026-12-16");
});

test("date labels", () => {
  assert.equal(formatRange("2026-12-01", "2026-12-15", "en"), "1–15 Dec");
  assert.equal(formatRange("2026-12-16", "2026-12-30", "ar"), "١٦–٣٠ ديسمبر");
  assert.equal(formatRange("2026-12-05", null, "en"), "From 5 Dec");
  assert.equal(formatVisited("2026-12-14T10:00:00Z", "en"), "14 Dec");
});

test("search ignores Arabic spelling variants", () => {
  assert.equal(normalizeSearch("المحرّق"), normalizeSearch("المحرق"));
  assert.ok(matchesQuery(normalizeSearch("Exhibition: Ya Maal معرض: يا مال حنين"), "ya maal"));
  assert.ok(matchesQuery(normalizeSearch("مكتبة صوفيا"), "مكتبه"));
});
