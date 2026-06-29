import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import ProfileForm from "./ProfileForm";

export default async function ProfilePage() {
  const { userId } = await auth();
  if (!userId) return null; // middleware already redirects unauthenticated requests

  const profile = await prisma.profile.findUnique({
    where: { clerkUserId: userId },
  });

  if (!profile) {
    return (
      <p className="text-sm text-neutral-600">
        Your profile is still being created — this happens automatically a
        moment after sign-up via the Clerk webhook. Refresh in a few
        seconds.
      </p>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Your profile</h1>
      <ProfileForm
        initialName={profile.name ?? ""}
        initialBio={profile.bio ?? ""}
        email={profile.email}
      />
    </div>
  );
}
