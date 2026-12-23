import { Router } from 'express';
import { createCompany, deleteCompany, listCompanies, updateCompany } from '../controllers/companyController.js';
import { allowRoles, requireAuth } from '../middleware/auth.js';
import { companyRules, idRule } from '../middleware/rules.js';
import { validate } from '../middleware/validate.js';

const router = Router();
router.use(requireAuth, allowRoles('admin', 'tpo'));

router.get('/', listCompanies);
router.post('/', validate(companyRules), createCompany);
router.put('/:id', validate([...idRule, ...companyRules]), updateCompany);
router.delete('/:id', allowRoles('admin'), validate(idRule), deleteCompany);

export default router;
