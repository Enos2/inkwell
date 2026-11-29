// Project: Inkwell
// Location: backend/prisma/seed.ts
// Purpose: Fills a NEW database with the starting data Inkwell needs: the four
// default gifts (Rose, Coffee, Crown, Trophy) and a list of popular story tags.
// It is safe to run more than once: nothing is duplicated and nothing is
// overwritten. Run it with: npm run seed

import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { slugify } from "../utils/slug";

const prisma = new PrismaClient();

const GIFTS = [
  { name: "Rose", emoji: "🌹", priceCents: 100 },
  { name: "Coffee", emoji: "☕", priceCents: 200 },
  { name: "Crown", emoji: "👑", priceCents: 500 },
  { name: "Trophy", emoji: "🏆", priceCents: 1000 },
];

const TAGS = [
  "romance",
  "fantasy",
  "science fiction",
  "mystery",
  "thriller",
  "horror",
  "drama",
  "comedy",
  "adventure",
  "historical",
  "young adult",
  "slice of life",
  "african folklore",
  "kenya",
  "poetry",
  "non-fiction",
];

async function main(): Promise<void> {
  const existingGifts = await prisma.giftType.count();
  if (existingGifts === 0) {
    await prisma.giftType.createMany({ data: GIFTS, skipDuplicates: true });
    console.log(`Created ${GIFTS.length} gift types`);
  } else {
    console.log("Gift types already exist, skipped");
  }

  let createdTags = 0;
  for (const name of TAGS) {
    const slug = slugify(name);
    const existing = await prisma.tag.findUnique({ where: { slug } });
    if (!existing) {
      await prisma.tag.create({ data: { name, slug } });
      createdTags += 1;
    }
  }
  console.log(`Created ${createdTags} new tags (${TAGS.length - createdTags} already existed)`);
}

main()
  .catch((error: unknown) => {
    console.error("Seeding failed", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

// Location: backend/prisma/seed.ts
// End of file: seed.ts