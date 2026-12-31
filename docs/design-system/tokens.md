# Semantic Design Tokens & Theme Matrix

**Status:** Proposal (pending **D08** owner approval). Reference stylesheet: [tokens.css](tokens.css).  
**Rule:** Application components MUST use semantic tokens only — **never** hardcode hex/RGB colors, font families, spacing pixels, or z-index literals.

## 1. Proposed Theme Options (6 Themes × Light & Dark = 12 Palettes)

All 12 palettes were mathematically verified against **WCAG 2.2 AA (`>= 4.5:1`)** across 15 foreground/background pairs (`180/180` pass, zero failures).

| Theme ID (`data-theme`) | Display Name | Default Polarity | Character | Light min–max contrast | Dark min–max contrast |
|---|---|---|---|---|---|
| `sakinah` *(default proposed)* | **Sakinah** | Light | Warm paper & calm forest green (unified from `Quran_Saku_Design_System.md`) | `5.40:1 – 13.93:1` | `6.19:1 – 15.02:1` |
| `sandstone` | **Sandstone** | Light | Warm parchment & muted terracotta | `5.31:1 – 14.98:1` | `6.82:1 – 15.37:1` |
| `olive-garden` | **Olive Garden** | Light | Quiet olive leaf & soft cream | `5.28:1 – 14.66:1` | `6.82:1 – 15.17:1` |
| `ocean-mist` | **Ocean Mist** | Light | Cool coastal slate & calm teal | `5.48:1 – 15.11:1` | `6.50:1 – 15.41:1` |
| `pearl-mauve` | **Pearl & Mauve** | Light | Soft pearl & restrained muted plum | `5.44:1 – 15.38:1` | `6.94:1 – 15.66:1` |
| `midnight-emerald` | **Midnight Emerald** | **Dark-first** | Deep serene emerald night (with light complement) | `5.41:1 – 15.86:1` | `7.10:1 – 16.42:1` |

*Pairs checked per palette:* `--ink` on `--canvas`/`--surface`/`--surface-muted`; `--ink-secondary` on `--canvas`/`--surface`/`--surface-muted`; `--on-primary` on `--primary`; `--primary` on `--surface`/`--surface-muted`; `--accent` on `--accent-bg`/`--surface`; `--danger` on `--danger-bg`/`--surface`; `--success` on `--success-bg`/`--surface`.

## 2. Theme Resolution Contract (`light` / `dark` / `system` + Theme ID)

Store one validated local preference object in `localStorage` (no account or network required):
```ts
type ColorModePref = "light" | "dark" | "system";
type ThemeId = "sakinah" | "sandstone" | "olive-garden" | "ocean-mist" | "pearl-mauve" | "midnight-emerald";
```
Resolution on startup (before first paint to avoid flash of wrong theme):
1. Determine resolved mode: if `colorMode === "system"`, follow `matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"`; otherwise use `colorMode`. (Exception: if user explicitly selects `midnight-emerald` while `colorMode === "system"` and has not forced `"light"`, it defaults naturally to dark.)
2. Set `document.documentElement.dataset.theme = themeId` and `document.documentElement.dataset.colorMode = resolvedMode`.
3. Update `<meta name="theme-color">` dynamically to match `--canvas` so mobile browser bars blend calmly.
4. Listen to `matchMedia("(prefers-color-scheme: dark)")` `change` events when `colorMode === "system"`.
5. Validate stored values and fall back cleanly to `{ themeId: "sakinah", colorMode: "system" }` if storage is corrupt or blocked.

## 3. Token Categories

- **Spacing (4 px base):** `--space-1` (4px), `--space-2` (8px), `--space-3` (12px), `--space-4` (16px), `--space-5` (20px), `--space-6` (24px), `--space-8` (32px), `--space-12` (48px), `--space-16` (64px).
- **UI Type Scale:** `--type-display`, `--type-section`, `--type-heading`, `--type-body`, `--type-ui`, `--type-small`, `--type-micro` (`12px` hard floor for legibility).
- **Arabic Type Scale:** `--arabic-size` & `--arabic-leading` controlled by `data-arabic-size="sm|md|lg|xl"`; font family controlled by `data-arabic-font="amiri|scheherazade|noto|system"` (using already verified **SIL OFL 1.1** fonts — UI font license remains open under **D08**).
- **Shape & Elevation:** `--radius-sm` (8px), `--radius` (12px), `--radius-lg` (18px), `--radius-pill`; subtle `--shadow-sm`, `--shadow-md`, `--shadow-bar`.
- **Safe Areas & Targets:** `--tap: 48px`, `--safe-top/right/bottom/left`, `--reader-max-width: 47.5rem`, `--rail-width`, `--aside-width`.
- **Z-Index Layers:** `--z-base`, `--z-sticky`, `--z-nav`, `--z-overlay`, `--z-dialog`, `--z-toast`.
- **Motion:** `--motion-fast` (`140ms`), `--motion-base` (`200ms`), `--ease-out` — all collapse to `0ms` under `prefers-reduced-motion: reduce`.

## 4. Mapping Note vs Existing Files

- `Quran_Saku_Design_System.md` (`#F7F6F0` / `#205B49`) and `scripts/local-reader/reader.css` (`#f6f3ea` / `#1a523e`) diverge slightly; `tokens.css` unifies both under **`sakinah`** (`#F7F6F0` / `#205B49`).
- `scripts/local-reader/reader.css` currently uses `--action`, `--selected`, `--muted`, `--notice-*`, `--error-*`. Migration during UI implementation should map them cleanly onto `--primary`, `--surface-muted`, `--ink-secondary`, `--accent-*`, and `--danger-*`.
