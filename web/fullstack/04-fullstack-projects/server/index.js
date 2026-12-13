import express from "express";
import cors from "cors";
import { readFile, writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";
import path from "node:path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA = path.join(__dirname, "data", "notes.json");
const PORT = process.env.PORT || 4000;

async function readNotes() {
  try {
    return JSON.parse(await readFile(DATA, "utf8"));
  } catch {
    return [];
  }
}

async function writeNotes(notes) {
  await writeFile(DATA, JSON.stringify(notes, null, 2));
}

const app = express();
app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => res.json({ ok: true }));

app.get("/api/notes", async (_req, res) => {
  res.json(await readNotes());
});

app.post("/api/notes", async (req, res) => {
  const title = String(req.body?.title || "").trim();
  const body = String(req.body?.body || "").trim();
  if (!title) return res.status(400).json({ error: "title is required" });
  const note = { id: randomUUID(), title, body, createdAt: new Date().toISOString() };
  const notes = await readNotes();
  notes.unshift(note);
  await writeNotes(notes);
  res.status(201).json(note);
});

app.delete("/api/notes/:id", async (req, res) => {
  const notes = await readNotes();
  const next = notes.filter((n) => n.id !== req.params.id);
  if (next.length === notes.length) return res.status(404).json({ error: "not found" });
  await writeNotes(next);
  res.status(204).end();
});

app.listen(PORT, () => {
  console.log(`API listening on http://localhost:${PORT}`);
});
