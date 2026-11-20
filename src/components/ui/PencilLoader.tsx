import { clsx } from 'clsx'
import { useId } from 'react'

/**
 * An animated pencil drawing a circle (from 21st.dev's loader-1), in the brand colours. Decorative:
 * put it inside an element with role="status" and a text label, as PageSpinner does. The
 * animate-pencil-* utilities are defined in index.css's @theme. Sized by `className` (default 5rem).
 */
export function PencilLoader({ className }: { className?: string }) {
  // Unique per loader, so two on one page don't share a clip path.
  const eraserClipId = useId()

  return (
    <svg
      aria-hidden
      viewBox="0 0 200 200"
      // Calmer, not still, for users who ask for less motion.
      className={clsx('block text-brand-600 motion-reduce:**:[animation-duration:9s]', className ?? 'size-20')}
    >
      <defs>
        <clipPath id={eraserClipId}>
          <rect height="30" width="30" ry="5" rx="5" />
        </clipPath>
      </defs>

      {/* The line the pencil draws. */}
      <circle
        className="animate-pencil-stroke"
        transform="rotate(-113,100,100)"
        strokeLinecap="round"
        strokeDashoffset="439.82"
        strokeDasharray="439.82 439.82"
        strokeWidth="2"
        stroke="currentColor"
        fill="none"
        r="70"
      />

      <g className="animate-pencil-rotate" transform="translate(100,100)">
        {/* The body: a light, mid and dark band of purple. */}
        <g fill="none">
          <circle
            className="animate-pencil-body-1 stroke-brand-600"
            transform="rotate(-90)"
            strokeDashoffset="402"
            strokeDasharray="402.12 402.12"
            strokeWidth="30"
            r="64"
          />
          <circle
            className="animate-pencil-body-2 stroke-brand-500"
            transform="rotate(-90)"
            strokeDashoffset="465"
            strokeDasharray="464.96 464.96"
            strokeWidth="10"
            r="74"
          />
          <circle
            className="animate-pencil-body-3 stroke-brand-700"
            transform="rotate(-90)"
            strokeDashoffset="339"
            strokeDasharray="339.29 339.29"
            strokeWidth="10"
            r="54"
          />
        </g>

        {/* The eraser and its metal band. */}
        <g className="animate-pencil-eraser" transform="rotate(-90) translate(49,0)">
          <g className="animate-pencil-eraser-skew">
            <rect className="fill-brand-100" height="30" width="30" ry="5" rx="5" />
            <rect className="fill-brand-500" clipPath={`url(#${eraserClipId})`} height="30" width="5" />
            <rect className="fill-gray-200" height="20" width="30" />
            <rect className="fill-gray-400" height="20" width="15" />
            <rect className="fill-gray-300" height="20" width="5" />
            <rect className="fill-gray-900/20" height="2" width="30" y="6" />
            <rect className="fill-gray-900/20" height="2" width="30" y="13" />
          </g>
        </g>

        {/* The sharpened tip: wood and graphite. */}
        <g className="animate-pencil-point" transform="rotate(-90) translate(49,-30)">
          <polygon className="fill-amber-300" points="15 0,30 30,0 30" />
          <polygon className="fill-amber-500" points="15 0,6 30,0 30" />
          <polygon className="fill-gray-900" points="15 0,20 10,10 10" />
        </g>
      </g>
    </svg>
  )
}
