import express from 'express';
import {
    createWorkspace,
    getWorkspaces,
    getWorkspaceById,
    joinWorkspace,
} from '../controllers/workspaceController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/')
    .post(protect, createWorkspace)
    .get(protect, getWorkspaces);

router.route('/:id').get(protect, getWorkspaceById);
router.route('/join/:code').post(protect, joinWorkspace);

export default router;
