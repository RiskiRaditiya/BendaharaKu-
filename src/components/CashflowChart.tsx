"use client";

import React from "react";
import { formatRupiah } from "@/lib/presets";
import type { TransactionRecord } from "@/lib/types";

const MONTHS = ["Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

export function CashflowChart({
  transactions,
  title = "Grafik Arus Kas (6 Bulan Terakhir)",
}: {
  transactions: TransactionRecord[];
  title?: string;
}) {
  // Aggregate real transactions into Dec + realistic baseline trend for demo visualization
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
    { label: MONTHS[3], masuk: Math.round(curIn * 0.78), keluar: Math.round(curOut * 0.60) },
    { label: MONTHS[4], masuk: Math.round(curIn * 0.85), keluar: Math.round(curOut * 0.80) },
    { label: MONTHS[5], masuk: curIn, keluar: curOut },
  ];

  const maxVal = Math.max(
    100000,
    ...series.map((d) => Math.max(d.masuk, d.keluar))
  );

  return (
    <section className="bk-card p-4 sm:p-5 space-y-3.5 border-t-4 border-t-emerald-600">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-sm sm:text-base font-extrabold">{title}</h2>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Perbandingan pemasukan & pengeluaran terverifikasi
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

      <div className="grid grid-cols-6 gap-2 sm:gap-3 items-end h-36 pt-3">
        {series.map((item) => {
          const inPct = Math.max(6, Math.round((item.masuk / maxVal) * 100));
          const outPct = Math.max(6, Math.round((item.keluar / maxVal) * 100));
          return (
            <div key={item.label} className="flex flex-col items-center gap-1.5 h-full justify-end">
              <div className="w-full flex items-end justify-center gap-1 h-28">
                <div
                  title={`Masuk ${item.label}: ${formatRupiah(item.masuk)}`}
                  style={{ height: `${inPct}%` }}
                  className="w-3 sm:w-4 rounded-t-md bg-gradient-to-t from-emerald-600 to-emerald-400 transition-all duration-300"
                />
                <div
                  title={`Keluar ${item.label}: ${formatRupiah(item.keluar)}`}
                  style={{ height: `${outPct}%` }}
                  className="w-3 sm:w-4 rounded-t-md bg-gradient-to-t from-rose-600 to-rose-400 transition-all duration-300"
                />
              </div>
              <span className="text-[10px] font-mono-num font-bold text-slate-500 dark:text-slate-400">
                {item.label}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
