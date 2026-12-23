import { Router } from 'express';
import {
  apply,
  listApplications,
  listMyApplications,
  updateApplicationStatus,
} from '../controllers/applicationController.js';
import { allowRoles, requireAuth } from '../middleware/auth.js';
import { applicationStatusRules, applyRules, idRule } from '../middleware/rules.js';
import { validate } from '../middleware/validate.js';

const router = Router();
const staff = allowRoles('admin', 'tpo');
router.use(requireAuth);

router.post('/', allowRoles('student'), validate(applyRules), apply);
router.get('/mine', allowRoles('student'), listMyApplications);
router.get('/', staff, listApplications);
router.patch('/:id/status', staff, validate([...idRule, ...applicationStatusRules]), updateApplicationStatus);

export default router;
