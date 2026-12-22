import { randomInt } from 'node:crypto';
import type { Prisma, ReservationStatus } from '@prisma/client';
import { cardSelect } from '../cards/cards.service.js';
import { publicShopSelect } from '../offers/offers.select.js';
import type { ApiReservationStatus } from './reservations.schema.js';
import { prisma } from '../../config/db.js';
import { getSkipTake, buildPage } from '../../utils/pagination.js';

export const RESERVATION_HOURS = 48;
const RESERVATION_MS = RESERVATION_HOURS * 60 * 60 * 1000;

export function expiryCutoff() {
  return new Date(Date.now() - RESERVATION_MS);
}

export function activeReservationWhere(): Prisma.ReservationWhereInput {
  return { status: 'ACTIVE', createdAt: { gt: expiryCutoff() } };
}

export function statusWhere(status: ApiReservationStatus): Prisma.ReservationWhereInput {
  if (status === 'ACTIVE') {
    return activeReservationWhere();
  }
  if (status === 'EXPIRED') {
    return { status: 'ACTIVE', createdAt: { lte: expiryCutoff() } };
  }
  return { status };
}

export function withExpiry<T extends { status: ReservationStatus; createdAt: Date }>(reservation: T) {
  const expiresAt = new Date(reservation.createdAt.getTime() + RESERVATION_MS);
  const expired = reservation.status === 'ACTIVE' && expiresAt <= new Date();

  const { status, ...fields } = reservation;
  return {
    ...fields,
    status: expired ? 'EXPIRED' as const : status,
    expiresAt,
  };
}

export function reservedUnitsCount() {
  return {
    _count: { select: { reservations: { where: activeReservationWhere() } } },
  };
}

const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function generateReservationCode() {
  let code = 'MNT-';
  for (let i = 0; i < 4; i++) {
    code += CODE_CHARS[randomInt(CODE_CHARS.length)];
  }
  return code;
}

export const reservationSelect = {
  id: true,
  code: true,
  status: true,
  createdAt: true,
  pickedUpAt: true,
  offer: {
    select: {
      id: true,
      price: true,
      condition: true,
      card: { select: cardSelect },
      shop: { select: publicShopSelect },
    },
  },
};

export async function checkOffersAvailable(offerIds: number[]) {
  for (const offerId of offerIds) {
    const offer = await prisma.offer.findFirst({
      where: { id: offerId, active: true, shop: { active: true } },
      select: { stock: true, ...reservedUnitsCount() },
    });

    if (!offer) {
      return 'NOT_FOUND';
    }

    const wanted = offerIds.filter((id) => id === offerId).length;
    if (offer.stock - offer._count.reservations < wanted) {
      return 'NO_STOCK';
    }
  }

  return 'OK';
}

export async function createReservations(userId: number, offerIds: number[]) {
  const reservations = [];

  for (const offerId of offerIds) {
    let code = generateReservationCode();
    while (await prisma.reservation.findUnique({ where: { code } })) {
      code = generateReservationCode();
    }

    const reservation = await prisma.reservation.create({
      data: { code, userId, offerId },
      select: reservationSelect,
    });
    reservations.push(reservation);
  }

  return reservations;
}

export async function listMyReservations(userId: number, status: ApiReservationStatus | undefined, page: number, limit: number) {
  const { skip, take } = getSkipTake(page, limit);
  const where: Prisma.ReservationWhereInput = status ? { userId, ...statusWhere(status) } : { userId };

  const reservations = await prisma.reservation.findMany({
    where,
    select: reservationSelect,
    orderBy: { createdAt: 'desc' },
    skip,
    take,
  });

  const total = await prisma.reservation.count({ where });

  return buildPage(reservations, total, page, limit);
}

export async function findMyReservation(id: number, userId: number) {
  return prisma.reservation.findFirst({
    where: { id, userId },
  });
}

export async function cancelReservation(id: number) {
  return prisma.reservation.update({
    where: { id },
    data: { status: 'CANCELLED' },
    select: reservationSelect,
  });
}