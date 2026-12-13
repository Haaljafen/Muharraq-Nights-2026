"use client";
import { useSyncExternalStore } from "react";

/** placeId -> ISO timestamp of when it was ticked. Kept only on this device. */
export type Ticks = Record<string, string>;

const KEY = "mn26.ticks.v1";
const EMPTY: Ticks = Object.freeze({}) as Ticks;

let cache: Ticks | null = null;
let storageWorks = true;
const listeners = new Set<() => void>();

function read(): Ticks {
  try {
    const raw = window.localStorage.getItem(KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : {};
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    // Keep only string values so a corrupted entry can't break the page.
    return Object.fromEntries(Object.entries(parsed).filter(([, v]) => typeof v === "string")) as Ticks;
  } catch {
    storageWorks = false;
    return {};
  }
}

function write(next: Ticks) {
  cache = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
    storageWorks = true;
  } catch {
    storageWorks = false; // private mode / storage full: keep working in memory for this visit
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY || e.key === null) {
      cache = read();
      listener();
    }
  };
  window.addEventListener("storage", onStorage); // keep other open tabs in sync
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

const getSnapshot = () => (cache ??= read());
const getServerSnapshot = () => EMPTY;
const getLoaded = () => true;
const getServerLoaded = () => false;
const noopSubscribe = () => () => {};

export function useTicks() {
  const ticks = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  // false during server render and hydration, so the progress bar doesn't flash "0".
  const loaded = useSyncExternalStore(noopSubscribe, getLoaded, getServerLoaded);
  return { ticks, loaded, storageWorks: loaded ? storageWorks : true };
}

export function toggleTick(id: string) {
  const current = getSnapshot();
  const next = { ...current };
  if (next[id]) delete next[id];
  else next[id] = new Date().toISOString();
  write(next);
}

export function resetTicks() {
  write({});
}

/** Changes the visit date of a ticked place. `day` is a Bahrain date, YYYY-MM-DD. */
export function setTickDate(id: string, day: string) {
  const current = getSnapshot();
  if (!current[id] || !/^\d{4}-\d{2}-\d{2}$/.test(day)) return;
  // Noon in Bahrain, so the stored instant shows as the same calendar day there.
  const iso = new Date(`${day}T12:00:00+03:00`).toISOString();
  write({ ...current, [id]: iso });
}
