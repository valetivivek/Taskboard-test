import asyncHandler from 'express-async-handler';
import Card from '../models/Card.js';
import Board from '../models/Board.js';
import Workspace from '../models/Workspace.js';

// Helper to check access
const checkBoardAccess = async (boardId, userId) => {
    const board = await Board.findById(boardId);
    if (!board) throw new Error('Board not found');

    const workspace = await Workspace.findById(board.workspaceId);
    if (!workspace) throw new Error('Workspace not found');

    const isMember = workspace.members.some(
        (member) => member.userId.toString() === userId.toString()
    );

    if (!isMember) throw new Error('Not authorized');
    return board;
};

// @desc    Create a card
// @route   POST /api/cards
// @access  Private
const createCard = asyncHandler(async (req, res) => {
    const { boardId, column, title, priority, dueDate } = req.body;

    try {
        await checkBoardAccess(boardId, req.user._id);
    } catch (error) {
        res.status(403);
        throw error;
    }

    // Get highest order in this column to append to bottom
    const lastCard = await Card.findOne({ boardId, column }).sort({ order: -1 });
    const order = lastCard ? lastCard.order + 1 : 0;

    const card = await Card.create({
        boardId,
        column,
        order,
        title,
        priority,
        dueDate,
        createdBy: req.user._id,
    });

    res.status(201).json(card);
});

// @desc    Get cards for a board
// @route   GET /api/boards/:boardId/cards
// @access  Private
const getCards = asyncHandler(async (req, res) => {
    const { boardId } = req.params;

    try {
        await checkBoardAccess(boardId, req.user._id);
    } catch (error) {
        res.status(403);
        throw error;
    }

    const cards = await Card.find({ boardId })
        .populate('assignees', 'displayName avatar')
        .sort({ order: 1 });

    res.status(200).json(cards);
});

// @desc    Update card (move, edit)
// @route   PATCH /api/cards/:id
// @access  Private
const updateCard = asyncHandler(async (req, res) => {
    const card = await Card.findById(req.params.id);

    if (!card) {
        res.status(404);
        throw new Error('Card not found');
    }

    try {
        await checkBoardAccess(card.boardId, req.user._id);
    } catch (error) {
        res.status(403);
        throw error;
    }

    const { column, order, title, description, priority, assignees, dueDate } = req.body;

    // If moving columns or reordering
    if (column !== undefined || order !== undefined) {
        if (column) card.column = column;
        if (order !== undefined) card.order = order;
        // Note: A real implementation would need to shift other cards' orders
        // For simplicity in this demo, we assume frontend sends the correct order 
        // or we just trust the drag-drop end result content.
        // Better: Bulk update endpoint for reordering.
    }

    if (title) card.title = title;
    if (description) card.description = description;
    if (priority) card.priority = priority;
    if (assignees) card.assignees = assignees;
    if (dueDate) card.dueDate = dueDate;

    const updatedCard = await card.save();
    await updatedCard.populate('assignees', 'displayName avatar');

    res.status(200).json(updatedCard);
});

// @desc    Delete card
// @route   DELETE /api/cards/:id
// @access  Private
const deleteCard = asyncHandler(async (req, res) => {
    const card = await Card.findById(req.params.id);

    if (!card) {
        res.status(404);
        throw new Error('Card not found');
    }

    try {
        await checkBoardAccess(card.boardId, req.user._id);
    } catch (error) {
        res.status(403);
        throw error;
    }

    await card.deleteOne();
    res.status(200).json({ message: 'Card removed' });
});


export { createCard, getCards, updateCard, deleteCard };
