"use client";

import * as React from "react";
import { Input } from "@/components/ui/input";
import {
  DEFAULT_MAX_CENTS,
  formatCentsDisplay,
  parsePastedCurrency,
} from "@/lib/currency";
import { cn } from "@/lib/utils";

export interface CurrencyInputProps
  extends Omit<
    React.ComponentProps<"input">,
    "value" | "defaultValue" | "onChange" | "type"
  > {
  valueCents: number;
  onValueChange: (cents: number) => void;
  allowNegative?: boolean;
  maxCents?: number;
}

export function CurrencyInput({
  valueCents,
  onValueChange,
  allowNegative = false,
  maxCents = DEFAULT_MAX_CENTS,
  className,
  disabled,
  onKeyDown,
  onPaste,
  ...props
}: CurrencyInputProps) {
  const [negativeZero, setNegativeZero] = React.useState(false);

  const isNegative =
    allowNegative && (valueCents < 0 || (valueCents === 0 && negativeZero));
  const displayValue =
    valueCents === 0 && isNegative ? "-0,00" : formatCentsDisplay(valueCents);

  const toggleSign = () => {
    if (!allowNegative || disabled) return;
    if (valueCents === 0) {
      setNegativeZero((prev) => !prev);
    } else {
      setNegativeZero(false);
      onValueChange(-valueCents);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    const digitsOnly = raw.replace(/\D/g, "");
    if (!digitsOnly) {
      setNegativeZero(false);
      onValueChange(0);
      return;
    }

    const numeric = Math.min(Number(digitsOnly), maxCents);
    if (!Number.isFinite(numeric)) return;

    const wantsNegative =
      allowNegative && (raw.includes("-") || (isNegative && !raw.includes("+")));
    setNegativeZero(wantsNegative && numeric === 0);
    onValueChange(wantsNegative ? -numeric : numeric);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (allowNegative && e.key === "-") {
      e.preventDefault();
      toggleSign();
      return;
    }

    if (allowNegative && e.key === "+") {
      e.preventDefault();
      setNegativeZero(false);
      if (valueCents < 0) {
        onValueChange(Math.abs(valueCents));
      }
      return;
    }

    onKeyDown?.(e);
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const text = e.clipboardData.getData("text");
    const parsed = parsePastedCurrency(text, allowNegative);
    if (parsed !== null) {
      e.preventDefault();
      const clamped =
        parsed < 0
          ? -Math.min(Math.abs(parsed), maxCents)
          : Math.min(parsed, maxCents);
      setNegativeZero(false);
      onValueChange(clamped);
      return;
    }
    onPaste?.(e);
  };

  return (
    <div className="relative">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-xs font-semibold text-muted-foreground select-none"
      >
        R$
      </span>
      <Input
        {...props}
        type="text"
        inputMode="numeric"
        disabled={disabled}
        value={displayValue}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        onPaste={handlePaste}
        className={cn(
          "pl-9 font-mono tabular-nums",
          allowNegative && "pr-12",
          isNegative && "text-rose-600 dark:text-rose-400",
          className
        )}
      />
      {allowNegative && (
        <button
          type="button"
          disabled={disabled}
          onClick={toggleSign}
          aria-label={
            isNegative
              ? "Tornar valor positivo"
              : "Tornar valor negativo"
          }
          title={
            isNegative
              ? "Clique para tornar positivo"
              : "Clique para tornar negativo"
          }
          className={cn(
            "absolute top-1/2 right-1.5 -translate-y-1/2 rounded-md border px-1.5 py-0.5 font-mono text-xs font-semibold transition-colors cursor-pointer disabled:pointer-events-none disabled:opacity-50",
            isNegative
              ? "border-rose-500/40 bg-rose-500/10 text-rose-600 hover:bg-rose-500/20 dark:text-rose-400"
              : "border-border bg-muted/70 text-muted-foreground hover:bg-muted hover:text-foreground"
          )}
        >
          +/-
        </button>
      )}
    </div>
  );
}
