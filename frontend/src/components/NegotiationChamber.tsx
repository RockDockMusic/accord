'use client';

import { Crown, Gavel, MessageSquareQuote, UserPlus } from 'lucide-react';
import { Table } from '@/lib/contract';
import { TxPhase } from '@/hooks/useTransaction';
import { LeaderDraft } from '@/lib/contract';
import {
  ROLE_META,
  Role,
  STATUS_META,
  roleFor,
  sameAddress,
  satisfactionColor,
  shortAddress,
  verdictMeta,
} from '@/lib/format';
import { Copyable } from './Copyable';
import { EmptyState } from './EmptyState';
import { SynthesisTheater } from './SynthesisTheater';

interface SeatCardProps {
  table: Table;
  index: number;
  wallet: string | null;
}

function SeatCard({ table, index, wallet }: SeatCardProps) {
  const seat = table.seats[index];
  const decided = table.status !== 'OPEN';
  const isHost = sameAddress(seat.party_hex, table.host_hex);
  const isYou = sameAddress(seat.party_hex, wallet);
  const sat = table.satisfaction.find((s) => sameAddress(s.party_hex, seat.party_hex));
  const score = sat?.score ?? null;
  return (
    <div className="panel p-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-full border border-line font-mono text-[11px] text-brass">
            {index + 1}
          </span>
          <span className="font-display text-base text-ivory">{seat.name}</span>
          {isHost ? (
            <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.14em] text-brass">
              <Crown size={11} aria-hidden /> Host
            </span>
          ) : null}
          {isYou ? <span className="text-[10px] uppercase tracking-[0.14em] text-accord">You</span> : null}
        </div>
        {decided && score !== null ? (
          <span className="font-mono text-sm" style={{ color: satisfactionColor(score) }}>
            {score}
          </span>
        ) : null}
      </div>
      <p className="mt-2 text-xs leading-relaxed text-muted">
        <span className="text-muted/70">Interests: </span>
        {seat.interests}
      </p>
      <div className="mt-2">
        <Copyable value={seat.party_hex} display={shortAddress(seat.party_hex, 5)} label="party address" />
      </div>
    </div>
  );
}

export interface NegotiationChamberProps {
  table: Table | null;
  wallet: string | null;
  onChain: boolean;
  hasWallet: boolean;
  // convene transaction surface
  phase: TxPhase;
  liveStatus: string;
  draft: LeaderDraft | null;
  resolved: Table | null;
  busy: boolean;
  onJoin: (t: Table) => void;
  onConvene: (t: Table) => void;
  onConnect: () => void;
}

export function NegotiationChamber({
  table,
  wallet,
  onChain,
  hasWallet,
  phase,
  liveStatus,
  draft,
  resolved,
  busy,
  onJoin,
  onConvene,
  onConnect,
}: NegotiationChamberProps) {
  return (
    <section id="chamber" className="mx-auto max-w-6xl px-5 py-16 sm:py-20" aria-label="The negotiation chamber">
      <header className="max-w-2xl">
        <p className="eyebrow">The negotiation chamber</p>
        <h2 className="mt-3 font-display text-3xl text-ivory sm:text-4xl">Where the accord is forged</h2>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          Step inside a table to read every seat, watch the Mediator synthesize, and seal the
          compromise under consensus.
        </p>
      </header>

      <div className="mt-10">
        {!table ? (
          <EmptyState
            title="No table is in the chamber"
            body="Select a table from the floor above to enter the chamber, or found a new one to set the first dilemma before the Mediator."
          />
        ) : (
          <ChamberDetail
            table={table}
            wallet={wallet}
            onChain={onChain}
            hasWallet={hasWallet}
            phase={phase}
            liveStatus={liveStatus}
            draft={draft}
            resolved={resolved}
            busy={busy}
            onJoin={onJoin}
            onConvene={onConvene}
            onConnect={onConnect}
          />
        )}
      </div>
    </section>
  );
}

function ChamberDetail({
  table,
  wallet,
  onChain,
  hasWallet,
  phase,
  liveStatus,
  draft,
  resolved,
  busy,
  onJoin,
  onConvene,
  onConnect,
}: Omit<NegotiationChamberProps, 'table'> & { table: Table }) {
  const status = STATUS_META[table.status];
  const role: Role = roleFor(wallet, table);
  const open = table.status === 'OPEN';
  const decided = table.status !== 'OPEN';
  const txActive = phase !== 'idle' && phase !== 'error';
  const justResolved = phase === 'confirmed' && resolved !== null && resolved.id === table.id;
  const showTheater = txActive || justResolved;

  const canJoin = open && role === 'GUEST' && table.seats.length < table.max_seats;
  const seated = role === 'HOST' || role === 'SEATED';
  const canConvene = open && seated && table.seats.length >= 2;
  const vmeta = verdictMeta(table.verdict);

  return (
    <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
      {/* left: the dossier */}
      <div className="panel mesh-wash p-6">
        <div className="flex items-center justify-between gap-3">
          <span
            className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] uppercase tracking-[0.16em]"
            style={{ borderColor: 'var(--line)', color: status.color }}
          >
            <span className="h-1.5 w-1.5 rounded-full" style={{ background: status.color }} aria-hidden />
            {status.label}
          </span>
          <Copyable value={table.id} display={table.id} label="table id" />
        </div>

        <h3 className="mt-4 font-display text-2xl text-ivory">{table.topic}</h3>
        <p className="mt-2 text-sm leading-relaxed text-muted">{table.dilemma}</p>

        <div className="mt-5 flex items-center justify-between">
          <p className="eyebrow">
            The {table.seats.length} seated {table.seats.length === 1 ? 'party' : 'parties'}
          </p>
          <span className="text-[11px] text-muted">{table.seats.length}/{table.max_seats} seats</span>
        </div>
        <div className="mt-3 space-y-3">
          {table.seats.map((_, i) => (
            <SeatCard key={i} table={table} index={i} wallet={wallet} />
          ))}
          {Array.from({ length: Math.max(0, table.max_seats - table.seats.length) }).map((_, i) => (
            <div key={`empty-${i}`} className="rounded-xl border border-dashed border-line px-4 py-3 text-xs text-muted">
              Open seat, awaiting a party
            </div>
          ))}
        </div>

        {/* actions */}
        <div className="mt-6 border-t border-line pt-5">
          {!hasWallet ? (
            <button type="button" onClick={onConnect} className="haptic cta w-full px-4 py-3 text-sm">
              Connect a wallet to take part
            </button>
          ) : !onChain ? (
            <p className="text-xs text-impasse">Switch your wallet to Bradbury Testnet to act at this table.</p>
          ) : open ? (
            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => onJoin(table)}
                disabled={!canJoin || busy}
                className="haptic ghost inline-flex flex-1 items-center justify-center gap-2 px-4 py-3 text-sm disabled:opacity-40"
              >
                <UserPlus size={16} aria-hidden />
                {role === 'SEATED' || role === 'HOST' ? 'You hold a seat' : table.seats.length >= table.max_seats ? 'Table is full' : 'Take a seat'}
              </button>
              <button
                type="button"
                onClick={() => onConvene(table)}
                disabled={!canConvene || busy}
                className="haptic cta inline-flex flex-1 items-center justify-center gap-2 px-4 py-3 text-sm disabled:opacity-40"
              >
                <Gavel size={16} aria-hidden />
                {table.seats.length < 2 ? 'Needs two seats' : seated ? 'Convene the Mediator' : 'Only a seated party may convene'}
              </button>
            </div>
          ) : (
            <div className="inline-flex items-center gap-2 rounded-full border px-4 py-1.5" style={{ borderColor: vmeta.color, color: vmeta.color }}>
              <Gavel size={15} aria-hidden />
              <span className="font-display text-lg">{vmeta.label} reached</span>
            </div>
          )}
        </div>
      </div>

      {/* right: the stage */}
      <div>
        {showTheater ? (
          <SynthesisTheater
            table={table}
            phase={phase}
            liveStatus={liveStatus}
            draft={draft}
            resolved={justResolved ? resolved : null}
          />
        ) : decided ? (
          <div className="panel-raised p-6 sm:p-8">
            <div className="flex items-center justify-between">
              <p className="eyebrow" style={{ color: vmeta.color }}>The sealed compromise</p>
              <span className="inline-flex items-center gap-2 rounded-full border px-3 py-1" style={{ borderColor: vmeta.color, color: vmeta.color }}>
                <Gavel size={14} aria-hidden />
                <span className="font-display">{vmeta.label}</span>
              </span>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-ivory">{table.proposal}</p>
            <ul className="mt-6 space-y-3">
              {table.satisfaction.map((s, i) => {
                const seat = table.seats[i];
                return (
                  <li key={i} className="flex items-center gap-3">
                    <span className="w-32 truncate text-xs text-muted">{seat?.name ?? `Seat ${i + 1}`}</span>
                    <span className="relative h-2 flex-1 overflow-hidden rounded-full bg-[rgba(236,230,214,0.08)]">
                      <span
                        className="absolute inset-y-0 left-0 rounded-full"
                        style={{ width: `${Math.max(3, s.score)}%`, background: satisfactionColor(s.score) }}
                      />
                    </span>
                    <span className="w-8 text-right font-mono text-xs" style={{ color: satisfactionColor(s.score) }}>
                      {s.score}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        ) : (
          <div className="panel mesh-wash flex h-full flex-col items-center justify-center p-8 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-full border border-line text-brass lamplight">
              <MessageSquareQuote size={24} aria-hidden />
            </span>
            <h3 className="mt-5 font-display text-2xl text-ivory">The table awaits a synthesis</h3>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted">
              {table.seats.length < 2
                ? 'One more party must seat their interests before the Mediator can convene. Share this table to fill a seat.'
                : 'Two or more parties are seated. A seated party may now convene the Mediator to synthesize a single compromise across every seat.'}
            </p>
            {role === 'GUEST' && open && table.seats.length < table.max_seats ? (
              <button type="button" onClick={() => onJoin(table)} disabled={busy} className="haptic cta mt-6 inline-flex items-center gap-2 px-5 py-3 text-sm disabled:opacity-40">
                <UserPlus size={16} aria-hidden /> Take a seat
              </button>
            ) : canConvene ? (
              <button type="button" onClick={() => onConvene(table)} disabled={busy} className="haptic cta mt-6 inline-flex items-center gap-2 px-5 py-3 text-sm disabled:opacity-40">
                <Gavel size={16} aria-hidden /> Convene the Mediator
              </button>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
}
