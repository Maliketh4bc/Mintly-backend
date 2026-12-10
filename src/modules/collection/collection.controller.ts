import type { Request, Response } from 'express';
import { listCollection, listDemoCollection, addItem, updateItem, deleteItem } from './collection.service.js';
import { paginationSchema } from '../../utils/pagination.js';


export async function listCollectionCtrl(req: Request, res: Response) {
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

    const result = await listCollection(req.user.sub, pagination.data.page, pagination.data.limit);
    res.json({
      ...result,
      data: result.data.map((item) => ({
        ...item,
        card: { ...item.card, marketPrice: item.card.marketPrice?.toNumber() ?? null },
      })),
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
}

export async function listDemoCollectionCtrl(req: Request, res: Response) {
  try {
    const pagination = paginationSchema.safeParse({
      page: Number(req.query.page ?? 1),
      limit: Number(req.query.limit ?? 20),
    });
    if (!pagination.success) {
      return res.status(400).json({ errors: pagination.error.flatten() });
    }

    const result = await listDemoCollection(pagination.data.page, pagination.data.limit);
    if (!result) {
      return res.status(404).json({ message: 'No existe el usuario de demo, hay que ejecutar el seed' });
    }

    res.json({
      ...result,
      data: result.data.map((item) => ({
        ...item,
        card: { ...item.card, marketPrice: item.card.marketPrice?.toNumber() ?? null },
      })),
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
}

export async function addItemCtrl(req: Request, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'No autorizado' });
    }

    const item = await addItem(req.user.sub, req.body);
    res.status(201).json({
      ...item,
      card: { ...item.card, marketPrice: item.card.marketPrice?.toNumber() ?? null },
    });
  } catch (error: any) {
    if (error.code === 'P2003') {
      return res.status(400).json({ message: 'La carta no existe' });
    }
    res.status(500).json({ message: error.message });
  }
}

export async function updateItemCtrl(req: Request, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'No autorizado' });
    }

    const id = Number(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ message: 'ID inválido' });
    }

    const item = await updateItem(id, req.user.sub, req.body);
    if (!item) {
      return res.status(404).json({ message: 'Carta no encontrada en tu colección' });
    }

    res.json({
      ...item,
      card: { ...item.card, marketPrice: item.card.marketPrice?.toNumber() ?? null },
    });
  } catch (error: any) {
    if (error.code === 'P2002') {
      return res.status(409).json({ message: 'Ya tienes esa carta en ese estado' });
    }
    res.status(500).json({ message: error.message });
  }
}

export async function deleteItemCtrl(req: Request, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'No autorizado' });
    }

    const id = Number(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ message: 'ID inválido' });
    }

    const deleted = await deleteItem(id, req.user.sub);
    if (!deleted) {
      return res.status(404).json({ message: 'Carta no encontrada en tu colección' });
    }

    res.status(204).send();
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
}
