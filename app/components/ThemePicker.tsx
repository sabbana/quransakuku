"use client";

import { useId } from "react";
import { COLOR_MODE_OPTIONS, THEME_OPTIONS } from "../lib/theme";
import { useTheme } from "./ThemeProvider";

export function ThemePicker() {
  const { theme, colorMode, setTheme, setColorMode } = useTheme();
  const modeGroupName = useId();
  const themeGroupName = useId();

  return (
    <div className="qs-theme-picker">
      <fieldset className="qs-theme-fieldset">
        <legend>Mode warna</legend>
        <div className="qs-mode-row">
          {COLOR_MODE_OPTIONS.map((mode) => {
            const checked = colorMode === mode.id;
            return (
              <label
                key={mode.id}
                className={`qs-btn qs-radio-btn ${checked ? "qs-btn-primary" : ""}`}
              >
                <input
                  type="radio"
                  name={modeGroupName}
                  value={mode.id}
                  checked={checked}
                  onChange={() => setColorMode(mode.id)}
                  className="qs-sr-only"
                />
                <span>{mode.label}</span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <fieldset className="qs-theme-fieldset">
        <legend>Pilihan palet tema</legend>
        <div className="qs-theme-grid">
          {THEME_OPTIONS.map((option) => {
            const checked = theme === option.id;
            return (
              <label key={option.id} className="qs-theme-option">
                <input
                  type="radio"
                  name={themeGroupName}
                  value={option.id}
                  checked={checked}
                  onChange={() => setTheme(option.id)}
                  className="qs-sr-only"
                />
                <span className="qs-theme-swatch" aria-hidden="true" />
                <span>{option.label}</span>
              </label>
            );
          })}
        </div>
      </fieldset>
    </div>
  );
}
