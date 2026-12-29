import { Router } from 'express';
import { auth } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { changePasswordSchema, updateProfileSchema } from './users.schema.js';
import { meCtrl, deleteMeCtrl, changePasswordCtrl, updateProfileCtrl } from './users.controller.js';

const router = Router();

/**
 * @swagger
 * /api/users/me:
 *   get:
 *     summary: Devuelve el perfil del usuario del token
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Perfil del usuario
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/User'
 *       401:
 *         description: No autorizado
 *       404:
 *         description: Usuario no encontrado
 *   patch:
 *     summary: Edita el email o el username del usuario del token
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateProfileInput'
 *     responses:
 *       200:
 *         description: Perfil actualizado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/User'
 *       400:
 *         description: Datos de entrada inválidos
 *       401:
 *         description: No autorizado
 *       409:
 *         description: El email o el nombre de usuario ya están en uso
 *   delete:
 *     summary: Borra la cuenta del usuario del token
 *     description: Su colección y sus reservas se borran en cascada.
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       204:
 *         description: Cuenta borrada
 *       401:
 *         description: No autorizado
 *       404:
 *         description: Usuario no encontrado
 *       409:
 *         description: La cuenta es de una tienda con reservas en sus ofertas
 */
router.get('/me', auth, meCtrl);
router.patch('/me', auth, validate(updateProfileSchema), updateProfileCtrl);
router.delete('/me', auth, deleteMeCtrl);

/**
 * @swagger
 * /api/users/me/password:
 *   patch:
 *     summary: Cambia la contraseña del usuario del token
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ChangePasswordInput'
 *     responses:
 *       200:
 *         description: Contraseña actualizada
 *       400:
 *         description: Datos no válidos o contraseña actual incorrecta
 *       401:
 *         description: No autorizado
 */
router.patch('/me/password', auth, validate(changePasswordSchema), changePasswordCtrl);

export default router;