import { validationResult } from 'express-validator';
import { sendError } from '../utils/responseHelper.js';

export const validateRequest = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const formattedErrors = errors.array().map((err) => ({
      field: err.path || err.param,
      message: err.msg,
      value: err.value,
    }));

    return sendError(
      res,
      400,
      formattedErrors[0]?.message || 'Validation failed. Please check input fields.',
      formattedErrors
    );
  }
  next();
};
