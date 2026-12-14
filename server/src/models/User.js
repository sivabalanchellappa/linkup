import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  fullName: { type: String, required: true, trim: true, maxlength: 100 },
  role: { type: String, enum: ['student', 'professor', 'staff', 'admin'], required: true },
  email: { type: String, trim: true, lowercase: true, sparse: true, unique: true },
  registrationNumber: { type: String, trim: true, uppercase: true, sparse: true, unique: true },
  department: { type: String, trim: true, maxlength: 100 },
  degree: { type: String, trim: true },
  yearOfStudy: { type: String, trim: true },
  collegeName: { type: String, trim: true, maxlength: 150 },
  designation: { type: String, trim: true, maxlength: 100 },
  passwordHash: { type: String, required: true },
  status: { type: String, enum: ['pending', 'active', 'suspended'], default: 'pending' },
  avatarUrl: { type: String, default: '' },
  bio: { type: String, maxlength: 500, default: '' },
  skills: [{ type: String, trim: true }],
  createdAt: { type: Date, default: Date.now }
}, { timestamps: true });

userSchema.index({ fullName: 'text', department: 'text', collegeName: 'text' });
export default mongoose.model('User', userSchema);
