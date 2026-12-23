import { Router } from 'express';
import {
  createDrive,
  deleteDrive,
  getDrive,
  listDrives,
  updateDrive,
  updateDriveStatus,
} from '../controllers/driveController.js';
import { allowRoles, requireAuth } from '../middleware/auth.js';
import { driveRules, driveStatusRules, idRule } from '../middleware/rules.js';
import { validate } from '../middleware/validate.js';

const router = Router();
const staff = allowRoles('admin', 'tpo');
router.use(requireAuth);

router.get('/', listDrives);
router.get('/:id', validate(idRule), getDrive);
router.post('/', staff, validate(driveRules), createDrive);
router.put('/:id', staff, validate([...idRule, ...driveRules]), updateDrive);
router.patch('/:id/status', staff, validate([...idRule, ...driveStatusRules]), updateDriveStatus);
router.delete('/:id', allowRoles('admin'), validate(idRule), deleteDrive);

export default router;
