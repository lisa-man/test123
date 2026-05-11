import { PrismaClient } from "@prisma/client";
import { defaultCoupons, defaultServices } from "@/src/lib/default-data";

const prisma = new PrismaClient();

async function main() {
  for (const service of defaultServices) {
    await prisma.service.upsert({
      where: { slug: service.slug },
      update: {
        name: service.name,
        description: service.description,
        highlight: service.highlight,
        basePrice: service.basePrice,
        durationMinutes: service.durationMinutes
      },
      create: {
        slug: service.slug,
        name: service.name,
        description: service.description,
        highlight: service.highlight,
        basePrice: service.basePrice,
        durationMinutes: service.durationMinutes
      }
    });
  }

  for (const coupon of defaultCoupons) {
    await prisma.coupon.upsert({
      where: { code: coupon.code },
      update: {
        name: coupon.name,
        description: coupon.description,
        discountAmount: coupon.discountAmount,
        active: coupon.active
      },
      create: {
        code: coupon.code,
        name: coupon.name,
        description: coupon.description,
        discountAmount: coupon.discountAmount,
        active: coupon.active
      }
    });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
