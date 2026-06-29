import Link from "next/link";
import { currentUser } from "@clerk/nextjs/server";

export default async function Home() {
  const user = await currentUser();

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Hello, world.</h1>
      <p className="text-neutral-600">
        This is a starter shell: Clerk auth, a Postgres database via Prisma,
        and a profile page, already wired up so you can build the real app
        on top of it.
      </p>

      {user ? (
        <Link
          href="/dashboard"
          className="inline-block rounded-md bg-neutral-900 px-4 py-2 text-white"
        >
          Go to dashboard
        </Link>
      ) : (
        <Link
          href="/sign-up"
          className="inline-block rounded-md bg-neutral-900 px-4 py-2 text-white"
        >
          Get started
        </Link>
      )}
    </div>
  );
}
