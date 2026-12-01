
import { useState } from 'react'

import {
  ScanText,
  ArrowRight,
  ShieldAlert,
  CheckCircle2,
  MapPin,
  RotateCcw,
  LoaderCircle,
  Plus,
  FileText
} from 'lucide-react'

import { supabase } from '../lib/supabase'
import ApplicationForm from './ApplicationForm'

export default function JobAnalyzer({
  setApplications
}) {
  const [description, setDescription] = useState('')
  const [analysis, setAnalysis] = useState(null)
  const [analyzedDescription, setAnalyzedDescription] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [saved, setSaved] = useState(false)

  /* ANALYZE JOB DESCRIPTION */

  async function analyzeJob(event) {
    event.preventDefault()

    if (loading) return

    setError('')
    setSuccess('')
    setAnalysis(null)
    setSaved(false)

    if (description.trim().length < 50) {
      setError('Please enter a complete job description.')
      return
    }

    setLoading(true)

    try {
      const { data, error: sessionError } =
        await supabase.auth.getSession()

      if (sessionError || !data.session) {
        throw new Error('Please sign in again.')
      }

      const response = await fetch('/api/analyze-job', {
        method: 'POST',

        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${data.session.access_token}`
        },

        body: JSON.stringify({
          description: description.trim()
        })
      })

      const result = await response.json()

      if (!response.ok || !result.success) {
        throw new Error(
          result.error || 'Unable to analyze this job.'
        )
      }

      setAnalysis(result.analysis)
      setAnalyzedDescription(description.trim())

    } catch (err) {
      setError(
        err.message || 'Something went wrong.'
      )
    } finally {
      setLoading(false)
    }
  }

  /* PREPARE APPLICATION FORM */

  
function prepareApplication() {
  if (!analysis) return null

  return {
    company: analysis.company,
    position: analysis.position,
    location: analysis.location,

    employment_type:
      analysis.employment_type === 'Not specified'
        ? ''
        : analysis.employment_type,

    work_mode:
      analysis.work_mode === 'Not specified'
        ? ''
        : analysis.work_mode,

    salary: analysis.salary,
    deadline: analysis.deadline,
    skills: analysis.skills,
    eligibility: analysis.eligibility,
    status: 'Saved',
    job_description: analyzedDescription,
    notes: ''
  }
}

  /* SAVE APPLICATION TO SUPABASE */

  async function saveApplication(applicationData) {
    if (saved) return

    const { data, error } = await supabase
      .from('applications')
      .insert({
        ...applicationData,
        ai_analysis: analysis
      })
      .select()
      .single()

    if (error) throw error

    setApplications(previous => [
      data,
      ...previous
    ])

    setSaved(true)
    setSuccess(
      'Opportunity saved! You can find it in Applications.'
    )
  }

  /* RESET ANALYZER */

  function resetAnalyzer() {
    setDescription('')
    setAnalysis(null)
    setAnalyzedDescription('')
    setError('')
    setSuccess('')
    setSaved(false)
    setShowForm(false)
  }

  /* DISPLAY ANALYSIS LISTS */

  function renderList(title, items) {
    return (
      <section className="analysis-section">
        <h3>{title}</h3>

        {items?.length ? (
          <ul className="analysis-list">
            {items.map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>
        ) : (
          <p className="analysis-muted">
            Not specified in the job description.
          </p>
        )}
      </section>
    )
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

  return (
    <section className="job-analyzer-page">

      {/* PAGE HEADER */}

      <div className="page-heading">

        <div>
          <p className="eyebrow">
            THE CAREER EDIT — 03
          </p>

          <h1>Read between the lines.</h1>

          <p className="subtitle">
            Less reading. More applying.
          </p>
        </div>

        {(analysis || description) && (
          <button
            className="secondary-button"
            onClick={resetAnalyzer}
            disabled={loading || showForm}
          >
            <RotateCcw size={16} />
            Start over
          </button>
        )}

      </div>

      {/* INTRODUCTION */}

      <div className="analyzer-intro">

        <div className="analyzer-intro-icon">
          <ScanText size={30} />
        </div>

        <div>
          <span className="feature-label">
            YOUR AI-POWERED ASSISTANT
          </span>

          <h2>Meet your reading assistant.</h2>

          <p>
            Turn lengthy job descriptions into clear,
            organized opportunities. Find the important
            details before deciding to apply.
          </p>
        </div>

      </div>

      {/* JOB DESCRIPTION INPUT */}

      <form
        className="analyzer-input-panel"
        onSubmit={analyzeJob}
      >

        <div className="section-heading">
          <h2>Paste a job description.</h2>
          <FileText size={21} />
        </div>

        <p className="analysis-muted">
          Copy the complete description from a company's
          career page or job board.
        </p>

        <textarea
          className="job-description-input"
          value={description}
          onChange={event => {
            setDescription(event.target.value)
            setAnalysis(null)
            setSuccess('')
            setError('')
            setSaved(false)
          }}
          placeholder="Paste the job description here..."
          maxLength={20000}
          disabled={loading || showForm}
          aria-label="Job description"
          required
        />

        <div className="analyzer-input-footer">

          <span className="character-count">
            {description.length.toLocaleString()} / 20,000 characters
          </span>

          <button
            type="submit"
            className="primary-button"
            disabled={
              loading ||
              description.trim().length < 50
            }
          >
            {loading ? (
              <>
                <LoaderCircle
                  size={18}
                  className="analyzer-spinner"
                />
                Analyzing...
              </>
            ) : (
              <>
                <ScanText size={18} />
                Analyze opportunity
              </>
            )}
          </button>

        </div>

        <p className="analyzer-disclaimer">
          Powered by Google Gemini. Avoid including
          personal or confidential information.
        </p>

      </form>

      {/* FEEDBACK */}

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

      {/* LOADING STATE */}

      {loading && (
        <div className="analysis-loading">

          <LoaderCircle
            size={30}
            className="analyzer-spinner"
          />

          <h3>Finding the important details...</h3>

          <p>
            Reading qualifications, responsibilities
            and work authorization requirements.
          </p>

        </div>
      )}

      {/* ANALYSIS RESULTS */}

      {analysis && !loading && (
        <div className="analysis-results">

          <div className="section-heading">
            <h2>Here's what we found.</h2>

            <span className="analysis-complete">
              <CheckCircle2 size={15} />
              Analysis complete
            </span>
          </div>

          <div className="analysis-result-grid">

            {/* MAIN OPPORTUNITY DETAILS */}

            <section className="analysis-main-panel">

              <span className="feature-label">
                THE OPPORTUNITY
              </span>

              <p className="analysis-company">
                {analysis.company || 'Company not specified'}
              </p>

              <h2>
                {analysis.position || 'Position not specified'}
              </h2>

              <p className="analysis-location">
                <MapPin size={15} />
                {analysis.location || 'Location not specified'}
              </p>

              <p className="analysis-summary">
                {analysis.summary || 'No summary available.'}
              </p>

              <div className="analysis-details-grid">

                <div>
                  <span>Employment type</span>
                  <strong>
                    {analysis.employment_type || 'Not specified'}
                  </strong>
                </div>

                <div>
                  <span>Work arrangement</span>
                  <strong>
                    {analysis.work_mode || 'Not specified'}
                  </strong>
                </div>

                <div>
                  <span>Compensation</span>
                  <strong>
                    {analysis.salary || 'Not specified'}
                  </strong>
                </div>

                <div>
                  <span>Application deadline</span>
                  <strong>
                    {formatDate(analysis.deadline)}
                  </strong>
                </div>

              </div>

              <section className="analysis-section">

                <h3>Key skills</h3>

                {analysis.skills?.length ? (
                  <div className="analysis-skills">

                    {analysis.skills.map((skill, index) => (
                      <span key={index}>
                        {skill}
                      </span>
                    ))}

                  </div>
                ) : (
                  <p className="analysis-muted">
                    No specific skills identified.
                  </p>
                )}

              </section>

            </section>

            {/* WORK AUTHORIZATION */}

            <section className="authorization-panel">

              <ShieldAlert size={27} />

              <span className="feature-label">
                BEFORE YOU APPLY
              </span>

              <h2>Work authorization.</h2>

              <span className="authorization-label">
                {analysis.eligibility}
              </span>

              <p>
                {analysis.authorization_summary ||
                  'No explicit work authorization information found.'}
              </p>

              {analysis.authorization_evidence?.length > 0 && (
                <div className="authorization-evidence">

                  <h3>From the original posting</h3>

                  {analysis.authorization_evidence.map(
                    (quote, index) => (
                      <blockquote key={index}>
                        "{quote}"
                      </blockquote>
                    )
                  )}

                </div>
              )}

              <p className="authorization-disclaimer">
                This analysis does not determine your
                eligibility. Always confirm requirements
                with the employer.
              </p>

            </section>

          </div>

          {/* QUALIFICATIONS */}

          <div className="analysis-qualifications-grid">

            {renderList(
              'Required qualifications',
              analysis.required_qualifications
            )}

            {renderList(
              'Preferred qualifications',
              analysis.preferred_qualifications
            )}

          </div>

          {/* RESPONSIBILITIES */}

          {renderList(
            'What you would do',
            analysis.responsibilities
          )}

          {/* SAVE OPPORTUNITY */}

          <div className="analysis-save-panel">

            <div>
              <h2>
                {saved
                  ? 'One step closer.'
                  : 'Worth keeping?'}
              </h2>

              <p>
                {saved
                  ? 'Your opportunity is now in Applications.'
                  : 'Review the extracted information and add this opportunity to your list.'}
              </p>
            </div>

            <button
              className="primary-button"
              onClick={() => setShowForm(true)}
              disabled={saved}
            >
              {saved ? (
                <>
                  <CheckCircle2 size={18} />
                  Saved
                </>
              ) : (
                <>
                  <Plus size={18} />
                  Review &amp; save
                  <ArrowRight size={16} />
                </>
              )}
            </button>

          </div>

          <p className="analyzer-disclaimer">
            AI-generated information may contain mistakes.
            Review the original job posting before applying.
          </p>

        </div>
      )}

      {/* REVIEW APPLICATION FORM */}

      {showForm && analysis && (
        <ApplicationForm
          application={prepareApplication()}
          onSave={saveApplication}
          onClose={() => setShowForm(false)}
        />
      )}

    </section>
  )
}
