"use client";
import { availability, bahrainToday, formatRange, formatVisited } from "@/lib/dates";
import type { Lang, Strings } from "@/lib/i18n";
import { setTickDate } from "@/lib/ticks";
import type { Place } from "@/lib/types";

const FESTIVAL_START = "2026-12-01";
const FESTIVAL_END = "2026-12-30";

export function Checkbox({ checked, animate }: Readonly<{ checked: boolean; animate: boolean }>) {
  return (
    <span
      aria-hidden
      className={`flex size-7 shrink-0 items-center justify-center rounded-[8px] border-thin border-blue transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-red ${
        checked ? "bg-blue" : "bg-paper"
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

export function DateBadge({ place, today, lang, t }: Readonly<{ place: Place; today: string; lang: Lang; t: Strings }>) {
  const label = formatRange(place.available_from, place.available_to, lang);
  if (!label) return null;
  const state = availability(place, today);
  let prefix = "";
  let tone = "border-blue text-blue";
  if (state === "ended") {
    prefix = `${t.ended} · `;
    tone = "border-line text-red";
  } else if (state === "upcoming") {
    prefix = `${t.upcoming} · `;
    tone = "border-line text-blue/70";
  }
  return (
    <span className={`inline-flex items-center rounded-full border-thin px-2 py-px text-[12px] font-bold leading-5 ${tone}`}>
      {prefix}
      {label}
    </span>
  );
}

/** Primary text, then the other language on the same line (wraps only when it doesn't fit). */
function TwoNames({ main, other, otherLang, mainClass, otherClass }: Readonly<{
  main: string;
  other: string;
  otherLang: Lang;
  mainClass: string;
  otherClass: string;
}>) {
  return (
    <span className="flex flex-wrap items-baseline gap-x-2">
      <span className={mainClass}>{main}</span>
      {other !== main && (
        <span className={otherClass} lang={otherLang} dir={otherLang === "ar" ? "rtl" : "ltr"}>
          {other}
        </span>
      )}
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

export function PlaceRow({ place, lang, t, today, visitedAt, justTicked, showLocation, onToggle }: Readonly<Props>) {
  const other: Lang = lang === "ar" ? "en" : "ar";
  const checked = Boolean(visitedAt);
  const ended = availability(place, today) === "ended";
  const inputId = `tick-${place.id}`;
  const visitedDay = visitedAt ? bahrainToday(new Date(visitedAt)) : "";

  return (
    <div className="flex items-start gap-3 px-3 py-2">
      {/* The label makes the checkbox and the names one big tap area; the box area itself is 44×44. */}
      <label htmlFor={inputId} className="-my-1 -ms-2 flex size-11 shrink-0 cursor-pointer items-center justify-center">
        <input
          id={inputId}
          type="checkbox"
          className="peer sr-only"
          checked={checked}
          onChange={() => onToggle(place.id)}
        />
        <Checkbox checked={checked} animate={justTicked} />
      </label>

      <div className={`min-w-0 flex-1 pt-1.5 ${ended && !checked ? "opacity-70" : ""}`}>
        <label htmlFor={inputId} className="block cursor-pointer">
          <TwoNames
            main={place[`name_${lang}`]}
            other={place[`name_${other}`]}
            otherLang={other}
            mainClass="text-[15.5px] font-semibold leading-snug"
            otherClass="text-[13px] leading-snug opacity-75"
          />
          {showLocation && place.location_en && (
            <span className="mt-1 flex items-start gap-1 text-[13px] leading-snug">
              <svg aria-hidden viewBox="0 0 24 24" className="mt-0.5 size-3.5 shrink-0 fill-red">
                <path d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z" />
              </svg>
              <TwoNames
                main={place[`location_${lang}`]}
                other={place[`location_${other}`]}
                otherLang={other}
                mainClass="font-bold"
                otherClass="opacity-75"
              />
            </span>
          )}
        </label>

        <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1.5 text-[12px]">
          <span className="rounded-full bg-cream px-2.5 py-px font-bold leading-5">{t[place.type]}</span>
          <DateBadge place={place} today={today} lang={lang} t={t} />
          {visitedAt && (
            // Visible text with a transparent native date input on top: tapping opens the phone's date picker.
            <span className="relative inline-flex min-h-8 items-center gap-1 font-bold text-red">
              <span>✓ {t.visitedOn(formatVisited(visitedAt, lang))}</span>
              <svg aria-hidden viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth={2.2}>
                <path d="M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4" strokeLinejoin="round" strokeLinecap="round" />
              </svg>
              <input
                type="date"
                aria-label={`${t.editVisitDate}: ${place[`name_${lang}`]}`}
                value={visitedDay}
                min={FESTIVAL_START}
                max={today < FESTIVAL_END ? today : FESTIVAL_END}
                onChange={(e) => e.target.value && setTickDate(place.id, e.target.value)}
                onClick={(e) => {
                  try {
                    e.currentTarget.showPicker?.();
                  } catch {
                    // older browsers open the picker by themselves
                  }
                }}
                className="absolute inset-0 size-full cursor-pointer opacity-0"
              />
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
