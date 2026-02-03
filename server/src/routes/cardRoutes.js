import express from 'express';
import {
    createCard,
    updateCard,
    deleteCard,
    getCards,
} from '../controllers/cardController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/').post(protect, createCard);
router.route('/:id').patch(protect, updateCard).delete(protect, deleteCard);

// Route for getting cards of a board
router.route('/board/:boardId').get(protect, getCards);

export default router;
