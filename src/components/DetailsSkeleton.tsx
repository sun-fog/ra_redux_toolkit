export default function DetailsSkeleton() {
  return (
    <div className="details-layout" aria-hidden="true">
      <div className="poster skeleton details-poster shimmer" />
      <div className="details-info">
        <div className="skeleton line title-line shimmer" />
        <div className="skeleton line shimmer" />
        <div className="skeleton line short shimmer" />
        <div className="skeleton line shimmer" />
        <div className="skeleton line shimmer" />
        <div className="skeleton line short shimmer" />
      </div>
    </div>
  );
}
