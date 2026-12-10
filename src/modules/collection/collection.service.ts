import { prisma } from '../../config/db.js';
import { cardSelect } from '../cards/cards.service.js';
import type { CardCondition } from '@prisma/client';
import { getSkipTake, buildPage } from '../../utils/pagination.js';
import { DEMO_USER_EMAIL } from '../../config/demo.js';


export const collectionItemSelect = {
  id: true,
  quantity: true,
  condition: true,
  addedAt: true,
  card: { select: cardSelect },
};

export async function listCollection(userId: number, page: number, limit: number) {
  const { skip, take } = getSkipTake(page, limit);
  const where = { userId };

  const items = await prisma.collectionItem.findMany({
    where,
    select: collectionItemSelect,
    orderBy: [{ addedAt: 'desc' }, { id: 'desc' }],
    skip,
    take,
  });

  const total = await prisma.collectionItem.count({ where });

  return buildPage(items, total, page, limit);
}

export async function listDemoCollection(page: number, limit: number) {
  const demoUser = await prisma.user.findUnique({
    where: { email: DEMO_USER_EMAIL },
  });

  if (!demoUser) {
    return null;
  }

  return listCollection(demoUser.id, page, limit);
}

export async function addItem(userId: number, data: { cardId: number; quantity: number; condition: CardCondition }) {
  const existing = await prisma.collectionItem.findFirst({
    where: { userId, cardId: data.cardId, condition: data.condition },
  });

  if (existing) {
    return prisma.collectionItem.update({
      where: { id: existing.id },
      data: { quantity: existing.quantity + data.quantity },
      select: collectionItemSelect,
    });
  }

  return prisma.collectionItem.create({
    data: { userId, cardId: data.cardId, quantity: data.quantity, condition: data.condition },
    select: collectionItemSelect,
  });
}

export async function updateItem(id: number, userId: number, data: { quantity?: number; condition?: CardCondition }) {
  const item = await prisma.collectionItem.findFirst({
    where: { id, userId },
  });

  if (!item) {
    return null;
  }

  return prisma.collectionItem.update({
    where: { id },
    data,
    select: collectionItemSelect,
  });
}

export async function deleteItem(id: number, userId: number) {
  const item = await prisma.collectionItem.findFirst({
    where: { id, userId },
  });

  if (!item) {
    return false;
  }

  await prisma.collectionItem.delete({
    where: { id },
  });

  return true;
}
