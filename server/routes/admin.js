import { Router } from 'express';
import mongoose from 'mongoose';
import { z } from 'zod';
import User from '../models/User.js';
import Post from '../models/Post.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth, requireAdmin);

router.get('/stats', async (_req, res, next) => {
  try {
    const [users, pendingUsers, activeUsers, suspendedUsers, students, professors, staff, posts, pendingPosts] = await Promise.all([
      User.countDocuments({ role: { $ne: 'admin' } }),
      User.countDocuments({ role: { $ne: 'admin' }, status: 'pending' }),
      User.countDocuments({ role: { $ne: 'admin' }, status: 'active' }),
      User.countDocuments({ role: { $ne: 'admin' }, status: 'suspended' }),
      User.countDocuments({ role: 'student' }),
      User.countDocuments({ role: 'professor' }),
      User.countDocuments({ role: 'staff' }),
      Post.countDocuments({ status: 'published' }),
      Post.countDocuments({ status: 'hidden' })
    ]);
    res.json({ stats: { users, pendingUsers, activeUsers, suspendedUsers, students, professors, staff, posts, pendingPosts } });
  } catch (error) { next(error); }
});

router.get('/users', async (req, res, next) => {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 50));
    const filter = { role: { $ne: 'admin' } };
    if (['student', 'professor', 'staff'].includes(req.query.role)) filter.role = req.query.role;
    if (['pending', 'active', 'suspended', 'rejected'].includes(req.query.status)) filter.status = req.query.status;
    const [users, total] = await Promise.all([
      User.find(filter).select('-passwordHash').sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
      User.countDocuments(filter)
    ]);
    res.json({ users, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
  } catch (error) { next(error); }
});

router.patch('/users/:id/status', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid user ID.' });
    const { status } = z.object({ status: z.enum(['active', 'suspended', 'rejected', 'pending']) }).parse(req.body);
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found.' });
    if (user.role === 'admin') return res.status(403).json({ message: 'Admin accounts cannot be changed from this screen.' });
    user.status = status;
    await user.save();
    res.json({ user: { _id: user._id, fullName: user.fullName, email: user.email, registrationNumber: user.registrationNumber, role: user.role, status: user.status } });
  } catch (error) {
    if (error.name === 'ZodError') return res.status(400).json({ message: error.issues[0].message });
    next(error);
  }
});

router.get('/posts', async (req, res, next) => {
  try {
    const status = ['published', 'hidden', 'removed'].includes(req.query.status) ? req.query.status : undefined;
    const posts = await Post.find(status ? { status } : {}).sort({ createdAt: -1 }).limit(100)
      .populate('author', 'fullName role department')
      .lean();
    res.json({ posts });
  } catch (error) { next(error); }
});

router.patch('/posts/:id/status', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid post ID.' });
    const { status } = z.object({ status: z.enum(['published', 'hidden', 'removed']) }).parse(req.body);
    const post = await Post.findByIdAndUpdate(req.params.id, { status }, { new: true, runValidators: true });
    if (!post) return res.status(404).json({ message: 'Post not found.' });
    res.json({ post });
  } catch (error) {
    if (error.name === 'ZodError') return res.status(400).json({ message: error.issues[0].message });
    next(error);
  }
});

export default router;
