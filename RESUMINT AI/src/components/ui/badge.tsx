import * as React from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: "neutral" | "info" | "success" | "warning" | "error";
}

export function Badge({
  className,
  tone = "neutral",
  children,
  ...props
}: BadgeProps) {
  const tones: Record<NonNullable<BadgeProps["tone"]>, string> = {
    neutral: "bg-[#F2F4F7] text-[#344054] border-[#E4E7EC]",
    info: "bg-[#EEF4FF] text-[#2856C4] border-[#C7D7FE]",
    success: "bg-[#ECFDF3] text-[#16845B] border-[#ABEFC6]",
    warning: "bg-[#FFFAEB] text-[#B56E14] border-[#FEDF89]",
    error: "bg-[#FEF3F2] text-[#D64545] border-[#FECDCA]",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium whitespace-nowrap",
        tones[tone],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
