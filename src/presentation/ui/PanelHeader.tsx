import { XIcon, CaretRightIcon } from '@phosphor-icons/react'
import type { ReactNode } from 'react'

interface PanelHeaderProps {
  /** Main icon shown before the title */
  icon: ReactNode
  /** Primary title text */
  title: string
  /** If provided, renders a breadcrumb: title > subtitle. Title becomes clickable */
  subtitle?: string
  /** Called when breadcrumb title is clicked (only relevant when subtitle is set) */
  onTitleClick?: () => void
  /** Called when the X button is clicked */
  onClose: () => void
  /** Aria label for the close button */
  closeLabel?: string
}

/**
 * Shared header used by all panels and the case-study fullscreen view.
 * Renders:
 *   - Normal:      [icon] Title                    [X]
 *   - Breadcrumb:  [icon] Title > Subtitle          [X]  (title is a button)
 */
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
