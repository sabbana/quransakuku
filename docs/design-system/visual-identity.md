# Design direction (proposed)
Calm, modern, respectful, minimal; muted green and warm neutral palette as candidate, not final brand. Arabic text primary; translation secondary; consistent spacing and accessible contrast. Read/Watch/Learn switch preserves verse. Navigation Home, Quran, Explore, Library, Settings. No infinite scroll designed for engagement. Use responsive page/verse views, media controls, clear AI illustration labels, source links and offline states. Validate actual font license and Arabic rendering before adoption.

## Local dummy reader

| Principle | Prototype behavior |
|---|---|
| Visual hierarchy | The reader title establishes context. The page or entry heading and active reading row lead within the content. Reference text sits below the dummy passage with less emphasis. |
| Spacing system | Use a 4 px-based spacing scale at default browser font size. Use smaller intervals within groups and larger intervals between sections. |
| Type scale | Use distinct display, section, reading, body and supporting text sizes in rem. |
| Semantic color | Use deep green for actions and active selections, ochre for the dummy-data notice, and red for errors. Pair color with text, an active marker or accessible control state. |
| Thumb zone | Keep previous, search and next actions at the bottom on narrow screens. Allow for the device safe area and use a minimum 48 px touch target at default browser font size. |
| Micro-interactions | Provide focus rings, press feedback, active-entry indication and search and restore feedback. Disable transitions and press movement when reduced motion is requested. |

## Local Tanzil reader (ADR 004)

| Principle | Implementation (`scripts/local-reader/reader.css`) |
|---|---|
| Visual hierarchy | Compact eyebrow + title header, elevated translucent toolbar, collapsed-by-default full controls panel, and prominent Arabic verse cards with an inline-start active accent bar. |
| Spacing system | 4 px-based rem scale (`--space-1` `0.25rem` through `--space-12` `3rem`), with tighter spacing inside control groups and wider spacing between reading sections. |
| Type scale | Distinct semantic roles (`--type-display`, `--type-section`, `--type-body`, `--type-small`, `--type-micro`) plus user-adjustable `--arabic-size` (`sm`/`md`/`lg`/`xl`). |
| Semantic color | Verified WCAG AA (>= 4.5:1) tokens across `light`, `sepia`, and `dark` themes (`--action`, `--notice-*`, `--error-*`, `--success-*`), paired with labels, borders, or `aria-pressed`. |
| Thumb zone | On narrow viewports (`<= 40rem`), `.quick-toolbar` anchors to the bottom edge with `safe-area-inset-bottom`, dialogs open as bottom sheets, and interactive controls use `--tap: 48px`. |
| Micro-interactions | `140–200 ms` eased hover/focus/active transitions, tactile press scale, rotating `<details>` chevron, dialog/sheet entry animations, and status pop-in — all disabled under `prefers-reduced-motion: reduce`. |

Design tokens, minimum touch targets, thumb-zone rules, reduced-motion coverage, and WCAG AA contrast ratios across `light`, `sepia`, `dark`, and `app/styles.css` are automatically verified by `scripts/local-reader/design-tokens.test.mts` in `npm test` and CI.
