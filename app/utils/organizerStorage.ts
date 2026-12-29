export const ACTIVE_ORGANIZER_STORAGE_KEY = "active_organizer_id";

function parsePositiveInt(raw: string | null | undefined): number | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!/^[1-9]\d*$/.test(trimmed)) return null;
  const parsed = Number(trimmed);
  if (!Number.isSafeInteger(parsed) || parsed <= 0) return null;
  return parsed;
}

export function getStoredOrganizerId(): number | null {
  if (!import.meta.client) return null;
  try {
    return parsePositiveInt(localStorage.getItem(ACTIVE_ORGANIZER_STORAGE_KEY));
  } catch {
    return null;
  }
}

export function setStoredOrganizerId(id: number | null): void {
  if (!import.meta.client) return;
  try {
    if (id === null || !Number.isSafeInteger(id) || id <= 0) {
      localStorage.removeItem(ACTIVE_ORGANIZER_STORAGE_KEY);
    } else {
      localStorage.setItem(ACTIVE_ORGANIZER_STORAGE_KEY, String(id));
    }
  } catch {
    // Ignore storage quota/privacy errors gracefully.
  }
}

export function clearStoredOrganizerId(): void {
  setStoredOrganizerId(null);
  try {
    useState<number | null>("active-organizer-id", () => null).value = null;
  } catch {
    // Ignore when called outside Nuxt app context.
  }
}
