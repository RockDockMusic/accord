'use client';

import { useEffect, useState } from 'react';
import { WalletState } from '@/hooks/useWallet';
import { Seal } from './Seal';
import { WalletControl } from './WalletControl';

export interface RailAnchor {
  id: string;
  label: string;
  ordinal: string;
}

export const ANCHORS: RailAnchor[] = [
  { id: 'table', label: 'The Table', ordinal: 'I' },
  { id: 'rite', label: 'The Rite', ordinal: 'II' },
  { id: 'board', label: 'Open Tables', ordinal: 'III' },
  { id: 'chamber', label: 'The Chamber', ordinal: 'IV' },
  { id: 'ledger', label: 'Accords', ordinal: 'V' },
];

function useActiveSection(): string {
  const [active, setActive] = useState<string>('table');
  useEffect(() => {
    const ids = ANCHORS.map((a) => a.id);
    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: '-30% 0px -55% 0px', threshold: [0.1, 0.4, 0.75] },
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) obs.observe(el);
    });
    return () => obs.disconnect();
  }, []);
  return active;
}

function NetworkBadge({ onChain }: { onChain: boolean }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-line px-2.5 py-1 text-[10px] uppercase tracking-[0.2em] text-muted">
      <span
        className="h-1.5 w-1.5 rounded-full"
        style={{ background: onChain ? 'var(--accord)' : 'var(--muted)' }}
        aria-hidden
      />
      Bradbury
    </span>
  );
}

function jump(id: string) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

export interface ChamberRailProps {
  wallet: WalletState;
}

// A right-anchored vertical chamber rail: seal at the head, section anchors down
// it, network badge + wallet control pinned at the foot. Collapses to a top
// strip below ~760px.
export function ChamberRail({ wallet }: ChamberRailProps) {
  const active = useActiveSection();

  return (
    <>
      {/* Wide: vertical rail pinned to the right edge */}
      <aside
        className="fixed right-0 top-0 z-40 hidden h-full flex-col items-stretch border-l border-line bg-[rgba(6,13,10,0.72)] backdrop-blur-md min-[760px]:flex"
        style={{ width: 'var(--rail-w)' }}
        aria-label="Chamber navigation"
      >
        <div className="flex flex-col items-center gap-2 border-b border-line px-2 py-5">
          <button
            type="button"
            onClick={() => jump('table')}
            aria-label="ACCORD, return to the table"
            className="haptic flex flex-col items-center gap-1.5"
          >
            <span className="lamplight float-slow flex h-12 w-12 items-center justify-center rounded-full border border-line">
              <Seal size={26} />
            </span>
            <span className="font-display text-[13px] tracking-[0.28em] text-ivory">ACCORD</span>
          </button>
        </div>

        <nav className="flex flex-1 flex-col items-stretch gap-1 px-2 py-6" aria-label="Sections">
          {ANCHORS.map((a) => {
            const on = active === a.id;
            return (
              <button
                key={a.id}
                type="button"
                onClick={() => jump(a.id)}
                aria-current={on ? 'true' : undefined}
                className="haptic group relative flex flex-col items-center rounded-xl px-1 py-3 text-center"
              >
                <span
                  className="font-mono text-[11px]"
                  style={{ color: on ? 'var(--brass)' : 'var(--muted)' }}
                >
                  {a.ordinal}
                </span>
                <span
                  className="mt-1 text-[10px] uppercase leading-tight tracking-[0.14em]"
                  style={{ color: on ? 'var(--ivory)' : 'var(--muted)' }}
                >
                  {a.label}
                </span>
                <span
                  className="mt-2 h-[2px] w-6 rounded-full transition-all"
                  style={{
                    background: on ? 'var(--brass)' : 'rgba(201,162,75,0.18)',
                    boxShadow: on ? '0 0 12px -2px var(--brass)' : 'none',
                  }}
                  aria-hidden
                />
              </button>
            );
          })}
        </nav>

        <div className="flex flex-col items-center gap-3 border-t border-line px-3 py-5">
          <NetworkBadge onChain={wallet.onChain} />
          <WalletControl wallet={wallet} align="up" />
        </div>
      </aside>

      {/* Narrow: top strip */}
      <header className="sticky top-0 z-40 flex items-center justify-between gap-2 border-b border-line bg-[rgba(6,13,10,0.82)] px-3 py-2.5 backdrop-blur-md min-[760px]:hidden">
        <button
          type="button"
          onClick={() => jump('table')}
          aria-label="ACCORD, return to the table"
          className="haptic flex items-center gap-2"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full border border-line lamplight">
            <Seal size={20} />
          </span>
          <span className="font-display text-lg tracking-[0.18em] text-ivory">ACCORD</span>
        </button>
        <div className="flex items-center gap-2">
          <span className="hidden min-[420px]:block">
            <NetworkBadge onChain={wallet.onChain} />
          </span>
          <div className="w-[160px]">
            <WalletControl wallet={wallet} align="down" />
          </div>
        </div>
      </header>
    </>
  );
}
