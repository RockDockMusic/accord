'use client';

import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Gavel, Loader2, PenTool, ScrollText, Users } from 'lucide-react';
import { LeaderDraft, Table, Verdict } from '@/lib/contract';
import { TxPhase } from '@/hooks/useTransaction';
import { satisfactionColor, verdictMeta } from '@/lib/format';
import { LamplightCanvas } from './LamplightCanvas';
import { RadialTable } from './RadialTable';

type StageState = 'pending' | 'active' | 'done';

interface StageRow {
  key: string;
  label: string;
  detail: string;
  icon: React.ReactNode;
  state: StageState;
}

function stagesFor(phase: TxPhase, liveStatus: string): StageRow[] {
  const s = liveStatus.toUpperCase();
  const drafting = ['PENDING', 'PROPOSING', ''].includes(s);
  const validating = ['COMMITTING', 'REVEALING'].includes(s);
  const done = phase === 'confirmed';

  const mark = (idx: number, activeWhen: boolean): StageState => {
    if (done) return 'done';
    const order = phase === 'wallet' ? 0 : phase === 'submitted' ? 1 : drafting ? 2 : validating ? 3 : 3;
    if (idx < order) return 'done';
    if (idx === order || activeWhen) return 'active';
    return 'pending';
  };

  return [
    {
      key: 'submit',
      label: 'Submission staged',
      detail: 'Your convene request is signed and entered into the chamber.',
      icon: <PenTool size={16} aria-hidden />,
      state: mark(0, phase === 'wallet'),
    },
    {
      key: 'draft',
      label: 'Mediator drafting',
      detail: 'The Mediator reads every seat and synthesizes one compromise.',
      icon: <ScrollText size={16} aria-hidden />,
      state: mark(2, drafting && phase === 'consensus'),
    },
    {
      key: 'validate',
      label: 'Validators re-running',
      detail: 'Each validator independently re-runs the synthesis to agree the verdict.',
      icon: <Users size={16} aria-hidden />,
      state: mark(3, validating),
    },
    {
      key: 'seal',
      label: 'Sealing under consensus',
      detail: 'The agreed verdict is written to the table and the accord is sealed.',
      icon: <Gavel size={16} aria-hidden />,
      state: done ? 'done' : 'pending',
    },
  ];
}

function StageItem({ row }: { row: StageRow }) {
  const color =
    row.state === 'done' ? 'var(--accord)' : row.state === 'active' ? 'var(--brass)' : 'var(--muted)';
  return (
    <li className="flex items-start gap-3">
      <span
        className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border"
        style={{ borderColor: color, color }}
      >
        {row.state === 'done' ? (
          <Check size={15} aria-hidden />
        ) : row.state === 'active' ? (
          <Loader2 size={15} className="animate-spin" aria-hidden />
        ) : (
          row.icon
        )}
      </span>
      <div className="min-w-0">
        <p className="text-sm font-semibold" style={{ color: row.state === 'pending' ? 'var(--muted)' : 'var(--ivory)' }}>
          {row.label}
        </p>
        <p className="mt-0.5 text-xs leading-relaxed text-muted">{row.detail}</p>
      </div>
    </li>
  );
}

export interface SynthesisTheaterProps {
  table: Table;
  phase: TxPhase;
  liveStatus: string;
  draft: LeaderDraft | null;
  // The refreshed table after the seal, carrying the final on-chain verdict.
  resolved: Table | null;
}

export function SynthesisTheater({ table, phase, liveStatus, draft, resolved }: SynthesisTheaterProps) {
  const stages = useMemo(() => stagesFor(phase, liveStatus), [phase, liveStatus]);
  const active = phase !== 'idle' && phase !== 'error';
  const done = phase === 'confirmed' && resolved !== null;

  // Once sealed, light each seat's satisfaction halo one after another.
  const [litUpTo, setLitUpTo] = useState(-1);
  useEffect(() => {
    if (!done || !resolved) {
      setLitUpTo(-1);
      return;
    }
    let i = -1;
    setLitUpTo(-1);
    const id = window.setInterval(() => {
      i += 1;
      setLitUpTo(i);
      if (i >= resolved.seats.length - 1) window.clearInterval(id);
    }, 520);
    return () => window.clearInterval(id);
  }, [done, resolved]);

  const finalTable = resolved ?? table;
  const verdict: Verdict = resolved?.verdict ?? '';
  const vmeta = verdictMeta(verdict);

  return (
    <div className="panel-raised relative isolate overflow-hidden p-6 sm:p-8" aria-live="polite">
      <LamplightCanvas intensity={active && !done ? 2 : 1} />
      <div className="relative z-10">
        <div className="flex items-center justify-between">
          <p className="eyebrow">The synthesis</p>
          {active ? (
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-brass">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--brass)] pulse-ring" aria-hidden />
              {done ? 'SEALED' : (liveStatus || 'PENDING')}
            </span>
          ) : null}
        </div>

        <h3 className="mt-2 font-display text-2xl text-ivory">
          {done ? 'The table has spoken' : 'Convening the Mediator'}
        </h3>

        <div className="mt-6 grid gap-7 lg:grid-cols-[1fr_1.1fr]">
          {/* the live table with seats lighting up */}
          <div className="flex flex-col items-center justify-center">
            <RadialTable
              table={finalTable}
              size={248}
              showSatisfaction={done}
              litUpTo={done ? litUpTo : -1}
            />
            {done ? (
              <div
                className="mt-4 inline-flex items-center gap-2 rounded-full border px-4 py-1.5"
                style={{ borderColor: vmeta.color, color: vmeta.color }}
              >
                <Gavel size={15} aria-hidden />
                <span className="font-display text-lg tracking-wide">{vmeta.label}</span>
              </div>
            ) : null}
          </div>

          {/* the staged rite + the peeked draft */}
          <div>
            <ol className="space-y-4">
              {stages.map((row) => (
                <StageItem key={row.key} row={row} />
              ))}
            </ol>

            <AnimatePresence>
              {draft && !done ? (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="mt-6 rounded-xl border border-[rgba(201,162,75,0.32)] bg-[rgba(201,162,75,0.06)] p-4"
                >
                  <p className="eyebrow" style={{ color: 'var(--brass)' }}>
                    Mediator draft, sealing under consensus
                  </p>
                  <div className="mt-2 flex items-center gap-2">
                    <span className="font-display text-lg" style={{ color: verdictMeta(draft.verdict).color }}>
                      {verdictMeta(draft.verdict).label}
                    </span>
                    {draft.satisfaction.length ? (
                      <span className="font-mono text-xs text-muted">
                        seats {draft.satisfaction.join(' / ')}
                      </span>
                    ) : null}
                  </div>
                  {draft.proposal ? (
                    <p className="mt-2 text-xs leading-relaxed text-ivory/90">{draft.proposal}</p>
                  ) : null}
                  <p className="mt-2 text-[11px] italic text-muted">
                    This is the leader&apos;s draft. Validators must agree before it is final.
                  </p>
                </motion.div>
              ) : null}
            </AnimatePresence>

            {done && resolved ? (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-6 rounded-xl border p-4"
                style={{ borderColor: vmeta.color + '55', background: 'rgba(236,230,214,0.03)' }}
              >
                <p className="eyebrow" style={{ color: vmeta.color }}>
                  The sealed compromise
                </p>
                <p className="mt-2 text-sm leading-relaxed text-ivory">{resolved.proposal}</p>
                <ul className="mt-4 space-y-2">
                  {resolved.satisfaction.map((s, i) => {
                    const seat = resolved.seats[i];
                    const lit = i <= litUpTo;
                    return (
                      <li key={i} className="flex items-center gap-3">
                        <span className="w-28 truncate text-xs text-muted">{seat?.name ?? `Seat ${i + 1}`}</span>
                        <span className="relative h-2 flex-1 overflow-hidden rounded-full bg-[rgba(236,230,214,0.08)]">
                          <motion.span
                            className="absolute inset-y-0 left-0 rounded-full"
                            initial={{ width: 0 }}
                            animate={{ width: lit ? `${Math.max(3, s.score)}%` : 0 }}
                            transition={{ type: 'spring', stiffness: 120, damping: 20 }}
                            style={{ background: satisfactionColor(s.score) }}
                          />
                        </span>
                        <span className="w-8 text-right font-mono text-xs" style={{ color: satisfactionColor(s.score) }}>
                          {lit ? s.score : 0}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </motion.div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
