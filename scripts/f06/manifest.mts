export type ManifestStatus = "draft" | "in_review" | "approved" | "published" | "withdrawn";
export type AssetKind = "motion-with-still-fallback" | "still";

export type VerseRange = {
  surah: number;
  start_ayah: number;
  end_ayah: number;
};

export type F06Asset = {
  id: string;
  kind: AssetKind;
  still_fallback_id?: string;
  mime: string;
  bytes: number;
  sha256: string;
  license: string;
  provenance: string;
  label: string;
  embedded_text: false;
};

export type F06Cue = {
  verse: string;
  start_ms: number;
  end_ms: number;
  asset_id: string;
  note?: string;
};

export type F06Recording = {
  recording_id: string;
  recording_version: string;
  duration_ms: number;
  cues: F06Cue[];
};

export type F06Subtitle = {
  locale: string;
  reference_id: string;
  source_version: string;
  mode: "separate-overlay-never-baked-into-frames";
};

export type F06Review = {
  status: ManifestStatus;
  author_id?: string | null;
  reviewer_id: string | null;
  reviewed_at: string | null;
  decision: "approved" | "rejected" | "withdrawn" | null;
  rationale?: string | null;
};

export type F06Manifest = {
  schema_version: 1;
  content_id: string;
  content_version: string;
  status: ManifestStatus;
  corpus_release: string;
  verse_ranges: VerseRange[];
  style: string;
  sound_policy: string;
  assets: F06Asset[];
  recordings: F06Recording[];
  subtitles: F06Subtitle[];
  review: F06Review;
};

export type ValidationResult =
  | { ok: true; manifest: F06Manifest }
  | { ok: false; errors: string[] };

const validStatuses = new Set<string>(["draft", "in_review", "approved", "published", "withdrawn"]);
const validAssetKinds = new Set<string>(["motion-with-still-fallback", "still"]);
const validDecisions = new Set<string>(["approved", "rejected", "withdrawn"]);
const sha256Pattern = /^[0-9a-f]{64}$/;
const verseKeyPattern = /^(\d{1,3}):(\d{1,3})$/;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function isPendingValue(value: string): boolean {
  return value.trim().toUpperCase().startsWith("PENDING");
}

function expandVerseKeys(ranges: readonly VerseRange[]): Set<string> {
  const keys = new Set<string>();
  for (const range of ranges) {
    for (let ayah = range.start_ayah; ayah <= range.end_ayah; ayah += 1) {
      keys.add(`${range.surah}:${ayah}`);
    }
  }
  return keys;
}

function isValidIsoTimestamp(value: string): boolean {
  return !Number.isNaN(Date.parse(value));
}

function timingSignature(cues: readonly F06Cue[]): string {
  return cues.map((cue) => `${cue.verse}@${cue.start_ms}-${cue.end_ms}`).join("|");
}

export function validateF06Manifest(raw: unknown): ValidationResult {
  const errors: string[] = [];
  if (!isRecord(raw)) {
    return { ok: false, errors: ["Manifest must be a JSON object."] };
  }

  if (raw.schema_version !== 1) {
    errors.push("schema_version must be integer 1.");
  }
  for (const field of [
    "content_id",
    "content_version",
    "corpus_release",
    "style",
    "sound_policy",
  ] as const) {
    if (!isNonEmptyString(raw[field])) {
      errors.push(`${field} must be a non-empty string.`);
    }
  }

  const status = raw.status;
  if (typeof status !== "string" || !validStatuses.has(status)) {
    errors.push("status must be draft, in_review, approved, published, or withdrawn.");
  }
  const isDraft = status === "draft";
  const requiresApproval = status === "approved" || status === "published";

  if (!isDraft && isNonEmptyString(raw.corpus_release) && isPendingValue(raw.corpus_release)) {
    errors.push("corpus_release cannot remain PENDING outside draft status.");
  }
  if (!isDraft && raw.sound_policy === "recitation-only-no-music-pending-d06") {
    errors.push("sound_policy must be confirmed under D06 before leaving draft status.");
  }

  // Verse ranges
  const verseRanges: VerseRange[] = [];
  if (!Array.isArray(raw.verse_ranges) || raw.verse_ranges.length === 0) {
    errors.push("verse_ranges must be a non-empty array.");
  } else {
    raw.verse_ranges.forEach((item, index) => {
      if (!isRecord(item)) {
        errors.push(`verse_ranges[${index}] must be an object.`);
        return;
      }
      const { surah, start_ayah, end_ayah } = item;
      if (
        !Number.isInteger(surah) ||
        (surah as number) < 1 ||
        (surah as number) > 114 ||
        !Number.isInteger(start_ayah) ||
        (start_ayah as number) < 1 ||
        !Number.isInteger(end_ayah) ||
        (end_ayah as number) < (start_ayah as number)
      ) {
        errors.push(`verse_ranges[${index}] has invalid surah/ayah integers.`);
        return;
      }
      verseRanges.push({
        surah: surah as number,
        start_ayah: start_ayah as number,
        end_ayah: end_ayah as number,
      });
    });
  }
  const expectedVerses = expandVerseKeys(verseRanges);

  // Assets
  const assetsById = new Map<string, F06Asset>();
  const assetsToCheckFallback: Array<{ index: number; id: string; fallbackId: unknown }> = [];
  if (!Array.isArray(raw.assets) || raw.assets.length === 0) {
    errors.push("assets must be a non-empty array.");
  } else {
    raw.assets.forEach((item, index) => {
      if (!isRecord(item)) {
        errors.push(`assets[${index}] must be an object.`);
        return;
      }
      const id = item.id;
      if (!isNonEmptyString(id)) {
        errors.push(`assets[${index}].id must be a non-empty string.`);
        return;
      }
      if (assetsById.has(id)) {
        errors.push(`Duplicate asset id "${id}".`);
        return;
      }
      if (typeof item.kind !== "string" || !validAssetKinds.has(item.kind)) {
        errors.push(`assets[${index}].kind must be "motion-with-still-fallback" or "still".`);
      }
      if (item.embedded_text !== false) {
        errors.push(`assets[${index}].embedded_text must strictly be false (no baked-in text).`);
      }
      if (!Number.isInteger(item.bytes) || (item.bytes as number) < 0) {
        errors.push(`assets[${index}].bytes must be a non-negative integer.`);
      } else if (!isDraft && (item.bytes as number) === 0) {
        errors.push(`assets[${index}].bytes must be > 0 outside draft status.`);
      }
      for (const field of ["mime", "sha256", "license", "provenance", "label"] as const) {
        if (!isNonEmptyString(item[field])) {
          errors.push(`assets[${index}].${field} must be a non-empty string.`);
        } else if (!isDraft && field !== "label" && isPendingValue(item[field] as string)) {
          errors.push(`assets[${index}].${field} cannot remain PENDING outside draft status.`);
        }
      }
      if (!isDraft && isNonEmptyString(item.sha256) && !sha256Pattern.test(item.sha256)) {
        errors.push(`assets[${index}].sha256 must be 64 lowercase hex characters.`);
      }
      if (item.kind === "motion-with-still-fallback") {
        assetsToCheckFallback.push({ index, id, fallbackId: item.still_fallback_id });
      }
      assetsById.set(id, item as unknown as F06Asset);
    });
  }

  for (const { index, id, fallbackId } of assetsToCheckFallback) {
    if (!isNonEmptyString(fallbackId)) {
      errors.push(`assets[${index}] ("${id}") must declare still_fallback_id.`);
      continue;
    }
    if (fallbackId === id) {
      errors.push(`assets[${index}] ("${id}") cannot reference itself as still_fallback_id.`);
      continue;
    }
    const fallbackAsset = assetsById.get(fallbackId);
    if (fallbackAsset?.kind !== "still") {
      errors.push(
        `assets[${index}] ("${id}") still_fallback_id "${fallbackId}" must reference an existing asset with kind "still".`,
      );
    }
  }

  // Recordings & cues
  const recordingIds = new Set<string>();
  const nonDraftTimingSignatures = new Map<string, string>();
  if (!Array.isArray(raw.recordings) || raw.recordings.length === 0) {
    errors.push("recordings must be a non-empty array.");
  } else {
    raw.recordings.forEach((item, recIndex) => {
      if (!isRecord(item)) {
        errors.push(`recordings[${recIndex}] must be an object.`);
        return;
      }
      const recordingId = item.recording_id;
      if (!isNonEmptyString(recordingId)) {
        errors.push(`recordings[${recIndex}].recording_id must be a non-empty string.`);
      } else {
        if (recordingIds.has(recordingId)) {
          errors.push(`Duplicate recording_id "${recordingId}".`);
        }
        recordingIds.add(recordingId);
        if (!isDraft && isPendingValue(recordingId)) {
          errors.push(`recordings[${recIndex}].recording_id cannot remain PENDING outside draft status.`);
        }
      }
      if (!isNonEmptyString(item.recording_version)) {
        errors.push(`recordings[${recIndex}].recording_version must be a non-empty string.`);
      } else if (!isDraft && isPendingValue(item.recording_version)) {
        errors.push(`recordings[${recIndex}].recording_version cannot remain PENDING outside draft status.`);
      }
      const durationMs = item.duration_ms;
      if (!Number.isInteger(durationMs) || (durationMs as number) < 0) {
        errors.push(`recordings[${recIndex}].duration_ms must be a non-negative integer.`);
      } else if (!isDraft && (durationMs as number) <= 0) {
        errors.push(`recordings[${recIndex}].duration_ms must be > 0 outside draft status.`);
      }

      if (!Array.isArray(item.cues) || item.cues.length === 0) {
        errors.push(`recordings[${recIndex}].cues must be a non-empty array.`);
        return;
      }

      let previousEnd = -1;
      const coveredVerses = new Set<string>();
      const validCues: F06Cue[] = [];
      item.cues.forEach((cue, cueIndex) => {
        if (!isRecord(cue)) {
          errors.push(`recordings[${recIndex}].cues[${cueIndex}] must be an object.`);
          return;
        }
        const { verse, start_ms, end_ms, asset_id } = cue;
        if (typeof verse !== "string" || !verseKeyPattern.test(verse)) {
          errors.push(`recordings[${recIndex}].cues[${cueIndex}].verse must match "surah:ayah".`);
        } else if (!expectedVerses.has(verse)) {
          errors.push(
            `recordings[${recIndex}].cues[${cueIndex}].verse "${verse}" is outside declared verse_ranges.`,
          );
        } else {
          coveredVerses.add(verse);
        }

        if (!isNonEmptyString(asset_id) || !assetsById.has(asset_id)) {
          errors.push(`recordings[${recIndex}].cues[${cueIndex}].asset_id must reference an existing asset.`);
        }

        if (!Number.isInteger(start_ms) || !Number.isInteger(end_ms)) {
          errors.push(`recordings[${recIndex}].cues[${cueIndex}] timestamps must be integer milliseconds.`);
          return;
        }
        const start = start_ms as number;
        const end = end_ms as number;
        if (start < 0) {
          errors.push(`recordings[${recIndex}].cues[${cueIndex}].start_ms cannot be negative.`);
        }
        if (isDraft ? end < start : end <= start) {
          errors.push(
            `recordings[${recIndex}].cues[${cueIndex}] end_ms (${end}) must be ${isDraft ? ">=" : ">"} start_ms (${start}).`,
          );
        }
        if (Number.isInteger(durationMs) && end > (durationMs as number)) {
          errors.push(
            `recordings[${recIndex}].cues[${cueIndex}].end_ms (${end}) exceeds duration_ms (${durationMs}).`,
          );
        }
        if (previousEnd >= 0 && start < previousEnd) {
          errors.push(
            `recordings[${recIndex}].cues[${cueIndex}] overlaps or precedes previous cue (${start} < ${previousEnd}).`,
          );
        }
        previousEnd = Math.max(previousEnd, end);
        validCues.push(cue as unknown as F06Cue);
      });

      for (const expected of expectedVerses) {
        if (!coveredVerses.has(expected)) {
          errors.push(`recordings[${recIndex}] is missing cue coverage for verse "${expected}".`);
        }
      }

      // BR08: never reuse identical timing arrays across distinct non-draft recordings
      if (!isDraft && isNonEmptyString(recordingId) && validCues.length > 0) {
        const signature = timingSignature(validCues);
        const existingId = nonDraftTimingSignatures.get(signature);
        if (existingId && existingId !== recordingId) {
          errors.push(
            `BR08 violation: recording "${recordingId}" reuses identical timing cues from "${existingId}".`,
          );
        } else {
          nonDraftTimingSignatures.set(signature, recordingId);
        }
      }
    });
  }

  // Subtitles (BR03 separate overlay)
  if (!Array.isArray(raw.subtitles) || raw.subtitles.length === 0) {
    errors.push("subtitles must be a non-empty array.");
  } else {
    raw.subtitles.forEach((item, index) => {
      if (!isRecord(item)) {
        errors.push(`subtitles[${index}] must be an object.`);
        return;
      }
      for (const field of ["locale", "reference_id", "source_version"] as const) {
        if (!isNonEmptyString(item[field])) {
          errors.push(`subtitles[${index}].${field} must be a non-empty string.`);
        } else if (!isDraft && field !== "locale" && isPendingValue(item[field] as string)) {
          errors.push(`subtitles[${index}].${field} cannot remain PENDING outside draft status.`);
        }
      }
      if (item.mode !== "separate-overlay-never-baked-into-frames") {
        errors.push(
          `subtitles[${index}].mode must strictly be "separate-overlay-never-baked-into-frames".`,
        );
      }
    });
  }

  // Review record
  if (!isRecord(raw.review)) {
    errors.push("review must be an object.");
  } else {
    const { status: reviewStatus, author_id, reviewer_id, reviewed_at, decision, rationale } = raw.review;
    if (typeof reviewStatus !== "string" || !validStatuses.has(reviewStatus)) {
      errors.push("review.status must be a valid manifest status.");
    }
    if (decision !== null && (typeof decision !== "string" || !validDecisions.has(decision))) {
      errors.push("review.decision must be approved, rejected, withdrawn, or null.");
    }
    if (requiresApproval) {
      if (!isNonEmptyString(reviewer_id)) {
        errors.push(`review.reviewer_id is required when status is "${status}".`);
      } else if (isNonEmptyString(author_id) && reviewer_id.trim() === author_id.trim()) {
        errors.push("review.reviewer_id must be separate from review.author_id for approval.");
      }
      if (!isNonEmptyString(reviewed_at) || !isValidIsoTimestamp(reviewed_at)) {
        errors.push(`review.reviewed_at must be a valid ISO timestamp when status is "${status}".`);
      }
      if (decision !== "approved") {
        errors.push(`review.decision must be "approved" when status is "${status}".`);
      }
      if (reviewStatus !== "approved" && reviewStatus !== "published") {
        errors.push(`review.status must be "approved" or "published" when status is "${status}".`);
      }
    }
    if (status === "withdrawn" && !isNonEmptyString(rationale)) {
      errors.push("review.rationale is required when status is \"withdrawn\".");
    }
  }

  if (errors.length > 0) {
    return { ok: false, errors };
  }
  return { ok: true, manifest: raw as unknown as F06Manifest };
}

export function resolveCueForTime(
  manifest: F06Manifest,
  recordingId: string,
  timeMs: number,
  options: { reducedMotion?: boolean } = {},
): { cue: F06Cue; asset: F06Asset } | null {
  const recording = manifest.recordings.find((item) => item.recording_id === recordingId);
  if (!recording || !Number.isFinite(timeMs) || timeMs < 0) return null;

  const cue = recording.cues.find((item) => timeMs >= item.start_ms && timeMs < item.end_ms);
  if (!cue) return null;

  const baseAsset = manifest.assets.find((item) => item.id === cue.asset_id);
  if (!baseAsset) return null;

  if (
    options.reducedMotion &&
    baseAsset.kind === "motion-with-still-fallback" &&
    baseAsset.still_fallback_id
  ) {
    const stillAsset = manifest.assets.find((item) => item.id === baseAsset.still_fallback_id);
    if (stillAsset) return { cue, asset: stillAsset };
  }

  return { cue, asset: baseAsset };
}

export function resolveSwitchCueTime(targetRecording: F06Recording, activeVerse: string): number | null {
  const cue = targetRecording.cues.find((item) => item.verse === activeVerse);
  return cue ? cue.start_ms : null;
}
