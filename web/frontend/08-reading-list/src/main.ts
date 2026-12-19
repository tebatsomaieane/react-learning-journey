import "./style.css";
import { createItem, formatDate, isValidUrl, loadItems, saveItems } from "./store";
import type { Filter, ReadingItem } from "./store";

const form = document.querySelector<HTMLFormElement>("#add-form")!;
const titleInput = document.querySelector<HTMLInputElement>("#title")!;
const urlInput = document.querySelector<HTMLInputElement>("#url")!;
const formError = document.querySelector<HTMLParagraphElement>("#form-error")!;
const listEl = document.querySelector<HTMLUListElement>("#list")!;
const emptyEl = document.querySelector<HTMLParagraphElement>("#empty")!;
const clearReadBtn = document.querySelector<HTMLButtonElement>("#clear-read")!;
const filterButtons = Array.from(document.querySelectorAll<HTMLButtonElement>(".filter"));

let items: ReadingItem[] = loadItems();
let filter: Filter = "all";

function setItems(next: ReadingItem[]): void {
  items = next;
  saveItems(items);
  render();
}

function visibleItems(): ReadingItem[] {
  if (filter === "unread") return items.filter((i) => !i.read);
  if (filter === "read") return items.filter((i) => i.read);
  return items;
}

function render(): void {
  const visible = visibleItems();
  const unread = items.filter((i) => !i.read).length;
  const read = items.length - unread;

  document.querySelector("#count-all")!.textContent = String(items.length);
  document.querySelector("#count-unread")!.textContent = String(unread);
  document.querySelector("#count-read")!.textContent = String(read);

  filterButtons.forEach((btn) => {
    const active = btn.dataset.filter === filter;
    btn.classList.toggle("active", active);
    btn.setAttribute("aria-pressed", String(active));
  });

  clearReadBtn.disabled = read === 0;
  emptyEl.hidden = visible.length !== 0;
  emptyEl.textContent =
    items.length === 0
      ? "Nothing here yet. Add something you want to read."
      : "No items match this filter.";

  listEl.innerHTML = "";
  for (const item of visible) {
    listEl.appendChild(renderItem(item));
  }
}

function renderItem(item: ReadingItem): HTMLLIElement {
  const li = document.createElement("li");
  li.className = `item ${item.read ? "is-read" : ""}`;
  li.dataset.id = item.id;

  const toggle = document.createElement("button");
  toggle.className = "toggle";
  toggle.type = "button";
  toggle.setAttribute("aria-label", item.read ? `Mark "${item.title}" as unread` : `Mark "${item.title}" as read`);
  toggle.setAttribute("aria-pressed", String(item.read));
  toggle.innerHTML = item.read
    ? '<svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><circle cx="10" cy="10" r="8" fill="currentColor" opacity="0.15"/><circle cx="10" cy="10" r="8" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M6 10l3 3 5-6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'
    : '<svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><circle cx="10" cy="10" r="8" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>';
  toggle.addEventListener("click", () => {
    setItems(items.map((i) => (i.id === item.id ? { ...i, read: !i.read } : i)));
  });

  const body = document.createElement("div");
  body.className = "item-body";

  const title = document.createElement("a");
  title.className = "item-title";
  title.href = item.url;
  title.target = "_blank";
  title.rel = "noopener noreferrer";
  title.textContent = item.title;

  const meta = document.createElement("p");
  meta.className = "item-meta";
  const host = safeHost(item.url);
  meta.textContent = host ? `${host} · ${formatDate(item.createdAt)}` : formatDate(item.createdAt);

  body.append(title, meta);

  const remove = document.createElement("button");
  remove.className = "remove";
  remove.type = "button";
  remove.setAttribute("aria-label", `Remove "${item.title}"`);
  remove.innerHTML = '<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M5 5l10 10M15 5 5 15" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
  remove.addEventListener("click", () => {
    setItems(items.filter((i) => i.id !== item.id));
  });

  li.append(toggle, body, remove);
  return li;
}

function safeHost(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  formError.textContent = "";
  const title = titleInput.value.trim();
  const url = urlInput.value.trim();

  if (!title) {
    formError.textContent = "Give it a title.";
    titleInput.focus();
    return;
  }
  if (!isValidUrl(url)) {
    formError.textContent = "Enter a valid http(s) URL.";
    urlInput.focus();
    return;
  }
  const duplicate = items.some((i) => i.url === url);
  if (duplicate) {
    formError.textContent = "That URL is already in your list.";
    urlInput.focus();
    return;
  }

  setItems([createItem(title, url), ...items]);
  form.reset();
  titleInput.focus();
});

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const next = btn.dataset.filter as Filter | undefined;
    if (next) {
      filter = next;
      render();
    }
  });
});

clearReadBtn.addEventListener("click", () => {
  setItems(items.filter((i) => !i.read));
});

render();
