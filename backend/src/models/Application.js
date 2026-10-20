import mongoose from 'mongoose';
import { APPLICATION_STATUSES, INITIAL_APPLICATION_STATUS } from '../utils/constants.js';

const applicationSchema = new mongoose.Schema(
  {
    jobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      required: [true, 'Job reference is required'],
      index: true,
    },
    candidateName: {
      type: String,
      required: [true, 'Candidate name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [100, 'Name cannot exceed 100 characters'],
    },
    candidateEmail: {
      type: String,
      required: [true, 'Candidate email is required'],
      trim: true,
      lowercase: true,
      match: [
        /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/,
        'Please provide a valid email address'
      ],
      index: true,
    },
    candidatePhone: {
      type: String,
      required: [true, 'Candidate phone number is required'],
      trim: true,
      minlength: [7, 'Phone number must be at least 7 characters'],
      maxlength: [25, 'Phone number cannot exceed 25 characters'],
    },
    educationalQualifications: {
      type: String,
      required: [true, 'Educational qualifications are required'],
      trim: true,
      maxlength: [500, 'Qualifications cannot exceed 500 characters'],
    },
    experience: {
      type: String,
      required: [true, 'Experience summary is required'],
      trim: true,
      maxlength: [1500, 'Experience summary cannot exceed 1500 characters'],
    },
    technicalSkills: {
      type: [String],
      required: [true, 'At least one technical skill is required'],
      validate: {
        validator: (v) => Array.isArray(v) && v.length > 0 && v.every(s => typeof s === 'string' && s.trim().length > 0),
        message: 'Technical skills must be an array of non-empty strings',
      },
    },
    coverLetter: {
      type: String,
      required: [true, 'Cover letter is required'],
      trim: true,
      minlength: [20, 'Cover letter must be at least 20 characters'],
      maxlength: [4000, 'Cover letter cannot exceed 4000 characters'],
    },
    status: {
      type: String,
      enum: {
        values: APPLICATION_STATUSES,
        message: 'Invalid application status: {VALUE}',
      },
      default: INITIAL_APPLICATION_STATUS,
      index: true,
    },
    appliedAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

// Unique compound index: Candidate cannot apply to the same job multiple times with the same email
applicationSchema.index({ jobId: 1, candidateEmail: 1 }, { unique: true });

// Compound index for querying candidate applications by status and date
applicationSchema.index({ jobId: 1, status: 1, appliedAt: -1 });

export const Application = mongoose.model('Application', applicationSchema);
