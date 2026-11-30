/**
 * Demo seed: one co-op officer (Nimal, PIN 1234) and three fictional makers at different steps,
 * including Kamala's approved sari tote (so /m/kamala-sari-tote works on a fresh install).
 * Usage: npm run db:seed
 */
import { PrismaClient } from "@prisma/client";
import kamala from "../data/demo/kamala.json";
import { hashPin } from "../lib/server/pin";

const db = new PrismaClient();

async function main() {
  const officer = await db.user.upsert({
    where: { id: "demo-officer-nimal" },
    create: { id: "demo-officer-nimal", name: "Nimal", role: "officer", district: "Kalutara", locale: "si", pinHash: hashPin("1234") },
    update: { pinHash: hashPin("1234") },
  });

  const makers = [
    { id: "demo-kamala-0001", name: "Kamala", district: "Kalutara", locale: "si", product: { id: "demo-kamala-sari-tote", slug: "kamala-sari-tote", title: kamala.listing.title, key: "sari_tote", hs: "420222", steps: 3 } },
    { id: "demo-fathima-0002", name: "Fathima", district: "Puttalam", locale: "ta", product: { id: "demo-fathima-palmyra", slug: "fathima-palmyra-basket", title: "Palmyra leaf baskets", key: "palmyra_basket", hs: "460219", steps: 1 } },
    { id: "demo-selvi-0003", name: "Selvi", district: "Jaffna", locale: "ta", product: { id: "demo-selvi-batik", slug: "selvi-batik-scarf", title: "Batik scarves", key: "batik_scarf", hs: "621490", steps: 2 } },
  ];

  for (const m of makers) {
    await db.user.upsert({
      where: { id: m.id },
      create: { id: m.id, name: m.name, role: "maker", district: m.district, locale: m.locale, officerId: officer.id, pinHash: hashPin("1111") },
      update: { officerId: officer.id },
    });
    const isKamala = m.id === "demo-kamala-0001";
    const data = isKamala ? { title: kamala.listing.title, listing: kamala.listing, listingStatus: "approved" } : { title: m.product.title };
    await db.project.upsert({
      where: { id: m.product.id },
      create: { id: m.product.id, userId: m.id, slug: m.product.slug, title: m.product.title, productKey: m.product.key, hsCode: m.product.hs, data: JSON.stringify(data), stepsDone: m.product.steps },
      update: { data: JSON.stringify(data), stepsDone: m.product.steps },
    });
  }
  console.log("Seeded officer Nimal (PIN 1234) and 3 makers.");
}

main().finally(() => db.$disconnect());
