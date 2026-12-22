import { reservedUnitsCount } from '../reservations/reservations.service.js';
import { prisma } from '../../config/db.js';
import type { UpdateShopInput } from './shops.schema.js';
import { publicShopSelect } from '../offers/offers.service.js';
import type { CardCondition } from '@prisma/client';
import { cardSelect } from '../cards/cards.service.js';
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

export const shopOfferSelect = {
  id: true,
  price: true,
  condition: true,
  stock: true,
  active: true,
  createdAt: true,
  updatedAt: true,
  card: { select: cardSelect },
};

export async function listMyOffers(userId: number, page: number, limit: number) {
  const { skip, take } = getSkipTake(page, limit);
  const where = { shop: { userId } };

  const offers = await prisma.offer.findMany({
    where,
    select: { ...shopOfferSelect, ...reservedUnitsCount() },
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    skip,
    take,
  });

  const total = await prisma.offer.count({ where });

  return buildPage(offers, total, page, limit);
}

export async function createMyOffer(userId: number, data: { cardId: number; price: number; condition: CardCondition; stock: number }) {
  const shop = await prisma.shop.findUnique({
    where: { userId },
  });

  if (!shop) {
    return null;
  }

  return prisma.offer.create({
    data: { shopId: shop.id, cardId: data.cardId, price: data.price, condition: data.condition, stock: data.stock },
    select: shopOfferSelect,
  });
}

export async function updateMyOffer(userId: number, offerId: number, data: { price?: number; condition?: CardCondition; stock?: number; active?: boolean }) {
  const offer = await prisma.offer.findFirst({
    where: { id: offerId, shop: { userId } },
  });

  if (!offer) {
    return null;
  }

  return prisma.offer.update({
    where: { id: offerId },
    data,
    select: { ...shopOfferSelect, ...reservedUnitsCount() },
  });
}

export async function deleteMyOffer(userId: number, offerId: number) {
  const where = { id: offerId, shop: { userId } };

  try {
    const deleted = await prisma.offer.deleteMany({
      where: { ...where, reservations: { none: {} } },
    });
    if (deleted.count) {
      return 'deleted';
    }
  } catch (error: any) {
    // Puede entrar una reserva mientras se intenta borrar la oferta.
    if (error.code !== 'P2003') {
      throw error;
    }
  }

  const offer = await prisma.offer.findFirst({ where, select: { id: true } });
  return offer ? 'reserved' : 'missing';
}
