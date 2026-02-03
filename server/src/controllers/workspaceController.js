import asyncHandler from 'express-async-handler';
import Workspace from '../models/Workspace.js';
import User from '../models/User.js';

// @desc    Create a new workspace
// @route   POST /api/workspaces
// @access  Private
const createWorkspace = asyncHandler(async (req, res) => {
    const { name, description } = req.body;

    const workspace = await Workspace.create({
        name,
        description,
        createdBy: req.user._id,
        members: [{ userId: req.user._id, role: 'admin' }],
    });

    res.status(201).json(workspace);
});

// @desc    Get user workspaces
// @route   GET /api/workspaces
// @access  Private
const getWorkspaces = asyncHandler(async (req, res) => {
    const workspaces = await Workspace.find({
        'members.userId': req.user._id,
    }).sort({ updatedAt: -1 });

    res.status(200).json(workspaces);
});

// @desc    Get workspace by ID
// @route   GET /api/workspaces/:id
// @access  Private
const getWorkspaceById = asyncHandler(async (req, res) => {
    const workspace = await Workspace.findById(req.params.id).populate(
        'members.userId',
        'displayName email avatar'
    );

    if (!workspace) {
        res.status(404);
        throw new Error('Workspace not found');
    }

    // Check if user is a member
    const isMember = workspace.members.some(
        (member) => member.userId._id.toString() === req.user._id.toString()
    );

    if (!isMember) {
        res.status(403);
        throw new Error('Not authorized to access this workspace');
    }

    res.status(200).json(workspace);
});

// @desc    Join workspace via invite code
// @route   POST /api/workspaces/join/:code
// @access  Private
const joinWorkspace = asyncHandler(async (req, res) => {
    const { code } = req.params;
    const workspace = await Workspace.findOne({ inviteCode: code });

    if (!workspace) {
        res.status(404);
        throw new Error('Invalid invite code');
    }

    const isMember = workspace.members.some(
        (member) => member.userId.toString() === req.user._id.toString()
    );

    if (isMember) {
        res.status(400);
        throw new Error('You are already a member of this workspace');
    }

    workspace.members.push({ userId: req.user._id, role: 'member' });
    await workspace.save();

    res.status(200).json(workspace);
});

export { createWorkspace, getWorkspaces, getWorkspaceById, joinWorkspace };
