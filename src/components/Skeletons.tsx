export function NewsCardSkeleton() {
  return (
    <div className="bg-card-bg border border-card-border rounded-xl p-5 animate-pulse">
      <div className="flex items-start gap-4">
        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-accent" />
        <div className="flex-1 space-y-3">
          <div className="flex items-center gap-2">
            <div className="h-5 w-20 bg-accent rounded-full" />
            <div className="h-4 w-24 bg-accent rounded" />
          </div>
          <div className="h-5 w-3/4 bg-accent rounded" />
          <div className="space-y-2">
            <div className="h-4 w-full bg-accent rounded" />
            <div className="h-4 w-5/6 bg-accent rounded" />
          </div>
          <div className="h-4 w-24 bg-accent rounded" />
        </div>
      </div>
    </div>
  );
}

export function TopicCardSkeleton() {
  return (
    <div className="bg-card-bg border border-card-border rounded-xl p-6 animate-pulse">
      <div className="space-y-3">
        <div className="h-6 w-3/4 bg-accent rounded" />
        <div className="h-4 w-1/2 bg-accent rounded" />
        <div className="h-8 w-24 bg-accent rounded-lg" />
      </div>
    </div>
  );
}
