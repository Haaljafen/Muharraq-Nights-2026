import TickList from "@/components/TickList";
import placesFile from "@/data/places.json";
import { bahrainToday } from "@/lib/dates";
import { flattenPlaces } from "@/lib/places";
import type { PlacesFile } from "@/lib/types";

// Built once at build time (static export). Validated by `npm run check-data` before every build.
const places = flattenPlaces(placesFile as PlacesFile);

export default function Home() {
  // Build-day fallback only: the browser recomputes "today" in Bahrain time as soon as it loads.
  return <TickList places={places} buildToday={bahrainToday()} />;
}
