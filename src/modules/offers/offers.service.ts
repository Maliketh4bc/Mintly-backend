import { reservedUnitsCount } from '../reservations/reservations.service.js';
import { prisma } from '../../config/db.js';
import { cardSelect } from '../cards/cards.service.js';
import { getSkipTake, buildPage } from '../../utils/pagination.js';
import { publicShopSelect } from './offers.select.js';

export { publicShopSelect };

export const offerSelect = {
  id: true,
  price: true,
  condition: true,
  stock: true,
  card: { select: cardSelect },
  shop: { select: publicShopSelect },
};

export async function listOffers(filters: { q?: string; cardId?: number; shopId?: number }, page: number, limit: number) {
  const { skip, take } = getSkipTake(page, limit);

  const offers = await prisma.offer.findMany({
    where: {
      active: true,
      shop: { active: true },
      cardId: filters.cardId,
      shopId: filters.shopId,
      card: filters.q ? { name: { contains: filters.q, mode: 'insensitive' } } : undefined,
    },
    select: { ...offerSelect, ...reservedUnitsCount() },
    orderBy: { createdAt: 'desc' },
    skip,
    take,
  });

  const total = await prisma.offer.count({
    where: {
      active: true,
      shop: { active: true },
      cardId: filters.cardId,
      shopId: filters.shopId,
      card: filters.q ? { name: { contains: filters.q, mode: 'insensitive' } } : undefined,
    },
  });

  return buildPage(offers, total, page, limit);
}

export async function findOfferById(id: number) {
  return prisma.offer.findFirst({
    where: { id, active: true, shop: { active: true } },
    select: { ...offerSelect, ...reservedUnitsCount() },
  });
}