import { bengaliToEnglish, englishToBengali } from "./uiTranslations";

export type Language = "bn" | "en";
export const LANGUAGE_KEY = "mobile-mate-pro.language";
export function getLanguage(): Language {
  try { return localStorage.getItem(LANGUAGE_KEY) === "bn" ? "bn" : "en"; }
  catch { return "en"; }
}

const normalizeDigits = (value: string, lang: Language, source: string): string => {
  if (lang === "en") return value.replace(/[০-৯]/g, digit => String("০১২৩৪৫৬৭৮৯".indexOf(digit)));
  // Keep pure numbers and technical identifiers intact; localize digits in Bengali UI copy.
  if (/[\u0980-\u09FF]/.test(value) || /[০-৯]/.test(source)) {
    return value.replace(/[0-9]/g, digit => "০১২৩৪৫৬৭৮৯"[Number(digit)]);
  }
  return value;
};

const translate = (source: string, lang: Language): string => {
  const table = lang === "en" ? bengaliToEnglish : englishToBengali;
  const exact = table[source];
  if (exact !== undefined) return normalizeDigits(exact, lang, source);

  // Dynamic dashboard summaries are translated as complete templates, never by
  // replacing fragments inside arbitrary user text or numbers.
  if (lang === "en") {
    const stockSummary = source.match(/^([0-9০-৯,]+)টি পণ্য • ([0-9০-৯,]+)টি একক$/);
    if (stockSummary) {
      return `${normalizeDigits(stockSummary[1], "en", stockSummary[1])} products • ${normalizeDigits(stockSummary[2], "en", stockSummary[2])} units`;
    }
    const outOfStock = source.match(/^([0-9০-৯,]+)টি প্রোডাক্ট আউট অফ স্টক \(বিক্রয় হয়েছে বা অনুপলব্ধ\)\.$/);
    if (outOfStock) {
      return `${normalizeDigits(outOfStock[1], "en", outOfStock[1])} products are out of stock (sold or unavailable).`;
    }
  }

  return normalizeDigits(source, lang, source);
};

const originalText = new WeakMap<Text, string>();
const originalAttributes = new WeakMap<Element, Map<string, string>>();
const watchedAttributes = ["placeholder", "title", "aria-label", "aria-description", "alt"];
const excludedText = new Set(["SCRIPT", "STYLE", "TEXTAREA", "INPUT", "CODE", "PRE"]);

export function localizeTree(root: Node, lang: Language) {
  const visit = (node: Node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const text = node as Text;
      if (text.parentElement?.closest('[data-no-translate], [contenteditable="true"]')) return;
      const parent = text.parentElement;
      if (!parent || excludedText.has(parent.tagName)) return;
      const known = originalText.get(text);
      // React may reuse a text node for new content; adopt its new value.
      const source = known !== undefined && (text.data === translate(known, "en") || text.data === translate(known, "bn")) ? known : text.data;
      originalText.set(text, source);
      const result = translate(source, lang);
      if (text.data !== result) text.data = result;
      return;
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return;
    const el = node as Element;
    if (el.hasAttribute("data-no-translate") || el.closest('[contenteditable="true"]')) return;
    let sources = originalAttributes.get(el);
    if (!sources) { sources = new Map(); originalAttributes.set(el, sources); }
    for (const attr of watchedAttributes) {
      const value = el.getAttribute(attr);
      if (value === null) continue;
      const previous = sources.get(attr);
      const source = previous !== undefined && (value === translate(previous, "en") || value === translate(previous, "bn")) ? previous : value;
      sources.set(attr, source);
      const result = translate(source, lang);
      if (value !== result) el.setAttribute(attr, result);
    }
    if (excludedText.has(el.tagName)) return;
    el.childNodes.forEach(visit);
  };
  visit(root);
}
