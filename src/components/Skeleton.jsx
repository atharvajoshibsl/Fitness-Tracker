export function Skeleton({ width = '100%', height = 16, radius = 8, style }) {
  return (
    <span
      className="skeleton"
      style={{ width, height, borderRadius: radius, ...style }}
    />
  );
}

export function DashboardSkeleton() {
  return (
    <div className="page dashboard-v2 skeleton-page">
      {/* Header */}
      <div className="dash-header-v2">
        <div className="header-left">
          <Skeleton width={120} height={24} />
          <Skeleton width={180} height={14} style={{ marginTop: 8 }} />
        </div>
        <div className="header-right" style={{ display: 'flex', gap: 8 }}>
          <Skeleton width={36} height={36} radius={10} />
          <Skeleton width={36} height={36} radius={10} />
        </div>
      </div>

      {/* Streak / stats row */}
      <div className="skeleton-stats-row">
        <Skeleton height={72} radius={14} />
        <Skeleton height={72} radius={14} />
        <Skeleton height={72} radius={14} />
      </div>

      {/* Workout section */}
      <div className="skeleton-section">
        <Skeleton width={140} height={20} />
        <Skeleton height={120} radius={14} style={{ marginTop: 12 }} />
        <Skeleton height={120} radius={14} style={{ marginTop: 10 }} />
      </div>

      {/* Nutrition section */}
      <div className="skeleton-section">
        <Skeleton width={120} height={20} />
        <div className="skeleton-bars">
          <Skeleton height={12} radius={6} />
          <Skeleton height={12} radius={6} style={{ marginTop: 10 }} />
        </div>
        <div className="skeleton-chips">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} width={84} height={36} radius={18} />
          ))}
        </div>
      </div>
    </div>
  );
}

export function ProgressSkeleton() {
  return (
    <div className="page progress-v2 skeleton-page">
      <div className="dash-header-v2">
        <Skeleton width={140} height={24} />
      </div>
      <div className="skeleton-stats-row">
        <Skeleton height={88} radius={14} />
        <Skeleton height={88} radius={14} />
      </div>
      <div className="skeleton-section">
        <Skeleton width={160} height={20} />
        <Skeleton height={220} radius={14} style={{ marginTop: 12 }} />
      </div>
      <div className="skeleton-section">
        <Skeleton width={160} height={20} />
        <Skeleton height={180} radius={14} style={{ marginTop: 12 }} />
      </div>
    </div>
  );
}
