import { useState, useEffect } from 'react';
import { WifiOff, CheckCircle2 } from 'lucide-react';

interface OfflineIndicatorProps {
  syncedNotice?: string | null;
}

export function OfflineIndicator({ syncedNotice }: OfflineIndicatorProps) {
  const [isOffline, setIsOffline] = useState(
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );

  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (!isOffline && !syncedNotice) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed top-20 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2.5 rounded-2xl px-4 py-2.5 text-sm font-bold shadow-lg border-2 ${
        isOffline
          ? 'bg-amber-400 text-slate-950 border-amber-200'
          : 'bg-emerald-600 text-white border-emerald-300'
      }`}
    >
      {isOffline ? (
        <>
          <WifiOff className="h-4 w-4 shrink-0" />
          <span>وضع عدم الاتصال نشط — دروسك وألعابك محفوظة وتعمل بلا إنترنت!</span>
        </>
      ) : (
        <>
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{syncedNotice}</span>
        </>
      )}
    </div>
  );
}
