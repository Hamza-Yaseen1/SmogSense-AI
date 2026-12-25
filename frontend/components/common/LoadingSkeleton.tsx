export function LoadingSkeleton() {
  return (
    <div className="space-y-5 animate-pulse">
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div className="glass-card h-44 rounded-3xl" />
        <div className="glass-card h-44 rounded-3xl" />
      </div>
      <div className="glass-card h-64 rounded-3xl" />
      <div className="glass-card h-36 rounded-3xl" />
    </div>
  );
}