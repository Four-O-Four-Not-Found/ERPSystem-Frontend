import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { Loader2, LucideIcon } from "lucide-react";

import { cn } from "./utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-all active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-deprecated:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive",
  {
    variants: {
      variant: {
        // 2. Primary Action Buttons (Deep Navy)
        default: "bg-deep-navy text-white hover:bg-abyss-dark shadow-sm",
        primary: "bg-deep-navy text-white hover:bg-abyss-dark shadow-sm",
        
        // 1. Utility & Data Action Buttons
        utility: "border border-border bg-white text-black hover:bg-app-bg hover:border-deep-navy shadow-sm",
        
        // 1. Import / Upload Data (Soft Background)
        soft: "bg-app-bg text-deep-navy hover:bg-border/60",
        
        // 3. Secondary Action Buttons
        secondary: "bg-app-bg text-deep-navy hover:bg-border/80 border border-transparent",
        outline: "border border-border bg-white text-black hover:bg-app-bg shadow-sm",
        
        // 1. Download (Vibrant Accent)
        ghost: "bg-transparent hover:bg-app-bg text-foreground",
        ghost_accent: "bg-transparent text-vibrant-accent hover:underline hover:bg-app-bg/50",
        
        // 4. Destructive Action Buttons
        destructive: "bg-error-crimson text-white hover:bg-error-crimson-dark shadow-sm",
        destructive_outline: "border border-error-crimson bg-white text-error-crimson hover:bg-error-crimson hover:text-white",
        
        link: "text-vibrant-accent underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-4 py-2 has-[>svg]:px-3",
        sm: "h-8 rounded-md gap-1.5 px-3 has-[>svg]:px-2.5 text-xs",
        lg: "h-12 rounded-md px-8 has-[>svg]:px-6 text-base",
        icon: "size-10 rounded-md",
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
  loading?: boolean;
  icon?: LucideIcon;
  iconPosition?: "start" | "end";
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant,
      size,
      asChild = false,
      loading = false,
      icon: Icon,
      iconPosition = "start",
      children,
      disabled,
      ...props
    },
    ref
  ) => {
    const Comp = asChild ? Slot : "button";
    
    // Determine the final content to render
    const content = (
      <>
        {loading && <Loader2 className="animate-spin" />}
        {!loading && Icon && iconPosition === "start" && <Icon />}
        {children}
        {!loading && Icon && iconPosition === "end" && <Icon />}
      </>
    );

    return (
      <Comp
        data-slot="button"
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        disabled={loading || disabled}
        {...props}
      >
        {content}
      </Comp>
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
