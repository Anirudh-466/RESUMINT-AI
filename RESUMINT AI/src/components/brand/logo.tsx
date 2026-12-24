import Link from "next/link";
import { cn } from "@/lib/utils";

interface LogoProps {
  variant?: "dark" | "light";
  showTagline?: boolean;
  href?: string;
  className?: string;
}

export function ResumintLogo({
  variant = "dark",
  showTagline = false,
  href = "/",
  className,
}: LogoProps) {
  const isLight = variant === "light";

  const content = (
    <div className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      <div
        className={cn(
          "flex h-8 w-8 shrink-0 items-center justify-center rounded-md border",
          isLight
            ? "border-white/20 bg-white/10 text-white"
            : "border-[#14243A] bg-[#14243A] text-white"
        )}
        aria-hidden="true"
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="square"
          strokeLinejoin="miter"
        >
          <path d="M5 4h9l5 5v11H5V4z" />
          <path d="M14 4v5h5" />
          <path d="M8.5 13h7" />
          <path d="M8.5 16.5h4.5" stroke={isLight ? "#60A5FA" : "#356AE6"} strokeWidth="2.2" />
        </svg>
      </div>
      <div className="flex flex-col leading-none">
        <span
          className={cn(
            "font-display text-[15px] font-bold tracking-[0.04em]",
            isLight ? "text-white" : "text-[#14243A]"
          )}
        >
          RESUMINT <span className={cn(isLight ? "text-[#93B4F5]" : "text-[#356AE6]")}>AI</span>
        </span>
        {showTagline && (
          <span
            className={cn(
              "mt-1 text-[9px] font-medium tracking-[0.14em] uppercase",
              isLight ? "text-white/65" : "text-[#667085]"
            )}
          >
            Less Noise. More Impact.
          </span>
        )}
      </div>
    </div>
  );

  if (href) {
    return (
      <Link href={href} className="inline-flex items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#356AE6] rounded-md">
        {content}
      </Link>
    );
  }

  return content;
}
