type BrandMarkProps = {
  size?: 'header' | 'inline' | 'footer'
}

export default function BrandMark({ size = 'header' }: BrandMarkProps) {
  return (
    <img
      className={`brand-logo brand-logo--${size}`}
      src={`${import.meta.env.BASE_URL}poml-logo.png`}
      alt="Pakistan Opportunity Mapping Lab (POML)"
      draggable={false}
    />
  )
}
