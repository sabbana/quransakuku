export type SkeletonProps = {
  height?: string;
  width?: string;
  className?: string;
};

export function Skeleton({ height = "1.25rem", width = "100%", className = "" }: SkeletonProps) {
  const classes = ["qs-skeleton", className].filter(Boolean).join(" ");
  return <span className={classes} aria-hidden="true" style={{ height, width }} />;
}
