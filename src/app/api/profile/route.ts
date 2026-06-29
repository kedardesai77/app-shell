import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const profile = await prisma.profile.findUnique({
    where: { clerkUserId: userId },
  });

  if (!profile) {
    // Normally created by the Clerk webhook the moment the user signs up.
    // If it's missing (e.g. webhook hasn't fired yet locally), say so
    // explicitly rather than pretending there's an empty profile.
    return NextResponse.json({ error: "Profile not found yet" }, { status: 404 });
  }

  return NextResponse.json({ profile });
}

const updateSchema = z.object({
  name: z.string().trim().min(1).max(100).optional(),
  bio: z.string().trim().max(500).optional(),
});

export async function PATCH(req: Request) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid input", issues: parsed.error.issues },
      { status: 400 }
    );
  }

  const profile = await prisma.profile.update({
    where: { clerkUserId: userId },
    data: parsed.data,
  });

  return NextResponse.json({ profile });
}
