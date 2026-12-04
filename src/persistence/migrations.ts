import type { Envelope } from "./storage";

export const CURRENT_VERSION = 1;

export type MigrationResult =
  | { ok: true; data: unknown }
  | { ok: false; kind: "newer-version" | "corrupt"; message: string };

type Migration = (data: unknown) => unknown;

/** Key = version being migrated FROM. Pure functions only. */
const MIGRATIONS: Record<number, Migration> = {};

export function migrateEnvelope(envelope: Envelope): MigrationResult {
  if (envelope.version > CURRENT_VERSION) {
    return {
      ok: false,
      kind: "newer-version",
      message: "Saved data was created by a newer version of Picko.",
    };
  }
  if (envelope.version < 1) {
    return {
      ok: false,
      kind: "corrupt",
      message: "Saved data has an invalid version.",
    };
  }
  let data = envelope.data;
  for (let from = envelope.version; from < CURRENT_VERSION; from += 1) {
    const step = MIGRATIONS[from];
    if (!step) {
      return {
        ok: false,
        kind: "corrupt",
        message: `No migration from version ${from}.`,
      };
    }
    data = step(data);
  }
  return { ok: true, data };
}
