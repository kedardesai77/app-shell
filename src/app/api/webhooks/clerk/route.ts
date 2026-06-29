import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { Webhook } from "svix";
import type { WebhookEvent } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";

// Keeps the local Profile table in sync with Clerk, so the rest of the app
// (profile page, notes, future features) can just query Postgres instead of
// calling out to Clerk on every request.
//
// Setup: Clerk dashboard -> Webhooks -> Add Endpoint -> URL = <your domain>/api/webhooks/clerk
// Subscribe to: user.created, user.updated, user.deleted
// Copy the "Signing Secret" into CLERK_WEBHOOK_SECRET.

export async function POST(req: Request) {
  const secret = process.env.CLERK_WEBHOOK_SECRET;
  if (!secret) {
    console.error("CLERK_WEBHOOK_SECRET is not set");
    return NextResponse.json({ error: "Server misconfigured" }, { status: 500 });
  }

  const headerPayload = await headers();
  const svixId = headerPayload.get("svix-id");
  const svixTimestamp = headerPayload.get("svix-timestamp");
  const svixSignature = headerPayload.get("svix-signature");

  if (!svixId || !svixTimestamp || !svixSignature) {
    return NextResponse.json({ error: "Missing svix headers" }, { status: 400 });
  }

  const payload = await req.text();
  const wh = new Webhook(secret);

  let event: WebhookEvent;
  try {
    event = wh.verify(payload, {
      "svix-id": svixId,
      "svix-timestamp": svixTimestamp,
      "svix-signature": svixSignature,
    }) as WebhookEvent;
  } catch (err) {
    console.error("Clerk webhook signature verification failed", err);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  switch (event.type) {
    case "user.created":
    case "user.updated": {
      const u = event.data;
      const email = u.email_addresses?.[0]?.email_address ?? "";
      const name = [u.first_name, u.last_name].filter(Boolean).join(" ") || null;

      await prisma.profile.upsert({
        where: { clerkUserId: u.id },
        create: {
          clerkUserId: u.id,
          email,
          name,
          avatarUrl: u.image_url ?? null,
        },
        update: {
          email,
          name,
          avatarUrl: u.image_url ?? null,
        },
      });
      break;
    }
    case "user.deleted": {
      const id = event.data.id;
      if (id) {
        await prisma.profile.deleteMany({ where: { clerkUserId: id } });
      }
      break;
    }
    default:
      break;
  }

  return NextResponse.json({ received: true });
}
