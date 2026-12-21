import { setTimeout as delay } from "node:timers/promises";

function isConnectionFailure(
  error: unknown,
): error is Error & { code: string } {
  return (
    error instanceof Error &&
    "code" in error &&
    (error.code === "P1001" || error.code === "P1017")
  );
}

// Keep the fallback outside the data cache so a failed read isn't stored as valid data.
export async function optionalCatalogueRead<T, F>(
  read: Promise<T>,
  fallback: F,
): Promise<T | F> {
  try {
    return await read;
  } catch (error) {
    if (!isConnectionFailure(error)) throw error;
    console.warn("Optional storefront read unavailable", error.code);
    return fallback;
  }
}

// Only for idempotent reads. Start a fresh query after Prisma connection failures.
export async function readCatalogue<T>(read: () => Promise<T>): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    try {
      return await read();
    } catch (error) {
      if (attempt >= 2 || !isConnectionFailure(error)) {
        throw error;
      }
      await delay(attempt === 0 ? 300 : 900);
    }
  }
}
