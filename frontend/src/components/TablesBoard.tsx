'use client';

import { PlusCircle, Users } from 'lucide-react';
import { Table } from '@/lib/contract';
import { STATUS_META, roleFor, ROLE_META } from '@/lib/format';
import { ChamberData } from '@/hooks/useContractData';
import { EmptyState } from './EmptyState';
import { ErrorState } from './ErrorState';
import { RadialTable } from './RadialTable';
import { TableBoardSkeleton } from './Skeleton';

interface TableTileProps {
  table: Table;
  wallet: string | null;
  selected: boolean;
  onSelect: (t: Table) => void;
}

function TableTile({ table, wallet, selected, onSelect }: TableTileProps) {
  const status = STATUS_META[table.status];
  const role = roleFor(wallet, table);
  const roleMeta = ROLE_META[role];
  return (
    <button
      type="button"
      onClick={() => onSelect(table)}
      aria-pressed={selected}
      className={`haptic panel group relative flex flex-col items-center p-6 text-center ${
        selected ? 'ring-1 ring-[var(--brass)]' : ''
      }`}
    >
      <span
        className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] uppercase tracking-[0.16em]"
        style={{ borderColor: 'var(--line)', color: status.color }}
      >
        <span className="h-1.5 w-1.5 rounded-full" style={{ background: status.color }} aria-hidden />
        {status.label}
      </span>
      <span className="absolute right-4 top-4 inline-flex items-center gap-1 text-[11px] text-muted">
        <Users size={12} aria-hidden />
        {table.seats.length}/{table.max_seats}
      </span>

      <div className="mt-6">
        <RadialTable table={table} size={188} showSatisfaction={table.status !== 'OPEN'} />
      </div>

      <h3 className="mt-3 line-clamp-1 font-display text-lg text-ivory">{table.topic}</h3>
      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted">{table.dilemma}</p>

      <span
        className="mt-4 inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.14em]"
        style={{ color: roleMeta.color }}
      >
        {roleMeta.label}
      </span>
    </button>
  );
}

export interface TablesBoardProps {
  data: ChamberData;
  wallet: string | null;
  selectedId: string | null;
  canFound: boolean;
  hasWallet: boolean;
  onSelect: (t: Table) => void;
  onFound: () => void;
}

export function TablesBoard({
  data,
  wallet,
  selectedId,
  canFound,
  hasWallet,
  onSelect,
  onFound,
}: TablesBoardProps) {
  const { tables, loading, error, diagnostic, refresh } = data;

  return (
    <section id="board" className="mx-auto max-w-6xl px-5 py-16 sm:py-20" aria-label="Open tables">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-xl">
          <p className="eyebrow">The chamber floor</p>
          <h2 className="mt-3 font-display text-3xl text-ivory sm:text-4xl">Tables in session</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            Each board shows its seated parties ringed around the table. Select one to enter the
            chamber, take an open seat, or convene the Mediator.
          </p>
        </div>
        <button type="button" onClick={onFound} className="haptic cta inline-flex items-center gap-2 px-4 py-2.5 text-sm">
          <PlusCircle size={16} aria-hidden />
          {hasWallet ? 'Found a table' : 'Connect to found'}
        </button>
      </header>

      <div className="mt-10">
        {loading && tables.length === 0 ? (
          <TableBoardSkeleton />
        ) : error && tables.length === 0 ? (
          <ErrorState message={error} diagnostic={diagnostic} onRetry={refresh} />
        ) : tables.length === 0 ? (
          <EmptyState
            title="No table has been set"
            body="The chamber is quiet. Found the first table, name a dilemma worth resolving, and seat your interests to open the floor."
            action={
              <button type="button" onClick={onFound} className="haptic cta inline-flex items-center gap-2 px-5 py-3 text-sm">
                <PlusCircle size={17} aria-hidden />
                {hasWallet ? 'Found the first table' : 'Connect to begin'}
              </button>
            }
          />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {tables.map((t) => (
              <TableTile
                key={t.id}
                table={t}
                wallet={wallet}
                selected={selectedId === t.id}
                onSelect={onSelect}
              />
            ))}
          </div>
        )}
      </div>
      {canFound ? null : null}
    </section>
  );
}
