import type { Request, Response } from 'express';
import { searchCardsSchema } from './cards.schema.js';
import { listCards, findCardById } from './cards.service.js';
import { paginationSchema } from '../../utils/pagination.js';

export async function listCardsCtrl(req: Request, res: Response) {
    try {
        const parsed = searchCardsSchema.safeParse(req.query);
        if (!parsed.success) {
            return res.status(400).json({ errors: parsed.error.flatten() });
        }

        const pagination = paginationSchema.safeParse({
            page: Number(req.query.page ?? 1),
            limit: Number(req.query.limit ?? 20),
        });
        if (!pagination.success) {
            return res.status(400).json({ errors: pagination.error.flatten() });
        }

        const result = await listCards(parsed.data.q, pagination.data.page, pagination.data.limit);
        res.json({
            ...result,
            data: result.data.map((card) => ({ ...card, marketPrice: card.marketPrice?.toNumber() ?? null })),
        });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
}

export async function getCardCtrl(req: Request, res: Response) {
    try {
        const id = Number(req.params.id);
        if (isNaN(id)) {
            return res.status(400).json({ message: 'ID inválido' });
        }
        const card = await findCardById(id);
        if (!card) {
            return res.status(404).json({ message: 'Carta no encontrada' });
        }
        res.json({ ...card, marketPrice: card.marketPrice?.toNumber() ?? null });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
}