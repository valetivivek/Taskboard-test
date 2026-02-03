import express from 'express';
import {
    createBoard,
    getBoards,
    getBoardById,
} from '../controllers/boardController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Route for creating a board (body contains workspaceId)
router.route('/').post(protect, createBoard);

// Route for getting boards by workspace
router.route('/workspace/:workspaceId').get(protect, getBoards);

// Route for getting a single board
router.route('/:id').get(protect, getBoardById);

export default router;
