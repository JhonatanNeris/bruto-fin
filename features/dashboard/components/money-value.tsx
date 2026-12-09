"use client";

import { cn, formatCurrency } from "@/lib/utils";

interface MoneyValueProps {
    cents: number;
    privacyMode?: boolean;
    signed?: boolean;
    compact?: boolean;
    className?: string;
}

export function MoneyValue({
    cents,
    privacyMode = false,
    signed = false,
    compact = false,
    className,
}: MoneyValueProps) {
    const absFormatted = formatCurrency(Math.abs(cents), compact);
    let display: string;

    if (signed) {
        if (cents > 0) display = `+${absFormatted}`;
        else if (cents < 0) display = `−${absFormatted}`;
        else display = absFormatted;
    } else {
        display = cents < 0 ? `−${absFormatted}` : absFormatted;
    }

    return (
        <span
            className={cn(
                "font-mono tabular-nums transition-[filter] duration-200",
                privacyMode && "blur-[7px] select-none",
                className
            )}
            aria-label={privacyMode ? "Valor oculto pelo modo privacidade" : display}
        >
            {display}
        </span>
    );
}
