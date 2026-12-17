import { randomInt } from 'node:crypto';
import type { Prisma, ReservationStatus } from '@prisma/client';
import { cardSelect } from '../cards/cards.service.js';
import { publicShopSelect } from '../offers/offers.select.js';
import type { ApiReservationStatus } from './reservations.schema.js';

// Horas que tiene el cliente para recoger una reserva
export const RESERVATION_HOURS = 48;
const RESERVATION_MS = RESERVATION_HOURS * 60 * 60 * 1000;

// Las reservas activas creadas antes de este momento ya han caducado
export function expiryCutoff() {
  return new Date(Date.now() - RESERVATION_MS);
}

// Reservas que ocupan una unidad: activas y con menos de 48 horas
export function activeReservationWhere(): Prisma.ReservationWhereInput {
  return { status: 'ACTIVE', createdAt: { gt: expiryCutoff() } };
}

// Filtro por el estado que pide la API, con EXPIRED calculado por fecha
export function statusWhere(status: ApiReservationStatus): Prisma.ReservationWhereInput {
  if (status === 'ACTIVE') {
    return activeReservationWhere();
  }
  if (status === 'EXPIRED') {
    return { status: 'ACTIVE', createdAt: { lte: expiryCutoff() } };
  }
  return { status };
}

// Añade a una reserva su fecha de caducidad y cambia ACTIVE por EXPIRED si ya han pasado las 48 horas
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

// Para pedir junto a una oferta cuántas unidades tiene reservadas ahora mismo
export function reservedUnitsCount() {
  return {
    _count: { select: { reservations: { where: activeReservationWhere() } } },
  };
}

// Código que el cliente enseña en la tienda, del tipo MNT-K5N3.
// Sin 0, O, 1 ni I, para que no se confundan al leerlo en voz alta
const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function generateReservationCode() {
  let code = 'MNT-';
  for (let i = 0; i < 4; i++) {
    code += CODE_CHARS[randomInt(CODE_CHARS.length)];
  }
  return code;
}

// Lo que devuelve la API de cada reserva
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
