# Logical data model
| Entity | Key fields / constraints |
|---|---|
| corpus_release | id, edition, source, license, checksum, verified_at |
| verse | release_id, surah, ayah, exact_text; unique release/surah/ayah |
| page_mapping | release_id, page, verse_id, segment offsets if needed; approved layout |
| reference | id, type, author, edition, URL, license, attribution |
| translation | verse_id, locale, reference_id, text, version |
| content_version | id, content_id, version, type, locale, status, manifest_hash |
| content_range | version_id, release_id, start_verse, end_verse; valid ordered bounds |
| asset | id, object_key, checksum, mime, duration_ms, license, provenance |
| recording | id, qari, source, license, asset_id, version |
| cue | recording_id, content_version_id, start_ms, end_ms, verse_id, asset_id |
| review | version_id, reviewer_id, role, decision, rationale, timestamp |
| audit | actor, action, entity, version, timestamp |
Guest bookmark/note/history in IndexedDB; no server user table until sync approved. Published versions immutable; new version invalidates approvals. Use foreign keys, uniqueness, transactions, nonnegative duration and ordered cue bounds. Do not normalize canonical Arabic text for display; search index may use derived normalization only.
