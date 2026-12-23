import { Router } from 'express';
import { publicCompanies, publicHome, publicStats } from '../controllers/statsController.js';

const router = Router();

router.get('/home', publicHome);
router.get('/stats', publicStats);
router.get('/companies', publicCompanies);

export default router;
