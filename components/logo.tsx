import { useId } from "react";
import { cn } from "@/lib/utils";

type LogoSize = "sm" | "md" | "lg";

const SIZE_MAP: Record<LogoSize, { icon: number; text: string }> = {
  sm: { icon: 26, text: "text-base" },
  md: { icon: 30, text: "text-lg" },
  lg: { icon: 36, text: "text-xl" },
};

export function LogoMark({
  size = 30,
  className,
}: {
  size?: number;
  className?: string;
}) {
  const uid = useId().replace(/:/g, "");
  const bgId = `bf-bg-${uid}`;
  const rimId = `bf-rim-${uid}`;
  const topFacetId = `bf-top-${uid}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={cn("shrink-0 drop-shadow-xs", className)}
    >
      <defs>
        <linearGradient
          id={bgId}
          x1="4"
          y1="2"
          x2="28"
          y2="30"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#12211A" />
          <stop offset="100%" stopColor="#070C0A" />
        </linearGradient>
        <linearGradient
          id={rimId}
          x1="2"
          y1="2"
          x2="30"
          y2="30"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#34D399" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#059669" stopOpacity="0.22" />
        </linearGradient>
        <linearGradient
          id={topFacetId}
          x1="7"
          y1="6"
          x2="25"
          y2="16"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#6EE7B7" />
          <stop offset="100%" stopColor="#10B981" />
        </linearGradient>
      </defs>

      {/* Obsidian squircle badge */}
      <rect x="1" y="1" width="30" height="30" rx="8" fill={`url(#${bgId})`} />
      <rect
        x="1.5"
        y="1.5"
        width="29"
        height="29"
        rx="7.5"
        stroke={`url(#${rimId})`}
        strokeWidth="1"
      />

      {/* Lapidated geometric cube facets */}
      <path d="M16 6L25 11L16 16L7 11L16 6Z" fill={`url(#${topFacetId})`} />
      <path
        d="M7 11L16 16V26L7 21V11Z"
        fill="#10B981"
        fillOpacity="0.26"
      />
      <path
        d="M16 16L25 11V21L16 26V16Z"
        fill="#059669"
        fillOpacity="0.52"
      />

      {/* Crisp geometric edges */}
      <path
        d="M16 6L25 11V21L16 26L7 21V11L16 6Z"
        stroke="#34D399"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M7 11L16 16L25 11M16 16V26"
        stroke="#6EE7B7"
        strokeOpacity="0.85"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />

      {/* Signature diagonal balance glint */}
      <path
        d="M20.5 13.5L11.5 18.5"
        stroke="#ECFDF5"
        strokeWidth="1.55"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Logo({
  className,
  inverted = false,
  showText = true,
  size = "md",
}: {
  className?: string;
  inverted?: boolean;
  showText?: boolean;
  size?: LogoSize;
}) {
  const { icon, text } = SIZE_MAP[size];

  return (
    <div className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark size={icon} />
      {showText && (
        <span
          className={cn(
            "font-headline font-extrabold tracking-tight leading-none group-data-[collapsible=icon]:hidden",
            text,
            inverted ? "text-white" : "text-foreground"
          )}
        >
          Bruto{" "}
          <span
            className={
              inverted
                ? "text-emerald-400"
                : "text-emerald-600 dark:text-emerald-400"
            }
          >
            Fin
          </span>
        </span>
      )}
    </div>
  );
}
