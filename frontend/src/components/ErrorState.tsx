'use client';

import { AlertTriangle, ExternalLink, RotateCw } from 'lucide-react';
import { CONTRACT_ADDRESS, EXPLORER } from '@/lib/contract';

interface ErrorStateProps {
  message: string;
  diagnostic?: boolean;
  onRetry?: () => void;
}

export function ErrorState({ message, diagnostic, onRetry }: ErrorStateProps) {
  return (
    <div className="panel mesh-wash flex flex-col items-center px-6 py-14 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-impasse/40 text-impasse">
        <AlertTriangle size={24} aria-hidden />
      </div>
      <h3 className="font-display text-xl text-ivory">The chamber doors are stuck</h3>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">{message}</p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        {onRetry ? (
          <button type="button" onClick={onRetry} className="haptic ghost inline-flex items-center gap-2 px-4 py-2 text-sm">
            <RotateCw size={15} aria-hidden /> Retry
          </button>
        ) : null}
        {diagnostic ? (
          <a
            href={`${EXPLORER}/address/${CONTRACT_ADDRESS}`}
            target="_blank"
            rel="noreferrer"
            className="haptic ghost inline-flex items-center gap-2 px-4 py-2 text-sm"
          >
            <ExternalLink size={15} aria-hidden /> Inspect on explorer
          </a>
        ) : null}
      </div>
    </div>
  );
}
