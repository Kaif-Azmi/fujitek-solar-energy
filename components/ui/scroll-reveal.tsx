import type { CSSProperties, ReactNode } from "react";

export function ScrollReveal({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <div data-reveal className={className} style={{ "--delay": `${Math.min(delay, 0.12)}s` } as CSSProperties}>
      {children}
    </div>
  );
}
