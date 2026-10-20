import { body, param } from 'express-validator';
import { EMPLOYMENT_TYPES, EXPERIENCE_LEVELS, JOB_STATUSES } from '../utils/constants.js';

export const jobCreateValidator = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Job title is required')
    .isLength({ max: 150 })
    .withMessage('Job title cannot exceed 150 characters'),

  body('company')
    .trim()
    .notEmpty()
    .withMessage('Company name is required')
    .isLength({ max: 100 })
    .withMessage('Company name cannot exceed 100 characters'),

  body('location')
    .trim()
    .notEmpty()
    .withMessage('Location is required')
    .isLength({ max: 100 })
    .withMessage('Location cannot exceed 100 characters'),

  body('employmentType')
    .trim()
    .isIn(EMPLOYMENT_TYPES)
    .withMessage(`Employment type must be one of: ${EMPLOYMENT_TYPES.join(', ')}`),

  body('experienceLevel')
    .trim()
    .isIn(EXPERIENCE_LEVELS)
    .withMessage(`Experience level must be one of: ${EXPERIENCE_LEVELS.join(', ')}`),

  body('salaryRange.min')
    .optional({ nullable: true })
    .isFloat({ min: 0 })
    .withMessage('Minimum salary must be a positive number'),

  body('salaryRange.max')
    .optional({ nullable: true })
    .isFloat({ min: 0 })
    .withMessage('Maximum salary must be a positive number')
    .custom((max, { req }) => {
      const min = req.body?.salaryRange?.min;
      if (min !== undefined && min !== null && max !== undefined && max !== null && Number(max) < Number(min)) {
        throw new Error('Maximum salary cannot be less than minimum salary');
      }
      return true;
    }),

  body('responsibilities')
    .isArray({ min: 1 })
    .withMessage('At least one responsibility is required')
    .custom((arr) => arr.every((item) => typeof item === 'string' && item.trim().length > 0))
    .withMessage('Responsibilities must be non-empty strings'),

  body('qualifications')
    .isArray({ min: 1 })
    .withMessage('At least one qualification is required')
    .custom((arr) => arr.every((item) => typeof item === 'string' && item.trim().length > 0))
    .withMessage('Qualifications must be non-empty strings'),

  body('requiredSkills')
    .isArray({ min: 1 })
    .withMessage('At least one technical skill is required')
    .custom((arr) => arr.every((item) => typeof item === 'string' && item.trim().length > 0))
    .withMessage('Skills must be non-empty strings'),

  body('benefits')
    .optional()
    .isArray()
    .withMessage('Benefits must be an array of strings'),

  body('applicationInstructions')
    .optional()
    .isString()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Application instructions cannot exceed 1000 characters'),

  body('status')
    .optional()
    .isIn(JOB_STATUSES)
    .withMessage(`Status must be one of: ${JOB_STATUSES.join(', ')}`),

  body('deadline')
    .optional({ nullable: true, checkFalsy: true })
    .isISO8601()
    .withMessage('Deadline must be a valid ISO8601 date'),
];

export const jobUpdateValidator = [
  param('id')
    .isMongoId()
    .withMessage('Invalid job ID format'),
  ...jobCreateValidator,
];

export const jobStatusValidator = [
  param('id')
    .isMongoId()
    .withMessage('Invalid job ID format'),
  body('status')
    .isIn(JOB_STATUSES)
    .withMessage(`Status must be one of: ${JOB_STATUSES.join(', ')}`),
];
