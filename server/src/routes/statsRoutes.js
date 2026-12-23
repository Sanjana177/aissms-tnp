import { Router } from 'express';
import { placementReport, staffOverview, studentOverview } from '../controllers/statsController.js';
import { allowRoles, requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

router.get('/overview', allowRoles('admin', 'tpo'), staffOverview);
router.get('/placements', allowRoles('admin', 'tpo'), placementReport);
router.get('/student', allowRoles('student'), studentOverview);

export default router;
