import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium transition-all disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 outline-none focus-visible:ring-2 focus-visible:ring-ring/50 min-h-11",
  {
    variants: {
      variant: {
        default:
          "bg-gradient-to-b from-primary to-primary-hover text-primary-foreground shadow-[0_6px_16px_-6px_rgb(11_61_56/0.45)] hover:shadow-[0_10px_24px_-8px_rgb(11_61_56/0.5)] active:scale-[0.98]",
        cta: "bg-gradient-to-b from-amber-400 to-accent text-accent-foreground shadow-[0_6px_16px_-6px_rgb(180_83_9/0.5)] hover:shadow-[0_10px_24px_-8px_rgb(180_83_9/0.55)] active:scale-[0.98]",
        destructive: "bg-danger text-white shadow-sm hover:bg-danger/90 active:scale-[0.98]",
        outline: "border border-border bg-card shadow-sm hover:bg-surface hover:text-ink active:scale-[0.98]",
        secondary: "bg-surface text-ink shadow-sm hover:bg-border/60 active:scale-[0.98]",
        ghost: "hover:bg-surface hover:text-ink",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-11 px-5 py-2",
        sm: "h-9 rounded-md px-3 text-xs min-h-9",
        lg: "h-12 rounded-lg px-8 text-base min-h-12",
        icon: "size-11 min-h-11",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

function Button({ className, variant, size, asChild = false, ...props }: ButtonProps) {
  const Comp = asChild ? Slot : "button";
  return <Comp data-slot="button" className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}

export { Button, buttonVariants };
