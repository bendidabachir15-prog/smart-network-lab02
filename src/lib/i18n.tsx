import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { UI } from '../data/ui';

export type Lang = 'fr' | 'ar';
export type L = { fr: string; ar: string };
export type LL = { fr: string[]; ar: string[] };

const KEY = 'snl.lang';

function initialLang(): Lang {
  try {
    const v = localStorage.getItem(KEY);
    if (v === 'fr' || v === 'ar') return v;
  } catch {}
  return 'fr';
}

interface Ctx {
  lang: Lang;
  dir: 'ltr' | 'rtl';
  setLang: (l: Lang) => void;
  /** Pick the text for the current language from a bilingual object. */
  tr: (x: L) => string;
  /** Pick the list for the current language. */
  trl: (x: LL) => string[];
  /** Look up a UI string by key. */
  t: (key: keyof typeof UI) => string;
}

const LangContext = createContext<Ctx | null>(null);

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initialLang);
  const dir = lang === 'ar' ? 'rtl' : 'ltr';

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
    document.title = 'SMART NETWORK LAB';
  }, [lang, dir]);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    try { localStorage.setItem(KEY, l); } catch {}
  }, []);

  const value = useMemo<Ctx>(
    () => ({
      lang,
      dir,
      setLang,
      tr: (x) => x[lang],
      trl: (x) => x[lang],
      t: (key) => UI[key][lang],
    }),
    [lang, dir, setLang],
  );
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export function useLang(): Ctx {
  const c = useContext(LangContext);
  if (!c) throw new Error('useLang outside LangProvider');
  return c;
}
