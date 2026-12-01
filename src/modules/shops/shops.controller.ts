import type { Request, Response } from 'express';
import { findShopByUserId, updateShopByUserId } from './shops.service.js';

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
