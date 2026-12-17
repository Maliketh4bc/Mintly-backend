import type { Request, Response } from 'express';
import { listShops, findShopById, findShopByUserId, updateShopByUserId, listMyOffers, createMyOffer, updateMyOffer, deleteMyOffer } from './shops.service.js';
import { paginationSchema } from '../../utils/pagination.js';

export async function listShopsCtrl(req: Request, res: Response) {
  try {
    const pagination = paginationSchema.safeParse({
      page: Number(req.query.page ?? 1),
      limit: Number(req.query.limit ?? 20),
    });
    if (!pagination.success) {
      return res.status(400).json({ errors: pagination.error.flatten() });
    }

    const result = await listShops(pagination.data.page, pagination.data.limit);
    res.json(result);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
}

export async function getShopCtrl(req: Request, res: Response) {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ message: 'ID inválido' });
    }

    const shop = await findShopById(id);
    if (!shop) {
      return res.status(404).json({ message: 'Tienda no encontrada' });
    }

    res.json(shop);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
}

export async function getMyShopCtrl(req: Request, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'No autorizado' });
    }

    const shop = await findShopByUserId(req.user.sub);
    if (!shop) {
      return res.status(404).json({ message: 'Esta cuenta no tiene ninguna tienda asociada' });
    }

    res.json(shop);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
}

export async function updateMyShopCtrl(req: Request, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'No autorizado' });
    }

    const shop = await updateShopByUserId(req.user.sub, req.body);
    res.json(shop);
  } catch (error: any) {
    if (error.code === 'P2025') {
      return res.status(404).json({ message: 'Esta cuenta no tiene ninguna tienda asociada' });
    }
    res.status(500).json({ message: error.message });
  }
}

export async function listMyOffersCtrl(req: Request, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'No autorizado' });
    }

    const pagination = paginationSchema.safeParse({
      page: Number(req.query.page ?? 1),
      limit: Number(req.query.limit ?? 20),
    });
    if (!pagination.success) {
      return res.status(400).json({ errors: pagination.error.flatten() });
    }

    const result = await listMyOffers(req.user.sub, pagination.data.page, pagination.data.limit);
    res.json({
      ...result,
      data: result.data.map(({ _count, ...offer }) => ({
        ...offer,
        price: offer.price.toNumber(),
        reservedUnits: _count.reservations,
        card: { ...offer.card, marketPrice: offer.card.marketPrice?.toNumber() ?? null },
      })),
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
}

export async function createMyOfferCtrl(req: Request, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'No autorizado' });
    }

    const offer = await createMyOffer(req.user.sub, req.body);
    if (!offer) {
      return res.status(404).json({ message: 'Esta cuenta no tiene ninguna tienda asociada' });
    }

    res.status(201).json({
      ...offer,
      price: offer.price.toNumber(),
      reservedUnits: 0,
      card: { ...offer.card, marketPrice: offer.card.marketPrice?.toNumber() ?? null },
    });
  } catch (error: any) {
    if (error.code === 'P2003') {
      return res.status(400).json({ message: 'La carta no existe' });
    }
    res.status(500).json({ message: error.message });
  }
}

export async function updateMyOfferCtrl(req: Request, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'No autorizado' });
    }

    const id = Number(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ message: 'ID inválido' });
    }

    const offer = await updateMyOffer(req.user.sub, id, req.body);
    if (!offer) {
      return res.status(404).json({ message: 'Oferta no encontrada en tu tienda' });
    }

    const { _count, ...data } = offer;
    res.json({
      ...data,
      price: data.price.toNumber(),
      reservedUnits: _count.reservations,
      card: { ...data.card, marketPrice: data.card.marketPrice?.toNumber() ?? null },
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
}

export async function deleteMyOfferCtrl(req: Request, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'No autorizado' });
    }

    const id = Number(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ message: 'ID inválido' });
    }

    const result = await deleteMyOffer(req.user.sub, id);
    if (result === 'missing') {
      return res.status(404).json({ message: 'Oferta no encontrada en tu tienda' });
    }

    if (result === 'reserved') {
      return res.status(409).json({ message: 'La oferta tiene reservas, así que no se puede borrar. Desactívala para que deje de verse' });
    }

    res.status(204).send();
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
}