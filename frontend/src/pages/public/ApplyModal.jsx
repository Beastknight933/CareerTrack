import React, { useState } from 'react';
import { Modal } from '../../components/common/Modal.jsx';
import { applicationService } from '../../services/applicationService.js';
import { useToast } from '../../context/ToastContext.jsx';
import { CheckCircle2, AlertCircle, Send, Briefcase, User, Mail, Phone, GraduationCap, Award, Code, FileText } from 'lucide-react';
import { formatDate } from '../../utils/formatters.js';

export const ApplyModal = ({ isOpen, onClose, job }) => {
  const { showToast } = useToast();

  const [formData, setFormData] = useState({
    candidateName: '',
    candidateEmail: '',
    candidatePhone: '',
    educationalQualifications: '',
    experience: '',
    technicalSkills: '',
    coverLetter: '',
  });

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [submittedData, setSubmittedData] = useState(null);

  if (!job) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
    setErrorMsg('');
  };

  const validate = () => {
    const errors = {};
    if (!formData.candidateName.trim() || formData.candidateName.trim().length < 2) {
      errors.candidateName = 'Full name must be at least 2 characters';
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.candidateEmail.trim() || !emailRegex.test(formData.candidateEmail.trim())) {
      errors.candidateEmail = 'Please provide a valid email address';
    }
    if (!formData.candidatePhone.trim() || formData.candidatePhone.trim().length < 7) {
      errors.candidatePhone = 'Please provide a valid phone number (at least 7 digits)';
    }
    if (!formData.educationalQualifications.trim()) {
      errors.educationalQualifications = 'Educational qualifications are required';
    }
    if (!formData.experience.trim()) {
      errors.experience = 'Experience summary is required';
    }
    if (!formData.technicalSkills.trim()) {
      errors.technicalSkills = 'Please list at least one technical skill';
    }
    if (!formData.coverLetter.trim() || formData.coverLetter.trim().length < 20) {
      errors.coverLetter = 'Cover letter must be at least 20 characters';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) {
      return;
    }

    setSubmitting(true);
    setErrorMsg('');

    try {
      const skillsArray = formData.technicalSkills
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      const payload = {
        jobId: job._id,
        candidateName: formData.candidateName.trim(),
        candidateEmail: formData.candidateEmail.trim(),
        candidatePhone: formData.candidatePhone.trim(),
        educationalQualifications: formData.educationalQualifications.trim(),
        experience: formData.experience.trim(),
        technicalSkills: skillsArray,
        coverLetter: formData.coverLetter.trim(),
      };

      const res = await applicationService.submitApplication(payload);
      setSubmittedData(res.data);
      showToast('success', 'Application submitted successfully!');
    } catch (err) {
      if (err.status === 409) {
        setErrorMsg(
          err.message ||
            'You have already applied for this position with this email address. Duplicate applications are not allowed.'
        );
      } else if (err.errors) {
        const errorsObj = {};
        err.errors.forEach((e) => {
          errorsObj[e.field] = e.message;
        });
        setFieldErrors(errorsObj);
        setErrorMsg(err.message || 'Please fix the highlighted errors above.');
      } else {
        setErrorMsg(err.message || 'Failed to submit application. Please try again.');
      }
      showToast('error', err.message || 'Submission failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    setSubmittedData(null);
    setFormData({
      candidateName: '',
      candidateEmail: '',
      candidatePhone: '',
      educationalQualifications: '',
      experience: '',
      technicalSkills: '',
      coverLetter: '',
    });
    setFieldErrors({});
    setErrorMsg('');
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={submittedData ? 'Application Received' : `Apply for ${job.title}`}
      subtitle={submittedData ? 'Confirmation & Reference' : `${job.company} • ${job.location}`}
      maxWidth="max-w-2xl"
    >
      {submittedData ? (
        // Confirmation View
        <div className="py-4 text-center space-y-5">
          <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-inner animate-in zoom-in-75">
            <CheckCircle2 className="w-9 h-9" />
          </div>

          <div>
            <h4 className="text-xl font-bold text-slate-900">Application Submitted!</h4>
            <p className="text-sm text-slate-500 max-w-md mx-auto mt-1">
              Thank you, <span className="font-semibold text-slate-800">{submittedData.candidateName}</span>. Your application for{' '}
              <span className="font-semibold text-slate-800">{job.title}</span> has been stored securely in our system.
            </p>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 max-w-md mx-auto text-left space-y-2 text-xs sm:text-sm">
            <div className="flex justify-between py-1 border-b border-slate-200/60">
              <span className="text-slate-500">Application Reference ID:</span>
              <span className="font-mono font-bold text-indigo-700">{submittedData.applicationId}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-200/60">
              <span className="text-slate-500">Submitted Email:</span>
              <span className="font-medium text-slate-800">{submittedData.candidateEmail}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-200/60">
              <span className="text-slate-500">Date Received:</span>
              <span className="font-medium text-slate-800">{formatDate(submittedData.appliedAt)}</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-slate-500">Current Status:</span>
              <span className="inline-flex items-center gap-1 font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-200 text-xs">
                {submittedData.status}
              </span>
            </div>
          </div>

          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Our talent acquisition team will review your qualifications and reach out if your profile matches the role requirements.
          </p>

          <div className="pt-2">
            <button
              onClick={handleClose}
              className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm rounded-xl shadow-sm transition-colors"
            >
              Done / Return to Jobs
            </button>
          </div>
        </div>
      ) : (
        // Application Form
        <form onSubmit={handleSubmit} className="space-y-4">
          {errorMsg && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs sm:text-sm flex items-start gap-2.5">
              <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="bg-indigo-50/70 border border-indigo-100 rounded-xl p-3 flex items-center gap-3 text-xs text-indigo-900">
            <Briefcase className="w-4 h-4 text-indigo-600 flex-shrink-0" />
            <span>
              Applying for <strong>{job.title}</strong> at <strong>{job.company}</strong>. No account required.
            </span>
          </div>

          {/* Full Name */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Full Name <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                name="candidateName"
                value={formData.candidateName}
                onChange={handleChange}
                placeholder="e.g. Jane Doe"
                className={`w-full pl-9 pr-3 py-2 bg-slate-50 border rounded-lg text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                  fieldErrors.candidateName ? 'border-rose-300 ring-1 ring-rose-300' : 'border-slate-200'
                }`}
              />
            </div>
            {fieldErrors.candidateName && (
              <p className="text-rose-600 text-xs mt-1">{fieldErrors.candidateName}</p>
            )}
          </div>

          {/* Email & Phone Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Email Address <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="email"
                  name="candidateEmail"
                  value={formData.candidateEmail}
                  onChange={handleChange}
                  placeholder="jane.doe@example.com"
                  className={`w-full pl-9 pr-3 py-2 bg-slate-50 border rounded-lg text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                    fieldErrors.candidateEmail ? 'border-rose-300 ring-1 ring-rose-300' : 'border-slate-200'
                  }`}
                />
              </div>
              {fieldErrors.candidateEmail && (
                <p className="text-rose-600 text-xs mt-1">{fieldErrors.candidateEmail}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Phone Number <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="tel"
                  name="candidatePhone"
                  value={formData.candidatePhone}
                  onChange={handleChange}
                  placeholder="+1 (555) 000-0000"
                  className={`w-full pl-9 pr-3 py-2 bg-slate-50 border rounded-lg text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                    fieldErrors.candidatePhone ? 'border-rose-300 ring-1 ring-rose-300' : 'border-slate-200'
                  }`}
                />
              </div>
              {fieldErrors.candidatePhone && (
                <p className="text-rose-600 text-xs mt-1">{fieldErrors.candidatePhone}</p>
              )}
            </div>
          </div>

          {/* Educational Qualifications */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Educational Qualifications <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <GraduationCap className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                name="educationalQualifications"
                value={formData.educationalQualifications}
                onChange={handleChange}
                placeholder="Degree, major, institution, graduation year (e.g. B.S. in Computer Science, Stanford, 2021)"
                className={`w-full pl-9 pr-3 py-2 bg-slate-50 border rounded-lg text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                  fieldErrors.educationalQualifications ? 'border-rose-300 ring-1 ring-rose-300' : 'border-slate-200'
                }`}
              />
            </div>
            {fieldErrors.educationalQualifications && (
              <p className="text-rose-600 text-xs mt-1">{fieldErrors.educationalQualifications}</p>
            )}
          </div>

          {/* Experience Summary */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Professional Experience Summary <span className="text-rose-500">*</span>
            </label>
            <textarea
              name="experience"
              rows={2}
              value={formData.experience}
              onChange={handleChange}
              placeholder="Years of experience, recent titles, key projects, and domains..."
              className={`w-full px-3 py-2 bg-slate-50 border rounded-lg text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                fieldErrors.experience ? 'border-rose-300 ring-1 ring-rose-300' : 'border-slate-200'
              }`}
            />
            {fieldErrors.experience && (
              <p className="text-rose-600 text-xs mt-1">{fieldErrors.experience}</p>
            )}
          </div>

          {/* Technical Skills */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Technical Skills <span className="text-rose-500">*</span>
              <span className="text-slate-400 font-normal ml-1">(comma-separated)</span>
            </label>
            <div className="relative">
              <Code className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                name="technicalSkills"
                value={formData.technicalSkills}
                onChange={handleChange}
                placeholder="e.g. React, Node.js, Express, MongoDB, Tailwind CSS, TypeScript"
                className={`w-full pl-9 pr-3 py-2 bg-slate-50 border rounded-lg text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                  fieldErrors.technicalSkills ? 'border-rose-300 ring-1 ring-rose-300' : 'border-slate-200'
                }`}
              />
            </div>
            {fieldErrors.technicalSkills && (
              <p className="text-rose-600 text-xs mt-1">{fieldErrors.technicalSkills}</p>
            )}
          </div>

          {/* Cover Letter */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Cover Letter & Fit for Role <span className="text-rose-500">*</span>
              <span className="text-slate-400 font-normal ml-1">(min 20 characters)</span>
            </label>
            <textarea
              name="coverLetter"
              rows={4}
              value={formData.coverLetter}
              onChange={handleChange}
              placeholder="Why are you interested in this position? Describe how your skills align with the responsibilities and qualifications..."
              className={`w-full px-3 py-2 bg-slate-50 border rounded-lg text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                fieldErrors.coverLetter ? 'border-rose-300 ring-1 ring-rose-300' : 'border-slate-200'
              }`}
            />
            {fieldErrors.coverLetter && (
              <p className="text-rose-600 text-xs mt-1">{fieldErrors.coverLetter}</p>
            )}
          </div>

          {/* Buttons */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={handleClose}
              disabled={submitting}
              className="px-4 py-2 text-xs sm:text-sm font-semibold text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold text-xs sm:text-sm rounded-xl shadow-sm transition-colors"
            >
              {submitting ? (
                <>Submitting Application...</>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  Submit Application
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
};
