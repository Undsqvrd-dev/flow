const STORAGE_KEY = 'flow-hide-checked';

type KeyValueStore = {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
};

function browserStorage(): KeyValueStore | null {
  if (typeof localStorage === 'undefined') return null;
  return localStorage;
}

function readMap(store: KeyValueStore): Record<string, unknown> {
  try {
    const raw = store.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    return parsed as Record<string, unknown>;
  } catch {
    return {};
  }
}

/** Alleen als de databasekolom nog ontbreekt. Een echte boolean van de server wint. */
export function readHideCheckedFallback(taskId: string, store: KeyValueStore | null = browserStorage()): boolean {
  if (!taskId || !store) return false;
  return readMap(store)[taskId] === true;
}

export function writeHideCheckedFallback(
  taskId: string,
  hidden: boolean,
  store: KeyValueStore | null = browserStorage(),
): void {
  if (!taskId || !store) return;
  try {
    const map = readMap(store);
    if (hidden) map[taskId] = true;
    else delete map[taskId];
    store.setItem(STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Een volle of geblokkeerde browser mag de kaart niet breken.
  }
}
