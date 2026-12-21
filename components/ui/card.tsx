import * as React from "react";
import { cn } from "@/lib/utils";

export type CardVariant =
  | "default"
  | "navy"
  | "green"
  | "yellow"
  | "primary";

const variantStyles: Record<CardVariant, string> = {
  default: "bg-white text-foreground",
  navy: "bg-brand-active text-white",
  green: "bg-accent-soft text-foreground",
  yellow: "bg-warning/15 text-foreground",
  primary: "bg-primary text-white",
};

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
}

const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, variant = "default", ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "group relative rounded-2xl border border-border shadow-sm",
        variantStyles[variant],
        className,
      )}
      {...props}
    />
  ),
);
Card.displayName = "Card";

/* ================= HEADER ================= */

const CardHeader = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("flex flex-col gap-1.5 border-b border-border/20 p-6", className)}
    {...props}
  />
));
CardHeader.displayName = "CardHeader";

/* ================= TITLE ================= */

const CardTitle = React.forwardRef<
  HTMLHeadingElement,
  React.HTMLAttributes<HTMLHeadingElement>
>(({ className, ...props }, ref) => (
  <h3
    ref={ref}
    className={cn("text-lg font-semibold leading-tight tracking-tight", className)}
    {...props}
  />
));
CardTitle.displayName = "CardTitle";

/* ================= DESCRIPTION ================= */

const CardDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <p
    ref={ref}
    className={cn("text-sm leading-relaxed opacity-80", className)}
    {...props}
  />
));
CardDescription.displayName = "CardDescription";

/* ================= CONTENT ================= */

const CardContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("p-6", className)} {...props} />
));
CardContent.displayName = "CardContent";

/* ================= FOOTER ================= */

const CardFooter = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "flex items-center justify-between border-t border-border/20 p-6 pt-4",
      className,
    )}
    {...props}
  />
));
CardFooter.displayName = "CardFooter";

export {
  Card,
  CardHeader,
  CardFooter,
  CardTitle,
  CardDescription,
  CardContent,
};
