import { prisma } from '../../config/db.js';
import type { UpdateShopInput } from './shops.schema.js';

export const shopSelect = {
  id: true,
  name: true,
  email: true,
  phone: true,
  address: true,
  city: true,
  openingHours: true,
  website: true,
};

export async function findShopByUserId(userId: number) {
  return prisma.shop.findUnique({
    where: { userId },
    select: shopSelect,
  });
}

export async function updateShopByUserId(userId: number, data: UpdateShopInput) {
  return prisma.shop.update({
    where: { userId },
    data,
    select: shopSelect,
  });
}
