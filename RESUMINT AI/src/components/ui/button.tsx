import * as React from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "accent" | "outline" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      loading = false,
      disabled,
      children,
      ...props
    },
    ref
  ) => {
    const variants: Record<NonNullable<ButtonProps["variant"]>, string> = {
      primary:
        "bg-[#14243A] text-white hover:bg-[#203A5C] border border-[#14243A] shadow-xs",
      secondary:
        "bg-[#203A5C] text-white hover:bg-[#14243A] border border-[#203A5C] shadow-xs",
      accent:
        "bg-[#356AE6] text-white hover:bg-[#2856C4] border border-[#356AE6] shadow-xs",
      outline:
        "bg-white text-[#182230] hover:bg-[#F5F7FA] border border-[#E4E7EC]",
      ghost:
        "bg-transparent text-[#667085] hover:text-[#182230] hover:bg-[#F5F7FA] border border-transparent",
      danger:
        "bg-[#D64545] text-white hover:bg-[#B93838] border border-[#D64545] shadow-xs",
    };

    const sizes: Record<NonNullable<ButtonProps["size"]>, string> = {
      sm: "h-8 px-3 text-xs font-medium rounded-md gap-1.5",
      md: "h-10 px-4 text-sm font-medium rounded-md gap-2",
      lg: "h-11 px-6 text-sm font-semibold rounded-md gap-2",
    };

    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={cn(
          "inline-flex items-center justify-center whitespace-nowrap transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#356AE6] focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-55 cursor-pointer",
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      >
        {loading && <Loader2 className="h-4 w-4 animate-spin" />}
        {children}
      </button>
    );
  }
);
Button.displayName = "Button";
