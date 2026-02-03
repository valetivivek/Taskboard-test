import asyncHandler from 'express-async-handler';
import Board from '../models/Board.js';
import Workspace from '../models/Workspace.js';

// @desc    Create a new board
// @route   POST /api/boards
// @access  Private
const createBoard = asyncHandler(async (req, res) => {
    const { workspaceId, name, description } = req.body;

    // Check if workspace exists
    const workspace = await Workspace.findById(workspaceId);
    if (!workspace) {
        res.status(404);
        throw new Error('Workspace not found');
    }

    // Check if user is a member
    const isMember = workspace.members.some(
        (member) => member.userId.toString() === req.user._id.toString()
    );

    if (!isMember) {
        res.status(403);
        throw new Error('Not authorized to access this workspace');
    }

    const board = await Board.create({
        workspaceId,
        name,
        description,
        createdBy: req.user._id,
    });

    res.status(201).json(board);
});

// @desc    Get boards for a workspace
// @route   GET /api/workspaces/:workspaceId/boards
// @access  Private
const getBoards = asyncHandler(async (req, res) => {
    const { workspaceId } = req.params;

    const workspace = await Workspace.findById(workspaceId);
    if (!workspace) {
        res.status(404);
        throw new Error('Workspace not found');
    }

    const isMember = workspace.members.some(
        (member) => member.userId.toString() === req.user._id.toString()
    );

    if (!isMember) {
        res.status(403);
        throw new Error('Not authorized to access this workspace');
    }

    const boards = await Board.find({ workspaceId }).sort({ updatedAt: -1 });
    res.status(200).json(boards);
});

// @desc    Get board by ID
// @route   GET /api/boards/:id
// @access  Private
const getBoardById = asyncHandler(async (req, res) => {
    const board = await Board.findById(req.params.id);

    if (!board) {
        res.status(404);
        throw new Error('Board not found');
    }

    // Check workspace access
    const workspace = await Workspace.findById(board.workspaceId);
    const isMember = workspace.members.some(
        (member) => member.userId.toString() === req.user._id.toString()
    );

    if (!isMember) {
        res.status(403);
        throw new Error('Not authorized to access this board');
    }

    res.status(200).json(board);
});

export { createBoard, getBoards, getBoardById };
