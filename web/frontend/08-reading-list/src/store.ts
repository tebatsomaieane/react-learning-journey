export type Filter = "all" | "unread" | "read";

export interface ReadingItem {
  id: string;
  title: string;
  url: string;
  read: boolean;
  createdAt: string;
}

const STORAGE_KEY = "reading-list:items";

export function loadItems(): ReadingItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isReadingItem);
  } catch {
    return [];
  }
}

export function saveItems(items: ReadingItem[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

function isReadingItem(value: unknown): value is ReadingItem {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.id === "string" &&
    typeof v.title === "string" &&
    typeof v.url === "string" &&
    typeof v.read === "boolean" &&
    typeof v.createdAt === "string"
  );
}

export function createItem(title: string, url: string): ReadingItem {
  return {
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + Math.random()),
    title: title.trim(),
    url: url.trim(),
    read: false,
    createdAt: new Date().toISOString(),
  };
}

export function isValidUrl(value: string): boolean {
  try {
    const u = new URL(value);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}

export function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}
