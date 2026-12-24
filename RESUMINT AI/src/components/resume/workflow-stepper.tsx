"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FileSearch,
  Sparkles,
  FileEdit,
  GitCompareArrows,
  Download,
  Check,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface WorkflowStepperProps {
  resumeId: string;
  hasAnalysis: boolean;
  hasRefined: boolean;
}

export function WorkflowStepper({
  resumeId,
  hasAnalysis,
  hasRefined,
}: WorkflowStepperProps) {
  const pathname = usePathname();

  const steps = [
    {
      label: "Analysis",
      href: `/resumes/${resumeId}/analysis`,
      icon: FileSearch,
      unlocked: true,
      completed: hasAnalysis,
    },
    {
      label: "Refinement",
      href: `/resumes/${resumeId}/refine`,
      icon: Sparkles,
      unlocked: hasAnalysis || hasRefined,
      completed: hasRefined,
    },
    {
      label: "Preview & Edit",
      href: `/resumes/${resumeId}/preview`,
      icon: FileEdit,
      unlocked: hasRefined,
      completed: hasRefined,
    },
    {
      label: "Comparison",
      href: `/resumes/${resumeId}/compare`,
      icon: GitCompareArrows,
      unlocked: hasRefined,
      completed: false,
    },
    {
      label: "Download",
      href: `/resumes/${resumeId}/download`,
      icon: Download,
      unlocked: hasRefined,
      completed: false,
    },
  ];

  return (
    <div className="mb-6 rounded-lg border border-[#E4E7EC] bg-white p-2 overflow-x-auto">
      <div className="flex items-center min-w-max gap-1">
        {steps.map((step, idx) => {
          const Icon = step.icon;
          const active = pathname === step.href;

          const inner = (
            <div
              className={cn(
                "flex items-center gap-2 rounded-md px-3.5 py-2 text-xs font-medium transition-colors",
                active
                  ? "bg-[#14243A] text-white"
                  : step.unlocked
                  ? "text-[#182230] hover:bg-[#F5F7FA]"
                  : "text-[#98A2B3] cursor-not-allowed"
              )}
            >
              <span
                className={cn(
                  "flex h-5 w-5 items-center justify-center rounded-full border text-[10px]",
                  active
                    ? "border-white/30 bg-white/15 text-white"
                    : step.completed
                    ? "border-[#ABEFC6] bg-[#ECFDF3] text-[#16845B]"
                    : "border-[#E4E7EC] bg-[#F5F7FA] text-[#667085]"
                )}
              >
                {step.completed && !active ? (
                  <Check className="h-3 w-3" />
                ) : (
                  idx + 1
                )}
              </span>
              <Icon className="h-3.5 w-3.5 shrink-0" />
              <span>{step.label}</span>
            </div>
          );

          return (
            <div key={step.href} className="flex items-center">
              {step.unlocked ? (
                <Link href={step.href}>{inner}</Link>
              ) : (
                <div>{inner}</div>
              )}
              {idx < steps.length - 1 && (
                <div className="w-4 h-px bg-[#E4E7EC] mx-0.5 shrink-0" />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
