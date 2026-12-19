

const SAGE = '#8aaa84'
const ROSE = '#b5546b'

export function AiTag({ className = 'ai-tag' }: { className?: string }) {
  return (
    <svg className={className} viewBox="-180 -1075 2529 1420" aria-hidden="true" focusable="false">
      <path d="M305 -815L75 -365L305 85" fill="none" stroke={SAGE} strokeWidth="150" strokeLinecap="round" strokeLinejoin="round" />
      <g transform="translate(470,0) scale(1,-1)">
        <path d="M13 0 254 730H519L768 0H599L397 616L449 596H320L374 616L177 0ZM196 181 246 317H532L582 181Z" fill={ROSE} />
      </g>
      <g transform="translate(1292,0) scale(1,-1)">
        <path d="M84 0V730H248V0Z" fill={ROSE} />
      </g>
      <path d="M1789 -815L2019 -365L1789 85" fill="none" stroke={SAGE} strokeWidth="150" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function AiTagLoader({ className = '' }: { className?: string }) {
  return (
    <div className={['ai-tag-loader', className].filter(Boolean).join(' ')} aria-hidden="true">
      <AiTag />
    </div>
  )
}
