"use client";
import { availability, formatRange, formatVisited } from "@/lib/dates";
import type { Lang, Strings } from "@/lib/i18n";
import type { Place } from "@/lib/types";

export function Checkbox({ checked, animate }: { checked: boolean; animate: boolean }) {
  return (
    <span
      aria-hidden
      className={`flex size-7 shrink-0 items-center justify-center rounded-[8px] border-thin transition-colors ${
        checked ? "border-blue bg-blue" : "border-blue bg-paper"
      } ${checked && animate ? "tick-anim" : ""}`}
    >
      {checked && (
        <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="#F9F1E4" strokeWidth={3}>
          <path d="M5 12.5l4.5 4.5L19 7.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </span>
  );
}

export function DateBadge({ place, today, lang, t }: { place: Place; today: string; lang: Lang; t: Strings }) {
  const label = formatRange(place.available_from, place.available_to, lang);
  if (!label) return null;
  const state = availability(place, today);
  const prefix = state === "ended" ? `${t.ended} · ` : state === "upcoming" ? `${t.upcoming} · ` : "";
  return (
    <span
      className={`inline-flex items-center rounded-full border-thin px-2 py-px text-[12px] font-bold leading-5 ${
        state === "ended" ? "border-line text-red" : state === "upcoming" ? "border-line text-blue/70" : "border-blue text-blue"
      }`}
    >
      {prefix}
      {label}
    </span>
  );
}

interface Props {
  place: Place;
  lang: Lang;
  t: Strings;
  today: string;
  visitedAt: string | undefined;
  justTicked: boolean;
  showLocation: boolean;
  onToggle: (id: string) => void;
}

export function PlaceRow({ place, lang, t, today, visitedAt, justTicked, showLocation, onToggle }: Props) {
  const other: Lang = lang === "ar" ? "en" : "ar";
  const name = place[`name_${lang}`];
  const otherName = place[`name_${other}`];
  const location = place[`location_${lang}`];
  const otherLocation = place[`location_${other}`];
  const checked = Boolean(visitedAt);
  const ended = availability(place, today) === "ended";

  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      onClick={() => onToggle(place.id)}
      className="flex min-h-14 w-full items-start gap-3 px-3 py-2 text-start active:bg-cream/70"
    >
      {/* 44px tap target around the visible box; the whole row is clickable too. */}
      <span className="-my-1 -ms-2 flex size-11 shrink-0 items-center justify-center">
        <Checkbox checked={checked} animate={justTicked} />
      </span>
      <span className={`min-w-0 flex-1 pt-1 ${ended && !checked ? "opacity-70" : ""}`}>
        <span className="block text-[15.5px] font-semibold leading-snug">{name}</span>
        {otherName !== name && (
          <span className="block text-[12.5px] leading-snug opacity-75" lang={other} dir={other === "ar" ? "rtl" : "ltr"}>
            {otherName}
          </span>
        )}
        {showLocation && (
          <span className="mt-1 flex items-start gap-1 text-[13px] leading-snug">
            <svg aria-hidden viewBox="0 0 24 24" className="mt-0.5 size-3.5 shrink-0 fill-red">
              <path d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z" />
            </svg>
            <span>
              <span className="font-bold">{location}</span>
              <span className="ms-2 inline-block opacity-75" lang={other} dir={other === "ar" ? "rtl" : "ltr"}>
                {otherLocation}
              </span>
            </span>
          </span>
        )}
        <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px]">
          <span className="font-bold opacity-80">{t[place.type]}</span>
          <DateBadge place={place} today={today} lang={lang} t={t} />
          {visitedAt && <span className="font-bold text-red">✓ {t.visitedOn(formatVisited(visitedAt, lang))}</span>}
        </span>
      </span>
    </button>
  );
}
