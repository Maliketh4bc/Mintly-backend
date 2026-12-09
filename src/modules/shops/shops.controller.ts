import type { Request, Response } from 'express';
import { listShops, findShopById, findShopByUserId, updateShopByUserId } from './shops.service.js';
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
