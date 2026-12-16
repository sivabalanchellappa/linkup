import mongoose from 'mongoose';

const commentSchema = new mongoose.Schema({
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  body: { type: String, required: true, trim: true, maxlength: 1000 },
  createdAt: { type: Date, default: Date.now }
}, { _id: true });

const postSchema = new mongoose.Schema({
  body: { type: String, required: true, trim: true, maxlength: 3000 },
  category: { type: String, enum: ['Community', 'Academic', 'Project', 'Announcement', 'Career'], default: 'Community', index: true },
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  comments: { type: [commentSchema], default: [] },
  status: { type: String, enum: ['published', 'hidden', 'removed'], default: 'published', index: true }
}, { timestamps: true });

postSchema.index({ status: 1, createdAt: -1 });

export default mongoose.models.Post || mongoose.model('Post', postSchema);
