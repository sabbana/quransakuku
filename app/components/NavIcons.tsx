type IconProps = {
  className?: string;
};

const baseProps = {
  width: 22,
  height: 22,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.75,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

export function HomeIcon({ className }: IconProps) {
  return (
    <svg {...baseProps} aria-hidden="true" className={className}>
      <path d="M3 10.5 12 3l9 7.5" />
      <path d="M5.5 9.5V20h13V9.5" />
      <path d="M9.5 20v-6h5v6" />
    </svg>
  );
}

export function QuranIcon({ className }: IconProps) {
  return (
    <svg {...baseProps} aria-hidden="true" className={className}>
      <path d="M2.5 6.5c3-1.2 6.5-1 9.5 1 3-2 6.5-2.2 9.5-1v11c-3-1.2-6.5-1-9.5 1-3-2-6.5-2.2-9.5-1z" />
      <path d="M12 7.5v11" />
    </svg>
  );
}

export function ExploreIcon({ className }: IconProps) {
  return (
    <svg {...baseProps} aria-hidden="true" className={className}>
      <circle cx="12" cy="12" r="9" />
      <path d="m15.5 8.5-2.1 4.9-4.9 2.1 2.1-4.9z" />
    </svg>
  );
}

export function LibraryIcon({ className }: IconProps) {
  return (
    <svg {...baseProps} aria-hidden="true" className={className}>
      <path d="M6.5 4h11a1 1 0 0 1 1 1v15l-6.5-3.8L5.5 20V5a1 1 0 0 1 1-1z" />
    </svg>
  );
}

export function SettingsIcon({ className }: IconProps) {
  return (
    <svg {...baseProps} aria-hidden="true" className={className}>
      <path d="M4 7h10" />
      <path d="M18 7h2" />
      <circle cx="16" cy="7" r="2" />
      <path d="M4 17h2" />
      <path d="M10 17h10" />
      <circle cx="8" cy="17" r="2" />
    </svg>
  );
}
