import { CheckCircle2, Info, XCircle } from 'lucide-react';
import { useUi } from '../store/UiContext';

export default function Toaster() {
  const { toasts } = useUi();
  return (
    <div className="pointer-events-none fixed bottom-4 end-4 z-[60] flex w-80 max-w-[90vw] flex-col gap-2">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`pointer-events-auto flex items-center gap-2.5 rounded-lg border bg-white px-4 py-3 text-sm font-medium shadow-lg dark:bg-slate-900 ${
            t.type === 'success' ? 'border-emerald-300 dark:border-emerald-500/40' : t.type === 'error' ? 'border-rose-300 dark:border-rose-500/40' : 'border-sky-300 dark:border-sky-500/40'
          }`}
        >
          {t.type === 'success' && <CheckCircle2 size={16} className="shrink-0 text-emerald-600" />}
          {t.type === 'error' && <XCircle size={16} className="shrink-0 text-rose-600" />}
          {t.type === 'info' && <Info size={16} className="shrink-0 text-sky-600" />}
          <span>{t.message}</span>
        </div>
      ))}
    </div>
  );
}
