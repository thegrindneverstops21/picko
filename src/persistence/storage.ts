import { isRecord, toError } from "../utils/guards";
import { nowIso } from "../utils/ids";

export const STORAGE_KEY = "picko:state";
export const CORRUPT_BACKUP_KEY = "picko:state:corrupt-backup";

export interface StorageAdapter {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
}

export interface Envelope {
  version: number;
  savedAt: string;
  data: unknown;
}

export type LoadResult =
  | { status: "missing" }
  | { status: "ok"; envelope: Envelope }
  | { status: "corrupt" }
  | { status: "error"; message: string };

function isEnvelope(value: unknown): value is Envelope {
  return (
    isRecord(value) &&
    typeof value.version === "number" &&
    Number.isInteger(value.version) &&
    typeof value.savedAt === "string" &&
    "data" in value
  );
}

function parseEnvelope(raw: string): Envelope | null {
  try {
    const parsed: unknown = JSON.parse(raw);
    return isEnvelope(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export async function loadEnvelope(
  adapter: StorageAdapter,
): Promise<LoadResult> {
  let raw: string | null;
  try {
    raw = await adapter.getItem(STORAGE_KEY);
  } catch (error) {
    return { status: "error", message: toError(error).message };
  }
  if (raw === null) return { status: "missing" };
  const envelope = parseEnvelope(raw);
  return envelope ? { status: "ok", envelope } : { status: "corrupt" };
}

export function serializeEnvelope(version: number, data: unknown): string {
  return JSON.stringify({
    version,
    savedAt: nowIso(),
    data,
  } satisfies Envelope);
}

export interface SerialWriter {
  schedule(value: string): void;
  retry(): void;
  flush(): Promise<void>;
}

/**
 * One write in flight at a time. Writes scheduled while one is running are
 * coalesced so only the newest snapshot is written next (no stale overwrite).
 */
export function createSerialWriter(
  write: (value: string) => Promise<void>,
  onResult: (error: Error | null) => void,
): SerialWriter {
  let pending: string | null = null;
  let failed: string | null = null;
  let running: Promise<void> | null = null;

  async function attempt(value: string): Promise<string | null> {
    try {
      await write(value);
      onResult(null);
      return null;
    } catch (error) {
      onResult(toError(error));
      return value;
    }
  }

  async function drain(): Promise<void> {
    while (pending !== null) {
      const next = pending;
      pending = null;
      failed = await attempt(next);
    }
    running = null;
  }

  function start(): void {
    if (running === null) running = drain();
  }

  return {
    schedule(value) {
      pending = value;
      failed = null;
      start();
    },
    retry() {
      if (failed === null || pending !== null) return;
      pending = failed;
      start();
    },
    flush() {
      return running ?? Promise.resolve();
    },
  };
}
