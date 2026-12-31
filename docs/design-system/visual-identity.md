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
