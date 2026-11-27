import type { ReactNode } from 'react'

type ChartCardProps = {
  eyebrow: string
  title: string
  description: string
  unit?: string
  footnote: string
  className?: string
  children: ReactNode
}

export default function ChartCard({
  eyebrow,
  title,
  description,
  unit,
  footnote,
  className = '',
  children,
}: ChartCardProps) {
  return (
    <article className={`chart-card ${className}`.trim()}>
      <div className="chart-heading">
        <div>
          <p className="chart-eyebrow">{eyebrow}</p>
          <h3>{title}</h3>
          <p className="chart-description">{description}</p>
        </div>
        {unit && <span className="chart-unit">{unit}</span>}
      </div>
      {children}
      <p className="chart-footnote">{footnote}</p>
    </article>
  )
}
