import { Router } from 'express';
import { auth } from '../../middleware/auth.js';
import { requireShop } from '../../middleware/role.js';
import { validate } from '../../middleware/validate.js';
import { pickupSchema } from './shop-reservations.schema.js';
import { listShopReservationsCtrl, pickupReservationCtrl } from './shop-reservations.controller.js';

const router = Router();

/**
 * @swagger
 * /api/shops/me/reservations:
 *   get:
 *     summary: 'Reservas de las ofertas de la tienda de la sesión'
 *     tags: [Reservations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: status
 *         in: query
 *         required: false
 *         schema:
 *           $ref: '#/components/schemas/ReservationStatus'
 *       - $ref: '#/components/parameters/PageParam'
 *       - $ref: '#/components/parameters/LimitParam'
 *     responses:
 *       200:
 *         description: Una página de reservas, con el cliente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ShopReservationsPage'
 *       400:
 *         $ref: '#/components/responses/ValidationFailed'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *
 * /api/shops/me/reservations/pickup:
 *   post:
 *     summary: 'Confirma la recogida con el código'
 *     tags: [Reservations]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/PickupInput'
 *     responses:
 *       200:
 *         description: Reserva recogida
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ShopReservation'
 *       400:
 *         $ref: '#/components/responses/ValidationFailed'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       404:
 *         description: No hay ninguna reserva con ese código en esta tienda
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       409:
 *         description: La reserva ya no está activa (recogida, cancelada o caducada)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */

router.get('/', auth, requireShop, listShopReservationsCtrl);
router.post('/pickup', auth, requireShop, validate(pickupSchema), pickupReservationCtrl);

export default router;
