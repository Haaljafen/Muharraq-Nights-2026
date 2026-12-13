// Validates data/places.json. Usage: npm run check-data  (also runs before every build)
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { validatePlaces } from "../lib/validate-places";

const FILE = "data/places.json";

let data: unknown;
try {
  data = JSON.parse(readFileSync(FILE, "utf8"));
} catch (e) {
  console.error(`✗ ${FILE} is not valid JSON: ${(e as Error).message}`);
  console.error("  Common causes: a missing comma, a trailing comma after the last item, or a missing quote.");
  process.exit(1);
}

const { errors, warnings, ids } = validatePlaces(data);

// Ids must never change. Compare with the last committed version (if this is a git checkout)
// so a renamed or accidentally deleted id is pointed out.
try {
  const committed = JSON.parse(execFileSync("git", ["show", `HEAD:${FILE}`], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }));
  const before = new Set(validatePlaces(committed).ids);
  const now = new Set(ids);
  const removed = [...before].filter((id) => !now.has(id));
  const added = ids.filter((id) => !before.has(id));
  if (removed.length) {
    warnings.push(
      `${removed.length} place id(s) from the last commit are gone: ${removed.join(", ")}.` +
        ` Fine if you removed those places on purpose. If you renamed an id, put the old id back: visitors' ticks are stored under it.`,
    );
  }
  if (added.length) console.log(`  ${added.length} new place(s): ${added.join(", ")}`);
} catch {
  // Not a git checkout, or the file isn't committed yet: nothing to compare against.
}

for (const w of warnings) console.warn(`⚠ ${w}`);
if (errors.length) {
  for (const e of errors) console.error(`✗ ${e}`);
  console.error(`\n${errors.length} error(s) in ${FILE}. Fix them before deploying.`);
  process.exit(1);
}
console.log(`✓ ${FILE} is valid: ${ids.length} places.`);
