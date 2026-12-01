
import { useEffect, useState } from 'react'

import {
  Users,
  Plus,
  Search,
  Building2,
  CalendarDays,
  Mail,
  ExternalLink,
  Pencil,
  Trash2,
  ChevronDown,
  ChevronUp,
  ArrowUpRight,
  NotebookPen,
  CheckCircle2,
  X
} from 'lucide-react'

import { supabase } from '../lib/supabase'

const colors = ['lilac', 'butter', 'pistachio', 'papaya']

// DATE HELPERS

function getToday() {
  const now = new Date()

  return [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0')
  ].join('-')
}

function formatDate(value) {
  if (!value) return 'Not scheduled'

  return new Date(value + 'T00:00:00')
    .toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    })
}

function getInitials(name) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(word => word.charAt(0).toUpperCase())
    .join('')
}

function safeLink(value) {
  try {
    const url = new URL(value)

    return ['http:', 'https:'].includes(url.protocol)
      ? url.href
      : null
  } catch {
    return null
  }
}

// CONTACT FORM

function ContactForm({
  contact,
  applications,
  onSave,
  onClose
}) {
  const [form, setForm] = useState({
    application_id: contact?.application_id || '',
    name: contact?.name || '',
    job_title: contact?.job_title || '',
    email: contact?.email || '',
    linkedin_url: contact?.linkedin_url || '',
    last_contact: contact?.last_contact || '',
    follow_up_date: contact?.follow_up_date || '',
    notes: contact?.notes || ''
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

    if (!form.name.trim() || !form.application_id) {
      setError('Please enter a name and select an application.')
      return
    }

    if (
      form.linkedin_url.trim() &&
      !safeLink(form.linkedin_url.trim())
    ) {
      setError('Please enter a valid LinkedIn URL.')
      return
    }

    setSaving(true)

    try {
      const contactData = {
        application_id: form.application_id,
        name: form.name.trim(),
        job_title: form.job_title.trim(),
        email: form.email.trim(),
        linkedin_url: form.linkedin_url.trim(),
        last_contact: form.last_contact || null,
        follow_up_date: form.follow_up_date || null,
        notes: form.notes.trim()
      }

      await onSave(contactData)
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
        className="application-modal contact-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="contact-form-title"
      >

        <div className="modal-header">

          <div>
            <p className="eyebrow">
              MAKE A CONNECTION
            </p>

            <h2 id="contact-form-title">
              {contact
                ? 'Edit contact.'
                : 'Add a contact.'}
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

          {/* CONTACT INFORMATION */}

          <h3 className="form-section-title">
            01 — Contact information
          </h3>

          <div className="form-grid">

            <label>
              Full name *

              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Jane Smith"
                required
              />
            </label>

            <label>
              Job title

              <input
                name="job_title"
                value={form.job_title}
                onChange={handleChange}
                placeholder="University Recruiter"
              />
            </label>

            <label className="full-width">
              Linked application *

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
              Email

              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="name@company.com"
              />
            </label>

            <label>
              LinkedIn

              <input
                type="url"
                name="linkedin_url"
                value={form.linkedin_url}
                onChange={handleChange}
                placeholder="https://linkedin.com/in/..."
              />
            </label>

          </div>

          {/* FOLLOW-UP INFORMATION */}

          <h3 className="form-section-title">
            02 — Stay connected
          </h3>

          <div className="form-grid">

            <label>
              Last contact

              <input
                type="date"
                name="last_contact"
                value={form.last_contact}
                onChange={handleChange}
              />
            </label>

            <label>
              Next follow-up

              <input
                type="date"
                name="follow_up_date"
                value={form.follow_up_date}
                onChange={handleChange}
              />
            </label>

          </div>

          {/* CONVERSATION NOTES */}

          <h3 className="form-section-title">
            03 — Remember the conversation
          </h3>

          <div className="form-grid">

            <label className="full-width">
              Notes

              <textarea
                name="notes"
                value={form.notes}
                onChange={handleChange}
                rows={6}
                placeholder="Where did you meet? What did you discuss? Advice, referrals, next steps..."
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
              {saving ? 'Saving...' : 'Save contact'}
            </button>

          </div>

        </form>

      </div>

    </div>
  )
}

// MAIN NETWORKING COMPONENT

function Networking({ applications = [] }) {
  const [contacts, setContacts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All contacts')
  const [sortBy, setSortBy] = useState('follow-up')

  const [showForm, setShowForm] = useState(false)
  const [editingContact, setEditingContact] = useState(null)
  const [expandedId, setExpandedId] = useState(null)
  const [busyId, setBusyId] = useState(null)

  const today = getToday()

  // FETCH CONTACTS

  useEffect(() => {
    async function fetchContacts() {
      const { data, error } = await supabase
        .from('contacts')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) {
        setError(error.message)
      } else {
        setContacts(data || [])
      }

      setLoading(false)
    }

    fetchContacts()
  }, [])

  // FIND LINKED APPLICATION

  function getApplication(applicationId) {
    return applications.find(
      app => app.id === applicationId
    )
  }

  // FOLLOW-UP STATUS

  function isDue(contact) {
    return Boolean(
      contact.follow_up_date &&
      contact.follow_up_date <= today
    )
  }

  function isUpcoming(contact) {
    return Boolean(
      contact.follow_up_date &&
      contact.follow_up_date > today
    )
  }

  // STATISTICS

  const dueCount = contacts.filter(isDue).length

  const upcomingCount = contacts.filter(isUpcoming).length

  const companyCount = new Set(
    contacts
      .map(contact =>
        getApplication(contact.application_id)
          ?.company.trim().toLowerCase()
      )
      .filter(Boolean)
  ).size

  const stats = [
    {
      label: 'Total contacts',
      value: contacts.length,
      color: 'lilac',
      icon: Users
    },
    {
      label: 'Follow-ups due',
      value: dueCount,
      color: 'butter',
      icon: CalendarDays
    },
    {
      label: 'Companies',
      value: companyCount,
      color: 'pistachio',
      icon: Building2
    }
  ]

  // SEARCH AND FILTER

  const searchTerm = search.trim().toLowerCase()

  const filteredContacts = contacts.filter(contact => {
    const application = getApplication(
      contact.application_id
    )

    const searchableText = [
      contact.name,
      contact.job_title,
      contact.email,
      application?.company,
      application?.position,
      contact.notes
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase()

    const matchesSearch =
      searchableText.includes(searchTerm)

    const matchesFilter =
      filter === 'All contacts' ||
      (filter === 'Follow-up due' && isDue(contact)) ||
      (filter === 'Upcoming follow-ups' &&
        isUpcoming(contact))

    return matchesSearch && matchesFilter
  })

  // SORT CONTACTS

  const sortedContacts = [...filteredContacts]
    .sort((a, b) => {

      if (sortBy === 'name') {
        return a.name.localeCompare(b.name)
      }

      if (sortBy === 'newest') {
        return new Date(b.created_at) -
          new Date(a.created_at)
      }

      if (sortBy === 'company') {
        const companyA =
          getApplication(a.application_id)?.company || ''

        const companyB =
          getApplication(b.application_id)?.company || ''

        return companyA.localeCompare(companyB)
      }

      if (!a.follow_up_date && !b.follow_up_date) {
        return a.name.localeCompare(b.name)
      }

      if (!a.follow_up_date) return 1
      if (!b.follow_up_date) return -1

      return a.follow_up_date.localeCompare(
        b.follow_up_date
      )
    })

  // OPEN FORMS

  function openAddForm() {
    setEditingContact(null)
    setError('')
    setSuccess('')
    setShowForm(true)
  }

  function openEditForm(contact) {
    setEditingContact(contact)
    setError('')
    setSuccess('')
    setShowForm(true)
  }

  // SAVE CONTACT

  async function saveContact(contactData) {

    if (editingContact) {

      const { data, error } = await supabase
        .from('contacts')
        .update(contactData)
        .eq('id', editingContact.id)
        .select()
        .single()

      if (error) throw error

      setContacts(previous =>
        previous.map(contact =>
          contact.id === data.id ? data : contact
        )
      )

      setSuccess('Contact updated.')

    } else {

      const { data, error } = await supabase
        .from('contacts')
        .insert(contactData)
        .select()
        .single()

      if (error) throw error

      setContacts(previous => [data, ...previous])

      setSearch('')
      setFilter('All contacts')
      setSuccess('Contact added.')
    }
  }

  // COMPLETE FOLLOW-UP

  async function completeFollowUp(contact) {
    if (busyId) return

    const confirmed = window.confirm(
      'Mark this follow-up as completed?'
    )

    if (!confirmed) return

    setBusyId(contact.id)
    setError('')
    setSuccess('')

    try {
      const { data, error } = await supabase
        .from('contacts')
        .update({
          last_contact: getToday(),
          follow_up_date: null
        })
        .eq('id', contact.id)
        .select()
        .single()

      if (error) throw error

      setContacts(previous =>
        previous.map(item =>
          item.id === data.id ? data : item
        )
      )

      setSuccess(
        'Follow-up completed. Add conversation notes or schedule your next follow-up.'
      )

      setFilter('All contacts')
      setEditingContact(data)
      setShowForm(true)

    } catch (error) {
      setError(error.message)
    } finally {
      setBusyId(null)
    }
  }

  // DELETE CONTACT

  async function deleteContact(contact) {
    if (busyId) return

    const confirmed = window.confirm(
      `Delete ${contact.name} and their conversation notes?`
    )

    if (!confirmed) return

    setBusyId(contact.id)
    setError('')
    setSuccess('')

    try {
      const { error } = await supabase
        .from('contacts')
        .delete()
        .eq('id', contact.id)
        .select('id')
        .single()

      if (error) throw error

      setContacts(previous =>
        previous.filter(item =>
          item.id !== contact.id
        )
      )

      setSuccess('Contact deleted.')

    } catch (error) {
      setError(error.message)
    } finally {
      setBusyId(null)
    }
  }

  // EXPAND CONTACT

  function toggleExpanded(id) {
    setExpandedId(previous =>
      previous === id ? null : id
    )
  }

  // CONTACT ROW

  function renderContact(contact, index) {
    const application = getApplication(
      contact.application_id
    )

    const expanded = expandedId === contact.id

    const linkedinLink = safeLink(
      contact.linkedin_url
    )

    const due = isDue(contact)

    const overdue =
      contact.follow_up_date &&
      contact.follow_up_date < today

    return (
      <article
        className="contact-card"
        key={contact.id}
      >

        {/* CONTACT SUMMARY */}

        <div className="contact-card-header">

          <div
            className={`contact-avatar ${
              colors[index % colors.length]
            }`}
          >
            {getInitials(contact.name)}
          </div>

          <button
            className="contact-name-button"
            onClick={() => toggleExpanded(contact.id)}
            aria-expanded={expanded}
          >
            <h3>{contact.name}</h3>

            <p>
              {[
                contact.job_title,
                application?.company
              ]
                .filter(Boolean)
                .join(' · ') || 'Contact'}
            </p>
          </button>

          <div className="contact-company">

            <Building2 size={15} />

            <span>
              {application?.company || 'Unknown company'}
            </span>

          </div>

          <div className="contact-follow-up">

            <span className="contact-small-label">
              Follow up
            </span>

            <strong>
              {formatDate(contact.follow_up_date)}
            </strong>

          </div>

          <span
            className={`contact-status ${
              due
                ? 'contact-status-due'
                : contact.follow_up_date
                  ? 'contact-status-upcoming'
                  : 'contact-status-none'
            }`}
          >
            {overdue
              ? 'Overdue'
              : due
                ? 'Due today'
                : contact.follow_up_date
                  ? 'Scheduled'
                  : 'No follow-up'}
          </span>

          <button
            className="expand-button"
            onClick={() => toggleExpanded(contact.id)}
            aria-expanded={expanded}
            aria-label={
              expanded
                ? 'Collapse contact'
                : 'Expand contact'
            }
          >
            {expanded
              ? <ChevronUp size={19} />
              : <ChevronDown size={19} />}
          </button>

        </div>

        {/* EXPANDED DETAILS */}

        {expanded && (
          <div className="contact-expanded">

            <div className="contact-details-grid">

              <div className="contact-detail">

                <span className="contact-small-label">
                  Linked opportunity
                </span>

                <strong>
                  {application?.position ||
                    'Position unavailable'}
                </strong>

                <p>{application?.company}</p>

              </div>

              <div className="contact-detail">

                <span className="contact-small-label">
                  Last contacted
                </span>

                <strong>
                  {contact.last_contact
                    ? formatDate(contact.last_contact)
                    : 'Not recorded'}
                </strong>

              </div>

              <div className="contact-detail">

                <span className="contact-small-label">
                  Next follow-up
                </span>

                <strong>
                  {formatDate(contact.follow_up_date)}
                </strong>

              </div>

            </div>

            {/* CONTACT LINKS */}

            <div className="contact-links">

              {contact.email && (
                <a
                  href={`mailto:${encodeURIComponent(contact.email)}`}
                  className="contact-link"
                >
                  <Mail size={16} />
                  {contact.email}
                </a>
              )}

              {linkedinLink && (
                <a
                  href={linkedinLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="contact-link"
                >
                  <ExternalLink size={16} />
                  LinkedIn
                  <ArrowUpRight size={13} />
                </a>
              )}

              {!contact.email && !linkedinLink && (
                <p className="contact-muted">
                  No contact links recorded.
                </p>
              )}

            </div>

            {/* CONVERSATION NOTES */}

            <section className="contact-notes">

              <div className="contact-notes-heading">
                <NotebookPen size={17} />
                <h3>Conversation notes.</h3>
              </div>

              <p>
                {contact.notes ||
                  'No conversation notes yet.'}
              </p>

            </section>

            {/* CONTACT ACTIONS */}

            <div className="contact-actions">

              {contact.follow_up_date && (
                <button
                  className="primary-button"
                  onClick={() =>
                    completeFollowUp(contact)
                  }
                  disabled={busyId !== null}
                >
                  <CheckCircle2 size={16} />
                  Complete follow-up
                </button>
              )}

              <button
                className="secondary-button"
                onClick={() => openEditForm(contact)}
                disabled={busyId !== null}
              >
                <Pencil size={15} />
                Edit contact
              </button>

              <button
                className="icon-button delete-button"
                onClick={() => deleteContact(contact)}
                disabled={busyId !== null}
                aria-label="Delete contact"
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
    <div className="networking-page">

      {/* PAGE HEADER */}

      <section className="page-heading">

        <div>
          <p className="eyebrow">
            THE CAREER EDIT — NETWORKING
          </p>

          <h1>It's who you meet.</h1>

          <p className="subtitle">
            Build connections beyond the application.
          </p>
        </div>

        <button
          className="primary-button"
          onClick={openAddForm}
          disabled={!applications.length || loading}
        >
          <Plus size={18} />
          Add contact
        </button>

      </section>

      {/* STATISTICS */}

      <section className="stats-section">

        <div className="networking-stats-grid">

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

      {/* SEARCH AND SORT */}

      <div className="networking-toolbar">

        <div className="search-box">

          <Search size={18} />

          <input
            type="search"
            placeholder="Search contacts, companies, notes..."
            aria-label="Search contacts"
            value={search}
            onChange={event => {
              setSearch(event.target.value)
              setExpandedId(null)
            }}
          />

        </div>

        <select
          className="filter-select"
          value={sortBy}
          aria-label="Sort contacts"
          onChange={event => {
            setSortBy(event.target.value)
            setExpandedId(null)
          }}
        >
          <option value="follow-up">
            Next follow-up
          </option>

          <option value="newest">
            Recently added
          </option>

          <option value="name">
            Name A–Z
          </option>

          <option value="company">
            Company A–Z
          </option>
        </select>

      </div>

      {/* FOLLOW-UP FILTERS */}

      <div className="status-filters">

        {[
          {
            name: 'All contacts',
            count: contacts.length
          },
          {
            name: 'Follow-up due',
            count: dueCount
          },
          {
            name: 'Upcoming follow-ups',
            count: upcomingCount
          }
        ].map(item => (

          <button
            key={item.name}
            className={`status-filter-chip ${
              filter === item.name ? 'selected' : ''
            }`}
            onClick={() => {
              setFilter(item.name)
              setExpandedId(null)
            }}
          >
            {item.name}

            <span>{item.count}</span>
          </button>

        ))}

      </div>

      {/* FEEDBACK */}

      {error && (
        <p className="error-message">{error}</p>
      )}

      {success && (
        <p className="success-message">{success}</p>
      )}

      {!applications.length && (
        <div className="networking-empty">
          Add an application before creating a contact.
        </div>
      )}

      {/* CONTACT LIST */}

      <section className="networking-section">

        <div className="section-heading">

          <h2>Your connections.</h2>

          <span>
            {sortedContacts.length}
            {' '}
            {sortedContacts.length === 1
              ? 'contact'
              : 'contacts'}
          </span>

        </div>

        {loading ? (

          <p className="loading-message">
            Loading contacts...
          </p>

        ) : sortedContacts.length > 0 ? (

          <div className="contact-list">

            {sortedContacts.map(renderContact)}

          </div>

        ) : (

          <div className="networking-empty">

            <Users size={28} />

            <h3>
              {contacts.length
                ? 'No matching contacts.'
                : 'Your network starts here.'}
            </h3>

            <p>
              {contacts.length
                ? 'Try a different search or filter.'
                : 'Add recruiters, professionals and people you meet along the way.'}
            </p>

            {contacts.length > 0 ? (

              <button
                className="secondary-button"
                onClick={() => {
                  setSearch('')
                  setFilter('All contacts')
                }}
              >
                Clear filters
              </button>

            ) : (

              <button
                className="primary-button"
                onClick={openAddForm}
                disabled={!applications.length}
              >
                <Plus size={16} />
                Add your first contact
              </button>

            )}

          </div>

        )}

      </section>

      {/* CONTACT MODAL */}

      {showForm && (
        <ContactForm
          contact={editingContact}
          applications={applications}
          onSave={saveContact}
          onClose={() => {
            setShowForm(false)
            setEditingContact(null)
          }}
        />
      )}

    </div>
  )
}

export default Networking
