import { Job } from '../models/Job.js';
import { Application } from '../models/Application.js';
import { APPLICATION_STATUSES } from '../utils/constants.js';
import { sendSuccess } from '../utils/responseHelper.js';

export const getDashboardStats = async (req, res, next) => {
  try {
    const now = new Date();

    // Run parallel counts for fast response time
    const [
      totalJobs,
      draftJobs,
      closedJobs,
      archivedJobs,
      activeJobs,
      expiredJobs,
      totalApplications,
      statusAggregation,
      recentApplications,
    ] = await Promise.all([
      // Total jobs
      Job.countDocuments(),

      // Draft jobs
      Job.countDocuments({ status: 'draft', isArchived: false }),

      // Closed jobs
      Job.countDocuments({ status: 'closed', isArchived: false }),

      // Archived jobs
      Job.countDocuments({ isArchived: true }),

      // Active jobs (published, not archived, and deadline not passed)
      Job.countDocuments({
        status: 'published',
        isArchived: false,
        $or: [{ deadline: null }, { deadline: { $gte: now } }],
      }),

      // Expired jobs (published, not archived, but deadline passed)
      Job.countDocuments({
        status: 'published',
        isArchived: false,
        deadline: { $ne: null, $lt: now },
      }),

      // Total applications
      Application.countDocuments(),

      // Application status breakdown
      Application.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),

      // 5 most recent applications
      Application.find()
        .populate('jobId', 'title company location')
        .sort({ appliedAt: -1 })
        .limit(5)
        .lean(),
    ]);

    // Build complete status breakdown ensuring all 6 statuses are represented even if count is 0
    const statusBreakdown = {};
    APPLICATION_STATUSES.forEach((st) => {
      statusBreakdown[st] = 0;
    });

    statusAggregation.forEach((item) => {
      if (item._id && statusBreakdown.hasOwnProperty(item._id)) {
        statusBreakdown[item._id] = item.count;
      }
    });

    return sendSuccess(res, 200, 'Recruitment dashboard statistics retrieved', {
      jobs: {
        total: totalJobs,
        active: activeJobs,
        draft: draftJobs,
        closed: closedJobs,
        expired: expiredJobs,
        archived: archivedJobs,
      },
      applications: {
        total: totalApplications,
        statusBreakdown,
      },
      recentApplications,
    });
  } catch (error) {
    next(error);
  }
};
