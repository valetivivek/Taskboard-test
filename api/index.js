// Vercel Serverless Function Handler
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import mongoose from 'mongoose';

// Initialize Express app
const app = express();

// Middleware
app.use(express.json());
app.use(cookieParser());

// CORS configuration
app.use(cors({
  origin: function (origin, callback) {
    // Allow requests with no origin (mobile apps, curl, etc.)
    if (!origin) return callback(null, true);
    // Allow all Vercel deployments and localhost
    if (origin.includes('vercel.app') || origin.includes('localhost')) {
      callback(null, true);
    } else {
      callback(null, true); // Allow all for now
    }
  },
  credentials: true
}));

// MongoDB connection with caching for serverless
let cachedDb = null;

async function connectDB() {
  if (cachedDb && mongoose.connection.readyState === 1) {
    return cachedDb;
  }
  
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI environment variable is not set');
  }
  
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    cachedDb = conn;
    console.log('MongoDB Connected');
    return cachedDb;
  } catch (error) {
    console.error('MongoDB connection error:', error.message);
    throw error;
  }
}

// Import models
import User from '../server/src/models/User.js';
import Workspace from '../server/src/models/Workspace.js';
import Board from '../server/src/models/Board.js';
import Card from '../server/src/models/Card.js';

// Import utilities
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

// Generate JWT token
const generateToken = (res, userId) => {
  const token = jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });
  
  res.cookie('jwt', token, {
    httpOnly: true,
    secure: true,
    sameSite: 'none',
    maxAge: 30 * 24 * 60 * 60 * 1000,
    path: '/',
  });
};

// Auth middleware
const protect = async (req, res, next) => {
  const token = req.cookies.jwt;
  
  if (!token) {
    return res.status(401).json({ message: 'Not authorized, no token' });
  }
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.userId).select('-password');
    if (!req.user) {
      return res.status(401).json({ message: 'User not found' });
    }
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Not authorized, token failed' });
  }
};

// Connect to DB before handling requests
app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    console.error('DB Connection Error:', error);
    res.status(500).json({ 
      message: 'Database connection failed',
      hint: process.env.MONGO_URI ? 'Check if MongoDB Atlas IP whitelist includes 0.0.0.0/0' : 'MONGO_URI environment variable is not set'
    });
  }
});

// ============ AUTH ROUTES ============

app.post('/api/auth/register', async (req, res) => {
  try {
    const { displayName, email, password } = req.body;
    
    // Validate required fields
    if (!displayName || !email || !password) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }
    
    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }
    
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists with this email' });
    }
    
    const user = await User.create({ displayName, email, password });
    
    generateToken(res, user._id);
    res.status(201).json({
      _id: user._id,
      displayName: user.displayName,
      email: user.email,
      avatar: user.avatar,
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(400).json({ message: error.message || 'Registration failed' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    // Validate required fields
    if (!email || !password) {
      return res.status(400).json({ message: 'Please provide email and password' });
    }
    
    const user = await User.findOne({ email });
    
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    
    const isMatch = await user.matchPassword(password);
    
    if (isMatch) {
      generateToken(res, user._id);
      res.json({
        _id: user._id,
        displayName: user.displayName,
        email: user.email,
        avatar: user.avatar,
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: error.message || 'Login failed' });
  }
});

app.post('/api/auth/logout', (req, res) => {
  res.cookie('jwt', '', {
    httpOnly: true,
    expires: new Date(0),
    secure: true,
    sameSite: 'none',
  });
  res.status(200).json({ message: 'Logged out successfully' });
});

app.get('/api/auth/me', protect, (req, res) => {
  res.json({
    _id: req.user._id,
    displayName: req.user.displayName,
    email: req.user.email,
    avatar: req.user.avatar,
  });
});

// ============ WORKSPACE ROUTES ============

app.post('/api/workspaces', protect, async (req, res) => {
  try {
    const { name, description } = req.body;
    const workspace = await Workspace.create({
      name,
      description,
      createdBy: req.user._id,
      members: [{ userId: req.user._id, role: 'admin' }],
    });
    res.status(201).json(workspace);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

app.get('/api/workspaces', protect, async (req, res) => {
  try {
    const workspaces = await Workspace.find({
      'members.userId': req.user._id,
    }).sort({ updatedAt: -1 });
    res.json(workspaces);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.get('/api/workspaces/:id', protect, async (req, res) => {
  try {
    const workspace = await Workspace.findById(req.params.id).populate(
      'members.userId',
      'displayName email avatar'
    );
    
    if (!workspace) {
      return res.status(404).json({ message: 'Workspace not found' });
    }
    
    const isMember = workspace.members.some(
      (member) => member.userId._id.toString() === req.user._id.toString()
    );
    
    if (!isMember) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    
    res.json(workspace);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.post('/api/workspaces/join/:code', protect, async (req, res) => {
  try {
    const workspace = await Workspace.findOne({ inviteCode: req.params.code });
    
    if (!workspace) {
      return res.status(404).json({ message: 'Invalid invite code' });
    }
    
    const isMember = workspace.members.some(
      (member) => member.userId.toString() === req.user._id.toString()
    );
    
    if (isMember) {
      return res.status(400).json({ message: 'Already a member' });
    }
    
    workspace.members.push({ userId: req.user._id, role: 'member' });
    await workspace.save();
    
    res.json(workspace);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ============ BOARD ROUTES ============

app.post('/api/boards', protect, async (req, res) => {
  try {
    const { workspaceId, name, description } = req.body;
    
    const workspace = await Workspace.findById(workspaceId);
    if (!workspace) {
      return res.status(404).json({ message: 'Workspace not found' });
    }
    
    const isMember = workspace.members.some(
      (member) => member.userId.toString() === req.user._id.toString()
    );
    
    if (!isMember) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    
    const board = await Board.create({
      workspaceId,
      name,
      description,
      createdBy: req.user._id,
    });
    
    res.status(201).json(board);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

app.get('/api/boards/workspace/:workspaceId', protect, async (req, res) => {
  try {
    const workspace = await Workspace.findById(req.params.workspaceId);
    if (!workspace) {
      return res.status(404).json({ message: 'Workspace not found' });
    }
    
    const isMember = workspace.members.some(
      (member) => member.userId.toString() === req.user._id.toString()
    );
    
    if (!isMember) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    
    const boards = await Board.find({ workspaceId: req.params.workspaceId }).sort({ updatedAt: -1 });
    res.json(boards);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.get('/api/boards/:id', protect, async (req, res) => {
  try {
    const board = await Board.findById(req.params.id);
    
    if (!board) {
      return res.status(404).json({ message: 'Board not found' });
    }
    
    const workspace = await Workspace.findById(board.workspaceId);
    const isMember = workspace.members.some(
      (member) => member.userId.toString() === req.user._id.toString()
    );
    
    if (!isMember) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    
    res.json(board);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ============ CARD ROUTES ============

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

app.post('/api/cards', protect, async (req, res) => {
  try {
    const { boardId, column, title, priority, dueDate, assignees } = req.body;
    
    await checkBoardAccess(boardId, req.user._id);
    
    const lastCard = await Card.findOne({ boardId, column }).sort({ order: -1 });
    const order = lastCard ? lastCard.order + 1 : 0;
    
    const card = await Card.create({
      boardId,
      column,
      order,
      title,
      priority,
      dueDate,
      assignees,
      createdBy: req.user._id,
    });
    
    res.status(201).json(card);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

app.get('/api/cards/board/:boardId', protect, async (req, res) => {
  try {
    await checkBoardAccess(req.params.boardId, req.user._id);
    
    const cards = await Card.find({ boardId: req.params.boardId })
      .populate('assignees', 'displayName avatar')
      .sort({ order: 1 });
    
    res.json(cards);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.patch('/api/cards/:id', protect, async (req, res) => {
  try {
    const card = await Card.findById(req.params.id);
    
    if (!card) {
      return res.status(404).json({ message: 'Card not found' });
    }
    
    await checkBoardAccess(card.boardId, req.user._id);
    
    const { column, order, title, description, priority, assignees, dueDate } = req.body;
    
    if (column !== undefined) card.column = column;
    if (order !== undefined) card.order = order;
    if (title) card.title = title;
    if (description !== undefined) card.description = description;
    if (priority) card.priority = priority;
    if (assignees) card.assignees = assignees;
    if (dueDate !== undefined) card.dueDate = dueDate;
    
    const updatedCard = await card.save();
    await updatedCard.populate('assignees', 'displayName avatar');
    
    res.json(updatedCard);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

app.delete('/api/cards/:id', protect, async (req, res) => {
  try {
    const card = await Card.findById(req.params.id);
    
    if (!card) {
      return res.status(404).json({ message: 'Card not found' });
    }
    
    await checkBoardAccess(card.boardId, req.user._id);
    await card.deleteOne();
    
    res.json({ message: 'Card removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Health check
app.get('/api', (req, res) => {
  res.json({ message: 'TaskBoard API', status: 'running' });
});

// Debug endpoint (remove in production after debugging)
app.get('/api/health', async (req, res) => {
  const dbConnected = mongoose.connection.readyState === 1;
  res.json({
    status: 'ok',
    database: dbConnected ? 'connected' : 'disconnected',
    mongoUri: process.env.MONGO_URI ? 'set' : 'NOT SET',
    jwtSecret: process.env.JWT_SECRET ? 'set' : 'NOT SET',
    nodeEnv: process.env.NODE_ENV || 'not set',
  });
});

// 404 handler
app.use('/api/*', (req, res) => {
  res.status(404).json({ message: 'API endpoint not found' });
});

// Export for Vercel
export default app;
