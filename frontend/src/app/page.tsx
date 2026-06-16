'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { convene, foundTable, joinTable, Table } from '@/lib/contract';
import { useChamberData, useTableData } from '@/hooks/useContractData';
import { useTransaction } from '@/hooks/useTransaction';
import { useWallet } from '@/hooks/useWallet';
import { AccordsLedger } from '@/components/AccordsLedger';
import { ChamberRail } from '@/components/ChamberRail';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { DataErrorBoundary } from '@/components/DataErrorBoundary';
import { FoundTableModal } from '@/components/FoundTableModal';
import { JoinSeatModal } from '@/components/JoinSeatModal';
import { NegotiationChamber } from '@/components/NegotiationChamber';
import { RiteBand } from '@/components/RiteBand';
import { RoundTableHero } from '@/components/RoundTableHero';
import { TablesBoard } from '@/components/TablesBoard';
import { ToastStack, useToasts } from '@/components/Toast';
import { TreatyFooter } from '@/components/TreatyFooter';

function scrollTo(id: string) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

export default function Page() {
  const wallet = useWallet();
  const toasts = useToasts();
  const chamber = useChamberData();
  const foundTx = useTransaction();

  const [selected, setSelected] = useState<Table | null>(null);
  const [foundOpen, setFoundOpen] = useState(false);
  const pendingNewest = useRef(false);

  const hasWallet = Boolean(wallet.address);
  const canFound = Boolean(wallet.address && wallet.onChain);

  const selectTable = useCallback((t: Table) => {
    setSelected(t);
    scrollTo('chamber');
  }, []);

  // After founding, auto-select the newest table once the list refreshes.
  useEffect(() => {
    if (pendingNewest.current && chamber.tables.length > 0) {
      pendingNewest.current = false;
      setSelected(chamber.tables[0]);
    }
  }, [chamber.tables]);

  const foundBusy =
    foundTx.state.phase === 'wallet' ||
    foundTx.state.phase === 'submitted' ||
    foundTx.state.phase === 'consensus';

  const handleFound = useCallback(
    (topic: string, dilemma: string, name: string, interests: string) => {
      if (!wallet.address) {
        toasts.push({ kind: 'error', title: 'Connect a wallet first' });
        return;
      }
      const id = toasts.push({
        kind: 'loading',
        title: 'Founding your table',
        message: 'Confirm the signature in your wallet.',
      });
      foundTx.run({
        account: wallet.address,
        send: (client) => foundTable(client, topic, dilemma, name, interests),
        onBusy: chamber.setBusy,
        onConfirmed: () => {
          toasts.update(id, {
            kind: 'success',
            title: 'Table founded',
            message: 'Your dilemma is on the chamber floor. Share it to seat more parties.',
            hash: foundTx.state.hash ?? undefined,
          });
          setFoundOpen(false);
          pendingNewest.current = true;
          wallet.refreshBalance();
          chamber.refresh();
        },
      });
    },
    [wallet, toasts, foundTx, chamber],
  );

  const lastFoundErr = useRef<string | null>(null);
  useEffect(() => {
    if (
      foundTx.state.phase === 'error' &&
      foundTx.state.error &&
      foundTx.state.error !== lastFoundErr.current
    ) {
      lastFoundErr.current = foundTx.state.error;
      toasts.push({
        kind: 'error',
        title: 'Founding failed',
        message: foundTx.state.error,
        onRetry: () => setFoundOpen(true),
      });
    }
    if (foundTx.state.phase !== 'error') lastFoundErr.current = null;
  }, [foundTx.state.phase, foundTx.state.error, toasts]);

  const onFoundClick = useCallback(() => {
    if (!hasWallet) {
      wallet.connect();
      return;
    }
    setFoundOpen(true);
  }, [hasWallet, wallet]);

  return (
    <div className="min-h-full pb-px min-[760px]:pr-[var(--rail-w)]">
      <ChamberRail wallet={wallet} />

      <main>
        <RoundTableHero stats={chamber.stats} canFound={canFound} hasWallet={hasWallet} onFound={onFoundClick} />

        <RiteBand />

        <DataErrorBoundary>
          <TablesBoard
            data={chamber}
            wallet={wallet.address}
            selectedId={selected?.id ?? null}
            canFound={canFound}
            hasWallet={hasWallet}
            onSelect={selectTable}
            onFound={onFoundClick}
          />
        </DataErrorBoundary>

        <DataErrorBoundary key={selected?.id ?? 'no-table'}>
          {selected ? (
            <ChamberPane
              seed={selected}
              wallet={wallet}
              toasts={toasts}
              refreshLobby={chamber.refresh}
              setLobbyBusy={chamber.setBusy}
            />
          ) : (
            <NegotiationChamber
              table={null}
              wallet={wallet.address}
              onChain={wallet.onChain}
              hasWallet={hasWallet}
              phase="idle"
              liveStatus=""
              draft={null}
              resolved={null}
              busy={false}
              onJoin={() => undefined}
              onConvene={() => undefined}
              onConnect={wallet.connect}
            />
          )}
        </DataErrorBoundary>

        <DataErrorBoundary>
          <AccordsLedger tables={chamber.tables} onSelect={selectTable} />
        </DataErrorBoundary>

        <TreatyFooter />
      </main>

      <FoundTableModal open={foundOpen} busy={foundBusy} onClose={() => setFoundOpen(false)} onSubmit={handleFound} />

      <ToastStack toasts={toasts.toasts} onDismiss={toasts.dismiss} />
    </div>
  );
}

// ---- chamber pane: owns the selected table data + join/convene lifecycle ---

interface ChamberPaneProps {
  seed: Table;
  wallet: ReturnType<typeof useWallet>;
  toasts: ReturnType<typeof useToasts>;
  refreshLobby: () => Promise<void>;
  setLobbyBusy: (busy: boolean) => void;
}

function ChamberPane({ seed, wallet, toasts, refreshLobby, setLobbyBusy }: ChamberPaneProps) {
  const data = useTableData(seed.id, seed);
  const joinTx = useTransaction();
  const conveneTx = useTransaction();

  const [joinOpen, setJoinOpen] = useState(false);
  const [conveneConfirm, setConveneConfirm] = useState(false);

  const table = data.table ?? seed;

  const joinBusy =
    joinTx.state.phase === 'wallet' || joinTx.state.phase === 'submitted' || joinTx.state.phase === 'consensus';
  const conveneBusy =
    conveneTx.state.phase === 'wallet' ||
    conveneTx.state.phase === 'submitted' ||
    conveneTx.state.phase === 'consensus';
  const busy = joinBusy || conveneBusy;

  const setBusy = useCallback(
    (b: boolean) => {
      setLobbyBusy(b);
      data.setBusy(b);
    },
    [setLobbyBusy, data],
  );

  const handleJoinSubmit = useCallback(
    (name: string, interests: string) => {
      if (!wallet.address) return;
      const id = toasts.push({ kind: 'loading', title: 'Taking your seat', message: 'Confirm the signature in your wallet.' });
      joinTx.run({
        account: wallet.address,
        send: (client) => joinTable(client, table.id, name, interests),
        onBusy: setBusy,
        onConfirmed: () => {
          toasts.update(id, {
            kind: 'success',
            title: 'Seated at the table',
            message: 'Your interests are now before the Mediator.',
            hash: joinTx.state.hash ?? undefined,
          });
          setJoinOpen(false);
          wallet.refreshBalance();
          data.refresh();
          refreshLobby();
        },
      });
    },
    [wallet, toasts, joinTx, table.id, setBusy, data, refreshLobby],
  );

  const runConvene = useCallback(() => {
    if (!wallet.address) return;
    setConveneConfirm(false);
    const id = toasts.push({
      kind: 'loading',
      title: 'Convening the Mediator',
      message: 'The synthesis runs under consensus. This can take a minute or two.',
    });
    conveneTx.run({
      account: wallet.address,
      send: (client) => convene(client, table.id),
      onBusy: setBusy,
      onConfirmed: () => {
        toasts.update(id, {
          kind: 'success',
          title: 'The table is sealed',
          message: 'The verdict and per-seat satisfaction are now on the record.',
          hash: conveneTx.state.hash ?? undefined,
        });
        wallet.refreshBalance();
        data.refresh();
        refreshLobby();
      },
    });
  }, [wallet, toasts, conveneTx, table.id, setBusy, data, refreshLobby]);

  // Surface join / convene errors as persistent toasts.
  const lastJoinErr = useRef<string | null>(null);
  useEffect(() => {
    if (joinTx.state.phase === 'error' && joinTx.state.error && joinTx.state.error !== lastJoinErr.current) {
      lastJoinErr.current = joinTx.state.error;
      toasts.push({ kind: 'error', title: 'Could not take the seat', message: joinTx.state.error });
    }
    if (joinTx.state.phase !== 'error') lastJoinErr.current = null;
  }, [joinTx.state.phase, joinTx.state.error, toasts]);

  const lastConveneErr = useRef<string | null>(null);
  useEffect(() => {
    if (
      conveneTx.state.phase === 'error' &&
      conveneTx.state.error &&
      conveneTx.state.error !== lastConveneErr.current
    ) {
      lastConveneErr.current = conveneTx.state.error;
      toasts.push({ kind: 'error', title: 'The mediation failed', message: conveneTx.state.error });
    }
    if (conveneTx.state.phase !== 'error') lastConveneErr.current = null;
  }, [conveneTx.state.phase, conveneTx.state.error, toasts]);

  const resolved =
    conveneTx.state.phase === 'confirmed' && table.status !== 'OPEN' ? table : null;

  return (
    <>
      <NegotiationChamber
        table={table}
        wallet={wallet.address}
        onChain={wallet.onChain}
        hasWallet={Boolean(wallet.address)}
        phase={conveneTx.state.phase}
        liveStatus={conveneTx.state.liveStatus}
        draft={conveneTx.state.draft}
        resolved={resolved}
        busy={busy}
        onJoin={() => setJoinOpen(true)}
        onConvene={() => setConveneConfirm(true)}
        onConnect={wallet.connect}
      />

      <JoinSeatModal open={joinOpen} busy={joinBusy} table={table} onClose={() => setJoinOpen(false)} onSubmit={handleJoinSubmit} />

      <ConfirmDialog
        open={conveneConfirm}
        title="Convene the Mediator?"
        body="This submits a transaction on Bradbury Testnet and runs the AI synthesis under validator consensus. Network fees apply. Continue?"
        confirmLabel="Convene now"
        busy={conveneBusy}
        onConfirm={runConvene}
        onCancel={() => setConveneConfirm(false)}
      />
    </>
  );
}
