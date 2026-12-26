import "server-only";
/** Run a server fetch and return null instead of crashing the page if the backend is down. */
export async function safe<T>(fn: () => Promise<T>): Promise<T | null> {
  try {
    return await fn();
  } catch {
    return null;
  }
}
