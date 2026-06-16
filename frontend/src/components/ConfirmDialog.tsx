'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { ExternalLink, ShieldCheck } from 'lucide-react';
import { FAUCET } from '@/lib/contract';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  body: string;
  confirmLabel: string;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  body,
  confirmLabel,
  busy,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="fixed inset-0 z-[70] flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div
            className="absolute inset-0 bg-chamberDeep/80 backdrop-blur-sm"
            onClick={busy ? undefined : onCancel}
            aria-hidden
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={title}
            initial={{ opacity: 0, scale: 0.95, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 16 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            className="panel-raised relative w-full max-w-md p-7"
          >
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-line text-brass lamplight">
              <ShieldCheck size={22} aria-hidden />
            </div>
            <h3 className="font-display text-2xl text-ivory">{title}</h3>
            <p className="mt-3 text-sm leading-relaxed text-muted">{body}</p>
            <a
              href={FAUCET}
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-flex items-center gap-1.5 text-xs text-brass hover:underline"
            >
              <ExternalLink size={13} aria-hidden /> Need test GEN? Open the faucet
            </a>
            <div className="mt-7 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={onCancel}
                disabled={busy}
                className="haptic ghost px-4 py-2.5 text-sm disabled:opacity-50"
              >
                Not yet
              </button>
              <button
                type="button"
                onClick={onConfirm}
                disabled={busy}
                className="haptic cta px-5 py-2.5 text-sm"
              >
                {busy ? 'Working...' : confirmLabel}
              </button>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
