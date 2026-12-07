import { useI18n } from '../i18n';
import { useAuth } from '../store/AuthContext';
import { useUi } from '../store/UiContext';
import { Button, Card, PageHeader } from '../components/ui';

export default function Settings() {
  const { t, lang } = useI18n();
  const { user } = useAuth();
  const { theme, lang: current, toggleTheme, toggleLang } = useUi();

  return (
    <div className="max-w-3xl space-y-5">
      <PageHeader title={t('settings_title')} subtitle={t('settings_sub')} />

      <Card className="space-y-1">
        <h3 className="mb-2 text-sm font-bold">{t('appearance')}</h3>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 py-3 dark:border-slate-800">
          <div>
            <p className="text-sm font-semibold">{t('theme')}</p>
            <p className="text-xs text-slate-500">{theme === 'light' ? t('theme_light') : t('theme_dark')}</p>
          </div>
          <Button variant="primary" onClick={toggleTheme}>{theme === 'light' ? t('theme_dark') : t('theme_light')}</Button>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 py-3 dark:border-slate-800">
          <div>
            <p className="text-sm font-semibold">{t('language')}</p>
            <p className="text-xs text-slate-500">{lang === 'en' ? 'English (LTR)' : 'العربية (RTL)'}</p>
          </div>
          <Button onClick={toggleLang}>{current === 'en' ? 'العربية' : 'English'}</Button>
        </div>
      </Card>

      <Card>
        <h3 className="mb-2 text-sm font-bold">{t('account')}</h3>
        <p className="text-sm">{user?.name_full} · <span className="font-mono text-xs">@{user?.username}</span></p>
      </Card>

    </div>
  );
}
