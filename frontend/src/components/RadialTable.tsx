'use client';

import { Table } from '@/lib/contract';
import { satisfactionColor } from '@/lib/format';

export interface RadialTableProps {
  table: Table;
  size?: number;
  // When the table is decided, seats light up with their satisfaction halo.
  showSatisfaction?: boolean;
  // Optionally spotlight one seat index (used as scores light up in the theater).
  litUpTo?: number;
  className?: string;
}

interface SeatView {
  name: string;
  score: number | null;
  filled: boolean;
}

function seatViews(table: Table): SeatView[] {
  const out: SeatView[] = [];
  const scoreByHex = new Map(table.satisfaction.map((s) => [s.party_hex.toLowerCase(), s.score]));
  for (let i = 0; i < table.max_seats; i++) {
    const seat = table.seats[i];
    if (seat) {
      const sc = scoreByHex.get(seat.party_hex.toLowerCase());
      out.push({ name: seat.name, score: sc ?? null, filled: true });
    } else {
      out.push({ name: 'Open seat', score: null, filled: false });
    }
  }
  return out;
}

// Open tables drawn as seats arranged RADIALLY around a perspective round-table
// board. Each filled seat is a party node; once decided it carries a
// satisfaction halo. Pure SVG.
export function RadialTable({
  table,
  size = 220,
  showSatisfaction = false,
  litUpTo = Infinity,
  className,
}: RadialTableProps) {
  const seats = seatViews(table);
  const cx = 50;
  const cy = 48;
  const rx = 33;
  const ry = 20; // squashed for perspective
  const decided = table.status !== 'OPEN';

  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      className={className}
      role="img"
      aria-label={`Round table with ${table.seats.length} of ${table.max_seats} seats filled`}
    >
      <defs>
        <radialGradient id={`board-${table.id}`} cx="50%" cy="42%" r="62%">
          <stop offset="0%" stopColor="rgba(201,162,75,0.20)" />
          <stop offset="60%" stopColor="rgba(21,39,31,0.9)" />
          <stop offset="100%" stopColor="rgba(6,13,10,0.96)" />
        </radialGradient>
      </defs>

      {/* table shadow + surface */}
      <ellipse cx={cx} cy={cy + 6} rx={rx + 6} ry={ry + 5} fill="rgba(0,0,0,0.35)" />
      <ellipse
        cx={cx}
        cy={cy}
        rx={rx}
        ry={ry}
        fill={`url(#board-${table.id})`}
        stroke="rgba(201,162,75,0.4)"
        strokeWidth="0.8"
      />
      <ellipse cx={cx} cy={cy} rx={rx - 7} ry={ry - 4.5} fill="none" stroke="rgba(201,162,75,0.18)" strokeWidth="0.5" />

      {/* central verdict mark */}
      <circle
        cx={cx}
        cy={cy}
        r="4.4"
        fill="none"
        stroke={
          table.verdict === 'ACCORD'
            ? 'var(--accord)'
            : table.verdict === 'IMPASSE'
              ? 'var(--impasse)'
              : 'rgba(201,162,75,0.5)'
        }
        strokeWidth="1"
      />

      {seats.map((seat, i) => {
        const angle = -Math.PI / 2 + (i * 2 * Math.PI) / table.max_seats;
        const sx = cx + Math.cos(angle) * (rx + 9);
        const sy = cy + Math.sin(angle) * (ry + 9);
        const lit = decided && showSatisfaction && seat.filled && i <= litUpTo;
        const haloColor = lit && seat.score !== null ? satisfactionColor(seat.score) : 'rgba(201,162,75,0.5)';
        const nodeFill = seat.filled ? 'var(--brass)' : 'rgba(138,160,151,0.25)';
        return (
          <g key={i}>
            <line
              x1={cx + Math.cos(angle) * rx * 0.62}
              y1={cy + Math.sin(angle) * ry * 0.62}
              x2={sx}
              y2={sy}
              stroke="rgba(201,162,75,0.22)"
              strokeWidth="0.5"
            />
            {lit && (
              <circle cx={sx} cy={sy} r="6.4" fill="none" stroke={haloColor} strokeWidth="1.1" opacity="0.85">
                <animate attributeName="r" values="4.6;6.8;4.6" dur="2.4s" repeatCount="indefinite" />
                <animate attributeName="opacity" values="0.9;0.35;0.9" dur="2.4s" repeatCount="indefinite" />
              </circle>
            )}
            <circle
              cx={sx}
              cy={sy}
              r={seat.filled ? 3.1 : 2.4}
              fill={nodeFill}
              stroke={lit ? haloColor : 'rgba(236,230,214,0.3)'}
              strokeWidth="0.7"
            />
            {lit && seat.score !== null && (
              <text
                x={sx}
                y={sy + 0.9}
                textAnchor="middle"
                fontSize="2.6"
                fill="#0a1410"
                fontFamily="var(--font-mono), monospace"
                fontWeight="700"
              >
                {seat.score}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}
