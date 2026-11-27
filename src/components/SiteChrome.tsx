import BrandMark from './BrandMark'

export function SiteHeader() {
  return (
    <header className="topbar">
      <a
        className="brand brand-home"
        href="#top"
        aria-label="Pakistan Opportunity Mapping Lab home"
      >
        <BrandMark />
      </a>
      <nav className="topbar-nav" aria-label="Main navigation">
        <a href="#overview">Overview</a>
        <a href="#geography">Geography</a>
        <a href="#analysis">Analysis</a>
        <a href="#methodology">Methodology</a>
        <a href="#report">Report</a>
      </nav>
      <div className="edition">
        RESEARCH SERIES <span>·</span> POI V1
      </div>
    </header>
  )
}

export function SiteFooter() {
  return (
    <footer className="footer">
      <a className="brand footer-brand" href="#top" aria-label="Back to dashboard top">
        <BrandMark size="footer" />
      </a>
      <p>Survey findings · descriptive, sample-specific and non-causal</p>
      <a href="#top" className="back-top">
        Back to top ↑
      </a>
    </footer>
  )
}
