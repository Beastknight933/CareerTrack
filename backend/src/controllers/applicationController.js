import mongoose from 'mongoose';
import { Application } from '../models/Application.js';
import { Job } from '../models/Job.js';
import { RecruitmentNote } from '../models/RecruitmentNote.js';
import { sendSuccess, sendPaginated, sendError } from '../utils/responseHelper.js';
import { generateCsv } from '../utils/csvHelper.js';
import { APPLICATION_STATUSES, INITIAL_APPLICATION_STATUS } from '../utils/constants.js';

const escapeRegex = (string) => string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/* ==========================================================================
   PUBLIC CANDIDATE CONTROLLERS
   ========================================================================== */

export const submitApplication = async (req, res, next) => {
  try {
    const {
      jobId,
      candidateName,
      candidateEmail,
      candidatePhone,
      educationalQualifications,
      experience,
      technicalSkills,
      coverLetter,
    } = req.body;

    if (!mongoose.Types.ObjectId.isValid(jobId)) {
      return sendError(res, 400, 'Invalid job ID format');
    }

    // 1. Fetch referenced job
    const job = await Job.findById(jobId);
    if (!job || job.isArchived) {
      return sendError(res, 404, 'The requested job posting could not be found or has been removed.');
    }

    // 2. Verify publication status
    if (job.status !== 'published') {
      return sendError(
        res,
        400,
        `This job posting is currently ${job.status} and is not accepting applications.`
      );
    }

    // 3. Verify deadline has not passed
    if (job.deadline && new Date(job.deadline).getTime() < Date.now()) {
      return sendError(
        res,
        400,
        `The application deadline for this position passed on ${new Date(job.deadline).toLocaleDateString()}. Applications are closed.`
      );
    }

    const normalizedEmail = candidateEmail.trim().toLowerCase();

    // 4. Duplicate prevention check (explicit query + db unique index safety)
    const existingApp = await Application.findOne({
      jobId: job._id,
      candidateEmail: normalizedEmail,
    });

    if (existingApp) {
      return sendError(
        res,
        409,
        `An application has already been submitted for '${job.title}' with the email address ${normalizedEmail}. Duplicate applications are not permitted.`
      );
    }

    // Format technical skills as clean string array
    const formattedSkills = Array.isArray(technicalSkills)
      ? technicalSkills.map((s) => String(s).trim()).filter(Boolean)
      : String(technicalSkills).split(',').map((s) => s.trim()).filter(Boolean);

    // 5. Persist application in MongoDB
    const application = new Application({
      jobId: job._id,
      candidateName: candidateName.trim(),
      candidateEmail: normalizedEmail,
      candidatePhone: candidatePhone.trim(),
      educationalQualifications: educationalQualifications.trim(),
      experience: experience.trim(),
      technicalSkills: formattedSkills,
      coverLetter: coverLetter.trim(),
      status: INITIAL_APPLICATION_STATUS,
      appliedAt: new Date(),
    });

    await application.save();

    // 6. Return safe submission response
    return sendSuccess(res, 201, 'Application submitted successfully! Your application reference has been generated.', {
      applicationId: application._id,
      jobId: job._id,
      jobTitle: job.title,
      company: job.company,
      candidateName: application.candidateName,
      candidateEmail: application.candidateEmail,
      appliedAt: application.appliedAt,
      status: application.status,
    });
  } catch (error) {
    // If Mongo unique compound index catches a concurrent race condition
    if (error.code === 11000) {
      return sendError(
        res,
        409,
        'An application has already been submitted for this job with this email address.'
      );
    }
    next(error);
  }
};

/* ==========================================================================
   ADMINISTRATIVE APPLICATION CONTROLLERS
   ========================================================================== */

export const getAllApplications = async (req, res, next) => {
  try {
    const {
      jobId,
      status,
      search,
      startDate,
      endDate,
      sort = 'newest',
      page = 1,
      limit = 10,
    } = req.query;

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
    const skip = (pageNum - 1) * limitNum;

    const query = {};

    // Filter by jobId
    if (jobId && mongoose.Types.ObjectId.isValid(jobId)) {
      query.jobId = new mongoose.Types.ObjectId(jobId);
    }

    // Filter by application status
    if (status && status !== 'all' && APPLICATION_STATUSES.includes(status)) {
      query.status = status;
    }

    // Filter by application date range
    if (startDate || endDate) {
      query.appliedAt = {};
      if (startDate) {
        query.appliedAt.$gte = new Date(startDate);
      }
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        query.appliedAt.$lte = end;
      }
    }

    // Search candidate name or email
    if (search && search.trim()) {
      const sanitized = escapeRegex(search.trim());
      const searchRegex = new RegExp(sanitized, 'i');
      query.$or = [
        { candidateName: searchRegex },
        { candidateEmail: searchRegex },
      ];
    }

    // Sorting
    let sortOptions = { appliedAt: -1 };
    if (sort === 'oldest') sortOptions = { appliedAt: 1 };
    if (sort === 'name_asc') sortOptions = { candidateName: 1 };
    if (sort === 'name_desc') sortOptions = { candidateName: -1 };

    const [applications, total] = await Promise.all([
      Application.find(query)
        .populate('jobId', 'title company location status')
        .sort(sortOptions)
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Application.countDocuments(query),
    ]);

    const totalPages = Math.ceil(total / limitNum) || 1;

    return sendPaginated(res, 200, 'Applications retrieved successfully', applications, {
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

export const getApplicationById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return sendError(res, 400, 'Invalid application ID format');
    }

    const application = await Application.findById(id).populate('jobId');
    if (!application) {
      return sendError(res, 404, 'Candidate application not found');
    }

    // Fetch associated recruitment notes
    const notes = await RecruitmentNote.find({ applicationId: id })
      .sort({ createdAt: -1 })
      .lean();

    const appData = application.toObject();
    appData.notes = notes;

    return sendSuccess(res, 200, 'Application details retrieved', appData);
  } catch (error) {
    next(error);
  }
};

export const updateApplicationStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return sendError(res, 400, 'Invalid application ID format');
    }

    if (!APPLICATION_STATUSES.includes(status)) {
      return sendError(
        res,
        400,
        `Invalid status '${status}'. Must be one of: ${APPLICATION_STATUSES.join(', ')}`
      );
    }

    const application = await Application.findById(id);
    if (!application) {
      return sendError(res, 404, 'Candidate application not found');
    }

    const previousStatus = application.status;
    application.status = status;
    await application.save();

    return sendSuccess(res, 200, `Application status updated from '${previousStatus}' to '${status}'`, application.toObject());
  } catch (error) {
    next(error);
  }
};

export const exportApplicationsCsv = async (req, res, next) => {
  try {
    const { jobId, status, search, startDate, endDate } = req.query;

    const query = {};

    if (jobId && mongoose.Types.ObjectId.isValid(jobId)) {
      query.jobId = new mongoose.Types.ObjectId(jobId);
    }

    if (status && status !== 'all' && APPLICATION_STATUSES.includes(status)) {
      query.status = status;
    }

    if (startDate || endDate) {
      query.appliedAt = {};
      if (startDate) query.appliedAt.$gte = new Date(startDate);
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        query.appliedAt.$lte = end;
      }
    }

    if (search && search.trim()) {
      const sanitized = escapeRegex(search.trim());
      const searchRegex = new RegExp(sanitized, 'i');
      query.$or = [
        { candidateName: searchRegex },
        { candidateEmail: searchRegex },
      ];
    }

    const applications = await Application.find(query)
      .populate('jobId', 'title company location')
      .sort({ appliedAt: -1 })
      .lean();

    const columns = [
      { key: 'candidateName', label: 'Candidate Name' },
      { key: 'candidateEmail', label: 'Email' },
      { key: 'candidatePhone', label: 'Phone' },
      { key: 'jobTitle', label: 'Job Title' },
      { key: 'company', label: 'Company' },
      { key: 'location', label: 'Location' },
      { key: 'status', label: 'Application Status' },
      { key: 'appliedAt', label: 'Applied Date' },
      { key: 'educationalQualifications', label: 'Education' },
      { key: 'experience', label: 'Experience Summary' },
      { key: 'technicalSkills', label: 'Technical Skills' },
      { key: 'coverLetter', label: 'Cover Letter' },
    ];

    const rows = applications.map((app) => ({
      candidateName: app.candidateName || '',
      candidateEmail: app.candidateEmail || '',
      candidatePhone: app.candidatePhone || '',
      jobTitle: app.jobId?.title || 'Unknown Job',
      company: app.jobId?.company || 'Unknown Company',
      location: app.jobId?.location || '',
      status: app.status || '',
      appliedAt: app.appliedAt ? new Date(app.appliedAt).toISOString().split('T')[0] : '',
      educationalQualifications: app.educationalQualifications || '',
      experience: app.experience || '',
      technicalSkills: Array.isArray(app.technicalSkills) ? app.technicalSkills.join('; ') : '',
      coverLetter: app.coverLetter || '',
    }));

    const csvContent = generateCsv(columns, rows);

    const timestamp = new Date().toISOString().split('T')[0];
    const filename = `careertrack-applications-${timestamp}.csv`;

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    return res.status(200).send(csvContent);
  } catch (error) {
    next(error);
  }
};
