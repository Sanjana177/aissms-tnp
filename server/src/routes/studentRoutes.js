import { Router } from 'express';
import {
  createStudent,
  deleteStudent,
  getStudent,
  listStudents,
  updateMyProfile,
  updateStudent,
} from '../controllers/studentController.js';
import { allowRoles, requireAuth } from '../middleware/auth.js';
import { createStudentRules, idRule, myProfileRules, updateStudentRules } from '../middleware/rules.js';
import { validate } from '../middleware/validate.js';

const router = Router();
router.use(requireAuth);

// "me" must come before ":id"
router.put('/me', allowRoles('student'), validate(myProfileRules), updateMyProfile);

router.get('/', allowRoles('admin', 'tpo'), listStudents);
router.get('/:id', allowRoles('admin', 'tpo'), validate(idRule), getStudent);
router.post('/', allowRoles('admin'), validate(createStudentRules), createStudent);
router.put('/:id', allowRoles('admin'), validate([...idRule, ...updateStudentRules]), updateStudent);
router.delete('/:id', allowRoles('admin'), validate(idRule), deleteStudent);

export default router;
