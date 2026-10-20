import mongoose from 'mongoose';

const recruitmentNoteSchema = new mongoose.Schema(
  {
    applicationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Application',
      required: [true, 'Application reference is required'],
      index: true,
    },
    adminId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
      required: [true, 'Administrator ID is required'],
    },
    adminName: {
      type: String,
      required: [true, 'Administrator name is required'],
      trim: true,
    },
    content: {
      type: String,
      required: [true, 'Note content is required'],
      trim: true,
      minlength: [1, 'Note content cannot be empty'],
      maxlength: [2000, 'Note content cannot exceed 2000 characters'],
    },
  },
  {
    timestamps: true,
  }
);

// High-performance index for retrieving notes for an application chronologically
recruitmentNoteSchema.index({ applicationId: 1, createdAt: -1 });

export const RecruitmentNote = mongoose.model('RecruitmentNote', recruitmentNoteSchema);
