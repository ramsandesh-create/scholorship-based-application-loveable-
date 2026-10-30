import { create } from "zustand";
import { persist } from "zustand/middleware";

/** display name -> Google Translate code */
export const LANGUAGES: Record<string, string> = {
  "English": "en",
  "हिन्दी (Hindi)": "hi",
  "தமிழ் (Tamil)": "ta",
  "తెలుగు (Telugu)": "te",
  "ಕನ್ನಡ (Kannada)": "kn",
  "മലയാളം (Malayalam)": "ml",
  "বাংলা (Bengali)": "bn",
  "मराठी (Marathi)": "mr",
  "ગુજરાતી (Gujarati)": "gu",
  "ਪੰਜਾਬੀ (Punjabi)": "pa",
  "ଓଡ଼ିଆ (Odia)": "or",
  "اردو (Urdu)": "ur",
};

/** Google Translate code -> Tesseract OCR code */
export const OCR_CODES: Record<string, string> = {
  en: "eng",
  hi: "hin",
  ta: "tam",
  te: "tel",
  kn: "kan",
  ml: "mal",
  bn: "ben",
  mr: "mar",
  gu: "guj",
  pa: "pan",
  or: "ori",
  ur: "urd",
};

export const LANG_NAMES = Object.keys(LANGUAGES);

const pending = new Set<string>();

interface LangState {
  lang: string;
  map: Record<string, string>;
  setLang: (lang: string) => void;
  putTranslation: (key: string, value: string) => void;
}

export const useLang = create<LangState>()(
  persist(
    (set) => ({
      lang: "English",
      map: {},
      setLang: (lang) => set({ lang }),
      putTranslation: (key, value) =>
        set((s) => (s.map[key] === value ? s : { map: { ...s.map, [key]: value } })),
    }),
    { name: "scholarmate-lang", partialize: (s) => ({ lang: s.lang, map: s.map }) }
  )
);

function chunkText(text: string, limit = 1200): string[] {
  const chunks: string[] = [];
  let current = "";
  for (const line of text.split("\n")) {
    if (current.length + line.length + 1 > limit) {
      if (current) chunks.push(current);
      current = "";
    }
    current += line + "\n";
  }
  if (current.trim()) chunks.push(current);
  return chunks.length ? chunks : [text];
}

/** Translate text via the public translate endpoint. Falls back to the original on failure. */
export async function translateText(text: string, target: string, source = "auto"): Promise<string> {
  if (!text.trim() || target === source) return text;
  const chunks = chunkText(text);
  const out: string[] = [];
  for (const chunk of chunks) {
    if (!chunk.trim()) {
      out.push(chunk);
      continue;
    }
    try {
      const url =
        `https://translate.googleapis.com/translate_a/single?client=gtx` +
        `&sl=${encodeURIComponent(source)}&tl=${encodeURIComponent(target)}&dt=t&q=${encodeURIComponent(chunk)}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error("translate failed");
      const data = (await res.json()) as unknown;
      const segments = Array.isArray(data) && Array.isArray(data[0]) ? data[0] : [];
      out.push(segments.map((seg) => (Array.isArray(seg) ? String(seg[0] ?? "") : "")).join(""));
    } catch {
      return text;
    }
  }
  return out.join("").replace(/\n+$/, "");
}

/**
 * t() for interface strings. Returns the translated string when available;
 * kicks off the translation in the background on first use and caches it.
 */
export function useT() {
  const lang = useLang((s) => s.lang);
  const map = useLang((s) => s.map);
  const put = useLang((s) => s.putTranslation);
  const code = LANGUAGES[lang] ?? "en";

  return (text: string): string => {
    if (code === "en") return text;
    const key = `${code}::${text}`;
    const cached = map[key];
    if (cached !== undefined) return cached;
    if (!pending.has(key)) {
      pending.add(key);
      translateText(text, code, "en")
        .then((value) => put(key, value))
        .catch(() => undefined)
        .finally(() => pending.delete(key));
    }
    return text;
  };
}
