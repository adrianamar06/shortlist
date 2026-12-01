
import { useEffect, useState } from 'react'

import {
  CalendarDays,
  Plus,
  Clock,
  Video,
  Pencil,
  Trash2,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  ClipboardList,
  NotebookPen,
  X,
  ArrowUpRight
} from 'lucide-react'

import { supabase } from '../lib/supabase'

const interviewTypes = [
  'Recruiter screening',
  'Behavioral',
  'Technical',
  'Panel',
  'Hiring manager',
  'Final round',
  'Other'
]

const interviewStatuses = [
  'Upcoming',
  'Completed',
  'Cancelled'
]

// CONVERT DATE FOR FORM INPUT

function toLocalDateTime(value) {
  if (!value) return ''

  const date = new Date(value)

  const localDate = new Date(
    date.getTime() - date.getTimezoneOffset() * 60000
  )

  return localDate.toISOString().slice(0, 16)
}

// FORMAT INTERVIEW DATE

function formatDate(value) {
  return new Date(value).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  })
}

// FORMAT INTERVIEW TIME

function formatTime(value) {
  return new Date(value).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit'
  })
}

// VALIDATE MEETING LINK

function safeLink(value) {
  try {
    const url = new URL(value)

    if (['http:', 'https:'].includes(url.protocol)) {
      return url.href
    }

    return null
  } catch {
    return null
  }
}

// INTERVIEW FORM

function InterviewForm({
  interview,
  applications,
  onSave,
  onClose
}) {
  const [form, setForm] = useState({
    application_id: interview?.application_id || '',
    interview_type:
      interview?.interview_type || 'Recruiter screening',
    scheduled_at: toLocalDateTime(interview?.scheduled_at),
    meeting_link: interview?.meeting_link || '',
    status: interview?.status || 'Upcoming',
    preparation_notes: interview?.preparation_notes || '',
    reflection_notes: interview?.reflection_notes || '',
    next_steps: interview?.next_steps || ''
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

    if (!form.application_id || !form.scheduled_at) {
      setError('Please select an application and interview date.')
      return
    }

    if (
      form.meeting_link.trim() &&
      !safeLink(form.meeting_link.trim())
    ) {
      setError('Please enter a valid meeting URL.')
      return
    }

    setSaving(true)

    try {
      const interviewData = {
        ...form,

        scheduled_at:
          new Date(form.scheduled_at).toISOString(),

        meeting_link: form.meeting_link.trim() || null,

        preparation_notes:
          form.preparation_notes.trim(),

        reflection_notes:
          form.reflection_notes.trim(),

        next_steps: form.next_steps.trim()
      }

      await onSave(interviewData)

      onClose()

    } catch (error) {
      setError(error.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="modal-overlay">

      <div
        className="application-modal interview-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="interview-form-title"
      >

        <div className="modal-header">
          <div>
            <p className="eyebrow">THE NEXT STEP</p>

            <h2 id="interview-form-title">
              {interview
                ? 'Edit interview.'
                : 'Schedule an interview.'}
            </h2>
          </div>

          <button
            type="button"
            className="icon-button"
            onClick={onClose}
            disabled={saving}
            aria-label="Close form"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>

          {/* INTERVIEW DETAILS */}

          <h3 className="form-section-title">
            01 — Interview details
          </h3>

          <div className="form-grid">

            <label className="full-width">
              Application *

              <select
                name="application_id"
                value={form.application_id}
                onChange={handleChange}
                required
              >
                <option value="">
                  Select an application
                </option>

                {applications.map(app => (
                  <option key={app.id} value={app.id}>
                    {app.company} — {app.position}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Interview type

              <select
                name="interview_type"
                value={form.interview_type}
                onChange={handleChange}
              >
                {interviewTypes.map(type => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Date and time *

              <input
                type="datetime-local"
                name="scheduled_at"
                value={form.scheduled_at}
                onChange={handleChange}
                required
              />
            </label>

            <label>
              Status

              <select
                name="status"
                value={form.status}
                onChange={handleChange}
              >
                {interviewStatuses.map(status => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Meeting link

              <input
                type="url"
                name="meeting_link"
                value={form.meeting_link}
                onChange={handleChange}
                placeholder="https://..."
              />
            </label>

          </div>

          {/* PREPARATION NOTES */}

          <h3 className="form-section-title">
            02 — Before the interview
          </h3>

          <div className="form-grid">

            <label className="full-width">
              Preparation notes

              <textarea
                name="preparation_notes"
                value={form.preparation_notes}
                onChange={handleChange}
                rows={4}
                placeholder="Topics to review, questions to ask, projects to discuss..."
              />
            </label>

          </div>

          {/* POST-INTERVIEW NOTES */}

          <h3 className="form-section-title">
            03 — After the interview
          </h3>

          <div className="form-grid">

            <label className="full-width">
              Interview reflection

              <textarea
                name="reflection_notes"
                value={form.reflection_notes}
                onChange={handleChange}
                rows={4}
                placeholder="What questions were asked? What went well? What could you improve?"
              />
            </label>

            <label className="full-width">
              Next steps

              <textarea
                name="next_steps"
                value={form.next_steps}
                onChange={handleChange}
                rows={3}
                placeholder="Send a thank-you email, prepare for another round, follow up..."
              />
            </label>

          </div>

          {error && (
            <p className="error-message">{error}</p>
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
              {saving ? 'Saving...' : 'Save interview'}
            </button>

          </div>

        </form>

      </div>

    </div>
  )
}

// MAIN INTERVIEWS COMPONENT

function Interviews({ applications = [] }) {
  const [interviews, setInterviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [showForm, setShowForm] = useState(false)
  const [editingInterview, setEditingInterview] = useState(null)
  const [expandedId, setExpandedId] = useState(null)
  const [busyId, setBusyId] = useState(null)

  // FETCH INTERVIEWS

  useEffect(() => {
    async function fetchInterviews() {
      const { data, error } = await supabase
        .from('interviews')
        .select('*')
        .order('scheduled_at', { ascending: true })

      if (error) {
        setError(error.message)
      } else {
        setInterviews(data || [])
      }

      setLoading(false)
    }

    fetchInterviews()
  }, [])

  // FIND LINKED APPLICATION

  function getApplication(applicationId) {
    return applications.find(
      app => app.id === applicationId
    )
  }

  // ORGANIZE INTERVIEWS

  const now = Date.now()

  const upcoming = interviews
    .filter(interview =>
      interview.status === 'Upcoming' &&
      new Date(interview.scheduled_at).getTime() >= now
    )
    .sort((a, b) =>
      new Date(a.scheduled_at) - new Date(b.scheduled_at)
    )

  const past = interviews
    .filter(interview =>
      interview.status !== 'Upcoming' ||
      new Date(interview.scheduled_at).getTime() < now
    )
    .sort((a, b) =>
      new Date(b.scheduled_at) - new Date(a.scheduled_at)
    )

  const completed = interviews.filter(
    interview => interview.status === 'Completed'
  ).length

  const cancelled = interviews.filter(
    interview => interview.status === 'Cancelled'
  ).length

  const reflections = interviews.filter(
    interview => interview.reflection_notes?.trim()
  ).length

  const stats = [
    {
      label: 'Upcoming',
      value: upcoming.length,
      color: 'lilac',
      icon: CalendarDays
    },
    {
      label: 'Completed',
      value: completed,
      color: 'pistachio',
      icon: CheckCircle2
    },
    {
      label: 'Cancelled',
      value: cancelled,
      color: 'papaya',
      icon: X
    },
    {
      label: 'Reflections',
      value: reflections,
      color: 'butter',
      icon: NotebookPen
    }
  ]

  // OPEN ADD FORM

  function openAddForm() {
    setError('')
    setSuccess('')
    setEditingInterview(null)
    setShowForm(true)
  }

  // OPEN EDIT FORM

  function openEditForm(interview) {
    setError('')
    setSuccess('')
    setEditingInterview(interview)
    setShowForm(true)
  }

  // SAVE INTERVIEW

  async function saveInterview(interviewData) {
    if (editingInterview) {
      const { data, error } = await supabase
        .from('interviews')
        .update(interviewData)
        .eq('id', editingInterview.id)
        .select()
        .single()

      if (error) throw error

      setInterviews(previous =>
        previous.map(interview =>
          interview.id === data.id ? data : interview
        )
      )

      setSuccess('Interview updated.')

    } else {
      const { data, error } = await supabase
        .from('interviews')
        .insert(interviewData)
        .select()
        .single()

      if (error) throw error

      setInterviews(previous => [...previous, data])

      setSuccess('Interview scheduled.')
    }
  }

  // MARK INTERVIEW AS COMPLETED

  async function completeInterview(interview) {
    if (busyId) return

    setBusyId(interview.id)
    setError('')
    setSuccess('')

    try {
      const { data, error } = await supabase
        .from('interviews')
        .update({ status: 'Completed' })
        .eq('id', interview.id)
        .select()
        .single()

      if (error) throw error

      setInterviews(previous =>
        previous.map(item =>
          item.id === data.id ? data : item
        )
      )

      setSuccess('Interview marked as completed.')

      // OPEN FORM TO RECORD REFLECTION

      setEditingInterview(data)
      setShowForm(true)

    } catch (error) {
      setError(error.message)
    } finally {
      setBusyId(null)
    }
  }

  // DELETE INTERVIEW

  async function deleteInterview(interview) {
    if (busyId) return

    const confirmed = window.confirm(
      'Delete this interview and its notes?'
    )

    if (!confirmed) return

    setBusyId(interview.id)
    setError('')
    setSuccess('')

    try {
      const { error } = await supabase
        .from('interviews')
        .delete()
        .eq('id', interview.id)
        .select('id')
        .single()

      if (error) throw error

      setInterviews(previous =>
        previous.filter(item =>
          item.id !== interview.id
        )
      )

      setSuccess('Interview deleted.')

    } catch (error) {
      setError(error.message)
    } finally {
      setBusyId(null)
    }
  }

  // EXPAND OR COLLAPSE DETAILS

  function toggleExpanded(id) {
    setExpandedId(previous =>
      previous === id ? null : id
    )
  }

  // RENDER INTERVIEW CARD

  function renderInterview(interview) {
    const application = getApplication(
      interview.application_id
    )

    const expanded = expandedId === interview.id

    const date = new Date(interview.scheduled_at)

    const meetingLink = safeLink(interview.meeting_link)

    const needsUpdate =
      interview.status === 'Upcoming' &&
      date.getTime() < now

    return (
      <article
        className="interview-card"
        key={interview.id}
      >

        {/* COMPACT INTERVIEW ROW */}

        <div className="interview-card-header">

          <div className="interview-date-box">

            <span>
              {date.toLocaleDateString('en-US', {
                month: 'short'
              })}
            </span>

            <strong>{date.getDate()}</strong>

          </div>

          <button
            className="interview-company"
            onClick={() => toggleExpanded(interview.id)}
            aria-expanded={expanded}
          >
            <h3>
              {application?.company || 'Application'}
            </h3>

            <p>
              {application?.position || 'Position unavailable'}
            </p>

            <span className="interview-type">
              {interview.interview_type}
            </span>
          </button>

          <div className="interview-time">
            <Clock size={15} />
            <span>
              {formatTime(interview.scheduled_at)}
            </span>
          </div>

          <span
            className={`interview-status interview-status-${
              needsUpdate
                ? 'pending'
                : interview.status.toLowerCase()
            }`}
          >
            {needsUpdate
              ? 'Needs update'
              : interview.status}
          </span>

          <button
            className="expand-button"
            onClick={() => toggleExpanded(interview.id)}
            aria-expanded={expanded}
            aria-label={
              expanded
                ? 'Collapse interview'
                : 'Expand interview'
            }
          >
            {expanded
              ? <ChevronUp size={19} />
              : <ChevronDown size={19} />}
          </button>

        </div>

        {/* EXPANDED INTERVIEW DETAILS */}

        {expanded && (
          <div className="interview-expanded">

            <div className="interview-meta">

              <span>
                <CalendarDays size={15} />
                {formatDate(interview.scheduled_at)}
              </span>

              <span>
                <Clock size={15} />
                {formatTime(interview.scheduled_at)}
              </span>

              {meetingLink && (
                <a
                  href={meetingLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="interview-meeting-link"
                >
                  <Video size={15} />
                  Meeting link
                  <ArrowUpRight size={13} />
                </a>
              )}

            </div>

            {/* PREPARATION */}

            <div className="interview-notes-grid">

              <section className="interview-note-panel">

                <div className="interview-note-heading">
                  <ClipboardList size={17} />
                  <h3>Before the interview.</h3>
                </div>

                <span className="interview-note-label">
                  Preparation notes
                </span>

                <p>
                  {interview.preparation_notes ||
                    'No preparation notes yet.'}
                </p>

              </section>

              {/* REFLECTION */}

              <section className="interview-note-panel">

                <div className="interview-note-heading">
                  <NotebookPen size={17} />
                  <h3>After the interview.</h3>
                </div>

                <span className="interview-note-label">
                  Interview reflection
                </span>

                <p>
                  {interview.reflection_notes ||
                    'No reflection recorded yet.'}
                </p>

                <span className="interview-note-label">
                  Next steps
                </span>

                <p>
                  {interview.next_steps ||
                    'No next steps recorded yet.'}
                </p>

              </section>

            </div>

            {/* INTERVIEW ACTIONS */}

            <div className="interview-actions">

              {interview.status === 'Upcoming' && (
                <button
                  className="primary-button"
                  onClick={() => completeInterview(interview)}
                  disabled={busyId !== null}
                >
                  <CheckCircle2 size={16} />
                  Mark completed
                </button>
              )}

              <button
                className="secondary-button"
                onClick={() => openEditForm(interview)}
                disabled={busyId !== null}
              >
                <Pencil size={15} />

                {interview.status === 'Completed'
                  ? 'Edit reflection'
                  : 'Edit interview'}
              </button>

              <button
                className="icon-button delete-button"
                onClick={() => deleteInterview(interview)}
                disabled={busyId !== null}
                aria-label="Delete interview"
              >
                <Trash2 size={17} />
              </button>

            </div>

          </div>
        )}

      </article>
    )
  }

  return (
    <div className="interviews-page">

      {/* PAGE HEADER */}

      <section className="page-heading">

        <div>
          <p className="eyebrow">
            THE CAREER EDIT — INTERVIEWS
          </p>

          <h1>Make an impression.</h1>

          <p className="subtitle">
            Prepare, show up and reflect.
          </p>
        </div>

        <button
          className="primary-button"
          onClick={openAddForm}
          disabled={!applications.length || loading}
        >
          <Plus size={18} />
          Schedule interview
        </button>

      </section>

      {/* SUMMARY CARDS */}

      <section className="stats-section">

        <div className="stats-grid">

          {stats.map(stat => {
            const Icon = stat.icon

            return (
              <div
                className={`stat-card ${stat.color}`}
                key={stat.label}
              >
                <div className="stat-top">
                  <span>{stat.label}</span>
                  <Icon size={18} />
                </div>

                <h2>{stat.value}</h2>
              </div>
            )
          })}

        </div>

      </section>

      {/* FEEDBACK */}

      {error && (
        <p className="error-message">{error}</p>
      )}

      {success && (
        <p className="success-message">{success}</p>
      )}

      {!applications.length && (
        <div className="interview-empty">
          Add an application before scheduling an interview.
        </div>
      )}

      {loading ? (
        <p className="loading-message">
          Loading interviews...
        </p>
      ) : (
        <>

          {/* UPCOMING INTERVIEWS */}

          <section className="interview-section">

            <div className="section-heading">
              <h2>Coming up.</h2>

              <span>
                {upcoming.length} upcoming
              </span>
            </div>

            {upcoming.length > 0 ? (
              <div className="interview-list">
                {upcoming.map(renderInterview)}
              </div>
            ) : (
              <div className="interview-empty">
                <CalendarDays size={26} />

                <h3>No upcoming interviews.</h3>

                <p>
                  Your next conversation starts here.
                </p>
              </div>
            )}

          </section>

          {/* PAST INTERVIEWS */}

          <section className="interview-section">

            <div className="section-heading">
              <h2>Interview history.</h2>

              <span>
                {past.length} interviews
              </span>
            </div>

            {past.length > 0 ? (
              <div className="interview-list">
                {past.map(renderInterview)}
              </div>
            ) : (
              <div className="interview-empty">
                <NotebookPen size={26} />

                <h3>No interview history yet.</h3>

                <p>
                  Keep track of what you learn along the way.
                </p>
              </div>
            )}

          </section>

        </>
      )}

      {/* ADD AND EDIT MODAL */}

      {showForm && (
        <InterviewForm
          interview={editingInterview}
          applications={applications}
          onSave={saveInterview}
          onClose={() => {
            setShowForm(false)
            setEditingInterview(null)
          }}
        />
      )}

    </div>
  )
}

export default Interviews
