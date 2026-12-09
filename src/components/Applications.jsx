
import { useState, useRef } from 'react'

import {
  Plus,
  Search,
  Pencil,
  Trash2,
  ExternalLink,
  BriefcaseBusiness,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  List
} from 'lucide-react'

import { supabase } from '../lib/supabase'
import ApplicationForm from './ApplicationForm.jsx'
import SavedAnalysis from './SavedAnalysis'

const statuses = [
  'Saved',
  'Applied',
  'Assessment',
  'Interview',
  'Offer',
  'Rejected',
  'Withdrawn'
]

const colors = [
  'lilac',
  'butter',
  'papaya',
  'pistachio'
]

const PAGE_SIZE = 20

export default function Applications({
  applications,
  setApplications,
  readOnly = false
}) {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [sortBy, setSortBy] = useState('newest')
  const [currentPage, setCurrentPage] = useState(1)
  const [view, setView] = useState('list')
  const [expandedId, setExpandedId] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [editingApplication, setEditingApplication] = useState(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [deletingId, setDeletingId] = useState(null)
  const [updatingId, setUpdatingId] = useState(null)

  const updatingRef = useRef(false)

  /* STATUS COUNTERS */

  const statusCounts = {
    All: applications.length
  }

  statuses.forEach(status => {
    statusCounts[status] = applications.filter(
      app => app.status === status
    ).length
  })

  /* SEARCH AND FILTER */

  const filteredApplications = applications.filter(app => {
    const searchText = search.toLowerCase().trim()

    const matchesSearch = [
      app.company,
      app.position,
      app.location,
      ...(app.skills || [])
    ].some(value =>
      (value || '').toLowerCase().includes(searchText)
    )

    const matchesStatus =
      statusFilter === 'All' ||
      app.status === statusFilter

    return matchesSearch && matchesStatus
  })

  /* SORT APPLICATIONS */

  const sortedApplications = [...filteredApplications].sort(
    (a, b) => {
      switch (sortBy) {
        case 'oldest':
          return new Date(a.created_at) -
            new Date(b.created_at)

        case 'company':
          return a.company.localeCompare(b.company)

        case 'deadline':
          return (a.deadline || '9999-12-31')
            .localeCompare(b.deadline || '9999-12-31')

        case 'recently-applied':
          return (b.applied_date || '')
            .localeCompare(a.applied_date || '')

        default:
          return new Date(b.created_at) -
            new Date(a.created_at)
      }
    }
  )

  /* PAGINATION */

  const totalPages = Math.max(
    1,
    Math.ceil(sortedApplications.length / PAGE_SIZE)
  )

  const page = Math.min(currentPage, totalPages)

  const startIndex = (page - 1) * PAGE_SIZE

  const visibleApplications = sortedApplications.slice(
    startIndex,
    startIndex + PAGE_SIZE
  )

  /* FILTER HANDLERS */

  function changeFilter(status) {
    setStatusFilter(status)
    setCurrentPage(1)
    setExpandedId(null)
  }

  function changeSearch(value) {
    setSearch(value)
    setCurrentPage(1)
    setExpandedId(null)
  }

  function changeSort(value) {
    setSortBy(value)
    setCurrentPage(1)
    setExpandedId(null)
  }

  function clearFilters() {
    setSearch('')
    setStatusFilter('All')
    setSortBy('newest')
    setCurrentPage(1)
    setExpandedId(null)
  }

  function changePage(nextPage) {
    setCurrentPage(nextPage)
    setExpandedId(null)
  }

  function toggleExpanded(id) {
    setExpandedId(previous =>
      previous === id ? null : id
    )
  }

  /* FORM HANDLERS */

  function openAddForm() {
    setEditingApplication(null)
    setError('')
    setSuccess('')
    setShowForm(true)
  }

  function openEditForm(application) {
    setEditingApplication(application)
    setError('')
    setSuccess('')
    setShowForm(true)
  }

  function closeForm() {
    setShowForm(false)
    setEditingApplication(null)
  }

  /* CREATE AND UPDATE APPLICATION */

  async function saveApplication(applicationData) {
    if (readOnly) return

    setError('')
    setSuccess('')

    if (editingApplication) {
      const { data, error } = await supabase
        .from('applications')
        .update(applicationData)
        .eq('id', editingApplication.id)
        .select()
        .single()

      if (error) throw error

      setApplications(previous =>
        previous.map(app =>
          app.id === data.id ? data : app
        )
      )

      setSuccess('Application updated successfully!')
    } else {
      const { data, error } = await supabase
        .from('applications')
        .insert(applicationData)
        .select()
        .single()

      if (error) throw error

      setApplications(previous => [
        data,
        ...previous
      ])

      clearFilters()

      setSuccess('New opportunity added!')
    }
  }

  /* QUICK STATUS UPDATE */

  async function updateStatus(application, newStatus) {
    if (
      readOnly ||
      application.status === newStatus ||
      updatingRef.current ||
      !statuses.includes(newStatus)
    ) {
      return
    }

    updatingRef.current = true

    setUpdatingId(application.id)
    setError('')
    setSuccess('')

    try {
      const { data, error } = await supabase
        .from('applications')
        .update({
          status: newStatus
        })
        .eq('id', application.id)
        .select()
        .single()

      if (error) throw error

      setApplications(previous =>
        previous.map(app =>
          app.id === data.id ? data : app
        )
      )

      setSuccess(
        `${application.company} moved to ${newStatus}.`
      )
    } catch (err) {
      setError(
        err.message || 'Unable to update status.'
      )
    } finally {
      updatingRef.current = false
      setUpdatingId(null)
    }
  }

  /* DELETE APPLICATION */

  async function deleteApplication(application) {
    if (readOnly) return

    const confirmed = window.confirm(
      `Delete your application for ${application.company}? Associated interviews and contacts will also be deleted.`
    )

    if (!confirmed) return

    setError('')
    setSuccess('')
    setDeletingId(application.id)

    try {
      const { data, error } = await supabase
        .from('applications')
        .delete()
        .eq('id', application.id)
        .select('id')
        .single()

      if (error) throw error

      setApplications(previous =>
        previous.filter(app => app.id !== data.id)
      )

      if (expandedId === application.id) {
        setExpandedId(null)
      }

      setSuccess('Application deleted.')
    } catch (err) {
      setError(
        err.message || 'Unable to delete application.'
      )
    } finally {
      setDeletingId(null)
    }
  }

  /* HELPER FUNCTIONS */

  function safeJobUrl(value) {
    try {
      const url = new URL(value)

      if (['http:', 'https:'].includes(url.protocol)) {
        return url.href
      }
    } catch {
      return null
    }

    return null
  }

  function formatDate(date) {
    if (!date) return 'Not specified'

    return new Date(date + 'T00:00:00')
      .toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      })
  }

  /* EDITABLE STATUS BADGE */

  function renderStatus(app) {
    if (readOnly) {
      return (
        <span className={`status-badge status-${app.status.toLowerCase()}`}>
          {app.status}
        </span>
      )
    }

    return (
      <select
        className={`quick-status status-${app.status.toLowerCase()}`}
        value={app.status}
        disabled={
          updatingId !== null ||
          deletingId !== null ||
          showForm
        }
        onChange={event =>
          updateStatus(app, event.target.value)
        }
        aria-label={`Change status for ${app.company}`}
      >
        {statuses.map(status => (
          <option
            key={status}
            value={status}
          >
            {status}
          </option>
        ))}
      </select>
    )
  }

  /* APPLICATION ACTIONS */

  function renderActions(app) {
    if (readOnly) return null

    return (
      <div className="compact-actions">

        <button
          className="secondary-button"
          onClick={() => openEditForm(app)}
          disabled={updatingId !== null || deletingId !== null}
        >
          <Pencil size={14} />
          Edit application
        </button>

        {safeJobUrl(app.job_url) && (
          <a
            className="secondary-button"
            href={safeJobUrl(app.job_url)}
            target="_blank"
            rel="noopener noreferrer"
          >
            <ExternalLink size={14} />
            Job posting
          </a>
        )}

        <button
          className="icon-button delete-button"
          onClick={() => deleteApplication(app)}
          disabled={deletingId !== null || updatingId !== null}
          aria-label={`Delete ${app.company} application`}
        >
          <Trash2 size={16} />
        </button>

      </div>
    )
  }

  /* EXPANDED APPLICATION DETAILS */

  function renderDetails(app) {
    return (
      <div className="expanded-details">

        <div className="detail-grid">

          <div className="detail-item">
            <span>Location</span>
            <strong>
              {app.location || 'Not specified'}
            </strong>
          </div>

          <div className="detail-item">
            <span>Employment type</span>
            <strong>
              {app.employment_type || 'Not specified'}
            </strong>
          </div>

          <div className="detail-item">
            <span>Work arrangement</span>
            <strong>
              {app.work_mode || 'Not specified'}
            </strong>
          </div>

          <div className="detail-item">
            <span>Compensation</span>
            <strong>
              {app.salary || 'Not specified'}
            </strong>
          </div>

          <div className="detail-item">
            <span>Application deadline</span>
            <strong>
              {formatDate(app.deadline)}
            </strong>
          </div>

          <div className="detail-item">
            <span>Date applied</span>
            <strong>
              {formatDate(app.applied_date)}
            </strong>
          </div>

          <div className="detail-item">
            <span>Work authorization</span>
            <strong>
              {app.eligibility || 'Unknown'}
            </strong>
          </div>

        </div>

        {!!app.skills?.length && (
          <div className="detail-section">
            <h3>Required skills</h3>

            <div className="card-skills">
              {app.skills.map((skill, index) => (
                <span key={`${skill}-${index}`}>
                  {skill}
                </span>
              ))}
            </div>
          </div>
        )}

        {app.notes && (
          <div className="detail-section">
            <h3>Personal notes</h3>
            <p>{app.notes}</p>
          </div>
        )}

        {app.job_description && (
          <details className="job-description-details">
            <summary>View job description</summary>
            <p>{app.job_description}</p>
          </details>
        )}

        <SavedAnalysis analysis={app.ai_analysis} />

        {renderActions(app)}

      </div>
    )
  }

  return (
    <section className="applications-page">

      {/* PAGE HEADER */}

      <div className="page-heading">

        <div>
          <h1>Applications</h1>
        </div>

        {!readOnly && (
          <button
            className="primary-button"
            onClick={openAddForm}
            disabled={updatingId !== null || deletingId !== null}
          >
            <Plus size={18} />
            Add application
          </button>
        )}

      </div>

      {/* CLICKABLE STATUS COUNTERS */}

      <div className="status-filters">

        {['All', ...statuses].map(status => (
          <button
            key={status}
            className={`status-filter-chip ${
              statusFilter === status ? 'selected' : ''
            }`}
            onClick={() => changeFilter(status)}
            aria-pressed={statusFilter === status}
          >
            <span>{status}</span>

            <strong>
              {statusCounts[status]}
            </strong>
          </button>
        ))}

      </div>

      {/* SEARCH AND SORT */}

      <div className="applications-toolbar">

        <div className="search-box">
          <Search size={18} />

          <input
            type="search"
            placeholder="Search company, position or skill..."
            value={search}
            onChange={event =>
              changeSearch(event.target.value)
            }
            aria-label="Search applications"
          />
        </div>

        <select
          className="filter-select"
          value={sortBy}
          onChange={event =>
            changeSort(event.target.value)
          }
          aria-label="Sort applications"
        >
          <option value="newest">
            Newest first
          </option>

          <option value="oldest">
            Oldest first
          </option>

          <option value="company">
            Company A–Z
          </option>

          <option value="deadline">
            Upcoming deadlines
          </option>

          <option value="recently-applied">
            Recently applied
          </option>
        </select>

        <div className="view-toggle">

          <button
            className={view === 'list' ? 'selected' : ''}
            onClick={() => setView('list')}
            aria-label="List view"
            aria-pressed={view === 'list'}
            title="List view"
          >
            <List size={18} />
          </button>

          <button
            className={view === 'cards' ? 'selected' : ''}
            onClick={() => setView('cards')}
            aria-label="Card view"
            aria-pressed={view === 'cards'}
            title="Card view"
          >
            <LayoutGrid size={17} />
          </button>

        </div>

      </div>

      {/* RESULTS COUNT */}

      <div className="results-heading">

        <p>
          {sortedApplications.length > 0
            ? `Showing ${startIndex + 1}–${Math.min(
                startIndex + PAGE_SIZE,
                sortedApplications.length
              )} of ${sortedApplications.length} opportunities`
            : 'Showing 0 opportunities'}
        </p>

        {(search ||
          statusFilter !== 'All' ||
          sortBy !== 'newest') && (
          <button
            className="text-button"
            onClick={clearFilters}
          >
            Clear filters
          </button>
        )}

      </div>

      {/* FEEDBACK MESSAGES */}

      {error && (
        <p className="error-message" role="alert">
          {error}
        </p>
      )}

      {success && (
        <p className="success-message" role="status">
          {success}
        </p>
      )}

      {updatingId && (
        <p className="status-saving" role="status">
          Saving status...
        </p>
      )}

      {/* COMPACT LIST VIEW */}

      {view === 'list' && visibleApplications.length > 0 && (
        <div className="compact-list">

          <div className="compact-list-header">
            <span>Company / Position</span>
            <span>Location</span>
            <span>Status</span>
            <span></span>
          </div>

          {visibleApplications.map((app, index) => (
            <article
              className={`compact-application ${
                expandedId === app.id ? 'expanded' : ''
              }`}
              key={app.id}
            >

              <div className="compact-row compact-row-editable">

                <button
                  className="compact-company-button"
                  onClick={() => toggleExpanded(app.id)}
                  aria-expanded={expandedId === app.id}
                >
                  <div className="compact-company">

                    <div
                      className={`company-avatar ${
                        colors[index % colors.length]
                      }`}
                    >
                      {app.company.charAt(0).toUpperCase()}
                    </div>

                    <div className="compact-company-info">
                      <strong>{app.company}</strong>
                      <span>{app.position}</span>
                    </div>

                  </div>
                </button>

                <span className="compact-location">
                  {app.location || 'Not specified'}
                </span>

                <div className="compact-status">
                  {renderStatus(app)}
                </div>

                <button
                  className="expand-icon expand-button"
                  onClick={() => toggleExpanded(app.id)}
                  aria-expanded={expandedId === app.id}
                  aria-label={`Toggle details for ${app.company}`}
                >
                  {expandedId === app.id
                    ? <ChevronUp size={17} />
                    : <ChevronDown size={17} />}
                </button>

              </div>

              {expandedId === app.id &&
                renderDetails(app)}

            </article>
          ))}

        </div>
      )}

      {/* ALTERNATIVE CARD VIEW */}

      {view === 'cards' && (
        <div className="applications-grid">

          {visibleApplications.map((app, index) => (
            <article
              className="application-card"
              key={app.id}
            >

              <div className="application-card-header">

                <div
                  className={`company-avatar ${
                    colors[index % colors.length]
                  }`}
                >
                  {app.company.charAt(0).toUpperCase()}
                </div>

                {renderStatus(app)}

              </div>

              <div className="application-card-title">
                <p>{app.company}</p>
                <h2>{app.position}</h2>
              </div>

              <p className="application-card-location">
                {app.location || 'Location not specified'}
              </p>

              <div className="application-tags">

                {app.employment_type && (
                  <span>{app.employment_type}</span>
                )}

                {app.work_mode && (
                  <span>{app.work_mode}</span>
                )}

              </div>

              <div className="card-skills">
                {(app.skills || []).slice(0, 4).map(
                  (skill, index) => (
                    <span key={`${skill}-${index}`}>
                      {skill}
                    </span>
                  )
                )}
              </div>

              <div className="application-eligibility">
                <span>Work authorization</span>
                <strong>
                  {app.eligibility || 'Unknown'}
                </strong>
              </div>

              <button
                className="secondary-button"
                onClick={() => toggleExpanded(app.id)}
                aria-expanded={expandedId === app.id}
              >
                {expandedId === app.id
                  ? 'Hide details'
                  : 'View details'}

                {expandedId === app.id
                  ? <ChevronUp size={15} />
                  : <ChevronDown size={15} />}
              </button>

              {expandedId === app.id &&
                renderDetails(app)}

            </article>
          ))}

        </div>
      )}

      {/* EMPTY STATE */}

      {sortedApplications.length === 0 && (
        <div className="empty-state">

          <BriefcaseBusiness size={38} />

          <h2>
            {applications.length
              ? 'No matches found.'
              : 'No applications yet.'}
          </h2>

          <p>
            {applications.length
              ? 'Try changing your search or filters.'
              : 'Add your first internship opportunity.'}
          </p>

          {applications.length > 0 ? (
            <button
              className="secondary-button"
              onClick={clearFilters}
            >
              Clear filters
            </button>
          ) : !readOnly ? (
            <button
              className="primary-button"
              onClick={openAddForm}
            >
              <Plus size={17} />
              Add application
            </button>
          ) : null}

        </div>
      )}

      {/* PAGINATION */}

      {sortedApplications.length > PAGE_SIZE && (
        <div className="applications-pagination">

          <button
            className="pagination-button"
            disabled={page === 1}
            onClick={() => changePage(page - 1)}
          >
            <ChevronLeft size={16} />
            Previous
          </button>

          <span>
            Page {page} of {totalPages}
          </span>

          <button
            className="pagination-button"
            disabled={page === totalPages}
            onClick={() => changePage(page + 1)}
          >
            Next
            <ChevronRight size={16} />
          </button>

        </div>
      )}

      {/* APPLICATION FORM */}

      {showForm && (
        <ApplicationForm
          application={editingApplication}
          onSave={saveApplication}
          onClose={closeForm}
        />
      )}

    </section>
  )
}
