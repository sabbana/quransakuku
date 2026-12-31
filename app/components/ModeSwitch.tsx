"use client";

import type { KeyboardEvent } from "react";

export type ExperienceMode = "read" | "watch" | "learn";

export type ModeOption = {
  id: ExperienceMode;
  label: string;
  panelId?: string;
};

const defaultModes: readonly ModeOption[] = [
  { id: "read", label: "Baca" },
  { id: "watch", label: "Tonton" },
  { id: "learn", label: "Pelajari" },
];

export type ModeSwitchProps = {
  value: ExperienceMode;
  onChange: (next: ExperienceMode) => void;
  options?: readonly ModeOption[];
  ariaLabel?: string;
};

export function ModeSwitch({
  value,
  onChange,
  options = defaultModes,
  ariaLabel = "Mode pengalaman",
}: ModeSwitchProps) {
  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const isRtl = typeof document !== "undefined" && document.documentElement.dir === "rtl";
    const step =
      event.key === "ArrowRight" ? (isRtl ? -1 : 1)
      : event.key === "ArrowLeft" ? (isRtl ? 1 : -1)
      : 0;
    if (step === 0) return;
    event.preventDefault();
    const nextIndex = (index + step + options.length) % options.length;
    onChange(options[nextIndex].id);
  };

  return (
    <div className="qs-mode-switch" role="tablist" aria-label={ariaLabel}>
      {options.map((option, index) => {
        const selected = option.id === value;
        return (
          <button
            key={option.id}
            type="button"
            role="tab"
            className="qs-mode-tab"
            aria-selected={selected}
            aria-controls={option.panelId}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(option.id)}
            onKeyDown={(event) => handleKeyDown(event, index)}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
