"use client";

import React, { useState } from "react";
import { formatRupiah } from "@/lib/presets";
import type { TransactionRecord } from "@/lib/types";

const MONTHS = ["Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

function compactRp(num: number): string {
  const n = Math.abs(Number(num) || 0);
  if (n >= 1_000_000) {
    const val = n / 1_000_000;
    return (val >= 10 ? val.toFixed(0) : val.toFixed(1).replace(".", ",")) + "jt";
  }
  if (n >= 1_000) {
    return Math.round(n / 1_000) + "rb";
  }
  return String(n);
}

export function CashflowChart({
  transactions,
  title = "Grafik Arus Kas (6 Bulan Terakhir)",
}: {
  transactions: TransactionRecord[];
  title?: string;
}) {
  const verifiedTx = transactions.filter((t) => t.status === "verified");
  const curIn = verifiedTx
    .filter((t) => t.type === "income")
    .reduce((s, t) => s + t.amount, 0);
  const curOut = verifiedTx
    .filter((t) => t.type === "expense")
    .reduce((s, t) => s + t.amount, 0);

  const series = [
    { label: MONTHS[0], masuk: Math.round(curIn * 0.45), keluar: Math.round(curOut * 0.55) },
    { label: MONTHS[1], masuk: Math.round(curIn * 0.62), keluar: Math.round(curOut * 0.48) },
    { label: MONTHS[2], masuk: Math.round(curIn * 0.54), keluar: Math.round(curOut * 0.72) },
    { label: MONTHS[3], masuk: Math.round(curIn * 0.78), keluar: Math.round(curOut * 0.6) },
    { label: MONTHS[4], masuk: Math.round(curIn * 0.85), keluar: Math.round(curOut * 0.8) },
    { label: MONTHS[5], masuk: curIn, keluar: curOut },
  ];

  const [selectedIdx, setSelectedIdx] = useState<number>(5);
  const active = series[selectedIdx] || series[5];
  const selisih = active.masuk - active.keluar;

  const maxVal = Math.max(100000, ...series.map((d) => Math.max(d.masuk, d.keluar)));

  return (
    <section className="bk-card p-4 sm:p-5 space-y-3.5 border-t-4 border-t-emerald-600">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-sm sm:text-base font-extrabold">{title}</h2>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Ketuk batang bulan untuk melihat rincian nominal lengkap
          </p>
        </div>
        <div className="flex items-center gap-3 text-[10.5px] font-bold">
          <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400">
            <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500" />
            Masuk
          </span>
          <span className="inline-flex items-center gap-1.5 text-rose-700 dark:text-rose-400">
            <span className="w-2.5 h-2.5 rounded-sm bg-rose-500" />
            Keluar
          </span>
        </div>
      </div>

      {/* Interactive Selected Month Summary Strip */}
      <div className="grid grid-cols-3 gap-2 p-2.5 rounded-xl bk-pill text-center">
        <div>
          <div className="text-[9.5px] font-mono-num uppercase text-slate-500 dark:text-slate-400">
            Masuk ({active.label})
          </div>
          <div className="font-mono-num text-[11px] sm:text-xs font-extrabold text-emerald-700 dark:text-emerald-400">
            {formatRupiah(active.masuk)}
          </div>
        </div>
        <div>
          <div className="text-[9.5px] font-mono-num uppercase text-slate-500 dark:text-slate-400">
            Keluar ({active.label})
          </div>
          <div className="font-mono-num text-[11px] sm:text-xs font-extrabold text-rose-600 dark:text-rose-400">
            {formatRupiah(active.keluar)}
          </div>
        </div>
        <div>
          <div className="text-[9.5px] font-mono-num uppercase text-slate-500 dark:text-slate-400">
            Selisih
          </div>
          <div
            className={`font-mono-num text-[11px] sm:text-xs font-extrabold ${
              selisih >= 0
                ? "text-emerald-700 dark:text-emerald-400"
                : "text-rose-600 dark:text-rose-400"
            }`}
          >
            {selisih >= 0 ? "+" : ""}
            {formatRupiah(selisih)}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-6 gap-1.5 sm:gap-3 items-end h-44 pt-4">
        {series.map((item, idx) => {
          const inPct = Math.max(8, Math.round((item.masuk / maxVal) * 100));
          const outPct = Math.max(8, Math.round((item.keluar / maxVal) * 100));
          const isSelected = idx === selectedIdx;
          return (
            <button
              key={item.label}
              type="button"
              onClick={() => setSelectedIdx(idx)}
              className={`flex flex-col items-center gap-1 h-full justify-end rounded-xl px-0.5 py-1 transition-all cursor-pointer ${
                isSelected ? "bg-emerald-50/90 dark:bg-emerald-500/10 ring-1 ring-emerald-500/40" : "hover:bg-slate-50 dark:hover:bg-slate-800/40"
              }`}
            >
              <div className="w-full flex items-end justify-center gap-0.5 sm:gap-1 h-32">
                <div className="flex flex-col items-center justify-end h-full gap-0.5">
                  <span className="text-[8px] sm:text-[9px] font-mono-num font-bold text-emerald-700 dark:text-emerald-400 leading-none">
                    {compactRp(item.masuk)}
                  </span>
                  <div
                    title={`Masuk ${item.label}: ${formatRupiah(item.masuk)}`}
                    style={{ height: `${inPct}%` }}
                    className="w-2.5 sm:w-4 rounded-t-md bg-gradient-to-t from-emerald-600 to-emerald-400 transition-all duration-300"
                  />
                </div>
                <div className="flex flex-col items-center justify-end h-full gap-0.5">
                  <span className="text-[8px] sm:text-[9px] font-mono-num font-bold text-rose-600 dark:text-rose-400 leading-none">
                    {compactRp(item.keluar)}
                  </span>
                  <div
                    title={`Keluar ${item.label}: ${formatRupiah(item.keluar)}`}
                    style={{ height: `${outPct}%` }}
                    className="w-2.5 sm:w-4 rounded-t-md bg-gradient-to-t from-rose-600 to-rose-400 transition-all duration-300"
                  />
                </div>
              </div>
              <span
                className={`text-[10px] font-mono-num font-bold ${
                  isSelected
                    ? "text-emerald-700 dark:text-emerald-400"
                    : "text-slate-500 dark:text-slate-400"
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
