import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const products = [
    {
      name: 'Auriculares Pro X',
      description:
        'Auriculares inalámbricos con cancelación activa de ruido, hasta 30 horas de batería y carga rápida USB-C. Ideales para trabajo y entretenimiento.',
      priceInCents: 249900,
      imageUrl:
        'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80&auto=format&fit=crop',
      available: 12,
    },
    {
      name: 'Smartwatch Active 2',
      description:
        'Reloj inteligente con monitoreo de ritmo cardíaco, GPS integrado y resistencia al agua 5 ATM. Compatible con iOS y Android.',
      priceInCents: 399900,
      imageUrl:
        'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80&auto=format&fit=crop',
      available: 8,
    },
    {
      name: 'Mochila Urban Tech',
      description:
        'Mochila resistente al agua con compartimento para portátil de 15", puerto USB externo y diseño ergonómico para uso diario.',
      priceInCents: 189900,
      imageUrl:
        'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80&auto=format&fit=crop',
      available: 15,
    },
  ];

  for (const p of products) {
    const existing = await prisma.product.findFirst({ where: { name: p.name } });
    if (existing) {
      await prisma.stock.upsert({
        where: { productId: existing.id },
        update: { available: p.available },
        create: { productId: existing.id, available: p.available },
      });
      continue;
    }

    await prisma.product.create({
      data: {
        name: p.name,
        description: p.description,
        priceInCents: p.priceInCents,
        imageUrl: p.imageUrl,
        stock: { create: { available: p.available, reserved: 0 } },
      },
    });
  }

  console.log('Seed completed');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
