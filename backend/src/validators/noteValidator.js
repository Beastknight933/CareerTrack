import { body } from 'express-validator';

export const noteValidator = [
  body('content')
    .trim()
    .notEmpty()
    .withMessage('Note content cannot be empty')
    .isLength({ max: 2000 })
    .withMessage('Note content cannot exceed 2000 characters'),
];
