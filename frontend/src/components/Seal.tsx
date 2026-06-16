export interface SealProps {
  size?: number;
  className?: string;
  color?: string;
}

// Bespoke ACCORD seal: a round summit table ringed by four seat-nodes, with a
// joining chord across the centre. Pure SVG, no raster art.
export function Seal({ size = 30, className, color = 'var(--brass)' }: SealProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      className={className}
      aria-hidden
    >
      <circle cx="18" cy="18" r="9.5" stroke={color} strokeWidth="1.5" fill="rgba(201,162,75,0.06)" />
      <circle cx="18" cy="18" r="4.4" stroke={color} strokeWidth="1.1" opacity="0.55" />
      <path d="M18 13.6v8.8M13.6 18h8.8" stroke={color} strokeWidth="1" opacity="0.4" />
      <circle cx="18" cy="5.5" r="2.6" fill={color} />
      <circle cx="30.5" cy="18" r="2.6" fill={color} opacity="0.85" />
      <circle cx="18" cy="30.5" r="2.6" fill={color} opacity="0.7" />
      <circle cx="5.5" cy="18" r="2.6" fill={color} opacity="0.85" />
    </svg>
  );
}
