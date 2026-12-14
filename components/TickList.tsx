"use client";
import { useEffect, useMemo, useState } from "react";
import { availability, bahrainToday } from "@/lib/dates";
import { dirOf, LANG_KEY, num, OFFICIAL_MAP_URL, strings, type Lang } from "@/lib/i18n";
import { matchesQuery, normalizeSearch } from "@/lib/search";
import { resetTicks, toggleTick, useTicks } from "@/lib/ticks";
import { PLACE_TYPES, type Place, type PlaceType } from "@/lib/types";
import { PlaceRow } from "./PlaceRow";

type Show = "all" | "visited" | "not";
type When = "now" | "all";

interface Props {
  places: Place[];
  /** Bahrain date at build time; replaced by the real date once the page loads. */
  buildToday: string;
}

export default function TickList({ places, buildToday }: Readonly<Props>) {
  // Static page is pre-rendered in Arabic; the saved choice or ?lang= is applied on load.
  const [lang, setLang] = useState<Lang>("ar");
  const [today, setToday] = useState(buildToday);
  const t = strings[lang];
  const other: Lang = lang === "ar" ? "en" : "ar";
  const { ticks, loaded, storageWorks } = useTicks();

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string | null>(null);
  const [type, setType] = useState<PlaceType | null>(null);
  const [show, setShow] = useState<Show>("all");
  const [when, setWhen] = useState<When>("now");
  const [open, setOpen] = useState<Set<string>>(new Set());
  const [justTicked, setJustTicked] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [shareMsg, setShareMsg] = useState<{ text: string; fallback?: string } | null>(null);

  const switchLang = () => {
    const next: Lang = lang === "ar" ? "en" : "ar";
    setLang(next);
    try {
      localStorage.setItem(LANG_KEY, next);
    } catch {
      // storage blocked: the choice just won't be remembered
    }
    // Drop ?lang= so it doesn't override the new choice on reload.
    const url = new URL(window.location.href);
    if (url.searchParams.has("lang")) {
      url.searchParams.delete("lang");
      window.history.replaceState(null, "", url);
    }
  };

  useEffect(() => {
    let preferred: string | null = new URLSearchParams(window.location.search).get("lang");
    if (preferred !== "en" && preferred !== "ar") {
      try {
        preferred = localStorage.getItem(LANG_KEY);
      } catch {
        preferred = null;
      }
    }
    if (preferred === "en") setLang("en");
    // Keep "On now" correct across midnight in Bahrain for pages left open.
    const tick = () => setToday(bahrainToday());
    tick();
    const timer = window.setInterval(tick, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const html = document.documentElement;
    // First render is Arabic; if the inline script is switching to English, wait for that render.
    if (lang === "ar" && html.hasAttribute("data-lang-pending")) return;
    document.documentElement.lang = lang;
    document.documentElement.dir = dirOf(lang);
    document.documentElement.removeAttribute("data-lang-pending");
  }, [lang]);

  // Search text for each place: both names, location, category, in both languages.
  const haystacks = useMemo(
    () =>
      new Map(
        places.map((p) => [
          p.id,
          normalizeSearch(
            [p.name_en, p.name_ar, p.location_en, p.location_ar, p.category_en, p.category_ar].join(" "),
          ),
        ]),
      ),
    [places],
  );

  const categories = useMemo(() => {
    const seen = new Map<string, { id: string; en: string; ar: string }>();
    for (const p of places) if (!seen.has(p.category_id)) seen.set(p.category_id, { id: p.category_id, en: p.category_en, ar: p.category_ar });
    return [...seen.values()];
  }, [places]);

  const visitedCount = loaded ? places.filter((p) => ticks[p.id]).length : 0;
  const total = places.length;
  const percent = total ? Math.round((visitedCount / total) * 100) : 0;

  const searching = normalizeSearch(query).length > 0;
  const visible = places.filter((p) => {
    const ticked = Boolean(ticks[p.id]);
    if (when === "now" && !ticked) {
      const a = availability(p, today);
      if (a === "ended" || a === "upcoming") return false;
    }
    if (category && p.category_id !== category) return false;
    if (type && p.type !== type) return false;
    if (show === "visited" && !ticked) return false;
    if (show === "not" && ticked) return false;
    if (searching && !matchesQuery(haystacks.get(p.id)!, query)) return false;
    return true;
  });

  // Group visible places: category -> location -> places (input is already ordered).
  const groups = (() => {
    const out: { id: string; en: string; ar: string; locations: { id: string; en: string; ar: string; places: Place[] }[] }[] = [];
    for (const p of visible) {
      let c = out.at(-1);
      if (!c || c.id !== p.category_id) out.push((c = { id: p.category_id, en: p.category_en, ar: p.category_ar, locations: [] }));
      let l = c.locations.at(-1);
      if (!l || l.id !== p.location_id) c.locations.push((l = { id: p.location_id, en: p.location_en, ar: p.location_ar, places: [] }));
      l.places.push(p);
    }
    return out;
  })();

  const filtersActive = searching || category !== null || type !== null || show !== "all";
  const allLocationIds = groups.flatMap((g) => g.locations.filter((l) => l.en).map((l) => l.id));
  const allOpen = allLocationIds.length > 0 && allLocationIds.every((id) => open.has(id));

  const onToggle = (id: string) => {
    if (!ticks[id]) setJustTicked(id);
    toggleTick(id);
  };

  const toggleLocation = (id: string) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const share = async () => {
    const text = t.shareText(num(visitedCount, lang), num(total, lang));
    const url = window.location.origin;
    try {
      if (navigator.share) {
        await navigator.share({ text, url });
        return;
      }
    } catch (e) {
      if ((e as Error).name === "AbortError") return; // user closed the share sheet
    }
    try {
      await navigator.clipboard.writeText(`${text}\n${url}`);
      setShareMsg({ text: t.copied });
    } catch {
      setShareMsg({ text: t.copyFailed, fallback: `${text}\n${url}` });
    }
  };

  const clearFilters = () => {
    setQuery("");
    setCategory(null);
    setType(null);
    setShow("all");
  };

  const rowProps = { lang, t, today, onToggle };

  return (
    <div lang={lang} dir={dirOf(lang)}>
      <header className="bg-blue text-cream">
        <div className="mx-auto flex min-h-[58px] max-w-[640px] items-center justify-between gap-3 px-4 py-2.5">
          <div className="leading-tight">
            <div className="text-[22px] font-bold" lang="ar" dir="rtl">
              ليالي المحرّق
            </div>
            <div className="text-[13px] font-medium" lang="en" dir="ltr">
              Muharraq Nights 2026
            </div>
          </div>
          <button
            type="button"
            onClick={switchLang}
            aria-label={t.switchToLabel}
            lang={other}
            className="min-h-11 rounded-chip bg-cream px-4 text-[14px] font-bold text-blue"
          >
            {t.switchTo}
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-[640px] space-y-4 px-4 pb-16 pt-4">
        <p className="text-[12.5px] font-bold">{t.dates}</p>

        <a
          href={OFFICIAL_MAP_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-12 w-full items-center justify-center gap-2 rounded-card border-thin border-blue bg-blue px-3 py-2.5 text-[16px] font-semibold text-cream"
        >
          <svg aria-hidden viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth={2}>
            <path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2zM9 4v14M15 6v14" strokeLinejoin="round" />
          </svg>
          <span>{t.openMap}</span>
          <span className="text-[13px] font-normal opacity-80" lang={other}>
            · {strings[other].openMap}
          </span>
        </a>

        {/* Progress */}
        <section className="rounded-card border-thin border-line bg-paper px-3 py-3" aria-live="polite">
          <div className="flex items-baseline justify-between gap-3">
            <p className="text-[15px] font-semibold">{t.progress(num(visitedCount, lang), num(total, lang))}</p>
            <p className="text-[24px] font-bold text-red">{lang === "ar" ? `${num(percent, lang)}٪` : `${percent}%`}</p>
          </div>
          <div
            className="mt-2 h-3 overflow-hidden rounded-full border-thin border-line bg-cream"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={total}
            aria-valuenow={visitedCount}
            aria-label={t.progress(num(visitedCount, lang), num(total, lang))}
          >
            <div className="h-full rounded-full bg-blue transition-[width] duration-300" style={{ width: `${percent}%` }} />
          </div>
          {!storageWorks && <p className="mt-2 text-[12.5px] font-bold text-red">{t.storageOff}</p>}
        </section>

        {/* Search + filters */}
        <section className="space-y-3">
          <div className="relative">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.search}
              aria-label={t.search}
              className="w-full rounded-card border-thin border-blue bg-paper py-[11px] ps-[14px] pe-11 text-[16px] text-blue placeholder:text-blue/55 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label={t.clearSearch}
                className="absolute inset-y-0 end-0 flex w-11 items-center justify-center text-[20px]"
              >
                ×
              </button>
            )}
          </div>

          <div className="space-y-2.5 rounded-card border-thin border-line bg-paper px-3 py-3">
            <ChipRow label={t.category} scroll>
              <Chip active={category === null} onClick={() => setCategory(null)}>
                {t.all}
              </Chip>
              {categories.map((c) => (
                <Chip key={c.id} active={category === c.id} onClick={() => setCategory(category === c.id ? null : c.id)}>
                  {c[lang]}
                </Chip>
              ))}
            </ChipRow>
            <ChipRow label={t.type}>
              <Chip active={type === null} onClick={() => setType(null)}>
                {t.all}
              </Chip>
              {PLACE_TYPES.map((ty) => (
                <Chip key={ty} active={type === ty} onClick={() => setType(type === ty ? null : ty)}>
                  {t[ty]}
                </Chip>
              ))}
            </ChipRow>
            <ChipRow label={t.show}>
              {(["all", "visited", "not"] as const).map((s) => (
                <Chip key={s} active={show === s} onClick={() => setShow(s)}>
                  {s === "all" ? t.all : s === "visited" ? t.visited : t.notVisited}
                </Chip>
              ))}
            </ChipRow>
            <ChipRow label={t.when}>
              <Chip active={when === "now"} onClick={() => setWhen("now")}>
                {t.onNow}
              </Chip>
              <Chip active={when === "all"} onClick={() => setWhen("all")}>
                {t.allDates}
              </Chip>
            </ChipRow>
          </div>
        </section>

        {/* Results */}
        {visible.length === 0 ? (
          <div className="rounded-card border-thin border-line bg-paper px-3 py-6 text-center">
            <p className="font-semibold">{t.noResults}</p>
            {(filtersActive || when === "now") && (
              <button
                type="button"
                onClick={() => {
                  clearFilters();
                  setWhen("all");
                }}
                className="mt-3 min-h-11 rounded-chip bg-cream px-4 text-[14px] font-bold"
              >
                {t.resetFilters}
              </button>
            )}
          </div>
        ) : searching ? (
          // Flat results: every row shows its location, so repeated names (e.g. "Ya Maal") are distinguishable.
          <section aria-label={t.results(num(visible.length, lang))}>
            <p className="mb-2 text-[12.5px] font-bold">{t.results(num(visible.length, lang))}</p>
            <ul className="divide-y divide-line overflow-hidden rounded-card border-thin border-line bg-paper">
              {visible.map((p) => (
                <li key={p.id}>
                  <PlaceRow place={p} visitedAt={loaded ? ticks[p.id] : undefined} justTicked={justTicked === p.id} showLocation {...rowProps} />
                </li>
              ))}
            </ul>
          </section>
        ) : (
          <div className="space-y-5">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setOpen(allOpen ? new Set() : new Set(allLocationIds))}
                className="min-h-11 rounded-chip px-2 text-[14px] font-bold underline underline-offset-4"
              >
                {allOpen ? t.collapseAll : t.expandAll}
              </button>
            </div>
            {groups.map((g) => (
              <section key={g.id} aria-labelledby={`cat-${g.id}`}>
                <h3 id={`cat-${g.id}`} className="mb-2 text-[19px] font-bold leading-tight text-red">
                  {g[lang]}
                  <span className="block text-[13px] font-medium opacity-80" lang={other}>
                    {g[other]}
                  </span>
                </h3>
                <div className="space-y-2">
                  {g.locations.map((l) => {
                    if (!l.en) {
                      // No location: list the places directly, with no header to open or close.
                      return (
                        <ul key={l.id} className="divide-y divide-line overflow-hidden rounded-card border-thin border-line bg-paper">
                          {l.places.map((p) => (
                            <li key={p.id}>
                              <PlaceRow
                                place={p}
                                visitedAt={loaded ? ticks[p.id] : undefined}
                                justTicked={justTicked === p.id}
                                showLocation={false}
                                {...rowProps}
                              />
                            </li>
                          ))}
                        </ul>
                      );
                    }
                    const isOpen = open.has(l.id);
                    const done = loaded ? l.places.filter((p) => ticks[p.id]).length : 0;
                    const panelId = `loc-${l.id}`;
                    return (
                      <div key={l.id} className="overflow-hidden rounded-card border-thin border-line bg-paper">
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          aria-controls={panelId}
                          onClick={() => toggleLocation(l.id)}
                          className="flex min-h-14 w-full items-center gap-3 px-3 py-2.5 text-start"
                        >
                          <span className="min-w-0 flex-1">
                            <span className="block text-[16px] font-semibold leading-snug">{l[lang]}</span>
                            <span className="block text-[12.5px] leading-snug opacity-75" lang={other}>
                              {l[other]}
                            </span>
                          </span>
                          <span
                            className={`shrink-0 rounded-full px-2 py-0.5 text-[12.5px] font-bold ${
                              done === l.places.length && done > 0 ? "bg-blue text-cream" : "bg-cream"
                            }`}
                          >
                            {num(done, lang)}/{num(l.places.length, lang)}
                          </span>
                          <svg
                            aria-hidden
                            viewBox="0 0 24 24"
                            className={`size-5 shrink-0 transition-transform ${isOpen ? "rotate-180" : ""}`}
                            fill="none"
                            stroke="currentColor"
                            strokeWidth={2.5}
                          >
                            <path d="m6 9 6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        </button>
                        {isOpen && (
                          <ul id={panelId} className="divide-y divide-line border-t-[1.5px] border-line">
                            {l.places.map((p) => (
                              <li key={p.id}>
                                <PlaceRow
                                  place={p}
                                  visitedAt={loaded ? ticks[p.id] : undefined}
                                  justTicked={justTicked === p.id}
                                  showLocation={false}
                                  {...rowProps}
                                />
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        )}

        {/* Share + reset */}
        <section className="space-y-3 border-t-[1.5px] border-line pt-5">
          <button
            type="button"
            onClick={share}
            className="min-h-12 w-full rounded-card border-thin border-blue bg-paper px-3 py-2.5 text-[16px] font-semibold"
          >
            {t.share} 🎉
          </button>
          {shareMsg && (
            <div role="status" className="text-center text-[13px] font-bold">
              <p>{shareMsg.text}</p>
              {shareMsg.fallback && (
                <textarea
                  readOnly
                  value={shareMsg.fallback}
                  onFocus={(e) => e.currentTarget.select()}
                  className="mt-2 w-full rounded-card border-thin border-line bg-paper p-2 text-[14px] font-normal"
                  rows={3}
                />
              )}
            </div>
          )}

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="min-h-11 w-full rounded-chip bg-cream px-3 text-[14px] font-bold text-red underline underline-offset-4"
            >
              {t.reset}
            </button>
          ) : (
            <div role="alertdialog" aria-labelledby="reset-q" className="rounded-card border-thin border-red bg-paper px-3 py-3">
              <p id="reset-q" className="text-[14px] font-bold">
                {t.resetConfirm}
              </p>
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    resetTicks();
                    setConfirmReset(false);
                  }}
                  className="min-h-11 flex-1 rounded-card border-thin border-red bg-red px-3 text-[14px] font-bold text-cream"
                >
                  {t.resetYes}
                </button>
                <button
                  type="button"
                  autoFocus
                  onClick={() => setConfirmReset(false)}
                  className="min-h-11 flex-1 rounded-card bg-cream px-3 text-[14px] font-bold"
                >
                  {t.cancel}
                </button>
              </div>
            </div>
          )}
          <p className="text-center text-[12px]">{t.savedNote}</p>
        </section>
      </main>
    </div>
  );
}

function ChipRow({ label, scroll, children }: { label: string; scroll?: boolean; children: React.ReactNode }) {
  return (
    <div role="group" aria-label={label}>
      <span className="mb-1 block text-[12.5px] font-bold">{label}</span>
      <div className={`flex gap-1.5 ${scroll ? "no-scrollbar -mx-3 overflow-x-auto px-3" : "flex-wrap"}`}>{children}</div>
    </div>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`min-h-10 shrink-0 whitespace-nowrap rounded-chip px-3 py-1.5 text-[14px] font-bold ${
        active ? "bg-blue text-cream" : "bg-cream text-blue"
      }`}
    >
      {children}
    </button>
  );
}
