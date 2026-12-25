import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-none border-2 border-[var(--arcade-border)] font-pixel text-xs uppercase tracking-wider no-underline hover:no-underline shadow-[3px_3px_0_var(--arcade-shadow)] transition-transform duration-100 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[5px_5px_0_var(--arcade-shadow)] active:translate-x-0.5 active:translate-y-0.5 active:shadow-[1px_1px_0_var(--arcade-shadow)] motion-reduce:transition-none motion-reduce:hover:translate-x-0 motion-reduce:hover:translate-y-0 motion-reduce:active:translate-x-0 motion-reduce:active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--arcade-amber)] disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default:
          "bg-[var(--arcade-amber)] text-[var(--arcade-amber-ink)] hover:text-[var(--arcade-amber-ink)] border-[var(--arcade-amber)] hover:brightness-110",
        destructive:
          "bg-destructive text-destructive-foreground hover:text-destructive-foreground border-destructive hover:brightness-110",
        outline:
          "bg-[var(--arcade-surface)] text-foreground border-[var(--arcade-border)] hover:border-[var(--arcade-amber)] hover:text-[var(--arcade-amber)]",
        secondary:
          "bg-[var(--arcade-magenta)] text-[var(--arcade-magenta-ink)] hover:text-[var(--arcade-magenta-ink)] border-[var(--arcade-magenta)] hover:brightness-110",
        accent:
          "bg-[var(--arcade-surface-2)] text-foreground border-[var(--arcade-border)] hover:border-[var(--arcade-cyan)]",
        ghost:
          "border-transparent shadow-none hover:shadow-none hover:translate-x-0 hover:translate-y-0 hover:bg-[var(--arcade-surface-2)] hover:text-[var(--arcade-amber)]",
        link: "border-transparent shadow-none hover:shadow-none hover:translate-x-0 hover:translate-y-0 text-[var(--arcade-cyan)] underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 px-3 text-[11px]",
        lg: "h-12 px-7 text-sm",
        icon: "h-9 w-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
