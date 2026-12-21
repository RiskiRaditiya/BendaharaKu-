"use client";

import React from "react";
import { Wallet } from "lucide-react";

export function TransitionOverlay({
  show,
  message = "Memuat halaman...",
}: {
  show: boolean;
  message?: string;
}) {
  if (!show) return null;

  return (
    <div className="fixed inset-0 z-[100] bg-[#F8FAFC]/95 dark:bg-[#090D16]/95 backdrop-blur-sm flex flex-col items-center justify-center gap-3 p-6">
      <div className="relative flex items-center justify-center">
        <div className="w-16 h-16 rounded-full border-2 border-emerald-200 dark:border-emerald-900 border-t-emerald-600 animate-spin" />
        <div className="w-10 h-10 rounded-xl bk-btn-primary flex items-center justify-center absolute">
          <Wallet className="w-5 h-5 text-white" />
        </div>
      </div>
      <div className="text-center space-y-0.5">
        <div className="font-display text-sm font-extrabold text-slate-900 dark:text-white">
          {message}
        </div>
        <div className="text-[11px] font-mono-num text-emerald-700 dark:text-emerald-400">
          BendaharaKu
        </div>
      </div>
    </div>
  );
}
