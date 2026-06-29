"use client";

import { useState } from "react";

export default function ProfileForm({
  initialName,
  initialBio,
  email,
}: {
  initialName: string;
  initialBio: string;
  email: string;
}) {
  const [name, setName] = useState(initialName);
  const [bio, setBio] = useState(initialBio);
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">(
    "idle"
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("saving");

    const res = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, bio }),
    });

    setStatus(res.ok ? "saved" : "error");
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-md space-y-4">
      <div>
        <label className="block text-sm font-medium text-neutral-700">
          Email
        </label>
        <input
          value={email}
          disabled
          className="mt-1 w-full rounded-md border border-neutral-200 bg-neutral-50 px-3 py-2 text-sm text-neutral-500"
        />
        <p className="mt-1 text-xs text-neutral-400">
          Managed by Clerk — change it from the account menu.
        </p>
      </div>

      <div>
        <label className="block text-sm font-medium text-neutral-700">
          Name
        </label>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="mt-1 w-full rounded-md border border-neutral-300 px-3 py-2 text-sm"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-neutral-700">
          Bio
        </label>
        <textarea
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          rows={4}
          className="mt-1 w-full rounded-md border border-neutral-300 px-3 py-2 text-sm"
        />
      </div>

      <button
        type="submit"
        disabled={status === "saving"}
        className="rounded-md bg-neutral-900 px-4 py-2 text-sm text-white"
      >
        {status === "saving" ? "Saving..." : "Save changes"}
      </button>
      {status === "saved" && (
        <span className="ml-3 text-sm text-green-600">Saved.</span>
      )}
      {status === "error" && (
        <span className="ml-3 text-sm text-red-600">Couldn&apos;t save.</span>
      )}
    </form>
  );
}
