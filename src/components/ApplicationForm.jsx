
import { useState } from 'react'
import { X, Save } from 'lucide-react'

const statuses = [
  'Saved',
  'Applied',
  'Assessment',
  'Interview',
  'Offer',
  'Rejected',
  'Withdrawn'
]

export default function ApplicationForm({
  application,
  onSave,
  onClose
}) {
  const [form, setForm] = useState({
    company: application?.company || '',
    position: application?.position || '',
    location: application?.location || '',
    job_url: application?.job_url || '',
    employment_type: application?.employment_type || 'Internship',
    work_mode: application?.work_mode || '',
    status: application?.status || 'Saved',
    salary: application?.salary || '',
    deadline: application?.deadline || '',
    applied_date: application?.applied_date || '',
    skills: application?.skills?.join(', ') || '',
    eligibility: application?.eligibility || 'Unknown',
    job_description: application?.job_description || '',
    notes: application?.notes || ''
  })

  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  function handleChange(event) {
    const { name, value } = event.target

    setForm(previous => ({
      ...previous,
      [name]: value
    }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    if (!form.company.trim() || !form.position.trim()) {
      setError('Please enter a company and position.')
      return
    }

    setSaving(true)

    const applicationData = {
      ...form,
      company: form.company.trim(),
      position: form.position.trim(),
      deadline: form.deadline || null,
      applied_date: form.applied_date || null,
      skills: form.skills
        .split(',')
        .map(skill => skill.trim())
        .filter(Boolean)
    }

    try {
      await onSave(applicationData)
      onClose()
    } catch (err) {
      setError(err.message || 'Unable to save application.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="modal-overlay">
      <section
        className="application-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="application-form-title"
      >
        <div className="modal-header">
          <div>
            <p className="eyebrow">YOUR NEXT MOVE</p>

            <h2 id="application-form-title">
              {application?.id
                ? 'Edit application.'
                : 'A new opportunity.'}
            </h2>

            <p className="subtitle">
              Every great chapter starts somewhere.
            </p>
          </div>

          <button
            type="button"
            className="icon-button"
            onClick={onClose}
            disabled={saving}
            aria-label="Close form"
          >
            <X size={22} />
          </button>
        </div>

        <form
          className="application-form"
          onSubmit={handleSubmit}
        >
          <div className="form-section-title">
            01 — The opportunity
          </div>

          <div className="form-grid">
            <label>
              Company *
              <input
                name="company"
                value={form.company}
                onChange={handleChange}
                placeholder="e.g. Bloomberg"
                required
              />
            </label>

            <label>
              Position *
              <input
                name="position"
                value={form.position}
                onChange={handleChange}
                placeholder="Software Engineering Intern"
                required
              />
            </label>

            <label>
              Location
              <input
                name="location"
                value={form.location}
                onChange={handleChange}
                placeholder="New York, NY"
              />
            </label>

            <label>
              Employment type
              <select
                name="employment_type"
                value={form.employment_type}
                onChange={handleChange}
              >
                <option>Internship</option>
                <option>Co-op</option>
                <option>Full-time</option>
                <option>Part-time</option>
              </select>
            </label>

            <label>
              Work arrangement
              <select
                name="work_mode"
                value={form.work_mode}
                onChange={handleChange}
              >
                <option value="">Not specified</option>
                <option>On-site</option>
                <option>Hybrid</option>
                <option>Remote</option>
              </select>
            </label>

            <label>
              Compensation
              <input
                name="salary"
                value={form.salary}
                onChange={handleChange}
                placeholder="e.g. $25/hour"
              />
            </label>

            <label className="full-width">
              Job posting URL
              <input
                type="url"
                name="job_url"
                value={form.job_url}
                onChange={handleChange}
                placeholder="https://..."
              />
            </label>
          </div>

          <div className="form-section-title">
            02 — Your progress
          </div>

          <div className="form-grid">
            <label>
              Application status
              <select
                name="status"
                value={form.status}
                onChange={handleChange}
              >
                {statuses.map(status => (
                  <option key={status}>
                    {status}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Application deadline
              <input
                type="date"
                name="deadline"
                value={form.deadline}
                onChange={handleChange}
              />
            </label>

            <label>
              Date applied
              <input
                type="date"
                name="applied_date"
                value={form.applied_date}
                onChange={handleChange}
              />
            </label>

            <label>
              Work authorization
              <select
                name="eligibility"
                value={form.eligibility}
                onChange={handleChange}
              >
                <option>Unknown</option>
                <option>CPT/OPT accepted</option>
                <option>Sponsorship available</option>
                <option>Restrictions stated</option>
                <option>Needs confirmation</option>
              </select>
            </label>
          </div>

          <div className="form-section-title">
            03 — The details
          </div>

          <div className="form-grid">
            <label className="full-width">
              Required skills
              <input
                name="skills"
                value={form.skills}
                onChange={handleChange}
                placeholder="React, Python, SQL, Git"
              />
              <small>Separate each skill with a comma.</small>
            </label>

            <label className="full-width">
              Job description
              <textarea
                name="job_description"
                value={form.job_description}
                onChange={handleChange}
                placeholder="Paste the job description here..."
                rows={5}
              />
            </label>

            <label className="full-width">
              Personal notes
              <textarea
                name="notes"
                value={form.notes}
                onChange={handleChange}
                placeholder="Recruiter conversations, reminders, interview preparation..."
                rows={4}
              />
            </label>
          </div>

          {error && (
            <p className="error-message" role="alert">
              {error}
            </p>
          )}

          <div className="modal-footer">
            <button
              type="button"
              className="secondary-button"
              onClick={onClose}
              disabled={saving}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="primary-button"
              disabled={saving}
            >
              <Save size={17} />

              {saving
                ? 'Saving...'
                : application?.id
                  ? 'Save changes'
                  : 'Save application'}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}
