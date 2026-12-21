import type { Request, Response } from 'express';
import { reservationStatusSchema } from './reservations.schema.js';
import { checkOffersAvailable, createReservations, listMyReservations, findMyReservation, cancelReservation, expiryCutoff, withExpiry } from './reservations.service.js';
import { paginationSchema } from '../../utils/pagination.js';

export async function createReservationsCtrl(req: Request, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'No autorizado' });
    }

    const check = await checkOffersAvailable(req.body.offerIds);
    if (check === 'NOT_FOUND') {
      return res.status(404).json({ message: 'Alguna oferta no existe o no está activa' });
    }
    if (check === 'NO_STOCK') {
      return res.status(409).json({ message: 'Alguna oferta no tiene unidades disponibles' });
    }

    const reservations = await createReservations(req.user.sub, req.body.offerIds);
    res.status(201).json(reservations.map((reservation) => {
      const result = withExpiry(reservation);
      return {
        ...result,
        offer: {
          ...result.offer,
          price: result.offer.price.toNumber(),
          card: { ...result.offer.card, marketPrice: result.offer.card.marketPrice?.toNumber() ?? null },
        },
      };
    }));
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
}

export async function listMyReservationsCtrl(req: Request, res: Response) {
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

    const result = await listMyReservations(req.user.sub, status.data, pagination.data.page, pagination.data.limit);
    res.json({
      ...result,
      data: result.data.map((reservation) => {
        const item = withExpiry(reservation);
        return {
          ...item,
          offer: {
            ...item.offer,
            price: item.offer.price.toNumber(),
            card: { ...item.offer.card, marketPrice: item.offer.card.marketPrice?.toNumber() ?? null },
          },
        };
      }),
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
}

export async function cancelReservationCtrl(req: Request, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'No autorizado' });
    }

    const id = Number(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ message: 'ID inválido' });
    }

    const reservation = await findMyReservation(id, req.user.sub);
    if (!reservation) {
      return res.status(404).json({ message: 'Reserva no encontrada' });
    }

    if (reservation.status !== 'ACTIVE' || reservation.createdAt <= expiryCutoff()) {
      return res.status(409).json({ message: 'La reserva ya no está activa' });
    }

    const cancelled = await cancelReservation(id);
    const result = withExpiry(cancelled);
    res.json({
      ...result,
      offer: {
        ...result.offer,
        price: result.offer.price.toNumber(),
        card: { ...result.offer.card, marketPrice: result.offer.card.marketPrice?.toNumber() ?? null },
      },
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
}