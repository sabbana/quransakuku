# Design Principles — Qur’an Saku

**Status:** Proposed Design System Harness v1.0 (awaiting owner sign-off under **D08**; does not override approved ADRs or pending decisions).  
**Aligned with:** `AGENTS.md`, `docs/product/requirements.md` (P01–P12), `docs/product/business-rules.md` (BR01–BR10), `docs/governance/content-policy.md`, `docs/governance/visual-standard.md`, `docs/design-system/Quran_Saku_Design_System.md`.

## Core Direction: Quiet Clarity

Qur’an Saku should feel like a calm personal reading room and a curated documentary library — **never** a social feed, marketing funnel, or AI showcase. Sacred text is always primary; UI chrome, controls, and creative visuals remain respectful and subordinate.

## The 6 Core UX Principles

| Principle | Rule | Concrete Standard |
|---|---|---|
| **1. Visual Hierarchy** | Scripture leads every reading view. Metadata, chrome, and actions yield quietly behind it. | Clear separation: compact eyebrow/title header → elevated subtle toolbar → prominent Arabic verse card (with inline-start active accent bar) → secondary translation → restrained metadata/actions. Use whitespace and subtle dividers rather than nested cards. |
| **2. Spacing System** | All layout rhythm derives from a strict **4 px-based rem scale**. | `--space-1` (`0.25rem` / 4 px) through `--space-16` (`4rem` / 64 px). Tight intervals within a control group (`--space-1`–`--space-2`); generous intervals between distinct sections (`--space-6`–`--space-8`). |
| **3. Type Scale** | Semantic UI type scale stays separate from user-adjustable Arabic scripture scale. | UI roles in `rem`: display, section, heading, body (`1rem`), small (`0.8125rem`), micro (`0.75rem`, minimum readable floor). Arabic verses: user-adjustable `sm`/`md`/`lg`/`xl` (`1.45rem`–`3.1rem` / `28–48 px`), generous line-height (`1.95–2.25`), **zero letter-spacing**, explicit `lang="ar" dir="rtl"`. |
| **4. Semantic Color** | Color expresses **role and state**, never decoration. Components never hardcode hex values. | Every surface, text, border, action, notice, error, and success role resolves through semantic CSS variables across all 6 proposed themes (`light`/`dark`/`system`). Always pair color with text, border, icon, or ARIA state (`aria-pressed`, `role="status"`). Target **WCAG 2.2 AA (>= 4.5:1)**. |
| **5. Mobile Thumb Zone** | Primary frequent controls belong within natural one-handed thumb reach on narrow screens. | On mobile (`< 768px`), keep primary navigation/quick actions anchored to the bottom edge with `env(safe-area-inset-*)`, open dialogs as bottom sheets, add matching bottom scroll padding so the last verse is never occluded, and enforce **`>= 48px` (`--tap`)** touch targets. |
| **6. Micro-interactions** | Motion clarifies state changes without spectacle or distraction. | Fast, calm easing (`140–200 ms`, `cubic-bezier(0.2, 0, 0, 1)`): hover tints (under `@media (hover: hover)`), focus rings (`2–3 px` with offset), tactile press feedback, rotating disclosure chevrons, dialog/sheet entry, live status updates. **Zero** decorative bounce/shimmer loops. Disable transitions, animations, and press transforms under `prefers-reduced-motion: reduce`. |

## Non-Negotiable Product & Quran Integrity Rules

1. **Immutable sacred text (BR02):** Canonical Arabic bytes are read-only at runtime. Never strip, normalize, or inject markup inside display scripture text. Search normalization uses a derived index only. Display-only Basmala separation must stay lossless (`basmala + " " + verse === entry.text`).
2. **Layer separation (BR03):** Keep sacred Arabic, translation, tafsir, scientific context, personal reflection, and creative visuals visibly distinct with explicit provenance and license links.
3. **Honest states:** Never invent scripture, tafsir, translations, audio timings, history, or download progress. Unpublished Watch/Learn features display honest unavailable states pointing back to Read.
4. **No dark patterns (P12 / BR07):** No ads, paywalls, forced login, forced autoplay, engagement ranking, infinite recommendation feeds, or tracking by default.
5. **RTL & Multilingual Readiness (P04):** Use CSS logical properties (`margin-inline`, `padding-inline`, `border-inline-start`, `text-align: start`) everywhere so Indonesian, Arabic, and future locales work cleanly.
6. **Visual Restraint (BR06):** No depiction of Allah or prophets/messengers. Never bake text or Arabic scripture into generated video/image frames. Label illustrations clearly (e.g., `Ilustrasi — tidak berskala`).

## Anti-AI-Clutter Guardrails

Explicitly avoid:
- Heavy gradients, glassmorphism gimmicks, glowing neon accents, or saturated purple/blue SaaS defaults.
- Nested card-inside-card-inside-card boxes (prefer clean dividers and whitespace).
- Decorative pill badges on every item (reserve pills for semantic state or verse coordinates).
- Unnecessary section headings or verbose helper copy crowding reading screens.
- Emoji-stuffed controls or flashy hero banners competing with Quran text.
- Copying prototype inline styles or embedded reference PNGs into production code.
