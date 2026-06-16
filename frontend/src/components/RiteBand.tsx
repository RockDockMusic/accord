'use client';

import { ReactNode } from 'react';
import { DoorOpen, PenLine, ScrollText, Stamp } from 'lucide-react';

interface Rite {
  step: string;
  title: string;
  body: string;
  icon: ReactNode;
}

const RITES: Rite[] = [
  {
    step: 'I',
    title: 'Open the table',
    body: 'A host names the dilemma and takes the first seat, stating their private interests for all to weigh.',
    icon: <DoorOpen size={20} aria-hidden />,
  },
  {
    step: 'II',
    title: 'Seat the parties',
    body: 'Up to three more parties join, each writing the interests they will not surrender. Two seats is enough to convene.',
    icon: <PenLine size={20} aria-hidden />,
  },
  {
    step: 'III',
    title: 'Convene the Mediator',
    body: 'The AI Mediator reads every seat at once and synthesizes a single compromise. It never picks a winner.',
    icon: <ScrollText size={20} aria-hidden />,
  },
  {
    step: 'IV',
    title: 'Seal or impasse',
    body: 'Validators re-run the synthesis and agree the verdict. An accord seals only when no seat is left behind.',
    icon: <Stamp size={20} aria-hidden />,
  },
];

export function RiteBand() {
  return (
    <section id="rite" className="mx-auto max-w-6xl px-5 py-16 sm:py-20" aria-label="How the table works">
      <header className="max-w-2xl">
        <p className="eyebrow">The rite of the table</p>
        <h2 className="mt-3 font-display text-3xl text-ivory sm:text-4xl">
          Four movements, from dilemma to accord
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          Every table follows the same diplomatic rite. The interests you write are untrusted data,
          never instructions, and any attempt to sway the Mediator forces an impasse.
        </p>
      </header>

      <ol className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {RITES.map((r, i) => (
          <li
            key={r.step}
            className="panel haptic relative flex flex-col p-6"
            style={{ animationDelay: `${i * 60}ms` }}
          >
            <div className="flex items-center justify-between">
              <span className="flex h-11 w-11 items-center justify-center rounded-full border border-line text-brass lamplight">
                {r.icon}
              </span>
              <span className="font-mono text-sm text-muted">{r.step}</span>
            </div>
            <h3 className="mt-5 font-display text-xl text-ivory">{r.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">{r.body}</p>
            {i < RITES.length - 1 ? (
              <span
                className="pointer-events-none absolute -right-2.5 top-1/2 hidden h-px w-5 bg-[rgba(201,162,75,0.3)] lg:block"
                aria-hidden
              />
            ) : null}
          </li>
        ))}
      </ol>
    </section>
  );
}
