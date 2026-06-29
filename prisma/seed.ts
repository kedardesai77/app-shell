// Optional local seed script. Run with: npm run db:seed
// Useful for sanity-checking your DATABASE_URL connection; it does not
// create a Clerk user, since Clerk owns auth — sign up through the app
// once, and the webhook will create your Profile row automatically.
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const count = await prisma.profile.count();
  console.log(`Connected OK. Profile rows currently in the database: ${count}`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
