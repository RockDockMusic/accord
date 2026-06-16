import { Status, Verdict } from './contract';

export function shortAddress(addr: string | null | undefined, size = 4): string {
  if (!addr) return '';
  const a = String(addr);
  if (a.length <= size * 2 + 2) return a;
  return `${a.slice(0, size + 2)}...${a.slice(-size)}`;
}

export function formatFigure(n: number): string {
  if (!Number.isFinite(n)) return '0';
  return new Intl.NumberFormat('en-US').format(Math.round(n));
}

export function sameAddress(a: string | null | undefined, b: string | null | undefined): boolean {
  if (!a || !b) return false;
  return a.toLowerCase() === b.toLowerCase();
}

// Role of the connected wallet relative to a table.
export type Role = 'HOST' | 'SEATED' | 'GUEST' | 'SPECTATOR';

export function roleFor(
  wallet: string | null | undefined,
  table: { host_hex: string; seats: { party_hex: string }[]; status: Status },
): Role {
  if (!wallet) return 'SPECTATOR';
  if (sameAddress(wallet, table.host_hex)) return 'HOST';
  if (table.seats.some((s) => sameAddress(wallet, s.party_hex))) return 'SEATED';
  if (table.status === 'OPEN') return 'GUEST';
  return 'SPECTATOR';
}

export interface ColorMeta {
  color: string;
  label: string;
}

export const ROLE_META: Record<Role, ColorMeta> = {
  HOST: { color: 'var(--brass)', label: 'Host' },
  SEATED: { color: 'var(--accord)', label: 'Seated' },
  GUEST: { color: 'var(--ivory)', label: 'Open seat' },
  SPECTATOR: { color: 'var(--muted)', label: 'Observer' },
};

export const STATUS_META: Record<Status, ColorMeta> = {
  OPEN: { color: 'var(--brass)', label: 'In session' },
  SEALED: { color: 'var(--accord)', label: 'Accord sealed' },
  IMPASSE: { color: 'var(--impasse)', label: 'Impasse' },
};

export function verdictMeta(v: Verdict): ColorMeta {
  if (v === 'ACCORD') return { color: 'var(--accord)', label: 'Accord' };
  if (v === 'IMPASSE') return { color: 'var(--impasse)', label: 'Impasse' };
  return { color: 'var(--muted)', label: 'Unconvened' };
}

// Satisfaction halo color: teal when high, brass mid, clay-red when a seat is left behind.
export function satisfactionColor(score: number): string {
  if (score >= 70) return 'var(--accord)';
  if (score >= 50) return 'var(--brass)';
  if (score > 0) return '#d6a05a';
  return 'var(--impasse)';
}
