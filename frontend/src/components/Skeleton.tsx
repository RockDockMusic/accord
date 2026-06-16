export function Skeleton({ className }: { className?: string }) {
  return <div className={`skeleton ${className ?? ''}`} aria-hidden />;
}

export function TableBoardSkeleton() {
  return (
    <div className="grid gap-5 sm:grid-cols-2" aria-label="Loading tables">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="panel p-6">
          <div className="mx-auto h-44 w-44">
            <Skeleton className="h-full w-full !rounded-full" />
          </div>
          <Skeleton className="mt-5 h-4 w-3/4" />
          <Skeleton className="mt-2 h-3 w-1/2" />
        </div>
      ))}
    </div>
  );
}
