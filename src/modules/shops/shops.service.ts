import { prisma } from '../../config/db.js';
import type { UpdateShopInput } from './shops.schema.js';
import { publicShopSelect } from '../offers/offers.service.js';
import { getSkipTake, buildPage } from '../../utils/pagination.js';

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

export async function listShops(page: number, limit: number) {
  const { skip, take } = getSkipTake(page, limit);
  const where = { active: true };

  const shops = await prisma.shop.findMany({
    where,
    select: publicShopSelect,
    orderBy: [{ name: 'asc' }, { id: 'asc' }],
    skip,
    take,
  });

  const total = await prisma.shop.count({ where });

  return buildPage(shops, total, page, limit);
}

export async function findShopById(id: number) {
  return prisma.shop.findFirst({
    where: { id, active: true },
    select: publicShopSelect,
  });
}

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
