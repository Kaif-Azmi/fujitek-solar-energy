export function InfiniteGrid({ className }: { className?: string }) {
  return <div aria-hidden className={`blueprint-grid ${className ?? ""}`} />;
}
