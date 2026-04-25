import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { faSpinner } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import { cn } from "./utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-semibold transition-all duration-300 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:ring-2 focus-visible:ring-primary/20",
  {
    variants: {
      variant: {
        default: "bg-primary text-white shadow-[0_10px_24px_rgba(15,43,87,0.18)] hover:bg-primary-hover hover:shadow-[0_14px_32px_rgba(15,43,87,0.24)]",
        primary: "bg-primary text-white shadow-[0_10px_24px_rgba(15,43,87,0.18)] hover:bg-primary-hover hover:shadow-[0_14px_32px_rgba(15,43,87,0.24)]",
        secondary: "bg-card backdrop-blur-md text-foreground border border-border hover:border-primary/30 hover:bg-white/90",
        outline: "bg-transparent border border-border text-foreground hover:bg-card hover:border-primary/30",
        ghost: "bg-transparent text-foreground hover:bg-muted",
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
  icon?: any;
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
    
    const renderIcon = (icon: any) => {
      if (React.isValidElement(icon)) return icon;
      if (typeof icon === 'function' || (typeof icon === 'object' && icon !== null)) {
        // This handles both components and FontAwesome icon definitions
        if (icon.prefix && icon.iconName) {
           return <FontAwesomeIcon icon={icon} />;
        }
        const IconComp = icon as any;
        return <IconComp />;
      }
      return null;
    };

    const content = (
      <>
        {loading && <FontAwesomeIcon icon={faSpinner} spin className="animate-spin" />}
        {!loading && Icon && iconPosition === "start" && renderIcon(Icon)}
        {children}
        {!loading && Icon && iconPosition === "end" && renderIcon(Icon)}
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
