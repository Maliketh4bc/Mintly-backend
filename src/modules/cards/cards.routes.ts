import { Router } from 'express';
import { listCardsCtrl, getCardCtrl } from './cards.controller.js';

const router = Router();

/**
 * @swagger
 * /api/cards:
 *   get:
 *     summary: Lista el catálogo de cartas por nombre, con búsqueda y paginado
 *     tags: [Cards]
 *     parameters:
 *       - name: q
 *         in: query
 *         required: false
 *         description: Busca por el nombre de la carta (contiene, sin distinguir mayúsculas)
 *         schema:
 *           type: string
 *           minLength: 1
 *       - $ref: '#/components/parameters/PageParam'
 *       - $ref: '#/components/parameters/LimitParam'
 *     responses:
 *       200:
 *         description: Una página de cartas
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/CardsPage'
 *       400:
 *         $ref: '#/components/responses/ValidationFailed'
 */
router.get('/', listCardsCtrl);

/**
 * @swagger
 * /api/cards/{id}:
 *   get:
 *     summary: Devuelve una carta del catálogo por su id
 *     tags: [Cards]
 *     parameters:
 *       - $ref: '#/components/parameters/IdParam'
 *     responses:
 *       200:
 *         description: La carta
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Card'
 *       400:
 *         $ref: '#/components/responses/ValidationFailed'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
router.get('/:id', getCardCtrl);

export default router;