import mongoose from 'mongoose';
import { EMPLOYMENT_TYPES, EXPERIENCE_LEVELS, JOB_STATUSES } from '../utils/constants.js';

const jobSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Job title is required'],
      trim: true,
      maxlength: [150, 'Job title cannot exceed 150 characters'],
      index: true,
    },
    company: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
      maxlength: [100, 'Company name cannot exceed 100 characters'],
      index: true,
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
      maxlength: [100, 'Location cannot exceed 100 characters'],
      index: true,
    },
    employmentType: {
      type: String,
      required: [true, 'Employment type is required'],
      enum: {
        values: EMPLOYMENT_TYPES,
        message: 'Invalid employment type: {VALUE}',
      },
      index: true,
    },
    experienceLevel: {
      type: String,
      required: [true, 'Experience level is required'],
      enum: {
        values: EXPERIENCE_LEVELS,
        message: 'Invalid experience level: {VALUE}',
      },
      index: true,
    },
    salaryRange: {
      min: {
        type: Number,
        default: 0,
        min: [0, 'Minimum salary must be non-negative'],
      },
      max: {
        type: Number,
        default: 0,
        min: [0, 'Maximum salary must be non-negative'],
      },
      currency: {
        type: String,
        default: 'USD',
        trim: true,
        uppercase: true,
      },
      isDisclosed: {
        type: Boolean,
        default: true,
      },
    },
    responsibilities: {
      type: [String],
      required: [true, 'At least one responsibility is required'],
      validate: {
        validator: (v) => Array.isArray(v) && v.length > 0 && v.every(r => typeof r === 'string' && r.trim().length > 0),
        message: 'Responsibilities must be an array of non-empty strings',
      },
    },
    qualifications: {
      type: [String],
      required: [true, 'At least one qualification is required'],
      validate: {
        validator: (v) => Array.isArray(v) && v.length > 0 && v.every(q => typeof q === 'string' && q.trim().length > 0),
        message: 'Qualifications must be an array of non-empty strings',
      },
    },
    requiredSkills: {
      type: [String],
      required: [true, 'At least one required skill is required'],
      validate: {
        validator: (v) => Array.isArray(v) && v.length > 0 && v.every(s => typeof s === 'string' && s.trim().length > 0),
        message: 'Required skills must be an array of non-empty strings',
      },
      index: true,
    },
    benefits: {
      type: [String],
      default: [],
    },
    applicationInstructions: {
      type: String,
      default: '',
      trim: true,
      maxlength: [1000, 'Instructions cannot exceed 1000 characters'],
    },
    status: {
      type: String,
      enum: {
        values: JOB_STATUSES,
        message: 'Invalid status: {VALUE}',
      },
      default: 'draft',
      index: true,
    },
    deadline: {
      type: Date,
      default: null,
      index: true,
    },
    isArchived: {
      type: Boolean,
      default: false,
      index: true,
    },
    postedAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Virtual property indicating whether this job currently accepts new applications
jobSchema.virtual('isAcceptingApplications').get(function () {
  if (this.status !== 'published' || this.isArchived) {
    return false;
  }
  if (this.deadline && new Date(this.deadline).getTime() < Date.now()) {
    return false;
  }
  return true;
});

// Compound indexes for high performance querying
jobSchema.index({ status: 1, isArchived: 1, postedAt: -1 });
jobSchema.index({ status: 1, employmentType: 1, experienceLevel: 1 });
jobSchema.index({ company: 1, title: 1 });

export const Job = mongoose.model('Job', jobSchema);
