import mongoose from 'mongoose';

const announcementSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    body: { type: String, required: true, trim: true },
    expiresAt: { type: Date },
  },
  { timestamps: true }
);

export const Announcement = mongoose.model('Announcement', announcementSchema);
