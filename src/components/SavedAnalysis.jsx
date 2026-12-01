
import { ScanText, ShieldAlert } from 'lucide-react'

export default function SavedAnalysis({ analysis }) {
  if (!analysis) return null

  function renderList(title, items) {
    return (
      <div className="saved-analysis-section">
        <h4>{title}</h4>

        {items?.length > 0 ? (
          <ul>
            {items.map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>
        ) : (
          <p>Not specified in the job description.</p>
        )}
      </div>
    )
  }

  return (
    <details className="saved-analysis">
      <summary>
        <ScanText size={18} />
        Saved AI analysis
      </summary>

      <div className="saved-analysis-content">

        {analysis.summary && (
          <div className="saved-analysis-section">
            <h4>Job summary</h4>
            <p>{analysis.summary}</p>
          </div>
        )}

        <div className="saved-authorization">
          <div className="saved-authorization-heading">
            <ShieldAlert size={18} />
            <h4>Work authorization</h4>
          </div>

          <strong>{analysis.eligibility || 'Unknown'}</strong>

          <p>{analysis.authorization_summary}</p>

          {analysis.authorization_evidence?.map((quote, index) => (
            <blockquote key={index}>
              "{quote}"
            </blockquote>
          ))}

          <small>
            AI-generated analysis. Confirm eligibility
            directly with the employer.
          </small>
        </div>

        {renderList(
          'Required qualifications',
          analysis.required_qualifications
        )}

        {renderList(
          'Preferred qualifications',
          analysis.preferred_qualifications
        )}

        {renderList(
          'Responsibilities',
          analysis.responsibilities
        )}

      </div>
    </details>
  )
}
