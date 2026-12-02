import { config } from "dotenv";
import { writeFileSync } from "node:fs";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { getClub } from "../src/utils/clubs";
config({ quiet: true });
const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });
async function main() {
  const club = process.argv[2];
  const rows = await prisma.product.findMany({ where: { isActive: true }, select: { title: true, slug: true, tags: true, price: true, discountedPrice: true, category: { select: { slug: true } }, _count: { select: { orderItems: true } }, productImages: { select: { url: true }, orderBy: { order: "asc" }, take: 1 } }, orderBy: { title: "asc" } });
  const list = rows.filter((r) => getClub(r.title) === club);
  list.forEach((r, i) => console.log([i + 1, r.category?.slug, r.title, r.slug, `${r.price}/${r.discountedPrice}`, `ord${r._count.orderItems}`, r.tags.includes("hide-from-listings") ? "HID" : ""].join(" | ")));
  writeFileSync(process.argv[3], JSON.stringify(list.map((r, i) => [`${i + 1} ${r.title}`, r.productImages[0]?.url.split("/upload/")[1] ?? ""])));
}
main().finally(() => prisma.$disconnect());
