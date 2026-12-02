import { prisma } from '../../config/db.js';
import { getSkipTake, buildPage } from '../../utils/pagination.js';

export const cardSelect = {
    id: true,
    externalId: true,
    name: true,
    setName: true,
    number: true,
    rarity: true,
    imageUrl: true,
    marketPrice: true,
    priceUpdatedAt: true
};

export async function findCardById(id: number) {
    return prisma.card.findUnique({
        where: { id },
        select: cardSelect,
    });
}

export async function listCards(q: string | undefined, page: number, limit: number) {
    const { skip, take } = getSkipTake(page, limit);

    const cards = await prisma.card.findMany({
        where: q ? { name: { contains: q, mode: 'insensitive' } } : undefined,
        select: cardSelect,
        orderBy: { name: 'asc' },
        skip,
        take,
    });

    const total = await prisma.card.count({
        where: q ? { name: { contains: q, mode: 'insensitive' } } : undefined,
    });

    return buildPage(cards, total, page, limit);
}