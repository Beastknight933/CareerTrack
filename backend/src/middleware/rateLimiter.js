import rateLimit from 'express-rate-limit';
import { config } from '../config/env.js';

// Skip rate limiting during automated tests
const isTest = config.isTest;

/**
 * Rate limiter for administrator login attempts
 * Prevents credential brute-forcing
 */
export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: isTest ? 1000 : 10, // 10 attempts per 15 minutes in dev/prod
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many login attempts from this IP, please try again after 15 minutes.',
  },
  skip: () => isTest,
});

/**
 * Rate limiter for candidate application submissions
 * Prevents spam / automated abuse
 */
export const applicationSubmitLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: isTest ? 1000 : 30, // 30 applications per 15 minutes
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Submission rate limit reached. Please wait a few minutes before submitting another application.',
  },
  skip: () => isTest,
});

/**
 * General rate limiter for public API endpoints
 */
export const publicApiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: isTest ? 10000 : 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests, please try again later.',
  },
  skip: () => isTest,
});
