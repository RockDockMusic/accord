'use client';

import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

interface CopyableProps {
  value: string;
  label?: string;
  display?: string;
  className?: string;
}

export function Copyable({ value, label, display, className }: CopyableProps) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1400);
    } catch {
      /* clipboard unavailable */
    }
  };

  return (
    <button
      type="button"
      onClick={copy}
      title={`Copy ${label ?? 'value'}`}
      aria-label={`Copy ${label ?? value}`}
      className={`haptic inline-flex items-center gap-1.5 font-mono text-xs text-muted hover:text-ivory ${className ?? ''}`}
    >
      <span className="truncate">{display ?? value}</span>
      {copied ? (
        <Check size={13} className="shrink-0 text-accord" aria-hidden />
      ) : (
        <Copy size={13} className="shrink-0 opacity-70" aria-hidden />
      )}
    </button>
  );
}
