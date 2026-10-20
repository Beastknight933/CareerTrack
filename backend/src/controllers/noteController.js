import mongoose from 'mongoose';
import { RecruitmentNote } from '../models/RecruitmentNote.js';
import { Application } from '../models/Application.js';
import { sendSuccess, sendError } from '../utils/responseHelper.js';

export const getNotesForApplication = async (req, res, next) => {
  try {
    const { id: applicationId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(applicationId)) {
      return sendError(res, 400, 'Invalid application ID format');
    }

    const application = await Application.findById(applicationId);
    if (!application) {
      return sendError(res, 404, 'Application not found');
    }

    const notes = await RecruitmentNote.find({ applicationId })
      .sort({ createdAt: -1 })
      .lean();

    return sendSuccess(res, 200, 'Recruitment notes retrieved successfully', notes);
  } catch (error) {
    next(error);
  }
};

export const createNote = async (req, res, next) => {
  try {
    const { id: applicationId } = req.params;
    const { content } = req.body;

    if (!mongoose.Types.ObjectId.isValid(applicationId)) {
      return sendError(res, 400, 'Invalid application ID format');
    }

    const application = await Application.findById(applicationId);
    if (!application) {
      return sendError(res, 404, 'Application not found');
    }

    const note = new RecruitmentNote({
      applicationId,
      adminId: req.admin.id,
      adminName: req.admin.name,
      content: content.trim(),
    });

    await note.save();

    return sendSuccess(res, 201, 'Recruitment note added successfully', note.toObject());
  } catch (error) {
    next(error);
  }
};

export const updateNote = async (req, res, next) => {
  try {
    const { noteId } = req.params;
    const { content } = req.body;

    if (!mongoose.Types.ObjectId.isValid(noteId)) {
      return sendError(res, 400, 'Invalid note ID format');
    }

    const note = await RecruitmentNote.findById(noteId);
    if (!note) {
      return sendError(res, 404, 'Recruitment note not found');
    }

    note.content = content.trim();
    await note.save();

    return sendSuccess(res, 200, 'Recruitment note updated successfully', note.toObject());
  } catch (error) {
    next(error);
  }
};

export const deleteNote = async (req, res, next) => {
  try {
    const { noteId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(noteId)) {
      return sendError(res, 400, 'Invalid note ID format');
    }

    const note = await RecruitmentNote.findById(noteId);
    if (!note) {
      return sendError(res, 404, 'Recruitment note not found');
    }

    await RecruitmentNote.findByIdAndDelete(noteId);

    return sendSuccess(res, 200, 'Recruitment note deleted successfully', { noteId });
  } catch (error) {
    next(error);
  }
};
