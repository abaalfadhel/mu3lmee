import { Download } from 'lucide-react';
import { usePWAInstall } from './usePWAInstall';

export function PWAInstallButton() {
  const { isInstallable, promptInstall } = usePWAInstall();

  if (!isInstallable) return null;

  return (
    <button
      type="button"
      onClick={() => void promptInstall()}
      className="min-h-11 inline-flex items-center gap-2 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold px-4 py-2 text-sm shadow-md border-2 border-emerald-200 transition active:scale-95 cursor-pointer"
      title="تثبيت تطبيق مدرستي للعمل دون إنترنت"
    >
      <Download className="h-4 w-4 shrink-0" />
      <span>تثبيت مدرستي</span>
    </button>
  );
}
