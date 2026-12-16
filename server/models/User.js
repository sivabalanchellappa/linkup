import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  fullName: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
  email: { type: String, trim: true, lowercase: true, maxlength: 180, sparse: true, unique: true },
  registrationNumber: { type: String, trim: true, uppercase: true, maxlength: 40, sparse: true, unique: true },
  role: { type: String, enum: ['student', 'professor', 'staff', 'admin'], required: true, index: true },
  passwordHash: { type: String, required: true, select: false },
  department: { type: String, trim: true, maxlength: 100 },
  degree: { type: String, trim: true, maxlength: 100 },
  yearOfStudy: { type: String, trim: true, maxlength: 30 },
  collegeName: { type: String, trim: true, maxlength: 150 },
  designation: { type: String, trim: true, maxlength: 100 },
  avatarUrl: { type: String, trim: true, maxlength: 1000, default: '' },
  bio: { type: String, trim: true, maxlength: 500, default: '' },
  skills: [{ type: String, trim: true }],
  status: { type: String, enum: ['pending', 'active', 'suspended', 'rejected'], default: 'pending', index: true }
}, { timestamps: true, strict: true });

userSchema.index({ role: 1, status: 1, createdAt: -1 });
userSchema.index({ fullName: 'text', department: 'text', collegeName: 'text' });

export default mongoose.models.User || mongoose.model('User', userSchema);
