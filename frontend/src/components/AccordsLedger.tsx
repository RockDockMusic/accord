'use client';

import { Gavel } from 'lucide-react';
import { Table } from '@/lib/contract';
import { verdictMeta } from '@/lib/format';
import { EmptyState } from './EmptyState';

function avgScore(t: Table): number {
  if (!t.satisfaction.length) return 0;
  return Math.round(t.satisfaction.reduce((a, s) => a + s.score, 0) / t.satisfaction.length);
}

export interface AccordsLedgerProps {
  tables: Table[];
  onSelect: (t: Table) => void;
}

export function AccordsLedger({ tables, onSelect }: AccordsLedgerProps) {
  const decided = tables.filter((t) => t.status !== 'OPEN');

  return (
    <section id="ledger" className="mx-auto max-w-6xl px-5 py-16 sm:py-20" aria-label="The accords ledger">
      <header className="max-w-2xl">
        <p className="eyebrow">The ledger</p>
        <h2 className="mt-3 font-display text-3xl text-ivory sm:text-4xl">Accords on the record</h2>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          Every convened table is entered here with its verdict and the average satisfaction across
          all seats, sealed permanently on chain.
        </p>
      </header>

      <div className="mt-10">
        {decided.length === 0 ? (
          <EmptyState
            title="The ledger is unwritten"
            body="No table has been convened yet. Once a Mediator synthesizes a compromise, its verdict is inscribed here for the record."
          />
        ) : (
          <div className="panel overflow-hidden">
            <div className="hidden grid-cols-[1.6fr_0.7fr_0.7fr_2fr] gap-4 border-b border-line px-6 py-3 text-[10px] uppercase tracking-[0.18em] text-muted sm:grid">
              <span>Table</span>
              <span>Verdict</span>
              <span className="text-right">Avg.</span>
              <span>Compromise</span>
            </div>
            <ul>
              {decided.map((t) => {
                const v = verdictMeta(t.verdict);
                const avg = avgScore(t);
                return (
                  <li key={t.id}>
                    <button
                      type="button"
                      onClick={() => onSelect(t)}
                      className="haptic grid w-full grid-cols-1 gap-2 border-b border-line px-6 py-4 text-left last:border-b-0 hover:bg-[rgba(236,230,214,0.03)] sm:grid-cols-[1.6fr_0.7fr_0.7fr_2fr] sm:items-center sm:gap-4"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-display text-base text-ivory">{t.topic}</p>
                        <p className="truncate text-[11px] text-muted">
                          {t.seats.length} {t.seats.length === 1 ? 'seat' : 'seats'} . {t.id}
                        </p>
                      </div>
                      <span
                        className="inline-flex w-fit items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px]"
                        style={{ borderColor: v.color, color: v.color }}
                      >
                        <Gavel size={12} aria-hidden />
                        {v.label}
                      </span>
                      <span className="font-mono text-sm text-brass sm:text-right">{avg}</span>
                      <p className="truncate text-xs leading-relaxed text-muted">{t.proposal}</p>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
