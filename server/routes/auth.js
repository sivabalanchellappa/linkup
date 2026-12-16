import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import User from '../models/User.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
const email = z.string().email().max(180).transform(v => v.toLowerCase().trim());
const password = z.string().min(8).max(72);

function issueToken(user) {
  return jwt.sign({ sub: user._id.toString(), role: user.role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '1d' });
}
function safeUser(user) {
  const obj = user.toObject ? user.toObject() : user;
  delete obj.passwordHash;
  return obj;
}

router.post('/signup', async (req, res, next) => {
  try {
    const common = z.object({ fullName: z.string().min(2).max(100), role: z.enum(['student', 'professor', 'staff']), password });
    const role = req.body.role;
    let data;
    if (role === 'student') {
      data = common.extend({
        email, registrationNumber: z.string().min(3).max(40),
        department: z.string().min(2).max(100), degree: z.string().min(2),
        yearOfStudy: z.string().min(1), collegeName: z.string().min(2).max(150)
      }).parse(req.body);
    } else if (role === 'professor' || role === 'staff') {
      data = common.extend({
        email, department: z.string().min(2).max(100),
        designation: z.string().min(2).max(100)
      }).parse(req.body);
    } else {
      return res.status(400).json({ message: 'Choose a valid university user role.' });
    }
    const query = data.role === 'student'
      ? { $or: [{ email: data.email }, { registrationNumber: data.registrationNumber.toUpperCase() }] }
      : { email: data.email };
    if (await User.findOne(query)) return res.status(409).json({ message: 'An account already exists with that email or registration number.' });
    const passwordHash = await bcrypt.hash(data.password, 12);
    const user = await User.create({ ...data, registrationNumber: data.registrationNumber?.toUpperCase(), passwordHash, status: 'pending' });
    res.status(201).json({ message: 'Registration received. Your account is pending university/admin verification.', user: safeUser(user) });
  } catch (e) { if (e.name === 'ZodError') return res.status(400).json({ message: e.issues[0].message }); next(e); }
});

router.post('/login', async (req, res, next) => {
  try {
    const role = z.enum(['student', 'professor', 'staff']).parse(req.body.role);
    const secret = password.parse(req.body.password);
    const identifier = z.string().min(3).max(180).parse(req.body.identifier).trim();
    const lookup = role === 'student' ? { registrationNumber: identifier.toUpperCase(), role } : { email: identifier.toLowerCase(), role };
    const user = await User.findOne(lookup).select('+passwordHash');
    if (!user || !(await bcrypt.compare(secret, user.passwordHash))) return res.status(401).json({ message: 'Invalid login details.' });
    if (user.status !== 'active') return res.status(403).json({ message: 'Your account is awaiting approval or is currently suspended.' });
    res.json({ token: issueToken(user), user: safeUser(user) });
  } catch (e) { if (e.name === 'ZodError') return res.status(400).json({ message: e.issues[0].message }); next(e); }
});

router.post('/admin/signup', async (req, res, next) => {
  try {
    const data = z.object({ fullName: z.string().min(2).max(100), email, password, inviteCode: z.string().min(8) }).parse(req.body);
    if (await User.exists({ role: 'admin' })) return res.status(403).json({ message: 'The initial administrator has already been created. Admin registration is closed.' });
    if (!process.env.ADMIN_INVITE_CODE || data.inviteCode !== process.env.ADMIN_INVITE_CODE) return res.status(403).json({ message: 'Invalid admin invitation code.' });
    if (await User.findOne({ email: data.email })) return res.status(409).json({ message: 'An account already exists with this email.' });
    const count = await User.countDocuments({ role: 'admin' });
    const user = await User.create({ fullName: data.fullName, email: data.email, role: 'admin', passwordHash: await bcrypt.hash(data.password, 12), status: 'active' });
    res.status(201).json({ message: count === 0 ? 'First admin created. Keep the invitation code private.' : 'Admin account created.', token: issueToken(user), user: safeUser(user) });
  } catch (e) { if (e.name === 'ZodError') return res.status(400).json({ message: e.issues[0].message }); next(e); }
});

router.post('/admin/login', async (req, res, next) => {
  try {
    const data = z.object({ email, password }).parse(req.body);
    const user = await User.findOne({ email: data.email, role: 'admin' }).select('+passwordHash');
    if (!user || !(await bcrypt.compare(data.password, user.passwordHash))) return res.status(401).json({ message: 'Invalid admin credentials.' });
    if (user.status !== 'active') return res.status(403).json({ message: 'This admin account is inactive.' });
    res.json({ token: issueToken(user), user: safeUser(user) });
  } catch (e) { if (e.name === 'ZodError') return res.status(400).json({ message: e.issues[0].message }); next(e); }
});

router.get('/me', requireAuth, (req, res) => res.json({ user: req.user }));
export default router;
