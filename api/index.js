import app from '../backend/src/app.js';
import { connectDB } from '../backend/src/config/db.js';

// Serverless function handler for Vercel
export default async function handler(req, res) {
  try {
    // Ensure database connection is active (reuses cached connection)
    await connectDB();
    // Forward request to Express app
    return app(req, res);
  } catch (error) {
    console.error('Serverless execution error:', error);
    return res.status(500).json({
      success: false,
      message: 'Serverless database connection failed: ' + error.message,
    });
  }
}
