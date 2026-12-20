import { XIcon, CaretRightIcon } from '@phosphor-icons/react'
import type { ReactNode } from 'react'

interface PanelHeaderProps {
  icon: ReactNode
  title: string
  subtitle?: string
  onTitleClick?: () => void
  onClose: () => void
  closeLabel?: string
}

export function PanelHeader({ icon, title, subtitle, onTitleClick, onClose, closeLabel = 'Close' }: PanelHeaderProps) {
  return (
    <header className="panel__head">
      {subtitle ? (
        <h2 className="panel__breadcrumb">
          <span className="panel__breadcrumb-icon" aria-hidden>{icon}</span>
          <button
            type="button"
            className="panel__breadcrumb-link"
            onClick={onTitleClick}
          >
            {title}
          </button>
          <CaretRightIcon size={13} weight="bold" aria-hidden className="panel__breadcrumb-sep" />
          <span className="panel__breadcrumb-current">{subtitle}</span>
        </h2>
      ) : (
        <h2>
          {icon} {title}
        </h2>
      )}
      <button className="icon-btn" onClick={onClose} aria-label={closeLabel}>
        <XIcon size={16} weight="bold" />
      </button>
    </header>
  )
}
