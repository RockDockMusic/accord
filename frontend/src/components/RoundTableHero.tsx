'use client';

import { ArrowDownRight, PlusCircle } from 'lucide-react';
import { Stats } from '@/lib/contract';
import { formatFigure } from '@/lib/format';
import { LamplightCanvas } from './LamplightCanvas';

export interface RoundTableHeroProps {
  stats: Stats | null;
  canFound: boolean;
  hasWallet: boolean;
  onFound: () => void;
}

function HeroTable() {
  // A perspective round table with eight glowing seat-nodes drifting around it.
  const cx = 50;
  const cy = 52;
  const rx = 38;
  const ry = 21;
  const nodes = Array.from({ length: 8 });
  return (
    <svg viewBox="0 0 100 100" className="h-full w-full" role="img" aria-label="A round summit table ringed with seats">
      <defs>
        <radialGradient id="hero-board" cx="50%" cy="40%" r="64%">
          <stop offset="0%" stopColor="rgba(201,162,75,0.26)" />
          <stop offset="55%" stopColor="rgba(21,39,31,0.92)" />
          <stop offset="100%" stopColor="rgba(6,13,10,0.98)" />
        </radialGradient>
        <linearGradient id="hero-rim" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="rgba(201,162,75,0.65)" />
          <stop offset="100%" stopColor="rgba(201,162,75,0.2)" />
        </linearGradient>
      </defs>

      <ellipse cx={cx} cy={cy + 9} rx={rx + 8} ry={ry + 6} fill="rgba(0,0,0,0.4)" />
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="url(#hero-board)" stroke="url(#hero-rim)" strokeWidth="1" />
      <ellipse cx={cx} cy={cy} rx={rx - 9} ry={ry - 6} fill="none" stroke="rgba(201,162,75,0.2)" strokeWidth="0.5" />
      <ellipse cx={cx} cy={cy} rx={rx - 18} ry={ry - 11.5} fill="none" stroke="rgba(63,174,143,0.22)" strokeWidth="0.5" />

      {/* joining chord */}
      <circle cx={cx} cy={cy} r="3" fill="none" stroke="var(--accord)" strokeWidth="0.9" opacity="0.8" />

      {nodes.map((_, i) => {
        const angle = -Math.PI / 2 + (i * 2 * Math.PI) / nodes.length;
        const sx = cx + Math.cos(angle) * (rx + 7);
        const sy = cy + Math.sin(angle) * (ry + 7);
        const accent = i % 3 === 0;
        return (
          <g key={i}>
            <line
              x1={cx + Math.cos(angle) * rx * 0.6}
              y1={cy + Math.sin(angle) * ry * 0.6}
              x2={sx}
              y2={sy}
              stroke="rgba(201,162,75,0.18)"
              strokeWidth="0.4"
            />
            <circle cx={sx} cy={sy} r="3.4" fill="none" stroke={accent ? 'var(--accord)' : 'var(--brass)'} strokeWidth="0.7" opacity="0.6">
              <animate
                attributeName="opacity"
                values="0.25;0.8;0.25"
                dur={`${3 + (i % 4)}s`}
                repeatCount="indefinite"
              />
            </circle>
            <circle cx={sx} cy={sy} r="2" fill={accent ? 'var(--accord)' : 'var(--brass)'} />
          </g>
        );
      })}
    </svg>
  );
}

function Figure({ label, value }: { label: string; value: number | null }) {
  return (
    <div className="flex flex-col">
      <span className="font-mono text-2xl leading-none text-brass">
        {value === null ? '--' : formatFigure(value)}
      </span>
      <span className="mt-1.5 text-[10px] uppercase tracking-[0.22em] text-muted">{label}</span>
    </div>
  );
}

export function RoundTableHero({ stats, canFound, hasWallet, onFound }: RoundTableHeroProps) {
  return (
    <section
      id="table"
      className="relative isolate overflow-hidden"
      aria-label="The round table"
    >
      <LamplightCanvas intensity={1} />
      <div className="relative z-10 mx-auto grid max-w-6xl items-center gap-10 px-5 py-16 sm:py-24 lg:grid-cols-[1.05fr_0.95fr] lg:gap-6">
        {/* offset title block, anchored to the left and lower than centre */}
        <div className="order-2 lg:order-1 lg:pb-10 lg:pt-24">
          <p className="eyebrow">A round-table summit, settled on chain</p>
          <h1 className="mt-4 font-display text-5xl leading-[1.02] text-ivory sm:text-6xl lg:text-7xl">
            One compromise,
            <br />
            <span className="text-brass">for everyone</span>
            <br />
            at the table.
          </h1>
          <p className="mt-6 max-w-md text-[15px] leading-relaxed text-muted">
            Seat two to four parties on a shared dilemma. Each writes its private interests. An
            impartial AI Mediator then synthesizes a single accord across every seat at once, and
            the table is sealed or ruled an impasse under validator consensus.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button type="button" onClick={onFound} className="haptic cta inline-flex items-center gap-2 px-5 py-3 text-sm">
              <PlusCircle size={17} aria-hidden />
              {hasWallet ? 'Found a table' : 'Connect to convene'}
            </button>
            <a
              href="#board"
              className="haptic ghost inline-flex items-center gap-2 px-5 py-3 text-sm"
            >
              View open tables
              <ArrowDownRight size={16} aria-hidden />
            </a>
          </div>

          <div className="mt-10 flex items-center gap-9 border-t border-line pt-6">
            <Figure label="Tables convened" value={stats?.tables ?? null} />
            <Figure label="Accords sealed" value={stats?.accords ?? null} />
            <div className="flex flex-col">
              <span className="font-mono text-2xl leading-none text-accord">2-4</span>
              <span className="mt-1.5 text-[10px] uppercase tracking-[0.22em] text-muted">Seats per table</span>
            </div>
          </div>
          {!canFound && hasWallet ? (
            <p className="mt-4 text-xs text-impasse">Switch your wallet to Bradbury Testnet to found a table.</p>
          ) : null}
        </div>

        {/* the round table, offset to the right and floating */}
        <div className="order-1 flex items-center justify-center lg:order-2">
          <div className="float-slow aspect-square w-full max-w-[440px]">
            <HeroTable />
          </div>
        </div>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-24 bg-gradient-to-b from-transparent to-[var(--chamber)]" aria-hidden />
    </section>
  );
}
