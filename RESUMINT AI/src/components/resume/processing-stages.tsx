"use client";

import { CheckCircle2, Circle, Loader2, AlertCircle } from "lucide-react";
import { motion } from "framer-motion";
import { PROCESSING_STAGES } from "@/lib/constants";
import { cn } from "@/lib/utils";

interface ProcessingStagesProps {
  /** 0-based index of currently active stage (0..5), or 6 when all complete */
  activeIndex: number;
  error?: string | null;
  title?: string;
  subtitle?: string;
}

export function ProcessingStages({
  activeIndex,
  error,
  title = "Processing Your Resume",
  subtitle = "Please keep this page open while RESUMINT AI evaluates your document.",
}: ProcessingStagesProps) {
  return (
    <div className="rounded-lg border border-[#E4E7EC] bg-white p-6 sm:p-8 max-w-2xl mx-auto">
      <div className="mb-6">
        <h2 className="font-display text-xl font-semibold text-[#182230]">
          {title}
        </h2>
        <p className="mt-1 text-sm text-[#667085]">{subtitle}</p>
      </div>

      <div className="space-y-2.5">
        {PROCESSING_STAGES.map((stage, idx) => {
          const isDone = idx < activeIndex;
          const isCurrent = idx === activeIndex && !error;
          const isErrored = idx === activeIndex && Boolean(error);

          return (
            <motion.div
              key={stage.id}
              initial={{ opacity: 0.6 }}
              animate={{ opacity: isDone || isCurrent || isErrored ? 1 : 0.6 }}
              transition={{ duration: 0.25 }}
              className={cn(
                "flex items-center justify-between rounded-md border px-4 py-3 transition-colors",
                isDone
                  ? "border-[#ABEFC6] bg-[#F6FEF9]"
                  : isCurrent
                  ? "border-[#C7D7FE] bg-[#F5F8FF]"
                  : isErrored
                  ? "border-[#FECDCA] bg-[#FEF3F2]"
                  : "border-[#E4E7EC] bg-white"
              )}
            >
              <div className="flex items-center gap-3">
                <span className="font-mono text-xs font-semibold text-[#667085]">
                  {stage.number}
                </span>
                <span
                  className={cn(
                    "text-sm font-medium",
                    isDone
                      ? "text-[#16845B]"
                      : isCurrent
                      ? "text-[#14243A]"
                      : isErrored
                      ? "text-[#D64545]"
                      : "text-[#667085]"
                  )}
                >
                  {stage.label}
                </span>
              </div>
              <div>
                {isDone && <CheckCircle2 className="h-4 w-4 text-[#16845B]" />}
                {isCurrent && (
                  <Loader2 className="h-4 w-4 animate-spin text-[#356AE6]" />
                )}
                {isErrored && <AlertCircle className="h-4 w-4 text-[#D64545]" />}
                {!isDone && !isCurrent && !isErrored && (
                  <Circle className="h-4 w-4 text-[#D0D5DD]" />
                )}
              </div>
            </motion.div>
          );
        })}
      </div>

      {error && (
        <div className="mt-5 rounded-md border border-[#FECDCA] bg-[#FEF3F2] px-4 py-3 text-sm text-[#D64545]">
          {error}
        </div>
      )}
    </div>
  );
}
