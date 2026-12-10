import { Router } from 'express';
import { auth } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { addItemSchema, updateItemSchema } from './collection.schema.js';
import { listCollectionCtrl, listDemoCollectionCtrl, addItemCtrl, updateItemCtrl, deleteItemCtrl } from './collection.controller.js';

const router = Router();

/**
 * @swagger
 * /api/collection/demo:
 *   get:
 *     summary: Colección del usuario de demo, pública
 *     description: Para el inicio de la web pública. Mismo formato que GET /api/collection, sin token.
 *     tags: [Collection]
 *     parameters:
 *       - $ref: '#/components/parameters/PageParam'
 *       - $ref: '#/components/parameters/LimitParam'
 *     responses:
 *       200:
 *         description: Una página de la colección de demo
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/CollectionPage'
 *       400:
 *         $ref: '#/components/responses/ValidationFailed'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
router.get('/demo', listDemoCollectionCtrl);

/**
 * @swagger
 * /api/collection:
 *   get:
 *     summary: Lista la colección del usuario de la sesión, las últimas añadidas primero
 *     tags: [Collection]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/PageParam'
 *       - $ref: '#/components/parameters/LimitParam'
 *     responses:
 *       200:
 *         description: Una página de la colección, con la carta dentro de cada elemento
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/CollectionPage'
 *       400:
 *         $ref: '#/components/responses/ValidationFailed'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *   post:
 *     summary: Añade una carta a la colección del usuario de la sesión
 *     tags: [Collection]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/AddCollectionItemInput'
 *     responses:
 *       201:
 *         description: Carta añadida
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/CollectionItem'
 *       400:
 *         description: Datos inválidos, o la carta no existe en el catálogo
 *         content:
 *           application/json:
 *             schema:
 *               oneOf:
 *                 - $ref: '#/components/schemas/ValidationError'
 *                 - $ref: '#/components/schemas/Error'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
router.get('/', auth, listCollectionCtrl);
router.post('/', auth, validate(addItemSchema), addItemCtrl);

/**
 * @swagger
 * /api/collection/{id}:
 *   parameters:
 *     - $ref: '#/components/parameters/IdParam'
 *   patch:
 *     summary: Cambia la cantidad o el estado de una carta de la colección
 *     tags: [Collection]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateCollectionItemInput'
 *     responses:
 *       200:
 *         description: Elemento actualizado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/CollectionItem'
 *       400:
 *         $ref: '#/components/responses/ValidationFailed'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       409:
 *         description: Ya tienes esa carta en ese estado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *   delete:
 *     summary: Quita una carta de la colección
 *     tags: [Collection]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       204:
 *         description: Elemento borrado, sin contenido
 *       400:
 *         $ref: '#/components/responses/ValidationFailed'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
router.patch('/:id', auth, validate(updateItemSchema), updateItemCtrl);
router.delete('/:id', auth, deleteItemCtrl);

export default router;