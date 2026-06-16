import { createClient } from 'genlayer-js';
import { testnetBradbury } from 'genlayer-js/chains';

// Live ACCORD contract on GenLayer Bradbury Testnet.
// The parent process wires the real address and deploy tx after deployment.
export const CONTRACT_ADDRESS =
  '0x3b81ad2FD0E06Ae92F1b1870A42bB179daaAB138' as const;
export const DEPLOY_TX =
  '0x4efbee6867864f2a8bde2d28625efcdcb9fea515f3e987148cc2096f9b65c04f' as const;
export const EXPLORER = 'https://explorer-bradbury.genlayer.com';
export const FAUCET = 'https://testnet-faucet.genlayer.foundation/';

export const readClient = createClient({ chain: testnetBradbury });

export const makeWalletClient = (account: `0x${string}`) =>
  createClient({ chain: testnetBradbury, account });

export type WalletClient = ReturnType<typeof makeWalletClient>;

const ADDRESS = CONTRACT_ADDRESS as `0x${string}`;

// ---- char limits mirrored from the contract -----------------------------

export const LIMITS = {
  topic: { min: 3, max: 80 },
  dilemma: { min: 10, max: 400 },
  name: { min: 1, max: 40 },
  interests: { min: 10, max: 300 },
} as const;

export const MAX_SEATS = 4;
export const ACCORD_FLOOR = 50;

// ---- shapes returned by the contract views -------------------------------

export type Verdict = 'ACCORD' | 'IMPASSE' | '';
export type Status = 'OPEN' | 'SEALED' | 'IMPASSE';

export interface Seat {
  party_hex: string;
  name: string;
  interests: string;
}

export interface Satisfaction {
  party_hex: string;
  score: number;
}

export interface Table {
  id: string;
  topic: string;
  dilemma: string;
  host_hex: string;
  status: Status;
  seats: Seat[];
  max_seats: number;
  verdict: Verdict;
  proposal: string;
  satisfaction: Satisfaction[];
  created: number;
}

export interface Stats {
  tables: number;
  accords: number;
}

// ---- resilient reads -----------------------------------------------------

export async function withRpcRetry<T>(fn: () => Promise<T>, tries = 4): Promise<T> {
  let last: unknown;
  for (let i = 0; i < tries; i++) {
    try {
      return await fn();
    } catch (e) {
      last = e;
      if (!/rate limit|429|timeout|network|fetch|too many/i.test(String(e))) throw e;
      // backoff: 2.5s, 5s, 10s, 20s
      await new Promise((r) => setTimeout(r, 2500 * 2 ** i));
    }
  }
  throw last;
}

function toRecord<T>(value: unknown): T {
  if (value instanceof Map) {
    const obj: Record<string, unknown> = {};
    for (const [k, v] of value.entries()) obj[String(k)] = normalize(v);
    return obj as T;
  }
  return value as T;
}

function normalize(value: unknown): unknown {
  if (value instanceof Map) return toRecord(value);
  if (Array.isArray(value)) return value.map(normalize);
  if (typeof value === 'bigint') return value.toString();
  return value;
}

function num(v: unknown): number {
  if (typeof v === 'number') return v;
  if (typeof v === 'bigint') return Number(v);
  const n = Number(String(v ?? '0'));
  return Number.isFinite(n) ? n : 0;
}

function str(v: unknown): string {
  return String(v ?? '');
}

function asStatus(v: unknown): Status {
  const s = str(v).toUpperCase();
  return s === 'SEALED' || s === 'IMPASSE' ? s : 'OPEN';
}

export function asVerdict(v: unknown): Verdict {
  const s = str(v).toUpperCase();
  return s === 'ACCORD' || s === 'IMPASSE' ? s : '';
}

function asSeat(raw: unknown): Seat {
  const r = toRecord<Record<string, unknown>>(raw);
  return {
    party_hex: str(r.party_hex),
    name: str(r.name),
    interests: str(r.interests),
  };
}

function asSatisfaction(raw: unknown): Satisfaction {
  const r = toRecord<Record<string, unknown>>(raw);
  return {
    party_hex: str(r.party_hex),
    score: num(r.score),
  };
}

function asTable(raw: unknown): Table {
  const r = toRecord<Record<string, unknown>>(raw);
  const seats = Array.isArray(normalize(r.seats)) ? (normalize(r.seats) as unknown[]) : [];
  const sat = Array.isArray(normalize(r.satisfaction))
    ? (normalize(r.satisfaction) as unknown[])
    : [];
  return {
    id: str(r.id),
    topic: str(r.topic),
    dilemma: str(r.dilemma),
    host_hex: str(r.host_hex),
    status: asStatus(r.status),
    seats: seats.map(asSeat),
    max_seats: num(r.max_seats) || MAX_SEATS,
    verdict: asVerdict(r.verdict),
    proposal: str(r.proposal),
    satisfaction: sat.map(asSatisfaction),
    created: num(r.created),
  };
}

export async function fetchTables(start = 0): Promise<Table[]> {
  const raw = await withRpcRetry(() =>
    readClient.readContract({ address: ADDRESS, functionName: 'get_tables', args: [start] }),
  );
  const arr = (normalize(raw) as unknown[]) ?? [];
  return arr.map(asTable);
}

export async function fetchTable(id: string): Promise<Table> {
  const raw = await withRpcRetry(() =>
    readClient.readContract({ address: ADDRESS, functionName: 'get_table', args: [id] }),
  );
  return asTable(normalize(raw));
}

export async function fetchStats(): Promise<Stats> {
  const raw = await withRpcRetry(() =>
    readClient.readContract({ address: ADDRESS, functionName: 'get_stats', args: [] }),
  );
  const r = toRecord<Record<string, unknown>>(normalize(raw));
  return {
    tables: num(r.tables),
    accords: num(r.accords),
  };
}

// ---- writes --------------------------------------------------------------

export function foundTable(
  client: WalletClient,
  topic: string,
  dilemma: string,
  name: string,
  interests: string,
) {
  return client.writeContract({
    address: ADDRESS,
    functionName: 'found_table',
    args: [topic, dilemma, name, interests],
    value: 0n,
  });
}

export function joinTable(
  client: WalletClient,
  tableId: string,
  name: string,
  interests: string,
) {
  return client.writeContract({
    address: ADDRESS,
    functionName: 'join_table',
    args: [tableId, name, interests],
    value: 0n,
  });
}

export function convene(client: WalletClient, tableId: string) {
  return client.writeContract({
    address: ADDRESS,
    functionName: 'convene',
    args: [tableId],
    value: 0n,
  });
}

// ---- transaction polling -------------------------------------------------

const STATUS_NAME: Record<string, string> = {
  '1': 'PENDING',
  '2': 'PROPOSING',
  '3': 'COMMITTING',
  '4': 'REVEALING',
  '5': 'ACCEPTED',
  '6': 'UNDETERMINED',
  '7': 'FINALIZED',
  '8': 'CANCELED',
  '12': 'VALIDATORS_TIMEOUT',
  '13': 'LEADER_TIMEOUT',
};

export const statusName = (s: unknown): string =>
  STATUS_NAME[String(s)] ?? String(s ?? 'PENDING').toUpperCase();

// LEADER_TIMEOUT / VALIDATORS_TIMEOUT are intentionally absent: the network
// rotates the leader and retries, so keep polling through them.
const TERMINAL = new Set(['ACCEPTED', 'FINALIZED', 'UNDETERMINED', 'CANCELED']);

export interface LeaderDraft {
  verdict: Verdict;
  satisfaction: number[];
  proposal?: string;
}

function pick(obj: unknown, key: string): unknown {
  if (obj instanceof Map) return obj.get(key);
  if (obj && typeof obj === 'object') return (obj as Record<string, unknown>)[key];
  return undefined;
}

export function extractLeaderDraft(tx: unknown): LeaderDraft | null {
  try {
    const receipts = pick(pick(tx, 'consensus_data'), 'leader_receipt');
    const first = Array.isArray(receipts) ? receipts[0] : receipts;
    const b64 = pick(pick(first, 'eq_outputs'), '0');
    if (typeof b64 !== 'string' || b64.length === 0) return null;
    const text = atob(b64);
    for (let i = text.length - 1; i >= 0; i--) {
      if (text[i] !== '{') continue;
      try {
        const obj = JSON.parse(text.slice(i)) as Record<string, unknown>;
        if (obj && typeof obj === 'object' && 'verdict' in obj) {
          const satRaw = Array.isArray(obj.satisfaction) ? obj.satisfaction : [];
          return {
            verdict: asVerdict(obj.verdict),
            satisfaction: satRaw.map((x) => num(x)),
            proposal: obj.proposal !== undefined ? str(obj.proposal) : undefined,
          };
        }
      } catch {
        /* keep scanning toward the start for a parseable object */
      }
    }
    return null;
  } catch {
    return null;
  }
}

export async function pollUntilDecided(
  client: WalletClient,
  hash: `0x${string}`,
  onUpdate?: (status: string, draft: LeaderDraft | null) => void,
): Promise<{ status: string; draft: LeaderDraft | null }> {
  let draft: LeaderDraft | null = null;
  for (let i = 0; i < 150; i++) {
    const tx = await client
      .getTransaction({ hash } as Parameters<typeof client.getTransaction>[0])
      .catch(() => null);
    const status = statusName(tx ? (tx as { status?: unknown }).status : 'PENDING');
    draft = extractLeaderDraft(tx) ?? draft;
    onUpdate?.(status, draft);
    if (TERMINAL.has(status)) return { status, draft };
    await new Promise((r) => setTimeout(r, 8000));
  }
  return { status: 'TIMEOUT', draft };
}
