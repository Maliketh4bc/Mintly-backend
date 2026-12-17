import { Router } from 'express';
import { auth } from '../../middleware/auth.js';
import { requireShop } from '../../middleware/role.js';
import { validate } from '../../middleware/validate.js';
import { updateShopSchema, createOfferSchema, updateOfferSchema } from './shops.schema.js';
import { listShopsCtrl, getShopCtrl, getMyShopCtrl, updateMyShopCtrl, listMyOffersCtrl, createMyOfferCtrl, updateMyOfferCtrl, deleteMyOfferCtrl } from './shops.controller.js';

const router = Router();

/**
 * @swagger
 * /api/shops/me:
 *   get:
 *     summary: Devuelve los datos de la tienda de la sesión
 *     tags: [Shops]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: La tienda de la cuenta del token
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MyShop'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       404:
 *         description: La cuenta es de tienda, pero no tiene ninguna tienda asociada
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *   patch:
 *     summary: Cambia los datos de la tienda de la sesión
 *     tags: [Shops]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateShopInput'
 *     responses:
 *       200:
 *         description: Tienda actualizada
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MyShop'
 *       400:
 *         $ref: '#/components/responses/ValidationFailed'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       404:
 *         description: La cuenta es de tienda, pero no tiene ninguna tienda asociada
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/me', auth, requireShop, getMyShopCtrl);
router.patch('/me', auth, requireShop, validate(updateShopSchema), updateMyShopCtrl);
router.get('/me/offers', auth, requireShop, listMyOffersCtrl);
router.post('/me/offers', auth, requireShop, validate(createOfferSchema), createMyOfferCtrl);
router.patch('/me/offers/:id', auth, requireShop, validate(updateOfferSchema), updateMyOfferCtrl);
router.delete('/me/offers/:id', auth, requireShop, deleteMyOfferCtrl);

// Las rutas públicas van después de las de /me para que "me" no se lea como un :id
/**
 * @swagger
 * /api/shops:
 *   get:
 *     summary: Lista las tiendas activas, pública
 *     tags: [Shops]
 *     parameters:
 *       - $ref: '#/components/parameters/PageParam'
 *       - $ref: '#/components/parameters/LimitParam'
 *     responses:
 *       200:
 *         description: Una página de tiendas
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ShopsPage'
 *       400:
 *         $ref: '#/components/responses/ValidationFailed'
 * /api/shops/{id}:
 *   get:
 *     summary: Una tienda por su id, pública
 *     description: Sus ofertas se piden aparte, paginadas, con GET /api/offers?shopId={id}.
 *     tags: [Shops]
 *     parameters:
 *       - $ref: '#/components/parameters/IdParam'
 *     responses:
 *       200:
 *         description: La tienda
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/PublicShop'
 *       400:
 *         $ref: '#/components/responses/ValidationFailed'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
router.get('/', listShopsCtrl);
router.get('/:id', getShopCtrl);

export default router;