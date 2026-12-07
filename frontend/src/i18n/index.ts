import { useUi } from '../store/UiContext';
import { dict } from './translations';

export function useI18n() {
  const { lang } = useUi();
  const t = (key: string, vars?: Record<string, string | number>) => {
    let s = (dict[lang] as Record<string, string>)[key] ?? (dict.en as Record<string, string>)[key] ?? key;
    if (vars) Object.entries(vars).forEach(([k, v]) => { s = s.replace(`{${k}}`, String(v)); });
    return s;
  };
  return { t, lang, isRtl: lang === 'ar' };
}
