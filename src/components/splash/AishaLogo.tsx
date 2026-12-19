import type { CSSProperties } from 'react'
import React from 'react'

type Props = { spinning?: boolean; onSpinIteration?: () => void; className?: string }

/* AISHA logo: <AI>SHA drawn as vector outlines (Sora Bold), so it never depends on a font.
   The <AI> part is its own <svg class="al-tag"> so the loading spin can rotate it alone. */
export default function AishaLogo({ spinning = false, onSpinIteration, className = '' }: Props) {
  return (
    <div className={`al-row${spinning ? ' is-spinning' : ''} ${className}`} role="img" aria-label="AISHA" style={{ '--pt': '44.525%', '--ps': '52.711%', '--pg': '2.764%' } as CSSProperties}>
      <svg className="al-tag" viewBox="0 -900 2094 1070" aria-hidden="true" onAnimationIteration={onSpinIteration}><g className="al-lt"><path className="al-br" d="M305.0 -815.0L75.0 -365.0L305.0 85.0"/></g><g className="al-ai"><path className="al-lg" d="M13 0 254 730H519L768 0H599L397 616L449 596H320L374 616L177 0ZM196 181 246 317H532L582 181Z" transform="translate(470.0,0) scale(1,-1)"/><path className="al-lg" d="M84 0V730H248V0Z" transform="translate(1292.0,0) scale(1,-1)"/></g><g className="al-gt"><path className="al-br" d="M1789.0 -815.0L2019.0 -365.0L1789.0 85.0"/></g></svg>
      <svg className="al-sha" viewBox="0 -900 2479 1070" aria-hidden="true"><path className="al-l" style={{ "--i": 0 } as React.CSSProperties} d="M336 -20Q237 -20 169 12Q101 44 66 98Q30 153 30 224H190Q190 196 205 172Q220 148 253 133Q285 118 336 118Q382 118 413 131Q444 143 460 165Q476 186 476 214Q476 249 446 270Q416 290 349 296L294 300Q185 310 120 369Q55 428 55 524Q55 595 88 646Q122 697 182 724Q242 752 324 752Q410 752 472 722Q533 692 566 639Q599 586 599 514H439Q439 541 426 564Q413 586 387 600Q362 614 324 614Q288 614 264 602Q239 590 227 569Q215 549 215 524Q215 494 237 471Q259 448 309 444L365 439Q445 432 506 404Q567 377 601 329Q636 282 636 214Q636 144 599 91Q563 38 496 10Q429 -20 336 -20Z" transform="translate(0,0) scale(1,-1)"/><path className="al-l" style={{ "--i": 1 } as React.CSSProperties} d="M554 0V730H718V0ZM82 0V730H246V0ZM217 295V438H582V295Z" transform="translate(707,0) scale(1,-1)"/><path className="al-l" style={{ "--i": 2 } as React.CSSProperties} d="M13 0 254 730H519L768 0H599L397 616L449 596H320L374 616L177 0ZM196 181 246 317H532L582 181Z" transform="translate(1547,0) scale(1,-1)"/><rect className="al-cur" x="2399" y="-730" width="80" height="730" rx="20"/></svg>
    </div>
  )
}
