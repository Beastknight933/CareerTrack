import mongoose from 'mongoose';
import { Job } from '../models/Job.js';
import { Application } from '../models/Application.js';
import { sendSuccess, sendPaginated, sendError } from '../utils/responseHelper.js';

// Helper to escape regex special characters
const escapeRegex = (string) => string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/* ==========================================================================
   PUBLIC JOB CONTROLLERS
   ========================================================================== */

export const getPublishedJobs = async (req, res, next) => {
  try {
    const {
      search,
      employmentType,
      experienceLevel,
      location,
      sort = 'newest',
      page = 1,
      limit = 10,
    } = req.query;

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 10));
    const skip = (pageNum - 1) * limitNum;

    // Base query: Only published, non-archived jobs with active deadlines
    const query = {
      status: 'published',
      isArchived: false,
      $or: [
        { deadline: null },
        { deadline: { $gte: new Date() } }
      ],
    };

    // Keyword Search: Title, Company, Location
    if (search && search.trim()) {
      const sanitized = escapeRegex(search.trim());
      const searchRegex = new RegExp(sanitized, 'i');
      query.$and = [
        {
          $or: [
            { title: searchRegex },
            { company: searchRegex },
            { location: searchRegex },
            { requiredSkills: searchRegex },
          ],
        },
      ];
    }

    // Filter by employmentType
    if (employmentType && employmentType !== 'all') {
      query.employmentType = employmentType;
    }

    // Filter by experienceLevel
    if (experienceLevel && experienceLevel !== 'all') {
      query.experienceLevel = experienceLevel;
    }

    // Filter by location
    if (location && location.trim() && location !== 'all') {
      query.location = new RegExp(escapeRegex(location.trim()), 'i');
    }

    // Sorting
    let sortOptions = { postedAt: -1 };
    switch (sort) {
      case 'oldest':
        sortOptions = { postedAt: 1 };
        break;
      case 'title_asc':
        sortOptions = { title: 1 };
        break;
      case 'title_desc':
        sortOptions = { title: -1 };
        break;
      case 'salary_high':
        sortOptions = { 'salaryRange.max': -1, postedAt: -1 };
        break;
      case 'salary_low':
        sortOptions = { 'salaryRange.min': 1, postedAt: -1 };
        break;
      case 'newest':
      default:
        sortOptions = { postedAt: -1 };
        break;
    }

    const [jobs, total] = await Promise.all([
      Job.find(query)
        .sort(sortOptions)
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Job.countDocuments(query),
    ]);

    const totalPages = Math.ceil(total / limitNum) || 1;

    // Attach virtual isAcceptingApplications
    const jobsWithVirtuals = jobs.map((j) => ({
      ...j,
      isAcceptingApplications: true, // filtered query guarantees this
    }));

    return sendPaginated(res, 200, 'Jobs retrieved successfully', jobsWithVirtuals, {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages,
      hasNext: pageNum < totalPages,
      hasPrev: pageNum > 1,
    });
  } catch (error) {
    next(error);
  }
};

export const getPublishedJobById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return sendError(res, 400, 'Invalid job ID format');
    }

    const job = await Job.findById(id);
    if (!job || job.isArchived || job.status !== 'published') {
      return sendError(res, 404, 'Job posting not found or no longer available');
    }

    const jobData = job.toObject();

    return sendSuccess(res, 200, 'Job details retrieved successfully', jobData);
  } catch (error) {
    next(error);
  }
};

/* ==========================================================================
   ADMINISTRATIVE JOB CONTROLLERS
   ========================================================================== */

export const getAllJobsAdmin = async (req, res, next) => {
  try {
    const {
      search,
      status,
      employmentType,
      experienceLevel,
      page = 1,
      limit = 10,
      sort = 'newest',
    } = req.query;

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
    const skip = (pageNum - 1) * limitNum;

    const query = {};

    // Filter by status if specified
    if (status && status !== 'all') {
      query.status = status;
    }

    // Employment type & experience level filters
    if (employmentType && employmentType !== 'all') {
      query.employmentType = employmentType;
    }
    if (experienceLevel && experienceLevel !== 'all') {
      query.experienceLevel = experienceLevel;
    }

    // Search filter
    if (search && search.trim()) {
      const sanitized = escapeRegex(search.trim());
      const searchRegex = new RegExp(sanitized, 'i');
      query.$or = [
        { title: searchRegex },
        { company: searchRegex },
        { location: searchRegex },
      ];
    }

    let sortOptions = { createdAt: -1 };
    if (sort === 'oldest') sortOptions = { createdAt: 1 };
    if (sort === 'title_asc') sortOptions = { title: 1 };
    if (sort === 'title_desc') sortOptions = { title: -1 };

    const [jobs, total] = await Promise.all([
      Job.find(query).sort(sortOptions).skip(skip).limit(limitNum).lean(),
      Job.countDocuments(query),
    ]);

    // Attach application counts for each job
    const jobIds = jobs.map((j) => j._id);
    const counts = await Application.aggregate([
      { $match: { jobId: { $in: jobIds } } },
      { $group: { _id: '$jobId', count: { $sum: 1 } } },
    ]);

    const countMap = counts.reduce((acc, curr) => {
      acc[curr._id.toString()] = curr.count;
      return acc;
    }, {});

    const jobsWithCounts = jobs.map((j) => {
      const isPastDeadline = j.deadline && new Date(j.deadline).getTime() < Date.now();
      const isAcceptingApplications = j.status === 'published' && !j.isArchived && !isPastDeadline;
      return {
        ...j,
        applicationCount: countMap[j._id.toString()] || 0,
        isPastDeadline: Boolean(isPastDeadline),
        isAcceptingApplications,
      };
    });

    const totalPages = Math.ceil(total / limitNum) || 1;

    return sendPaginated(res, 200, 'Admin jobs retrieved successfully', jobsWithCounts, {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages,
      hasNext: pageNum < totalPages,
      hasPrev: pageNum > 1,
    });
  } catch (error) {
    next(error);
  }
};

export const getJobByIdAdmin = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return sendError(res, 400, 'Invalid job ID format');
    }

    const job = await Job.findById(id);
    if (!job) {
      return sendError(res, 404, 'Job record not found');
    }

    const applicationCount = await Application.countDocuments({ jobId: id });
    const jobData = job.toObject();
    jobData.applicationCount = applicationCount;
    jobData.isPastDeadline = Boolean(job.deadline && new Date(job.deadline).getTime() < Date.now());

    return sendSuccess(res, 200, 'Job record retrieved', jobData);
  } catch (error) {
    next(error);
  }
};

export const createJob = async (req, res, next) => {
  try {
    const jobData = { ...req.body };

    // Set postedAt timestamp if publishing immediately
    if (jobData.status === 'published' && !jobData.postedAt) {
      jobData.postedAt = new Date();
    }

    const job = new Job(jobData);
    await job.save();

    return sendSuccess(res, 201, 'Job posting created successfully', job.toObject());
  } catch (error) {
    next(error);
  }
};

export const updateJob = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return sendError(res, 400, 'Invalid job ID format');
    }

    const job = await Job.findById(id);
    if (!job) {
      return sendError(res, 404, 'Job record not found');
    }

    // If changing from draft to published, ensure postedAt is set
    if (job.status !== 'published' && req.body.status === 'published' && !job.postedAt) {
      req.body.postedAt = new Date();
    }

    Object.assign(job, req.body);
    await job.save();

    return sendSuccess(res, 200, 'Job posting updated successfully', job.toObject());
  } catch (error) {
    next(error);
  }
};

export const updateJobStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return sendError(res, 400, 'Invalid job ID format');
    }

    const job = await Job.findById(id);
    if (!job) {
      return sendError(res, 404, 'Job record not found');
    }

    job.status = status;
    if (status === 'published' && !job.postedAt) {
      job.postedAt = new Date();
    }
    if (status === 'archived') {
      job.isArchived = true;
    } else if (job.isArchived && status !== 'archived') {
      job.isArchived = false;
    }

    await job.save();

    return sendSuccess(res, 200, `Job status updated to '${status}' successfully`, job.toObject());
  } catch (error) {
    next(error);
  }
};

export const deleteJob = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return sendError(res, 400, 'Invalid job ID format');
    }

    const job = await Job.findById(id);
    if (!job) {
      return sendError(res, 404, 'Job record not found');
    }

    // Check if there are candidate applications associated with this job
    const appCount = await Application.countDocuments({ jobId: id });
    if (appCount > 0) {
      // Soft-archive to preserve candidate application records and referential integrity
      job.status = 'archived';
      job.isArchived = true;
      await job.save();
      return sendSuccess(
        res,
        200,
        `Job has ${appCount} associated candidate applications and has been safely archived instead of permanently deleted to preserve recruitment records.`,
        { archived: true, jobId: id }
      );
    }

    // If zero applications, safe to permanently delete
    await Job.findByIdAndDelete(id);
    return sendSuccess(res, 200, 'Job posting permanently deleted', { deleted: true, jobId: id });
  } catch (error) {
    next(error);
  }
};
