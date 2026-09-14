import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import * as dotenv from 'dotenv';

dotenv.config();

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

async function main() {
  const categories = await prisma.category.count();
  const products = await prisma.product.count();
  const variants = await prisma.productVariant.count();

  console.log('\n📊 Database Summary:');
  console.log('━━━━━━━━━━━━━━━━━━━━━');
  console.log(`Categories:       ${categories}`);
  console.log(`Products:         ${products}`);
  console.log(`Product Variants: ${variants}`);

  // Show first 5 products
  const sample = await prisma.product.findMany({
    take: 5,
    select: { title: true, slug: true, price: true },
    orderBy: { updatedAt: 'desc' }
  });

  console.log('\n📦 Recent Products:');
  console.log('━━━━━━━━━━━━━━━━━━━━━');
  sample.forEach(p => console.log(`• ${p.title} (€${p.price})`));

  await prisma.$disconnect();
}

main();
