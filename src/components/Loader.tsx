interface LoaderProps {
  variant?: 'card' | 'stat' | 'table' | 'detail' | 'text';
  count?: number;
  columns?: number;
  className?: string;
}

function SkeletonBlock({ className }: { className: string }) {
  return <div className={`animate-pulse rounded-[4px] bg-paper-subtle ${className}`} />;
}

export function Loader({
  variant = 'card',
  count = 3,
  columns = 5,
  className = '',
}: LoaderProps) {
  if (variant === 'stat') {
    return (
      <div className={`grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 ${className}`} aria-busy="true" aria-label="Loading summary">
        {Array.from({ length: count }).map((_, idx) => (
          <div key={idx} className="rounded-[6px] border border-line bg-paper-card p-4">
            <SkeletonBlock className="h-3.5 w-24" />
            <SkeletonBlock className="mt-3 h-7 w-16" />
            <SkeletonBlock className="mt-2 h-3 w-32" />
          </div>
        ))}
      </div>
    );
  }

  if (variant === 'table') {
    return (
      <div className={`overflow-hidden rounded-[6px] border border-line bg-paper-card ${className}`} aria-busy="true" aria-label="Loading table">
        <div className="border-b border-line bg-paper-subtle/60 px-4 py-3">
          <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
            {Array.from({ length: columns }).map((_, cIdx) => (
              <SkeletonBlock key={cIdx} className="h-3.5 w-20" />
            ))}
          </div>
        </div>
        <div className="divide-y divide-line">
          {Array.from({ length: count }).map((_, rIdx) => (
            <div
              key={rIdx}
              className="grid items-center gap-4 px-4 py-3.5"
              style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
            >
              {Array.from({ length: columns }).map((__, cIdx) => (
                <SkeletonBlock
                  key={cIdx}
                  className={`h-4 ${cIdx === 0 ? 'w-3/4' : 'w-2/3'}`}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (variant === 'detail') {
    return (
      <div className={`space-y-6 ${className}`} aria-busy="true" aria-label="Loading event details">
        <div className="space-y-3 border-b border-line pb-6">
          <SkeletonBlock className="h-4 w-32" />
          <SkeletonBlock className="h-9 w-2/3" />
          <SkeletonBlock className="h-4 w-1/2" />
        </div>
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="space-y-3 lg:col-span-2">
            <SkeletonBlock className="h-4 w-full" />
            <SkeletonBlock className="h-4 w-11/12" />
            <SkeletonBlock className="h-4 w-4/5" />
          </div>
          <div className="rounded-[6px] border border-line bg-paper-card p-5 space-y-3">
            <SkeletonBlock className="h-5 w-28" />
            <SkeletonBlock className="h-4 w-40" />
            <SkeletonBlock className="mt-4 h-10 w-full rounded-[6px]" />
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'text') {
    return (
      <div className={`space-y-2.5 ${className}`} aria-busy="true" aria-label="Loading content">
        {Array.from({ length: count }).map((_, idx) => (
          <SkeletonBlock key={idx} className={`h-4 ${idx === count - 1 ? 'w-3/5' : 'w-full'}`} />
        ))}
      </div>
    );
  }

  return (
    <div className={`grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3 ${className}`} aria-busy="true" aria-label="Loading events">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="flex flex-col justify-between rounded-[6px] border border-line bg-paper-card p-5">
          <div>
            <SkeletonBlock className="h-3.5 w-28" />
            <SkeletonBlock className="mt-3 h-6 w-4/5" />
            <SkeletonBlock className="mt-3 h-4 w-full" />
            <SkeletonBlock className="mt-1.5 h-4 w-3/4" />
            <div className="mt-5 space-y-2">
              <SkeletonBlock className="h-3.5 w-44" />
              <SkeletonBlock className="h-3.5 w-36" />
              <SkeletonBlock className="h-3.5 w-48" />
            </div>
          </div>
          <div className="mt-5 flex items-center justify-between border-t border-line pt-4">
            <SkeletonBlock className="h-4 w-24" />
            <SkeletonBlock className="h-9 w-24 rounded-[6px]" />
          </div>
        </div>
      ))}
    </div>
  );
}
