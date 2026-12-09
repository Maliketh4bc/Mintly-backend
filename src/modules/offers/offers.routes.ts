import { Router } from 'express';
import { listOffersCtrl, getOfferCtrl } from './offers.controller.js';

const router = Router();

/**
 * @swagger
 * /api/offers:
 *   get:
 *     summary: Lista las ofertas activas con su carta y su tienda, pública
 *     tags: [Offers]
 *     parameters:
 *       - name: q
 *         in: query
 *         required: false
 *         description: Busca por el nombre de la carta
 *         schema:
 *           type: string
 *           minLength: 1
 *       - name: cardId
 *         in: query
 *         required: false
 *         description: Solo las ofertas de esa carta
 *         schema:
 *           type: integer
 *       - name: shopId
 *         in: query
 *         required: false
 *         description: Solo las ofertas de esa tienda
 *         schema:
 *           type: integer
 *       - $ref: '#/components/parameters/PageParam'
 *       - $ref: '#/components/parameters/LimitParam'
 *     responses:
 *       200:
 *         description: Una página de ofertas
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/OffersPage'
 *       400:
 *         $ref: '#/components/responses/ValidationFailed'
 */
router.get('/', listOffersCtrl);

/**
 * @swagger
 * /api/offers/{id}:
 *   get:
 *     summary: Devuelve una oferta activa por su id, pública
 *     tags: [Offers]
 *     parameters:
 *       - $ref: '#/components/parameters/IdParam'
 *     responses:
 *       200:
 *         description: La oferta
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Offer'
 *       400:
 *         $ref: '#/components/responses/ValidationFailed'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
router.get('/:id', getOfferCtrl);

export default router;