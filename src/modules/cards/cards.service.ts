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

export function cardNumberVariants(value: string) {
    const beforeSlash = value.split('/')[0].trim();
    const asNumber = Number(beforeSlash);
    const clean = isNaN(asNumber) ? beforeSlash : String(asNumber);
    return [clean, clean.padStart(3, '0')];
}

export async function listCards(filters: { q?: string; number?: string }, page: number, limit: number) {
    const { skip, take } = getSkipTake(page, limit);

    const cards = await prisma.card.findMany({
        where: {
            name: filters.q ? { contains: filters.q, mode: 'insensitive' } : undefined,
            number: filters.number ? { in: cardNumberVariants(filters.number) } : undefined,
        },
        select: cardSelect,
        orderBy: { name: 'asc' },
        skip,
        take,
    });

    const total = await prisma.card.count({
        where: {
            name: filters.q ? { contains: filters.q, mode: 'insensitive' } : undefined,
            number: filters.number ? { in: cardNumberVariants(filters.number) } : undefined,
        },
    });

    return buildPage(cards, total, page, limit);
}