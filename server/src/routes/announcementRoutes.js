import { Router } from 'express';
import {
  createAnnouncement,
  deleteAnnouncement,
  listAnnouncements,
  updateAnnouncement,
} from '../controllers/announcementController.js';
import { allowRoles, requireAuth } from '../middleware/auth.js';
import { announcementRules, idRule } from '../middleware/rules.js';
import { validate } from '../middleware/validate.js';

const router = Router();
const staff = allowRoles('admin', 'tpo');
router.use(requireAuth);

router.get('/', listAnnouncements);
router.post('/', staff, validate(announcementRules), createAnnouncement);
router.put('/:id', staff, validate([...idRule, ...announcementRules]), updateAnnouncement);
router.delete('/:id', staff, validate(idRule), deleteAnnouncement);

export default router;
