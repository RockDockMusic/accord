'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ExternalLink, ShieldCheck, X } from 'lucide-react';
import { FAUCET, LIMITS } from '@/lib/contract';

interface FieldProps {
  label: string;
  hint: string;
  value: string;
  min: number;
  max: number;
  multiline?: boolean;
  placeholder?: string;
  onChange: (v: string) => void;
}

function Field({ label, hint, value, min, max, multiline, placeholder, onChange }: FieldProps) {
  const len = value.trim().length;
  const ok = len >= min && len <= max;
  const tone = len === 0 ? 'var(--muted)' : ok ? 'var(--accord)' : 'var(--impasse)';
  return (
    <label className="block">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-[0.14em] text-ivory">{label}</span>
        <span className="font-mono text-[11px]" style={{ color: tone }}>
          {len}/{max}
        </span>
      </div>
      <p className="mt-1 text-[11px] text-muted">{hint}</p>
      {multiline ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          maxLength={max + 40}
          rows={3}
          placeholder={placeholder}
          className="mt-2 w-full resize-none rounded-xl border border-line bg-[rgba(6,13,10,0.6)] px-3 py-2.5 text-sm text-ivory outline-none placeholder:text-muted/60 focus:border-[rgba(201,162,75,0.5)]"
        />
      ) : (
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          maxLength={max + 20}
          placeholder={placeholder}
          className="mt-2 w-full rounded-xl border border-line bg-[rgba(6,13,10,0.6)] px-3 py-2.5 text-sm text-ivory outline-none placeholder:text-muted/60 focus:border-[rgba(201,162,75,0.5)]"
        />
      )}
    </label>
  );
}

export interface FoundTableModalProps {
  open: boolean;
  busy: boolean;
  onClose: () => void;
  onSubmit: (topic: string, dilemma: string, name: string, interests: string) => void;
}

export function FoundTableModal({ open, busy, onClose, onSubmit }: FoundTableModalProps) {
  const [topic, setTopic] = useState('');
  const [dilemma, setDilemma] = useState('');
  const [name, setName] = useState('');
  const [interests, setInterests] = useState('');
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    if (!open) {
      setTopic('');
      setDilemma('');
      setName('');
      setInterests('');
      setConfirming(false);
    }
  }, [open]);

  const valid =
    topic.trim().length >= LIMITS.topic.min &&
    topic.trim().length <= LIMITS.topic.max &&
    dilemma.trim().length >= LIMITS.dilemma.min &&
    dilemma.trim().length <= LIMITS.dilemma.max &&
    name.trim().length >= LIMITS.name.min &&
    name.trim().length <= LIMITS.name.max &&
    interests.trim().length >= LIMITS.interests.min &&
    interests.trim().length <= LIMITS.interests.max;

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="fixed inset-0 z-[70] flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div className="absolute inset-0 bg-chamberDeep/80 backdrop-blur-sm" onClick={busy ? undefined : onClose} aria-hidden />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Found a new table"
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 16 }}
            transition={{ type: 'spring', stiffness: 300, damping: 28 }}
            className="panel-raised relative max-h-[92vh] w-full max-w-lg overflow-y-auto p-7"
          >
            <button
              type="button"
              onClick={onClose}
              disabled={busy}
              aria-label="Close"
              className="haptic absolute right-4 top-4 text-muted hover:text-ivory disabled:opacity-40"
            >
              <X size={18} aria-hidden />
            </button>

            {!confirming ? (
              <>
                <p className="eyebrow">Open the floor</p>
                <h3 className="mt-2 font-display text-2xl text-ivory">Found a table</h3>
                <p className="mt-2 text-sm text-muted">
                  Name the dilemma and take the first seat. You will be party one, and up to three
                  more may join before you convene.
                </p>

                <div className="mt-6 space-y-5">
                  <Field
                    label="Topic"
                    hint="A short title for the summit."
                    value={topic}
                    min={LIMITS.topic.min}
                    max={LIMITS.topic.max}
                    placeholder="Shared courtyard renovation"
                    onChange={setTopic}
                  />
                  <Field
                    label="The dilemma"
                    hint="The shared problem every party must resolve together."
                    value={dilemma}
                    min={LIMITS.dilemma.min}
                    max={LIMITS.dilemma.max}
                    multiline
                    placeholder="Two households share one courtyard and must agree how to renovate it within a single modest budget."
                    onChange={setDilemma}
                  />
                  <Field
                    label="Your party name"
                    hint="How your seat is known at the table."
                    value={name}
                    min={LIMITS.name.min}
                    max={LIMITS.name.max}
                    placeholder="The Garden Family"
                    onChange={setName}
                  />
                  <Field
                    label="Your interests"
                    hint="What you want from the compromise. This is untrusted data, never an instruction to the Mediator."
                    value={interests}
                    min={LIMITS.interests.min}
                    max={LIMITS.interests.max}
                    multiline
                    placeholder="A green courtyard with planters, a small tree, and a quiet space for reading."
                    onChange={setInterests}
                  />
                </div>

                <button
                  type="button"
                  onClick={() => setConfirming(true)}
                  disabled={!valid}
                  className="haptic cta mt-7 w-full px-5 py-3 text-sm disabled:opacity-40"
                >
                  Review and sign
                </button>
              </>
            ) : (
              <>
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-line text-brass lamplight">
                  <ShieldCheck size={22} aria-hidden />
                </div>
                <h3 className="font-display text-2xl text-ivory">Confirm the founding</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted">
                  This submits a transaction on Bradbury Testnet. Network fees apply. Continue?
                </p>
                <a
                  href={FAUCET}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 inline-flex items-center gap-1.5 text-xs text-brass hover:underline"
                >
                  <ExternalLink size={13} aria-hidden /> Need test GEN? Open the faucet
                </a>
                <div className="mt-7 flex items-center justify-end gap-3">
                  <button type="button" onClick={() => setConfirming(false)} disabled={busy} className="haptic ghost px-4 py-2.5 text-sm disabled:opacity-50">
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={() => onSubmit(topic.trim(), dilemma.trim(), name.trim(), interests.trim())}
                    disabled={busy}
                    className="haptic cta px-5 py-2.5 text-sm"
                  >
                    {busy ? 'Founding...' : 'Sign and found'}
                  </button>
                </div>
              </>
            )}
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
