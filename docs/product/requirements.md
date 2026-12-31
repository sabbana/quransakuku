# Product requirements
## Vision and audience
Accessible Quran reading, listening, learning and reflection for everyone, including beginners and readers who benefit from visual aids. Visuals complement rather than replace scripture. No claim of proven learning outcomes until evaluated.
## Scope
| ID | Requirement | Acceptance |
|---|---|---|
| P01 | Guest-first PWA | Open reader without login; install on supported browser; fallback on unsupported browser |
| P02 | Complete Quran | Verified corpus covers 114 surahs; order and verse IDs match selected edition |
| P03 | Page and verse views | Switch views without losing current verse; page mapping matches approved edition |
| P04 | Indonesian first | UI and translation Indonesian; locale architecture supports future languages and RTL |
| P05 | Multiple qari | At least two licensed recitations for release; switching preserves verse, not raw time |
| P06 | Read | Search surah/juz, translation, audio, bookmarks and last read |
| P07 | Watch | Optional cinematic visual, synchronized recitation and subtitle, pause/seek/disable visuals |
| P08 | Learn | Reviewed tafsir, context and educational video with sources and clear labels |
| P09 | Offline | Download approved reading corpus; read without network after download; optional media downloads |
| P10 | Library | Local bookmarks, notes, history; account sync deferred until approved |
| P11 | Editorial | Draft, review, approve, publish, withdraw; immutable published versions |
| P12 | Free access | No ads, paywalls or mandatory donation; donation system deferred |
## MVP
Complete reading corpus, Indonesian translation, multiple qari, offline reading, five proposed pilot surahs (Al-Fatihah, Al-Fil, Al-Ma’un, Al-Asr, Al-Ikhlas), and Al-Anbiya 21:33 cinematic proof of concept. Pilot scope is a proposal, not a release promise. Learn and Watch show honest unavailable state for unpublished content. No native app, social feed, AI chatbot, automated tafsir or public contribution portal in MVP.
## Journey
Home → continue or select surah/juz → Read → optionally Watch or Learn → return to same verse. Guest bookmarks stay local; warn before clearing downloads or notes. No autoplay forced on reader.
