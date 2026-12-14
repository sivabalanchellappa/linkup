import { Router } from 'express';
import { z } from 'zod';
import Post from '../models/Post.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

router.get('/', async (_req, res, next) => {
  try {
    const posts = await Post.find({ status: 'published' })
      .sort({ createdAt: -1 }).limit(60)
      .populate('author', 'fullName role department designation collegeName avatarUrl')
      .populate('comments.author', 'fullName role');
    res.json({ posts });
  } catch (e) { next(e); }
});

router.post('/', async (req, res, next) => {
  try {
    const data = z.object({
      body: z.string().min(1).max(3000),
      category: z.enum(['Community', 'Academic', 'Project', 'Announcement', 'Career']).default('Community')
    }).parse(req.body);
    if (data.category === 'Announcement' && !['professor', 'staff'].includes(req.user.role)) {
      return res.status(403).json({ message: 'Only verified faculty or staff can publish official announcements.' });
    }
    const post = await Post.create({ ...data, author: req.user._id });
    const populated = await post.populate('author', 'fullName role department designation collegeName avatarUrl');
    res.status(201).json({ post: populated });
  } catch (e) { if (e.name === 'ZodError') return res.status(400).json({ message: e.issues[0].message }); next(e); }
});

router.post('/:id/like', async (req, res, next) => {
  try {
    const post = await Post.findOne({ _id: req.params.id, status: 'published' });
    if (!post) return res.status(404).json({ message: 'Post not found.' });
    const index = post.likes.findIndex(id => id.equals(req.user._id));
    if (index >= 0) post.likes.splice(index, 1); else post.likes.push(req.user._id);
    await post.save();
    res.json({ likes: post.likes.length, liked: index < 0 });
  } catch (e) { next(e); }
});

router.post('/:id/comments', async (req, res, next) => {
  try {
    const { body } = z.object({ body: z.string().min(1).max(1000) }).parse(req.body);
    const post = await Post.findOne({ _id: req.params.id, status: 'published' });
    if (!post) return res.status(404).json({ message: 'Post not found.' });
    post.comments.push({ author: req.user._id, body });
    await post.save();
    const updated = await post.populate('comments.author', 'fullName role');
    res.status(201).json({ comments: updated.comments });
  } catch (e) { if (e.name === 'ZodError') return res.status(400).json({ message: e.issues[0].message }); next(e); }
});

export default router;
