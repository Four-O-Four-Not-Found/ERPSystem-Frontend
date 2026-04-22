import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { Loader2, LucideIcon } from "lucide-react";

import { cn } from "./utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-semibold transition-all duration-300 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:ring-2 focus-visible:ring-primary/20",
  {
    variants: {
      variant: {
        // Primary: Solid Matte Dark Blue
        default: "bg-primary text-white shadow-[0_10px_24px_rgba(15,43,87,0.18)] hover:bg-primary-hover hover:shadow-[0_14px_32px_rgba(15,43,87,0.24)]",
        primary: "bg-primary text-white shadow-[0_10px_24px_rgba(15,43,87,0.18)] hover:bg-primary-hover hover:shadow-[0_14px_32px_rgba(15,43,87,0.24)]",
        
        // Secondary: Translucent Water Morphism Pill
        secondary: "bg-card backdrop-blur-md text-foreground border border-border hover:border-primary/30 hover:bg-white/90",
        
        // Outline: Glass Border-only
        outline: "bg-transparent border border-border text-foreground hover:bg-card hover:border-primary/30",
        
        // Ghost: Low Profile
        ghost: "bg-transparent text-foreground hover:bg-muted",
        
        // Destructive: Matte Red
        destructive: "bg-destructive text-white shadow-sm hover:brightness(110%)",
        
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-11 px-8 has-[>svg]:px-6",
        sm: "h-9 px-6 has-[>svg]:px-4 text-xs",
        lg: "h-14 px-12 has-[>svg]:px-10 text-base",
        icon: "size-11 rounded-full",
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
