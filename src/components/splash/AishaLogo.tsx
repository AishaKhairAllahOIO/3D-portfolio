import type { CSSProperties } from 'react'

type Props = { spinning?: boolean; onSpinIteration?: () => void; className?: string }

/* AISHA logo: <AI>SHA drawn as vector outlines (Sora Bold), so it never depends on a font.
   Every animated piece is its OWN element (HTML wrapper + small svg). Browsers animate opacity/transform
   of such elements on the GPU, so the intro stays smooth even while the 3D scene is loading.
   The whole <AI> tag sits in .al-tagwrap, so the loading spin rotates brackets + AI together. */
export default function AishaLogo({ spinning = false, onSpinIteration, className = '' }: Props) {
  const row = { aspectRatio: '4703 / 1070' } as CSSProperties
  return (
    <div className={`al-row${spinning ? ' is-spinning' : ''} ${className}`} role="img" aria-label="AISHA" style={row}>
      <div className="al-tagwrap" style={{ left: '0%', width: '44.525%' }} onAnimationIteration={onSpinIteration}>
        <div className="al-p al-lt" style={{ left: '0.000%', width: '18.147%' }}><svg viewBox="0 -900 380 1070" aria-hidden="true"><path className="al-br" d="M305.0 -815.0L75.0 -365.0L305.0 85.0"/></svg></div>
        <div className="al-p al-ai" style={{ left: '22.445%', width: '55.110%' }}><svg viewBox="470 -900 1154 1070" aria-hidden="true"><path className="al-lg" d="M13 0 254 730H519L768 0H599L397 616L449 596H320L374 616L177 0ZM196 181 246 317H532L582 181Z" transform="translate(470.0,0) scale(1,-1)"/><path className="al-lg" d="M84 0V730H248V0Z" transform="translate(1292.0,0) scale(1,-1)"/></svg></div>
        <div className="al-p al-gt" style={{ left: '81.853%', width: '18.147%' }}><svg viewBox="1714 -900 380 1070" aria-hidden="true"><path className="al-br" d="M1789.0 -815.0L2019.0 -365.0L1789.0 85.0"/></svg></div>
      </div>
      <div className="al-shawrap" style={{ left: '47.289%', width: '52.711%' }}>
        <div className="al-p al-l al-l0" style={{ left: '0.000%', width: '26.906%' }}><svg viewBox="0 -900 667 1070" aria-hidden="true"><path className="al-l" d="M336 -20Q237 -20 169 12Q101 44 66 98Q30 153 30 224H190Q190 196 205 172Q220 148 253 133Q285 118 336 118Q382 118 413 131Q444 143 460 165Q476 186 476 214Q476 249 446 270Q416 290 349 296L294 300Q185 310 120 369Q55 428 55 524Q55 595 88 646Q122 697 182 724Q242 752 324 752Q410 752 472 722Q533 692 566 639Q599 586 599 514H439Q439 541 426 564Q413 586 387 600Q362 614 324 614Q288 614 264 602Q239 590 227 569Q215 549 215 524Q215 494 237 471Q259 448 309 444L365 439Q445 432 506 404Q567 377 601 329Q636 282 636 214Q636 144 599 91Q563 38 496 10Q429 -20 336 -20Z" transform="translate(0,0) scale(1,-1)"/></svg></div>
        <div className="al-p al-l al-l1" style={{ left: '28.520%', width: '32.271%' }}><svg viewBox="707 -900 800 1070" aria-hidden="true"><path className="al-l" d="M554 0V730H718V0ZM82 0V730H246V0ZM217 295V438H582V295Z" transform="translate(707,0) scale(1,-1)"/></svg></div>
        <div className="al-p al-l al-l2" style={{ left: '62.404%', width: '31.545%' }}><svg viewBox="1547 -900 782 1070" aria-hidden="true"><path className="al-l" d="M13 0 254 730H519L768 0H599L397 616L449 596H320L374 616L177 0ZM196 181 246 317H532L582 181Z" transform="translate(1547,0) scale(1,-1)"/></svg></div>
        <div className="al-p al-cur" style={{ left: '96.773%', width: '3.227%' }}><svg viewBox="2399 -900 80 1070" aria-hidden="true"><rect x="2399" y="-730" width="80" height="730" rx="20"/></svg></div>
      </div>
    </div>
  )
}