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
        <a href="#team">Team</a>
        <a href="#report">Report</a>
      </nav>

    </header>
  )
}

export function SiteFooter() {
  return (
    <footer className="footer">
      <p className="footer-identity">
        <strong>Pakistan Opportunity Mapping Lab</strong>
        <span>Survey findings · descriptive, sample-specific and non-causal</span>
      </p>
      <a href="#top" className="back-top">
        Back to top ↑
      </a>
    </footer>
  )
}
