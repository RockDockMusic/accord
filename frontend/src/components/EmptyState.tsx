import { ReactNode } from 'react';

interface EmptyStateProps {
  title: string;
  body: string;
  action?: ReactNode;
  icon?: ReactNode;
}

export function EmptyState({ title, body, action, icon }: EmptyStateProps) {
  return (
    <div className="panel mesh-wash flex flex-col items-center px-6 py-16 text-center">
      <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full border border-line text-brass lamplight">
        {icon ?? <RoundTableGlyph />}
      </div>
      <h3 className="font-display text-2xl text-ivory">{title}</h3>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">{body}</p>
      {action ? <div className="mt-7">{action}</div> : null}
    </div>
  );
}

function RoundTableGlyph() {
  return (
    <svg width="30" height="30" viewBox="0 0 30 30" fill="none" aria-hidden>
      <ellipse cx="15" cy="17" rx="11" ry="6" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="15" cy="7" r="2.2" fill="currentColor" />
      <circle cx="5" cy="17" r="2" fill="currentColor" opacity="0.7" />
      <circle cx="25" cy="17" r="2" fill="currentColor" opacity="0.7" />
      <circle cx="15" cy="24" r="2" fill="currentColor" opacity="0.5" />
    </svg>
  );
}
