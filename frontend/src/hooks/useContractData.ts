'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { fetchTable, fetchTables, fetchStats, Stats, Table } from '@/lib/contract';

const POLL_MS = 90_000;

interface Classified {
  message: string;
  diagnostic: boolean;
}

function classifyError(e: unknown): Classified {
  const msg = String(e);
  if (/contract not found|execution reverted|no contract/i.test(msg)) {
    return {
      message: 'No contract exists at the configured address on Bradbury yet.',
      diagnostic: true,
    };
  }
  if (/rate limit|429|too many/i.test(msg)) {
    return { message: 'The network is rate limiting reads. Retrying shortly.', diagnostic: false };
  }
  return {
    message: 'The chamber is unreachable. Check your connection and retry.',
    diagnostic: false,
  };
}

function deriveStats(tables: Table[], chainStats: Stats | null): Stats {
  // Prefer the chain stats, but derive a client-side fallback so the rail and
  // ledger stay coherent even before the stats view returns.
  const accords = tables.filter((t) => t.status === 'SEALED').length;
  return {
    tables: chainStats?.tables ?? tables.length,
    accords: chainStats?.accords ?? accords,
  };
}

export interface ChamberData {
  tables: Table[];
  stats: Stats | null;
  loading: boolean;
  error: string | null;
  diagnostic: boolean;
  refresh: () => Promise<void>;
  setBusy: (busy: boolean) => void;
}

export function useChamberData(): ChamberData {
  const [tables, setTables] = useState<Table[]>([]);
  const [chainStats, setChainStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [diagnostic, setDiagnostic] = useState(false);

  const alive = useRef(true);
  const busy = useRef(false);

  const load = useCallback(async () => {
    try {
      const [ts, st] = await Promise.all([fetchTables(0), fetchStats()]);
      if (!alive.current) return;
      setTables(ts);
      setChainStats(st);
      setError(null);
      setDiagnostic(false);
    } catch (e) {
      if (!alive.current) return;
      const c = classifyError(e);
      setError(c.message);
      setDiagnostic(c.diagnostic);
    } finally {
      if (alive.current) setLoading(false);
    }
  }, []);

  const refresh = useCallback(async () => {
    await load();
  }, [load]);

  const setBusy = useCallback((b: boolean) => {
    busy.current = b;
  }, []);

  useEffect(() => {
    alive.current = true;
    load();
    const id = setInterval(() => {
      if (busy.current) return; // pause polling entirely while a tx is in flight
      load();
    }, POLL_MS);
    return () => {
      alive.current = false;
      clearInterval(id);
    };
  }, [load]);

  const stats = useMemo(() => deriveStats(tables, chainStats), [tables, chainStats]);

  return { tables, stats, loading, error, diagnostic, refresh, setBusy };
}

// ---- single table detail -------------------------------------------------

export interface TableData {
  table: Table | null;
  loading: boolean;
  error: string | null;
  diagnostic: boolean;
  refresh: () => Promise<void>;
  setBusy: (busy: boolean) => void;
}

export function useTableData(id: string | null, seed?: Table | null): TableData {
  const [table, setTable] = useState<Table | null>(seed ?? null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [diagnostic, setDiagnostic] = useState(false);

  const alive = useRef(true);
  const busy = useRef(false);

  const load = useCallback(async () => {
    if (!id) return;
    try {
      const t = await fetchTable(id);
      if (!alive.current) return;
      setTable(t);
      setError(null);
      setDiagnostic(false);
    } catch (e) {
      if (!alive.current) return;
      const c = classifyError(e);
      setError(c.message);
      setDiagnostic(c.diagnostic);
    } finally {
      if (alive.current) setLoading(false);
    }
  }, [id]);

  const refresh = useCallback(async () => {
    await load();
  }, [load]);

  const setBusy = useCallback((b: boolean) => {
    busy.current = b;
  }, []);

  useEffect(() => {
    alive.current = true;
    setLoading(true);
    load();
    const intervalId = setInterval(() => {
      if (busy.current) return;
      load();
    }, POLL_MS);
    return () => {
      alive.current = false;
      clearInterval(intervalId);
    };
  }, [load]);

  return { table, loading, error, diagnostic, refresh, setBusy };
}
