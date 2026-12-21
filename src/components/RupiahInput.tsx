"use client";

import React from "react";

interface RupiahInputProps {
  value: number | string;
  onChange: (num: number) => void;
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
  className?: string;
  id?: string;
  ariaLabel?: string;
}

export function formatDots(val: number | string): string {
  const digits = String(val ?? "").replace(/[^\d]/g, "");
  if (!digits) return "";
  return Number(digits).toLocaleString("id-ID");
}

export function RupiahInput({
  value,
  onChange,
  placeholder = "0",
  disabled = false,
  required = false,
  className = "",
  id,
  ariaLabel,
}: RupiahInputProps) {
  const displayValue =
    value === "" || value === null || value === undefined
      ? ""
      : formatDots(value);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digits = e.target.value.replace(/[^\d]/g, "");
    onChange(digits ? Number(digits) : 0);
  };

  return (
    <input
      id={id}
      type="text"
      inputMode="numeric"
      aria-label={ariaLabel}
      required={required}
      disabled={disabled}
      placeholder={placeholder}
      value={displayValue}
      onChange={handleChange}
      className={className}
    />
  );
}
