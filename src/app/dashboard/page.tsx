import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import NotesPanel from "./NotesPanel";

export default async function DashboardPage() {
  const { userId } = await auth();
  if (!userId) return null; // middleware already redirects unauthenticated requests

  const [profile, notes] = await Promise.all([
    prisma.profile.findUnique({ where: { clerkUserId: userId } }),
    prisma.note.findMany({
      where: { ownerId: userId },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">
          Hello, {profile?.name ?? profile?.email ?? "there"}.
        </h1>
        <p className="text-neutral-600">
          You&apos;re signed in and this page is server-rendered with data
          from Postgres via Prisma.
        </p>
      </div>

      <NotesPanel initialNotes={notes} />
    </div>
  );
}
