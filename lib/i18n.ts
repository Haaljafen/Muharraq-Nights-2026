export type Lang = "ar" | "en";
export const LANG_KEY = "mn26.lang";
export const OFFICIAL_MAP_URL = "https://muharraq-nights-map-2026.vercel.app/";

export const dirOf = (lang: Lang) => (lang === "ar" ? "rtl" : "ltr");

const AR_DIGITS = "٠١٢٣٤٥٦٧٨٩";
export const num = (n: number | string, lang: Lang) =>
  lang === "ar" ? String(n).replace(/\d/g, (d) => AR_DIGITS[+d]) : String(n);

const en = {
  switchTo: "عربي",
  switchToLabel: "التبديل إلى العربية",
  dates: "1–30 December 2026 · Muharraq",
  openMap: "Open the official map",
  progress: (x: string, y: string) => `You've visited ${x} of ${y} places`,
  search: "Search places or locations",
  clearSearch: "Clear search",
  category: "Area",
  type: "Type",
  all: "All",
  food: "Food",
  store: "Stores",
  experience: "Experiences",
  show: "Show",
  visited: "Visited",
  notVisited: "Not visited",
  when: "Dates",
  onNow: "On now",
  allDates: "All dates",
  noResults: "No places match these filters.",
  resetFilters: "Clear filters",
  results: (n: string) => (n === "1" ? "1 result" : `${n} results`),
  visitedOn: (d: string) => `Visited ${d}`,
  editVisitDate: "Change the visit date",
  ended: "Ended",
  upcoming: "Coming",
  expandAll: "Expand all",
  collapseAll: "Collapse all",
  share: "Share my progress",
  shareText: (x: string, y: string) => `I visited ${x}/${y} places at Muharraq Nights 2026 🎉`,
  copied: "Copied to clipboard",
  copyFailed: "Couldn't copy. Select and copy this text:",
  reset: "Reset my progress",
  resetConfirm: "This clears every tick on this device. Are you sure?",
  resetYes: "Yes, reset",
  cancel: "Cancel",
  savedNote: "Your ticks are saved only on this device.",
  storageOff: "Your browser is blocking storage, so ticks won't be kept after you close this page.",
};

/** Same keys as English; plain strings / string functions. */
export type Strings = {
  [K in keyof typeof en]: (typeof en)[K] extends (...args: infer A) => string ? (...args: A) => string : string;
};

const ar: Strings = {
  switchTo: "English",
  switchToLabel: "Switch to English",
  dates: "١–٣٠ ديسمبر ٢٠٢٦ · المحرّق",
  openMap: "الخريطة الرسمية",
  progress: (x: string, y: string) => `زرت ${x} من ${y} مكانًا`,
  search: "ابحث عن مكان أو موقع",
  clearSearch: "مسح البحث",
  category: "المنطقة",
  type: "النوع",
  all: "الكل",
  food: "مأكولات",
  store: "متاجر",
  experience: "تجارب",
  show: "عرض",
  visited: "تمت زيارتها",
  notVisited: "لم تتم زيارتها",
  when: "التواريخ",
  onNow: "متاح الآن",
  allDates: "كل التواريخ",
  noResults: "لا توجد أماكن تطابق هذه الفلاتر.",
  resetFilters: "مسح الفلاتر",
  results: (n: string) => `${n} نتيجة`,
  visitedOn: (d: string) => `زرته في ${d}`,
  editVisitDate: "تغيير تاريخ الزيارة",
  ended: "انتهى",
  upcoming: "قريبًا",
  expandAll: "فتح الكل",
  collapseAll: "إغلاق الكل",
  share: "شارك تقدّمي",
  shareText: (x: string, y: string) => `زرت ${x}/${y} مكانًا في ليالي المحرّق 2026 🎉`,
  copied: "تم النسخ",
  copyFailed: "تعذّر النسخ. انسخ هذا النص:",
  reset: "إعادة تعيين تقدّمي",
  resetConfirm: "سيتم مسح كل العلامات على هذا الجهاز. هل أنت متأكد؟",
  resetYes: "نعم، أعد التعيين",
  cancel: "إلغاء",
  savedNote: "تُحفظ علاماتك على هذا الجهاز فقط.",
  storageOff: "متصفحك يمنع التخزين، لذلك لن تُحفظ العلامات بعد إغلاق الصفحة.",
};

export const strings: Record<Lang, Strings> = { en, ar };
