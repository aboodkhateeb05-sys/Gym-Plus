import { useState, type FormEvent } from 'react';
import { AlertTriangle, Dumbbell, Languages, Moon, Sun } from 'lucide-react';
import { useI18n } from '../i18n';
import { useAuth } from '../store/AuthContext';
import { useUi } from '../store/UiContext';
import { Button, Field, Input } from '../components/ui';

export default function Login() {
  const { t } = useI18n();
  const { login } = useAuth();
  const { lang, theme, toggleLang, toggleTheme } = useUi();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [errors, setErrors] = useState<{ username?: string; password?: string; form?: string }>({});

  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const next: { username?: string; password?: string } = {};
    if (!username.trim()) next.username = t('err_user_required');
    if (!password) next.password = t('err_pass_required');
    setErrors(next);
    if (next.username || next.password) return;
    setBusy(true);
    const error = await login(username, password);
    setBusy(false);
    if (error) setErrors({ form: t(error) });
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center p-4">
      <div className="absolute end-4 top-4 flex gap-2">
        <Button onClick={toggleLang}><Languages size={16} />{lang === 'en' ? 'العربية' : 'English'}</Button>
        <Button onClick={toggleTheme} aria-label={t('switch_theme')}>{theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}</Button>
      </div>

      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600 text-white">
            <Dumbbell size={24} />
          </div>
          <h1 className="text-xl font-bold">{t('login_title')}</h1>
          <p className="mt-1 text-sm text-slate-500">{t('login_sub')}</p>
        </div>

        {errors.form && (
          <div className="mb-4 flex items-center gap-2 rounded-lg border border-rose-300 bg-rose-50 p-3 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
            <AlertTriangle size={16} />{errors.form}
          </div>
        )}

        <form onSubmit={submit} className="space-y-4" noValidate>
          <Field label={t('username')} error={errors.username}>
            <Input autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} />
          </Field>
          <Field label={t('password')} error={errors.password}>
            <div className="relative">
              <Input
                type={show ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pe-16"
              />
              <button
                type="button"
                onClick={() => setShow((s) => !s)}
                className="absolute end-2 top-1/2 -translate-y-1/2 rounded px-2 py-1 text-xs font-semibold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                {show ? t('hide') : t('show')}
              </button>
            </div>
          </Field>
          <Button type="submit" disabled={busy} variant="primary" className="w-full py-2.5">{t('sign_in')}</Button>
        </form>

      </div>
    </div>
  );
}
