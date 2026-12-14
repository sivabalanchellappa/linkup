import { Router } from 'express';
import User from '../models/User.js';
import Post from '../models/Post.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth, requireAdmin);

router.get('/overview', async (_req, res, next) => {
  try {
    const [students, professors, staff, pending, posts, suspended] = await Promise.all([
      User.countDocuments({ role: 'student' }), User.countDocuments({ role: 'professor' }),
      User.countDocuments({ role: 'staff' }), User.countDocuments({ status: 'pending' }),
      Post.countDocuments(), User.countDocuments({ status: 'suspended' })
    ]);
    res.json({ stats: { students, professors, staff, pending, posts, suspended } });
  } catch (e) { next(e); }
});

router.get('/users', async (req, res, next) => {
  try {
    const filter = {};
    if (['student', 'professor', 'staff'].includes(req.query.role)) filter.role = req.query.role;
    if (['pending', 'active', 'suspended'].includes(req.query.status)) filter.status = req.query.status;
    const users = await User.find(filter).select('-passwordHash').sort({ createdAt: -1 }).limit(300);
    res.json({ users });
  } catch (e) { next(e); }
});

router.patch('/users/:id/status', async (req, res, next) => {
  try {
    const status = req.body.status;
    if (!['active', 'suspended'].includes(status)) return res.status(400).json({ message: 'Invalid status.' });
    const user = await User.findOneAndUpdate(
      { _id: req.params.id, role: { $in: ['student', 'professor', 'staff'] } },
      { status }, { new: true }
    ).select('-passwordHash');
    if (!user) return res.status(404).json({ message: 'University user not found.' });
    res.json({ user });
  } catch (e) { next(e); }
});

router.get('/posts', async (_req, res, next) => {
  try {
    const posts = await Post.find().sort({ createdAt: -1 }).limit(300).populate('author', 'fullName role');
    res.json({ posts });
  } catch (e) { next(e); }
});

router.patch('/posts/:id/status', async (req, res, next) => {
  try {
    const status = req.body.status;
    if (!['published', 'hidden'].includes(status)) return res.status(400).json({ message: 'Invalid status.' });
    const post = await Post.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!post) return res.status(404).json({ message: 'Post not found.' });
    res.json({ post });
  } catch (e) { next(e); }
});

export default router;
