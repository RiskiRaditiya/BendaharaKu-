"use client";

import React, { useEffect, useState } from "react";
import { ArrowRight, CheckCircle2, Sparkles, X } from "lucide-react";

export interface TourStep {
  targetId: string;
  title: string;
  description: string;
}

export function DemoGuidedTour({
  storageKey,
  steps,
  forceOpen,
  onClose,
}: {
  storageKey: string;
  steps: TourStep[];
  forceOpen?: boolean;
  onClose?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    if (forceOpen) {
      setIdx(0);
      setOpen(true);
      return;
    }
    try {
      const done = localStorage.getItem(storageKey);
      if (!done) setOpen(true);
    } catch {
      // ignore
    }
  }, [storageKey, forceOpen]);

  useEffect(() => {
    if (!open) return;
    const step = steps[idx];
    if (!step) return;
    const el = document.getElementById(step.targetId);
    if (!el) return;

    el.scrollIntoView({ behavior: "smooth", block: "center" });
    el.classList.add("ring-2", "ring-emerald-500", "ring-offset-2", "ring-offset-transparent", "rounded-2xl");
    return () => {
      el.classList.remove("ring-2", "ring-emerald-500", "ring-offset-2", "ring-offset-transparent", "rounded-2xl");
    };
  }, [open, idx, steps]);

  const finishTour = () => {
    setOpen(false);
    try {
      localStorage.setItem(storageKey, "1");
    } catch {
      // ignore
    }
    onClose?.();
  };

  if (!open || steps.length === 0) return null;
  const current = steps[idx];
  const isLast = idx === steps.length - 1;

  return (
    <div className="fixed bottom-20 md:bottom-6 left-3 right-3 sm:left-auto sm:right-6 z-50 sm:w-[360px]">
      <div className="bk-card p-4 border-2 border-emerald-600 shadow-2xl space-y-3 bg-white dark:bg-[#111827]">
        <div className="flex items-start justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-500/15 text-[10.5px] font-mono-num font-bold text-emerald-700 dark:text-emerald-300">
            <Sparkles className="w-3 h-3" />
            <span>
              Panduan Mode Demo ({idx + 1}/{steps.length})
            </span>
          </div>
          <button
            type="button"
            onClick={finishTour}
            className="w-7 h-7 rounded-full bk-pill flex items-center justify-center cursor-pointer shrink-0"
            aria-label="Tutup Panduan"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="space-y-1">
          <h3 className="font-display text-sm font-extrabold">{current.title}</h3>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            {current.description}
          </p>
        </div>

        <div className="flex items-center justify-between gap-2 pt-1">
          <button
            type="button"
            onClick={finishTour}
            className="text-[11px] font-bold text-slate-500 dark:text-slate-400 hover:underline cursor-pointer"
          >
            Lewati Panduan
          </button>
          <button
            type="button"
            onClick={() => (isLast ? finishTour() : setIdx((i) => i + 1))}
            className="bk-btn-primary px-3.5 py-2 rounded-xl text-xs inline-flex items-center gap-1.5 cursor-pointer"
          >
            {isLast ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Selesai</span>
              </>
            ) : (
              <>
                <span>Lanjut</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
