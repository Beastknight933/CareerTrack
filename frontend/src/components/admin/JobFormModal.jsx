import React, { useState, useEffect } from 'react';
import { Modal } from '../common/Modal.jsx';
import { jobService } from '../../services/jobService.js';
import { useToast } from '../../context/ToastContext.jsx';
import { EMPLOYMENT_TYPES, EXPERIENCE_LEVELS, JOB_STATUSES } from '../../utils/constants.js';
import { Plus, Trash2, Save, AlertCircle } from 'lucide-react';

export const JobFormModal = ({ isOpen, onClose, jobToEdit, onJobSaved }) => {
  const { showToast } = useToast();
  const isEditing = Boolean(jobToEdit);

  const [formData, setFormData] = useState({
    title: '',
    company: '',
    location: '',
    employmentType: 'Full-time',
    experienceLevel: 'Mid Level',
    salaryMin: '',
    salaryMax: '',
    salaryDisclosed: true,
    responsibilities: [''],
    qualifications: [''],
    requiredSkills: '',
    benefits: [''],
    applicationInstructions: '',
    status: 'draft',
    deadline: '',
  });

  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (jobToEdit) {
      setFormData({
        title: jobToEdit.title || '',
        company: jobToEdit.company || '',
        location: jobToEdit.location || '',
        employmentType: jobToEdit.employmentType || 'Full-time',
        experienceLevel: jobToEdit.experienceLevel || 'Mid Level',
        salaryMin: jobToEdit.salaryRange?.min ?? '',
        salaryMax: jobToEdit.salaryRange?.max ?? '',
        salaryDisclosed: jobToEdit.salaryRange?.isDisclosed ?? true,
        responsibilities: jobToEdit.responsibilities?.length ? [...jobToEdit.responsibilities] : [''],
        qualifications: jobToEdit.qualifications?.length ? [...jobToEdit.qualifications] : [''],
        requiredSkills: Array.isArray(jobToEdit.requiredSkills) ? jobToEdit.requiredSkills.join(', ') : '',
        benefits: jobToEdit.benefits?.length ? [...jobToEdit.benefits] : [''],
        applicationInstructions: jobToEdit.applicationInstructions || '',
        status: jobToEdit.status || 'draft',
        deadline: jobToEdit.deadline ? new Date(jobToEdit.deadline).toISOString().split('T')[0] : '',
      });
    } else {
      setFormData({
        title: '',
        company: '',
        location: '',
        employmentType: 'Full-time',
        experienceLevel: 'Mid Level',
        salaryMin: '',
        salaryMax: '',
        salaryDisclosed: true,
        responsibilities: [''],
        qualifications: [''],
        requiredSkills: '',
        benefits: [''],
        applicationInstructions: '',
        status: 'draft',
        deadline: '',
      });
    }
    setErrorMsg('');
  }, [jobToEdit, isOpen]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  // Dynamic Array Handlers
  const handleArrayChange = (field, index, value) => {
    setFormData((prev) => {
      const arr = [...prev[field]];
      arr[index] = value;
      return { ...prev, [field]: arr };
    });
  };

  const addArrayItem = (field) => {
    setFormData((prev) => ({
      ...prev,
      [field]: [...prev[field], ''],
    }));
  };

  const removeArrayItem = (field, index) => {
    setFormData((prev) => {
      if (prev[field].length <= 1) return prev;
      const arr = prev[field].filter((_, i) => i !== index);
      return { ...prev, [field]: arr };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!formData.title.trim() || !formData.company.trim() || !formData.location.trim()) {
      setErrorMsg('Job Title, Company, and Location are required fields.');
      return;
    }

    const cleanResponsibilities = formData.responsibilities.map((r) => r.trim()).filter(Boolean);
    if (cleanResponsibilities.length === 0) {
      setErrorMsg('Please specify at least one responsibility.');
      return;
    }

    const cleanQualifications = formData.qualifications.map((q) => q.trim()).filter(Boolean);
    if (cleanQualifications.length === 0) {
      setErrorMsg('Please specify at least one qualification.');
      return;
    }

    const cleanSkills = formData.requiredSkills
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (cleanSkills.length === 0) {
      setErrorMsg('Please specify at least one required skill.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title: formData.title.trim(),
        company: formData.company.trim(),
        location: formData.location.trim(),
        employmentType: formData.employmentType,
        experienceLevel: formData.experienceLevel,
        salaryRange: {
          min: formData.salaryMin !== '' ? Number(formData.salaryMin) : 0,
          max: formData.salaryMax !== '' ? Number(formData.salaryMax) : 0,
          currency: 'USD',
          isDisclosed: formData.salaryDisclosed,
        },
        responsibilities: cleanResponsibilities,
        qualifications: cleanQualifications,
        requiredSkills: cleanSkills,
        benefits: formData.benefits.map((b) => b.trim()).filter(Boolean),
        applicationInstructions: formData.applicationInstructions.trim(),
        status: formData.status,
        deadline: formData.deadline ? new Date(formData.deadline).toISOString() : null,
      };

      if (isEditing) {
        await jobService.updateJob(jobToEdit._id, payload);
        showToast('success', `Job posting '${payload.title}' updated successfully.`);
      } else {
        await jobService.createJob(payload);
        showToast('success', `New job posting '${payload.title}' created successfully.`);
      }

      onJobSaved();
      onClose();
    } catch (err) {
      setErrorMsg(err.message || 'Failed to save job posting.');
      showToast('error', err.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit Job Posting' : 'Create New Job Posting'}
      subtitle={isEditing ? `Ref ID: ${jobToEdit._id}` : 'Fill in the specifications for this opening'}
      maxWidth="max-w-3xl"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {errorMsg && (
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs sm:text-sm flex items-start gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Basic Info */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Job Title <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              name="title"
              required
              value={formData.title}
              onChange={handleChange}
              placeholder="e.g. Senior Full Stack Engineer"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Company Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              name="company"
              required
              value={formData.company}
              onChange={handleChange}
              placeholder="e.g. TechCorp Labs"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Location <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              name="location"
              required
              value={formData.location}
              onChange={handleChange}
              placeholder="e.g. San Francisco, CA or Remote"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Employment Type <span className="text-rose-500">*</span>
            </label>
            <select
              name="employmentType"
              value={formData.employmentType}
              onChange={handleChange}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {EMPLOYMENT_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Experience Level <span className="text-rose-500">*</span>
            </label>
            <select
              name="experienceLevel"
              value={formData.experienceLevel}
              onChange={handleChange}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {EXPERIENCE_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Salary & Deadline */}
        <div className="p-4 bg-slate-50 border border-slate-200/80 rounded-xl space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
            Compensation & Timeline
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Min Annual Salary ($)</label>
              <input
                type="number"
                name="salaryMin"
                min="0"
                value={formData.salaryMin}
                onChange={handleChange}
                placeholder="100000"
                className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Max Annual Salary ($)</label>
              <input
                type="number"
                name="salaryMax"
                min="0"
                value={formData.salaryMax}
                onChange={handleChange}
                placeholder="140000"
                className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Application Deadline</label>
              <input
                type="date"
                name="deadline"
                value={formData.deadline}
                onChange={handleChange}
                className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 pt-1">
            <input
              type="checkbox"
              id="salaryDisclosed"
              name="salaryDisclosed"
              checked={formData.salaryDisclosed}
              onChange={handleChange}
              className="rounded text-indigo-600 focus:ring-indigo-500 w-4 h-4"
            />
            <label htmlFor="salaryDisclosed" className="text-xs text-slate-600">
              Display salary publicly to candidate visitors
            </label>
          </div>
        </div>

        {/* Dynamic Responsibilities */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-semibold text-slate-700">
              Key Responsibilities <span className="text-rose-500">*</span>
            </label>
            <button
              type="button"
              onClick={() => addArrayItem('responsibilities')}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" /> Add Row
            </button>
          </div>
          <div className="space-y-2">
            {formData.responsibilities.map((resp, i) => (
              <div key={i} className="flex items-center gap-2">
                <input
                  type="text"
                  value={resp}
                  onChange={(e) => handleArrayChange('responsibilities', i, e.target.value)}
                  placeholder={`Responsibility #${i + 1}`}
                  className="flex-1 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                {formData.responsibilities.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeArrayItem('responsibilities', i)}
                    className="p-1.5 text-slate-400 hover:text-rose-500"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Dynamic Qualifications */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-semibold text-slate-700">
              Qualifications & Requirements <span className="text-rose-500">*</span>
            </label>
            <button
              type="button"
              onClick={() => addArrayItem('qualifications')}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" /> Add Row
            </button>
          </div>
          <div className="space-y-2">
            {formData.qualifications.map((qual, i) => (
              <div key={i} className="flex items-center gap-2">
                <input
                  type="text"
                  value={qual}
                  onChange={(e) => handleArrayChange('qualifications', i, e.target.value)}
                  placeholder={`Qualification #${i + 1}`}
                  className="flex-1 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                {formData.qualifications.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeArrayItem('qualifications', i)}
                    className="p-1.5 text-slate-400 hover:text-rose-500"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Required Skills (Comma-separated) */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Required Technical Skills <span className="text-rose-500">*</span>
            <span className="text-slate-400 font-normal ml-1">(comma-separated)</span>
          </label>
          <input
            type="text"
            name="requiredSkills"
            required
            value={formData.requiredSkills}
            onChange={handleChange}
            placeholder="e.g. React, Node.js, Express, MongoDB, Docker, Git"
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        {/* Benefits & Instructions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-slate-700">Benefits & Perks</label>
              <button
                type="button"
                onClick={() => addArrayItem('benefits')}
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Add
              </button>
            </div>
            <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
              {formData.benefits.map((b, i) => (
                <div key={i} className="flex items-center gap-1.5">
                  <input
                    type="text"
                    value={b}
                    onChange={(e) => handleArrayChange('benefits', i, e.target.value)}
                    placeholder="e.g. 401(k) matching"
                    className="flex-1 px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-md text-xs"
                  />
                  {formData.benefits.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeArrayItem('benefits', i)}
                      className="p-1 text-slate-400 hover:text-rose-500"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Publication Status
            </label>
            <select
              name="status"
              value={formData.status}
              onChange={handleChange}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-semibold focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="draft">Draft (Private, not listed)</option>
              <option value="published">Published (Public & Accepting)</option>
              <option value="closed">Closed (Publicly closed)</option>
              <option value="archived">Archived</option>
            </select>
          </div>
        </div>

        {/* Instructions */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Application Instructions <span className="text-slate-400 font-normal">(Optional)</span>
          </label>
          <textarea
            name="applicationInstructions"
            rows={2}
            value={formData.applicationInstructions}
            onChange={handleChange}
            placeholder="Special instructions or tips for candidates applying..."
            className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        {/* Footer actions */}
        <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold text-xs sm:text-sm rounded-xl shadow-sm transition-colors"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : isEditing ? 'Update Job' : 'Create Job'}
          </button>
        </div>
      </form>
    </Modal>
  );
};
