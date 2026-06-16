'use client';

import { ReactNode, useCallback, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Loader2, X, AlertTriangle, RotateCw, ExternalLink } from 'lucide-react';
import { EXPLORER } from '@/lib/contract';

export type ToastKind = 'loading' | 'success' | 'error' | 'info';

export interface ToastItem {
  id: string;
  kind: ToastKind;
  title: string;
  message?: string;
  hash?: string;
  onRetry?: () => void;
}

export interface ToastApi {
  toasts: ToastItem[];
  push: (t: Omit<ToastItem, 'id'>) => string;
  update: (id: string, patch: Partial<Omit<ToastItem, 'id'>>) => void;
  dismiss: (id: string) => void;
}

export function useToasts(): ToastApi {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts((list) => list.filter((t) => t.id !== id));
  }, []);

  const push = useCallback(
    (t: Omit<ToastItem, 'id'>) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      setToasts((list) => [...list, { ...t, id }]);
      if (t.kind === 'success' || t.kind === 'info') {
        window.setTimeout(() => dismiss(id), 6500);
      }
      return id;
    },
    [dismiss],
  );

  const update = useCallback(
    (id: string, patch: Partial<Omit<ToastItem, 'id'>>) => {
      setToasts((list) => list.map((t) => (t.id === id ? { ...t, ...patch } : t)));
      if (patch.kind === 'success' || patch.kind === 'info') {
        window.setTimeout(() => dismiss(id), 6500);
      }
    },
    [dismiss],
  );

  return { toasts, push, update, dismiss };
}

const ICON: Record<ToastKind, ReactNode> = {
  loading: <Loader2 size={18} className="animate-spin text-brass" aria-hidden />,
  success: <CheckCircle2 size={18} className="text-accord" aria-hidden />,
  error: <AlertTriangle size={18} className="text-impasse" aria-hidden />,
  info: <CheckCircle2 size={18} className="text-brass" aria-hidden />,
};

export function ToastStack({
  toasts,
  onDismiss,
}: {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}) {
  return (
    <div
      className="pointer-events-none fixed bottom-4 right-4 z-[80] flex w-[min(92vw,380px)] flex-col gap-3"
      role="region"
      aria-label="Notifications"
      aria-live="polite"
    >
      <AnimatePresence initial={false}>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            layout
            initial={{ opacity: 0, x: 40, scale: 0.96 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 40, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 380, damping: 30 }}
            className="panel-raised pointer-events-auto overflow-hidden p-4"
          >
            <div className="flex items-start gap-3">
              <div className="mt-0.5 shrink-0">{ICON[t.kind]}</div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-ivory">{t.title}</p>
                {t.message ? (
                  <p className="mt-1 text-xs leading-relaxed text-muted">{t.message}</p>
                ) : null}
                <div className="mt-2 flex flex-wrap items-center gap-3">
                  {t.hash ? (
                    <a
                      href={`${EXPLORER}/tx/${t.hash}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-mono text-[11px] text-brass hover:underline"
                    >
                      <ExternalLink size={12} aria-hidden /> View tx
                    </a>
                  ) : null}
                  {t.onRetry ? (
                    <button
                      type="button"
                      onClick={() => {
                        t.onRetry?.();
                        onDismiss(t.id);
                      }}
                      className="inline-flex items-center gap-1 text-[11px] text-ivory hover:text-brass"
                    >
                      <RotateCw size={12} aria-hidden /> Try again
                    </button>
                  ) : null}
                </div>
              </div>
              <button
                type="button"
                onClick={() => onDismiss(t.id)}
                aria-label="Dismiss notification"
                className="haptic shrink-0 text-muted hover:text-ivory"
              >
                <X size={15} aria-hidden />
              </button>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
