import { Router } from 'express';
import { auth } from '../../middleware/auth.js';
import { requireShop } from '../../middleware/role.js';
import { validate } from '../../middleware/validate.js';
import { updateShopSchema } from './shops.schema.js';
import { getMyShopCtrl, updateMyShopCtrl } from './shops.controller.js';

const router = Router();

router.get('/me', auth, requireShop, getMyShopCtrl);
router.patch('/me', auth, requireShop, validate(updateShopSchema), updateMyShopCtrl);

export default router;
