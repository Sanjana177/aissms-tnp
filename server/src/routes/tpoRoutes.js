import { Router } from 'express';
import { createTpo, deleteTpo, listTpos, updateTpo } from '../controllers/tpoController.js';
import { allowRoles, requireAuth } from '../middleware/auth.js';
import { createTpoRules, idRule, updateTpoRules } from '../middleware/rules.js';
import { validate } from '../middleware/validate.js';

const router = Router();
router.use(requireAuth, allowRoles('admin'));

router.get('/', listTpos);
router.post('/', validate(createTpoRules), createTpo);
router.put('/:id', validate([...idRule, ...updateTpoRules]), updateTpo);
router.delete('/:id', validate(idRule), deleteTpo);

export default router;
