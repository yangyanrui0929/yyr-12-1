import { Router } from 'express';
import { levelController } from '../controllers/levelController.js';

const router = Router();

router.get('/', levelController.getAllLevels.bind(levelController));
router.get('/:id', levelController.getLevelById.bind(levelController));
router.post('/', levelController.createLevel.bind(levelController));
router.put('/:id', levelController.updateLevel.bind(levelController));
router.delete('/:id', levelController.deleteLevel.bind(levelController));

export default router;
