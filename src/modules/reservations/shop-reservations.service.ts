import { prisma } from '../../config/db.js';
import { getSkipTake, buildPage } from '../../utils/pagination.js';
import { reservationSelect, statusWhere, withExpiry, activeReservationWhere } from './reservations.service.js';
import type { ApiReservationStatus } from './reservations.schema.js';

export const shopReservationSelect = {
  ...reservationSelect,
  user: { select: { username: true } },
};

export async function listShopReservations(userId: number, status: ApiReservationStatus | undefined, page: number, limit: number) {
  const { skip, take } = getSkipTake(page, limit);
  const where = {
    offer: { shop: { userId } },
    ...(status ? statusWhere(status) : {}),
  };

  const reservations = await prisma.reservation.findMany({
    where,
    select: shopReservationSelect,
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    skip,
    take,
  });

  const total = await prisma.reservation.count({ where });

  return buildPage(reservations.map(withExpiry), total, page, limit);
}

export async function pickupReservation(userId: number, code: string) {
  const reservation = await prisma.reservation.findFirst({
    where: { code, offer: { shop: { userId } } },
    select: { id: true, offerId: true, status: true, createdAt: true },
  });

  if (!reservation) {
    return null;
  }

  if (withExpiry(reservation).status !== 'ACTIVE') {
    return 'NOT_ACTIVE';
  }

  return prisma.$transaction(async (tx) => {
    const updated = await tx.reservation.updateMany({
      where: { id: reservation.id, ...activeReservationWhere() },
      data: { status: 'PICKED_UP', pickedUpAt: new Date() },
    });

    if (updated.count === 0) {
      return 'NOT_ACTIVE';
    }

    await tx.offer.update({
      where: { id: reservation.offerId },
      data: { stock: { decrement: 1 } },
    });

    const pickedUp = await tx.reservation.findUniqueOrThrow({
      where: { id: reservation.id },
      select: shopReservationSelect,
    });

    return withExpiry(pickedUp);
  });
}
