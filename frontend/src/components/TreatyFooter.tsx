'use client';

import { ExternalLink } from 'lucide-react';
import { CONTRACT_ADDRESS, DEPLOY_TX, EXPLORER, FAUCET } from '@/lib/contract';
import { shortAddress } from '@/lib/format';
import { Copyable } from './Copyable';
import { Seal } from './Seal';

interface SignatureSlotProps {
  label: string;
  children: React.ReactNode;
}

// A ruled signature slot: the label is engraved at the left, the value is
// "signed" onto the ruled line at the right.
function SignatureSlot({ label, children }: SignatureSlotProps) {
  return (
    <div className="flex flex-col gap-2 py-4 sm:flex-row sm:items-end sm:justify-between sm:gap-6">
      <span className="shrink-0 text-[10px] uppercase tracking-[0.24em] text-muted">{label}</span>
      <span className="flex-1 border-b border-dashed border-line" aria-hidden />
      <span className="shrink-0 font-mono text-sm text-ivory">{children}</span>
    </div>
  );
}

const ZERO_ADDR: string = '0x0000000000000000000000000000000000000000';

export function TreatyFooter() {
  const deployed = CONTRACT_ADDRESS !== ZERO_ADDR;
  return (
    <footer id="footer" className="relative border-t border-line">
      <div className="mx-auto max-w-3xl px-5 py-16 text-center">
        <div className="flex flex-col items-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full border border-line lamplight">
            <Seal size={28} />
          </span>
          <h2 className="mt-4 font-display text-3xl tracking-[0.12em] text-ivory">ACCORD</h2>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">
            Signed and witnessed on the GenLayer Bradbury Testnet. Let the record show the terms
            below.
          </p>
        </div>

        <div className="mt-10 text-left">
          <SignatureSlot label="Contract">
            {deployed ? (
              <Copyable
                value={CONTRACT_ADDRESS}
                display={shortAddress(CONTRACT_ADDRESS, 6)}
                label="contract address"
              />
            ) : (
              <span className="text-muted">awaiting deployment</span>
            )}
          </SignatureSlot>

          <SignatureSlot label="Deploy tx">
            {deployed && DEPLOY_TX !== `0x${'0'.repeat(64)}` ? (
              <Copyable value={DEPLOY_TX} display={shortAddress(DEPLOY_TX, 6)} label="deploy transaction" />
            ) : (
              <span className="text-muted">awaiting deployment</span>
            )}
          </SignatureSlot>

          <SignatureSlot label="Network">
            <span className="text-accord">Bradbury Testnet . 4221</span>
          </SignatureSlot>

          <SignatureSlot label="Faucet">
            <a href={FAUCET} target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-1 text-brass hover:underline">
              Draw test GEN <ExternalLink size={12} aria-hidden />
            </a>
          </SignatureSlot>

          <SignatureSlot label="Explorer">
            <a
              href={deployed ? `${EXPLORER}/address/${CONTRACT_ADDRESS}` : EXPLORER}
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex items-center gap-1 text-brass hover:underline"
            >
              Inspect the chamber <ExternalLink size={12} aria-hidden />
            </a>
          </SignatureSlot>
        </div>

        <p className="mt-10 text-[11px] leading-relaxed text-muted">
          ACCORD is an experiment in on-chain mediation. The Mediator synthesizes, it does not
          advise. Nothing here is professional, legal, or financial counsel.
        </p>
      </div>
    </footer>
  );
}
