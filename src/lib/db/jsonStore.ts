import "server-only";

import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";

import { z } from "zod";

import { BOOKING_STATUSES, type Booking } from "@/features/booking/types";

/*
 * File-backed JSON store for bookings. It suits a single-server deployment.
 * Keep all reads and writes behind this module so it can be swapped for a
 * database (for example Supabase Postgres) without touching business logic.
 */

export interface StoreData {
  bookings: Booking[];
}

const bookingRecordSchema = z.object({
  id: z.string(),
  token: z.number().int().positive(),
  date: z.string(),
  startTime: z.string(),
  serviceId: z.string(),
  serviceName: z.string(),
  durationMinutes: z.number().int().positive(),
  customerName: z.string(),
  customerPhone: z.string(),
  status: z.enum(BOOKING_STATUSES),
  createdAt: z.string(),
  updatedAt: z.string(),
});

const storeSchema = z.object({
  bookings: z.array(bookingRecordSchema),
});

const DATA_FILE = path.join(process.cwd(), "data", "store.json");

/** Serializes writes so that token numbers and slot capacity cannot race. */
let writeQueue: Promise<unknown> = Promise.resolve();

function isMissingFileError(error: unknown): boolean {
  return error instanceof Error && "code" in error && error.code === "ENOENT";
}

async function loadFromDisk(): Promise<StoreData> {
  let raw: string;
  try {
    raw = await readFile(DATA_FILE, "utf8");
  } catch (error) {
    if (isMissingFileError(error)) {
      return { bookings: [] };
    }
    throw error;
  }
  return storeSchema.parse(JSON.parse(raw));
}

async function saveToDisk(data: StoreData): Promise<void> {
  await mkdir(path.dirname(DATA_FILE), { recursive: true });
  const temporaryFile = `${DATA_FILE}.tmp`;
  await writeFile(temporaryFile, JSON.stringify(data, null, 2), "utf8");
  // Rename is atomic, so readers never see a half-written file.
  await rename(temporaryFile, DATA_FILE);
}

export async function readStore(): Promise<StoreData> {
  return loadFromDisk();
}

/** Runs a read-modify-write under the write lock. The mutator must be synchronous. */
export function mutateStore<T>(mutator: (data: StoreData) => T): Promise<T> {
  const run = writeQueue.then(async () => {
    const data = await loadFromDisk();
    const result = mutator(data);
    await saveToDisk(data);
    return result;
  });
  writeQueue = run.catch(() => undefined);
  return run;
}
