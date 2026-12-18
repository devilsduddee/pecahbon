// Komponen logo resmi PecahBon (ikon Struk Terbelah + wordmark Neo-Brutalism)
import { Link } from 'react-router-dom'

interface BrandLogoProps {
  to?: string
  size?: 'sm' | 'md'
}

export function BrandMark({ className = 'size-5' }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 256 256"
      className={className}
      aria-hidden="true"
    >
      <g fill="currentColor">
        <path
          fillRule="evenodd"
          d="M 36 34 L 60 16 L 84 34 L 108 16 L 132 34 L 156 16 L 180 34 V 58 L 36 202 Z M 58 62 H 134 V 90 H 58 Z"
        />
        <path d="M 220 58 V 222 L 196 240 L 172 222 L 148 240 L 124 222 L 100 240 L 76 222 V 202 Z" />
      </g>
    </svg>
  )
}

export function BrandLogo({ to = '/', size = 'sm' }: BrandLogoProps) {
  const boxSize = size === 'md' ? 'size-10' : 'size-9'
  const iconSize = size === 'md' ? 'size-6' : 'size-5'
  const textSize = size === 'md' ? 'text-2xl' : 'text-lg'

  return (
    <Link
      to={to}
      className="inline-flex items-center gap-2.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
    >
      <span
        className={`brutal-box-sm grid ${boxSize} place-items-center bg-primary text-black`}
      >
        <BrandMark className={iconSize} />
      </span>
      <span className={`font-display ${textSize} font-extrabold tracking-tight text-foreground`}>
        PecahBon
      </span>
    </Link>
  )
}
