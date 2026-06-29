"use client";

import { useState, useTransition } from "react";

type Note = {
  id: string;
  title: string;
  body: string | null;
  createdAt: string | Date;
};

// Minimal client-side CRUD example: create + delete, talking to
// /api/notes. This is the pattern to copy for real features — fetch from
// a client component, hit your API route, refresh local state.
export default function NotesPanel({ initialNotes }: { initialNotes: Note[] }) {
  const [notes, setNotes] = useState(initialNotes);
  const [title, setTitle] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  async function addNote(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setError(null);

    const res = await fetch("/api/notes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title }),
    });

    if (!res.ok) {
      setError("Couldn't save that note.");
      return;
    }

    const { note } = await res.json();
    setNotes((prev) => [note, ...prev]);
    setTitle("");
  }

  function deleteNote(id: string) {
    startTransition(async () => {
      const res = await fetch(`/api/notes/${id}`, { method: "DELETE" });
      if (res.ok) {
        setNotes((prev) => prev.filter((n) => n.id !== id));
      }
    });
  }

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold">Notes (example CRUD)</h2>

      <form onSubmit={addNote} className="flex gap-2">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="New note title"
          className="flex-1 rounded-md border border-neutral-300 px-3 py-2 text-sm"
        />
        <button
          type="submit"
          className="rounded-md bg-neutral-900 px-4 py-2 text-sm text-white"
        >
          Add
        </button>
      </form>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <ul className="divide-y divide-neutral-200 rounded-md border border-neutral-200">
        {notes.length === 0 && (
          <li className="px-4 py-3 text-sm text-neutral-500">
            No notes yet — add one above.
          </li>
        )}
        {notes.map((note) => (
          <li
            key={note.id}
            className="flex items-center justify-between px-4 py-3 text-sm"
          >
            <span>{note.title}</span>
            <button
              onClick={() => deleteNote(note.id)}
              disabled={isPending}
              className="text-neutral-400 hover:text-red-600"
            >
              Delete
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
