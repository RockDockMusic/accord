'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { ChevronDown, ExternalLink, LogOut, Wallet } from 'lucide-react';
import { WalletState } from '@/hooks/useWallet';
import { EXPLORER, FAUCET } from '@/lib/contract';
import { shortAddress } from '@/lib/format';
import { Copyable } from './Copyable';

export interface WalletControlProps {
  wallet: WalletState;
  // The rail foot is narrow; compact keeps the trigger to an icon + short hex.
  align?: 'up' | 'down';
}

export function WalletControl({ wallet, align = 'up' }: WalletControlProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  if (!wallet.address) {
    return (
      <button
        type="button"
        onClick={wallet.connect}
        disabled={wallet.connecting}
        className="haptic inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[rgba(201,162,75,0.45)] bg-[rgba(201,162,75,0.1)] px-3 text-sm font-semibold text-brass hover:bg-[rgba(201,162,75,0.18)] disabled:opacity-60"
      >
        <Wallet size={16} aria-hidden />
        <span className="truncate">{wallet.connecting ? 'Connecting' : 'Connect'}</span>
      </button>
    );
  }

  const panelPos = align === 'up' ? 'bottom-full mb-2' : 'top-full mt-2';

  return (
    <div className="relative w-full" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="haptic inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-line bg-[rgba(236,230,214,0.04)] px-3 text-sm text-ivory hover:border-[rgba(201,162,75,0.5)]"
      >
        <span
          className="h-2 w-2 shrink-0 rounded-full"
          style={{ background: wallet.onChain ? 'var(--accord)' : 'var(--impasse)' }}
          aria-hidden
        />
        <span className="truncate font-mono">{shortAddress(wallet.address)}</span>
        <ChevronDown size={14} aria-hidden className={open ? 'rotate-180 transition' : 'transition'} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            initial={{ opacity: 0, y: align === 'up' ? 8 : -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: align === 'up' ? 8 : -8, scale: 0.97 }}
            transition={{ duration: 0.16 }}
            className={`panel-raised absolute right-0 z-[90] w-72 p-4 ${panelPos}`}
          >
            <p className="eyebrow">Seated as</p>
            <div className="mt-1.5">
              <Copyable value={wallet.address} display={wallet.address} label="your address" />
            </div>

            <div className="mt-3 flex items-center justify-between border-t border-line pt-3">
              <span className="text-xs text-muted">Balance</span>
              <span className="font-mono text-sm text-brass">{wallet.balance ?? '0'} GEN</span>
            </div>

            <div className="mt-2 flex items-center justify-between">
              <span className="text-xs text-muted">Network</span>
              <span
                className="text-xs"
                style={{ color: wallet.onChain ? 'var(--accord)' : 'var(--impasse)' }}
              >
                {wallet.onChain ? 'Bradbury Testnet' : 'Wrong network'}
              </span>
            </div>

            <a
              href={FAUCET}
              target="_blank"
              rel="noreferrer noopener"
              className="mt-3 inline-flex items-center gap-1.5 text-xs text-brass hover:underline"
            >
              Draw test GEN from the faucet
              <ExternalLink size={11} aria-hidden />
            </a>

            <a
              href={`${EXPLORER}/address/${wallet.address}`}
              target="_blank"
              rel="noreferrer noopener"
              className="mt-1.5 flex items-center gap-1.5 text-xs text-muted hover:text-ivory"
            >
              View on explorer
              <ExternalLink size={11} aria-hidden />
            </a>

            <button
              type="button"
              onClick={() => {
                wallet.disconnect();
                setOpen(false);
              }}
              className="haptic mt-4 inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-xl border border-line text-sm text-muted hover:border-[rgba(217,106,90,0.5)] hover:text-impasse"
            >
              <LogOut size={15} aria-hidden />
              Leave the table
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
