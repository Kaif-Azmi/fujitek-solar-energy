import * as React from "react";
import { ArrowRight } from "lucide-react";
import { Slot, Slottable } from "@radix-ui/react-slot";
import { cn } from "@/lib/utils";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "secondary" | "outline" | "explore" | "exploreInverse";
  size?: "default" | "lg";
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "default",
      size = "default",
      asChild = false,
      children,
      ...props
    },
    ref
  ) => {
    const Comp = asChild ? Slot : "button";
    const isExploreVariant =
      variant === "explore" || variant === "exploreInverse";

    const baseClasses =
      "group inline-flex items-center justify-center text-center font-medium " +
      "transition-colors duration-200 " +
      "focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 " +
      "focus-visible:ring-offset-background " +
      "disabled:pointer-events-none disabled:opacity-50";

    const defaultSizeClasses = {
      default: "h-10 px-5 text-sm rounded-lg",
      lg: "h-12 px-6 text-base rounded-lg",
    };

    const exploreSizeClasses = {
      default: "min-h-11 px-5 py-2.5 text-sm",
      lg: "min-h-12 px-6 py-3 text-base",
    };

    const defaultVariantClasses =
      "bg-primary text-white shadow-sm hover:bg-primary-hover focus-visible:ring-primary/40";

    const secondaryVariantClasses =
      "bg-muted-bg text-foreground border border-border " +
      "shadow-sm hover:bg-background hover:border-primary/25 " +
      "hover:shadow-md focus-visible:ring-primary/30";

    const outlineVariantClasses =
      "bg-transparent text-foreground border border-border " +
      "hover:bg-muted-bg hover:border-primary/25 focus-visible:ring-primary/30";

    const exploreVariantClasses =
      "rounded-[11px] bg-primary text-white shadow-sm hover:bg-primary-hover focus-visible:ring-primary/40";

    const exploreInverseVariantClasses =
      "rounded-[11px] bg-white text-primary-deep shadow-sm hover:bg-blue-50 focus-visible:ring-white/60";

    const iconClasses = "inline-flex shrink-0 transition-transform duration-200 group-hover:translate-x-1";
    const arrowClasses = "size-[18px] stroke-2";

    if (asChild && isExploreVariant) {
      const child = React.Children.only(children) as React.ReactElement<{
        className?: string;
        children?: React.ReactNode;
      }>;

      return React.cloneElement(
        child,
        {
          ...props,
          className: cn(
            baseClasses,
            "w-auto justify-center gap-2.5",
            exploreSizeClasses[size],
            variant === "explore"
              ? exploreVariantClasses
              : exploreInverseVariantClasses,
            child.props.className,
            className
          ),
        },
        <span className="inline-flex items-center gap-3">
          <span className="font-semibold">{child.props.children}</span>
          <span aria-hidden className={iconClasses}>
            <ArrowRight className={arrowClasses} />
          </span>
        </span>
      );
    }

    return (
      <Comp
        ref={ref}
        className={cn(
          baseClasses,
          isExploreVariant
            ? cn(
              "w-auto justify-center gap-2.5",
              exploreSizeClasses[size],
              variant === "explore"
                ? exploreVariantClasses
                : exploreInverseVariantClasses
            )
            : cn(
              defaultSizeClasses[size],
              variant === "secondary"
                ? secondaryVariantClasses
                : variant === "outline"
                  ? outlineVariantClasses
                  : defaultVariantClasses
            ),
          className
        )}
        {...props}
      >
        {isExploreVariant ? (
          <span className="inline-flex items-center gap-2.5">
            <span className="font-semibold">
              <Slottable>{children}</Slottable>
            </span>
            <span aria-hidden className={iconClasses}>
              <ArrowRight className={arrowClasses} />
            </span>
          </span>
        ) : (
          <Slottable>{children}</Slottable>
        )}
      </Comp>
    );
  }
);

Button.displayName = "Button";

export { Button };
export default Button;
