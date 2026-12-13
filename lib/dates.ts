/** Date helpers. All festival dates are calendar days in Bahrain (UTC+3, no DST). */

export const BAHRAIN_TZ = "Asia/Bahrain";

/** Today's date in Bahrain as YYYY-MM-DD. */
export function bahrainToday(now: Date = new Date()): string {
  // en-CA formats as YYYY-MM-DD.
  return new Intl.DateTimeFormat("en-CA", { timeZone: BAHRAIN_TZ }).format(now);
}

export function isOnDate(p: { available_from: string | null; available_to: string | null }, day: string): boolean {
  return (!p.available_from || p.available_from <= day) && (!p.available_to || day <= p.available_to);
}

export type Availability = "always" | "now" | "upcoming" | "ended";

export function availability(
  p: { available_from: string | null; available_to: string | null },
  day: string,
): Availability {
  if (!p.available_from && !p.available_to) return "always";
  if (p.available_from && day < p.available_from) return "upcoming";
  if (p.available_to && day > p.available_to) return "ended";
  return "now";
}

const AR_DIGITS = "٠١٢٣٤٥٦٧٨٩";
const toArabicDigits = (s: string) => s.replace(/\d/g, (d) => AR_DIGITS[+d]);

const MONTHS = {
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  ar: ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"],
};

/** "1–15 Dec", "From 5 Dec", "Until 15 Dec" (or Arabic), or null when there are no dates. */
export function formatRange(from: string | null, to: string | null, lang: "en" | "ar"): string | null {
  if (!from && !to) return null;
  const parts = (d: string) => ({ day: +d.slice(8, 10), month: +d.slice(5, 7) - 1 });
  const fmt = (d: string) => `${parts(d).day} ${MONTHS[lang][parts(d).month]}`;
  let s: string;
  if (from && to) {
    const a = parts(from);
    const b = parts(to);
    s = a.month === b.month ? `${a.day}–${b.day} ${MONTHS[lang][b.month]}` : `${fmt(from)} – ${fmt(to)}`;
  } else if (from) {
    s = lang === "en" ? `From ${fmt(from)}` : `من ${fmt(from)}`;
  } else {
    s = lang === "en" ? `Until ${fmt(to!)}` : `حتى ${fmt(to!)}`;
  }
  return lang === "ar" ? toArabicDigits(s) : s;
}

/** "14 Dec" style label for an ISO timestamp, shown in Bahrain time. */
export function formatVisited(iso: string, lang: "en" | "ar"): string {
  const day = bahrainToday(new Date(iso));
  const s = `${+day.slice(8, 10)} ${MONTHS[lang][+day.slice(5, 7) - 1]}`;
  return lang === "ar" ? toArabicDigits(s) : s;
}

export function isIsoDate(s: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s + "T00:00:00Z"));
}
