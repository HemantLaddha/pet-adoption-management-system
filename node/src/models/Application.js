import mongoose from 'mongoose';

const applicationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  pet: { type: mongoose.Schema.Types.ObjectId, ref: 'Pet', required: true },
  status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
  message: { type: String, trim: true }
}, { timestamps: true });

applicationSchema.index({ user: 1, pet: 1 }, { unique: true });

export default mongoose.model('Application', applicationSchema);
