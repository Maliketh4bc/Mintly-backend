import type { Request, Response } from 'express';
import { listOffers, findOfferById } from './offers.service.js';
import { listOffersSchema } from './offers.schema.js';
import { paginationSchema } from '../../utils/pagination.js';

export async function listOffersCtrl(req: Request, res: Response) {
  try {
    const filters = listOffersSchema.safeParse({
      q: req.query.q,
      cardId: req.query.cardId ? Number(req.query.cardId) : undefined,
      shopId: req.query.shopId ? Number(req.query.shopId) : undefined,
    });
    if (!filters.success) {
      return res.status(400).json({ errors: filters.error.flatten() });
    }

    const pagination = paginationSchema.safeParse({
      page: Number(req.query.page ?? 1),
      limit: Number(req.query.limit ?? 20),
    });
    if (!pagination.success) {
      return res.status(400).json({ errors: pagination.error.flatten() });
    }

    const result = await listOffers(filters.data, pagination.data.page, pagination.data.limit);
    res.json({
      ...result,
      data: result.data.map((offer) => ({
        id: offer.id,
        price: offer.price.toNumber(),
        condition: offer.condition,
        availableStock: Math.max(offer.stock - offer._count.reservations, 0),
        card: { ...offer.card, marketPrice: offer.card.marketPrice?.toNumber() ?? null },
        shop: offer.shop,
      })),
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
}

export async function getOfferCtrl(req: Request, res: Response) {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ message: 'ID inválido' });
    }

    const offer = await findOfferById(id);
    if (!offer) {
      return res.status(404).json({ message: 'Oferta no encontrada' });
    }

    res.json({
      id: offer.id,
      price: offer.price.toNumber(),
      condition: offer.condition,
      availableStock: Math.max(offer.stock - offer._count.reservations, 0),
      card: { ...offer.card, marketPrice: offer.card.marketPrice?.toNumber() ?? null },
      shop: offer.shop,
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
}