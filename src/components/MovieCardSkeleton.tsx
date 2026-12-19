export default function MovieCardSkeleton() {
  return (
    <div className="movie-card skeleton-card" aria-hidden="true">
      <div className="poster skeleton shimmer" />
      <div className="card-body">
        <div className="skeleton line shimmer" />
        <div className="skeleton line short shimmer" />
      </div>
    </div>
  );
}
