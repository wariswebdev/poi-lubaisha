import { useEffect, useState } from 'react'
import BrandMark from './BrandMark'

export default function ReportReader() {
  const [compact, setCompact] = useState(false)
  const [availability, setAvailability] = useState<
    'checking' | 'available' | 'missing' | 'unknown'
  >('checking')
  const reportUrl =
    import.meta.env.VITE_POI_REPORT_URL ||
    `${import.meta.env.BASE_URL}poi-report.pdf`
  const readerUrl = `${reportUrl}#toolbar=0&navpanes=0&view=FitH`

  useEffect(() => {
    const controller = new AbortController()
    fetch(reportUrl, { method: 'HEAD', signal: controller.signal })
      .then((response) => {
        setAvailability(
          response.status === 404
            ? 'missing'
            : response.ok
              ? 'available'
              : 'unknown',
        )
      })
      .catch(() => {
        if (!controller.signal.aborted) setAvailability('unknown')
      })

    return () => controller.abort()
  }, [reportUrl])

  return (
    <section className="report-section" id="report" aria-labelledby="report-title">
      <div className="report-heading">
        <div className="report-branding">
          <BrandMark size="inline" />
          <div>
            <p className="kicker">PUBLICATIONS · RESEARCH REPORT</p>
            <h2 id="report-title">Pakistan Opportunity Index</h2>
            <p className="report-edition">
              POI v1 · Pakistan Opportunity Mapping Lab · 2026
            </p>
          </div>
        </div>
        <div className="report-controls">
          <button
            className="reader-toggle"
            type="button"
            aria-label="Toggle compact or expanded report reader"
            aria-pressed={compact}
            onClick={() => setCompact((current) => !current)}
          >
            {compact ? 'Compact reader' : 'Expanded reader'}
          </button>
          {availability !== 'missing' && (
            <a
              className="full-view-link"
              href={reportUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Open full view <span aria-hidden="true">↗</span>
            </a>
          )}
        </div>
      </div>
      <p className="report-summary">
        A 13-item composite index examining technology access, digital learning,
        mentorship and opportunity awareness among 411 survey respondents.
      </p>
      {availability === 'missing' ? (
        <div className="report-unavailable" role="status">
          <span className="report-document-icon" aria-hidden="true">
            PDF
          </span>
          <div>
            <h3>The report PDF is not available yet.</h3>
            <p>
              Add the compiled report as <code>public/poi-report.pdf</code>, or
              set <code>VITE_POI_REPORT_URL</code> to a publicly accessible PDF
              URL.
            </p>
          </div>
        </div>
      ) : (
        <>
          {availability === 'checking' && (
            <p className="report-status" role="status">
              Checking report availability…
            </p>
          )}
          {availability === 'unknown' && (
            <p className="report-status" role="status">
              The inline PDF may be restricted by your browser.{' '}
              <a
                href={reportUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Open the report in a new tab.
              </a>
            </p>
          )}
          <div className={`report-frame${compact ? ' is-compact' : ''}`}>
            <iframe
              src={readerUrl}
              title="Pakistan Opportunity Index v1 research report"
              loading="lazy"
            >
              <p>
                Your browser cannot display embedded PDFs.{' '}
                <a
                  href={reportUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Open the Pakistan Opportunity Index report.
                </a>
              </p>
            </iframe>
          </div>
          <p className="report-reader-note">
            Read-only document · If the PDF does not appear, use “Open full
            view” above.
          </p>
        </>
      )}
    </section>
  )
}
