import type { Request, Response } from 'express';
import { listShopReservations, pickupReservation } from './shop-reservations.service.js';
import { reservationStatusSchema } from './reservations.schema.js';
import { paginationSchema } from '../../utils/pagination.js';

export async function listShopReservationsCtrl(req: Request, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'No autorizado' });
    }

    const status = reservationStatusSchema.optional().safeParse(req.query.status);
    if (!status.success) {
      return res.status(400).json({ errors: status.error.flatten() });
    }

    const pagination = paginationSchema.safeParse({
      page: Number(req.query.page ?? 1),
      limit: Number(req.query.limit ?? 20),
    });
    if (!pagination.success) {
      return res.status(400).json({ errors: pagination.error.flatten() });
    }

    const result = await listShopReservations(req.user.sub, status.data, pagination.data.page, pagination.data.limit);
    res.json({
      ...result,
      data: result.data.map(({ user, offer, ...reservation }) => ({
        ...reservation,
        offer: {
          ...offer,
          price: offer.price.toNumber(),
          card: { ...offer.card, marketPrice: offer.card.marketPrice?.toNumber() ?? null },
        },
        customer: user,
      })),
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
}

export async function pickupReservationCtrl(req: Request, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'No autorizado' });
    }

    const result = await pickupReservation(req.user.sub, req.body.code);
    if (!result) {
      return res.status(404).json({ message: 'No hay ninguna reserva con ese código en tu tienda' });
    }
    if (result === 'NOT_ACTIVE') {
      return res.status(409).json({ message: 'La reserva ya no está activa: está recogida, cancelada o caducada' });
    }

    const { user, offer, ...reservation } = result;
    res.json({
      ...reservation,
      offer: {
        ...offer,
        price: offer.price.toNumber(),
        card: { ...offer.card, marketPrice: offer.card.marketPrice?.toNumber() ?? null },
      },
      customer: user,
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
}
