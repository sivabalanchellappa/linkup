import mongoose from 'mongoose';

const commentSchema = new mongoose.Schema({
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  body: { type: String, required: true, maxlength: 1000 },
  createdAt: { type: Date, default: Date.now }
});

const postSchema = new mongoose.Schema({
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  body: { type: String, required: true, maxlength: 3000 },
  category: { type: String, enum: ['Community', 'Academic', 'Project', 'Announcement', 'Career'], default: 'Community' },
  likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  comments: [commentSchema],
  status: { type: String, enum: ['published', 'hidden'], default: 'published' }
}, { timestamps: true });

export default mongoose.model('Post', postSchema);
