import { Router } from 'express';
import { addSampleData, removeSampleData, sampleDataStatus } from '../controllers/sampleDataController.js';
import { allowRoles, requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth, allowRoles('admin'));

router.get('/', sampleDataStatus);
router.post('/', addSampleData);
router.delete('/', removeSampleData);

export default router;
