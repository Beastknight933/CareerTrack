import React, { useState, useEffect } from 'react';
import { Modal } from '../common/Modal.jsx';
import { applicationService } from '../../services/applicationService.js';
import { ApplicationStatusBadge } from '../common/Badge.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { APPLICATION_STATUSES } from '../../utils/constants.js';
import { formatDate, formatRelativeDate } from '../../utils/formatters.js';
import {
  User,
  Mail,
  Phone,
  Briefcase,
  GraduationCap,
  Award,
  FileText,
  Calendar,
  MessageSquare,
  Plus,
  Send,
  Trash2,
  Edit3,
  Check,
} from 'lucide-react';

export const ApplicationDetailDrawer = ({
  isOpen,
  onClose,
  applicationId,
  onStatusUpdated,
}) => {
  const { showToast } = useToast();

  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notes, setNotes] = useState([]);
  const [newNoteContent, setNewNoteContent] = useState('');
  const [addingNote, setAddingNote] = useState(false);
  const [editingNoteId, setEditingNoteId] = useState(null);
  const [editingNoteContent, setEditingNoteContent] = useState('');
  const [updatingStatus, setUpdatingStatus] = useState(false);

  useEffect(() => {
    if (!applicationId || !isOpen) return;

    const fetchDetail = async () => {
      setLoading(true);
      try {
        const res = await applicationService.getApplicationById(applicationId);
        setApplication(res.data);
        setNotes(res.data?.notes || []);
      } catch (err) {
        showToast('error', err.message || 'Failed to fetch candidate details');
      } finally {
        setLoading(false);
      }
    };

    fetchDetail();
  }, [applicationId, isOpen, showToast]);

  const handleStatusChange = async (newStatus) => {
    if (!application || application.status === newStatus) return;
    setUpdatingStatus(true);
    try {
      const res = await applicationService.updateStatus(application._id, newStatus);
      setApplication((prev) => ({ ...prev, status: newStatus }));
      showToast('success', `Candidate status updated to '${newStatus}'`);
      if (onStatusUpdated) onStatusUpdated(application._id, newStatus);
    } catch (err) {
      showToast('error', err.message || 'Failed to update status');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!newNoteContent.trim()) return;

    setAddingNote(true);
    try {
      const res = await applicationService.addNote(application._id, newNoteContent.trim());
      setNotes((prev) => [res.data, ...prev]);
      setNewNoteContent('');
      showToast('success', 'Recruitment note added.');
    } catch (err) {
      showToast('error', err.message || 'Failed to add note');
    } finally {
      setAddingNote(false);
    }
  };

  const handleSaveEditedNote = async (noteId) => {
    if (!editingNoteContent.trim()) return;
    try {
      const res = await applicationService.updateNote(noteId, editingNoteContent.trim());
      setNotes((prev) =>
        prev.map((n) => (n._id === noteId ? { ...n, content: res.data.content } : n))
      );
      setEditingNoteId(null);
      setEditingNoteContent('');
      showToast('success', 'Note updated.');
    } catch (err) {
      showToast('error', err.message || 'Failed to update note');
    }
  };

  const handleDeleteNote = async (noteId) => {
    if (!window.confirm('Delete this recruitment note?')) return;
    try {
      await applicationService.deleteNote(noteId);
      setNotes((prev) => prev.filter((n) => n._id !== noteId));
      showToast('info', 'Note removed.');
    } catch (err) {
      showToast('error', err.message || 'Failed to delete note');
    }
  };

  if (!isOpen) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={application ? application.candidateName : 'Candidate Review'}
      subtitle={application ? `Applied for ${application.jobId?.title || 'Position'}` : ''}
      maxWidth="max-w-4xl"
    >
      {loading || !application ? (
        <div className="py-16 text-center text-slate-400">Loading applicant data...</div>
      ) : (
        <div className="space-y-6">
          {/* Top Bar: Contact info & Status Selector */}
          <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm text-slate-700">
                <span className="inline-flex items-center gap-1 font-semibold text-slate-900">
                  <Mail className="w-3.5 h-3.5 text-indigo-500" />
                  <a href={`mailto:${application.candidateEmail}`} className="hover:underline">
                    {application.candidateEmail}
                  </a>
                </span>
                <span className="text-slate-300">•</span>
                <span className="inline-flex items-center gap-1 font-medium">
                  <Phone className="w-3.5 h-3.5 text-indigo-500" />
                  <a href={`tel:${application.candidatePhone}`} className="hover:underline">
                    {application.candidatePhone}
                  </a>
                </span>
                <span className="text-slate-300">•</span>
                <span className="inline-flex items-center gap-1 text-slate-500">
                  <Calendar className="w-3.5 h-3.5" />
                  Applied {formatDate(application.appliedAt)}
                </span>
              </div>
              <p className="text-xs text-slate-500 font-mono">ID: {application._id}</p>
            </div>

            {/* Application Status Workflow Controller */}
            <div className="flex items-center gap-2 flex-shrink-0 bg-white p-2 rounded-xl border border-slate-200 shadow-sm">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                Stage:
              </label>
              <select
                disabled={updatingStatus}
                value={application.status}
                onChange={(e) => handleStatusChange(e.target.value)}
                className="text-xs font-bold px-3 py-1.5 rounded-lg border border-slate-300 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {APPLICATION_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* 2-Column Split: Candidate Qualifications vs Recruitment Notes */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Column: Candidate Submission Data */}
            <div className="lg:col-span-7 space-y-5">
              {/* Education */}
              <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-1">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5 mb-2">
                  <GraduationCap className="w-4 h-4 text-indigo-600" /> Educational Qualifications
                </h4>
                <p className="text-xs sm:text-sm text-slate-800 leading-relaxed font-medium">
                  {application.educationalQualifications}
                </p>
              </div>

              {/* Experience */}
              <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-1">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5 mb-2">
                  <Briefcase className="w-4 h-4 text-indigo-600" /> Professional Experience Summary
                </h4>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
                  {application.experience}
                </p>
              </div>

              {/* Technical Skills */}
              <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-indigo-600" /> Technical Skills
                </h4>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {application.technicalSkills?.map((skill, index) => (
                    <span
                      key={index}
                      className="px-2.5 py-1 bg-indigo-50 border border-indigo-100 text-indigo-700 font-semibold text-xs rounded-lg"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              {/* Cover Letter */}
              <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                  <FileText className="w-4 h-4 text-indigo-600" /> Submitted Cover Letter
                </h4>
                <div className="p-3 bg-slate-50 border border-slate-100 rounded-lg text-xs sm:text-sm text-slate-800 leading-relaxed whitespace-pre-wrap max-h-60 overflow-y-auto font-sans">
                  {application.coverLetter}
                </div>
              </div>
            </div>

            {/* Right Column: Private Internal Recruitment Notes */}
            <div className="lg:col-span-5 flex flex-col h-full bg-slate-50/70 border border-slate-200 rounded-2xl p-4">
              <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-200">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
                  <MessageSquare className="w-4 h-4 text-indigo-600" /> Private Recruiter Notes
                </h4>
                <span className="text-[11px] bg-indigo-100 text-indigo-800 font-bold px-2 py-0.5 rounded-full">
                  {notes.length}
                </span>
              </div>

              {/* Add Note Form */}
              <form onSubmit={handleAddNote} className="mb-4 space-y-2">
                <textarea
                  rows={2}
                  value={newNoteContent}
                  onChange={(e) => setNewNoteContent(e.target.value)}
                  placeholder="Add confidential evaluation note, interview feedback, or screening observations..."
                  className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <button
                  type="submit"
                  disabled={addingNote || !newNoteContent.trim()}
                  className="w-full inline-flex items-center justify-center gap-1.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-semibold rounded-lg shadow-sm transition-colors"
                >
                  <Send className="w-3.5 h-3.5" />
                  {addingNote ? 'Adding...' : 'Add Internal Note'}
                </button>
              </form>

              {/* Notes Timeline */}
              <div className="space-y-2.5 overflow-y-auto max-h-[380px] pr-1">
                {notes.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-8">
                    No notes recorded yet. Notes added here are strictly private to authorized recruitment staff.
                  </p>
                ) : (
                  notes.map((note) => (
                    <div
                      key={note._id}
                      className="p-3 bg-white border border-slate-200 rounded-xl shadow-xs space-y-1.5"
                    >
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-bold text-slate-800">{note.adminName}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-slate-400">
                            {formatRelativeDate(note.createdAt)}
                          </span>
                          <button
                            onClick={() => {
                              setEditingNoteId(note._id);
                              setEditingNoteContent(note.content);
                            }}
                            className="text-slate-400 hover:text-indigo-600"
                            title="Edit Note"
                          >
                            <Edit3 className="w-3 h-3" />
                          </button>
                          <button
                            onClick={() => handleDeleteNote(note._id)}
                            className="text-slate-400 hover:text-rose-600"
                            title="Delete Note"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>

                      {editingNoteId === note._id ? (
                        <div className="space-y-1.5 pt-1">
                          <textarea
                            rows={2}
                            value={editingNoteContent}
                            onChange={(e) => setEditingNoteContent(e.target.value)}
                            className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                          />
                          <div className="flex justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => setEditingNoteId(null)}
                              className="px-2 py-1 text-[11px] font-semibold text-slate-500"
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              onClick={() => handleSaveEditedNote(note._id)}
                              className="px-2.5 py-1 text-[11px] font-semibold bg-indigo-600 text-white rounded-md"
                            >
                              Save
                            </button>
                          </div>
                        </div>
                      ) : (
                        <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-wrap">
                          {note.content}
                        </p>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Footer close */}
          <div className="flex justify-end pt-3 border-t border-slate-200">
            <button
              onClick={onClose}
              className="px-5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl transition-colors"
            >
              Close Review
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
};
