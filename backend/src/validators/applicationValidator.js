import { body } from 'express-validator';
import { APPLICATION_STATUSES } from '../utils/constants.js';

export const candidateApplicationValidator = [
  body('jobId')
    .notEmpty()
    .withMessage('Job ID is required')
    .isMongoId()
    .withMessage('Invalid job ID format'),

  body('candidateName')
    .trim()
    .notEmpty()
    .withMessage('Candidate name is required')
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be between 2 and 100 characters'),

  body('candidateEmail')
    .trim()
    .notEmpty()
    .withMessage('Email address is required')
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail(),

  body('candidatePhone')
    .trim()
    .notEmpty()
    .withMessage('Phone number is required')
    .isLength({ min: 7, max: 25 })
    .withMessage('Phone number must be between 7 and 25 characters')
    .matches(/^[+]?[\d\s().-]{7,25}$/)
    .withMessage('Please provide a valid phone number'),

  body('educationalQualifications')
    .trim()
    .notEmpty()
    .withMessage('Educational qualifications are required')
    .isLength({ max: 500 })
    .withMessage('Educational qualifications cannot exceed 500 characters'),

  body('experience')
    .trim()
    .notEmpty()
    .withMessage('Experience summary is required')
    .isLength({ max: 1500 })
    .withMessage('Experience summary cannot exceed 1500 characters'),

  body('technicalSkills')
    .custom((val) => {
      if (Array.isArray(val)) {
        return val.length > 0 && val.every((s) => typeof s === 'string' && s.trim().length > 0);
      }
      if (typeof val === 'string') {
        return val.trim().length > 0;
      }
      return false;
    })
    .withMessage('Technical skills are required'),

  body('coverLetter')
    .trim()
    .notEmpty()
    .withMessage('Cover letter is required')
    .isLength({ min: 20, max: 4000 })
    .withMessage('Cover letter must be between 20 and 4000 characters'),
];

export const updateApplicationStatusValidator = [
  body('status')
    .notEmpty()
    .withMessage('Status is required')
    .isIn(APPLICATION_STATUSES)
    .withMessage(`Status must be one of the 6 allowed values: ${APPLICATION_STATUSES.join(', ')}`),
];
