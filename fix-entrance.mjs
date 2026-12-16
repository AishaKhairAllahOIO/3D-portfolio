import fs from 'node:fs'
import path from 'node:path'

const files = fs.readdirSync('src', { recursive: true }).map((f) => path.join('src', f))
const doorPath = files.find((f) => path.basename(f) === 'Door.tsx')
const cssPath = files.find((f) => f.endsWith('.css') && fs.readFileSync(f, 'utf8').includes('.door-sign'))
if (!doorPath || !cssPath) throw new Error('Run this from the project root (Door.tsx or CSS not found).')
const signsPath = path.join(path.dirname(doorPath), 'EntranceSigns.tsx')
if (fs.existsSync(signsPath)) throw new Error('Already applied.')

const read = (f) => fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n')
let door = read(doorPath)

function cut(start, end, replacement = '') {
  const a = door.indexOf(start)
  const b = door.indexOf(end, a)
  if (a < 0 || b < 0) throw new Error('Door.tsx is different than expected near: ' + start)
  door = door.slice(0, a) + replacement + door.slice(b)
}
const drop = (re) => (door = door.replace(re, ''))
const idle = "{!entered && transit === 'none' && "

cut('      {/* Keep the foreground plant', '      <pointLight position={[0, height - 0.4')
cut("    if (entranceStage === 'ringing'", '  })\n\n  const bellClick')
cut('  const bellClick', '  const doorLeaf')
cut('      {[0.27, 0.73].map', '    </group>\n  )\n\n  return (',
  `      ${idle}<DoorNote onHover={setEntranceHover} onOpen={enter} />}\n`)
cut(`      ${idle}(\n        <Html center className="door-control-anchor"`, '      <pointLight position={[0.48',
  `      ${idle}<NamePlate />}\n`)
drop(/^.*<FlowerPot position=\{\[-1\.3.*\n/m)
drop(/^ {2}const (entranceStage|ringBell|bell|bellElapsed|bellStarted) = .*\n/gm)
drop(/^const BELL_X.*\n/m)
drop(/^import \{ Html \}.*\n/m)
drop(/^import \{ LeafyPlant \}.*\n/m)
drop(/^import \{ playBell \}.*\n/m)
door = door.replace('BellSimple, Door as DoorIcon, Flower', 'Door as DoorIcon')
  .replace("from '../sound'", "from '../sound'")
  .replace("import { useUiStore }", "import { DoorNote, NamePlate } from './EntranceSigns'\nimport { useUiStore }")

const signs = `import { useRef } from 'react'
import { Html } from '@react-three/drei'
import { Flower } from '@phosphor-icons/react'

/** The small card hanging on a nail on the door. */
export function DoorNote({ onOpen, onHover }: { onOpen: () => void; onHover: (v: boolean) => void }) {
  return (
    <Html center className="door-sign-anchor" position={[0.5, 1.6, -0.09]} zIndexRange={[19, 0]} style={{ direction: 'ltr' }}>
      <div className="door-note">
        <p>Come see what I've been building</p>
        <button type="button" onClick={onOpen}
          onPointerEnter={() => onHover(true)} onPointerLeave={() => onHover(false)}
          onFocus={() => onHover(true)} onBlur={() => onHover(false)}>
          Open the door
        </button>
      </div>
    </Html>
  )
}

/** The house nameplate beside the door. Clicking it opens a floating card. */
export function NamePlate() {
  const dialog = useRef<HTMLDialogElement>(null)
  return (
    <Html center className="door-sign-anchor" position={[0.98, 1.45, -0.08]} zIndexRange={[19, 0]} style={{ direction: 'ltr' }}>
      <button type="button" className="nameplate" aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>
        <strong>Aisha Khairallah</strong>
        <span>Frontend Developer</span>
      </button>
      <dialog ref={dialog} className="namecard" aria-labelledby="namecard-title"
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}>
        <div>
          <Flower size={28} weight="fill" aria-hidden />
          <h2 id="namecard-title">Aisha Khairallah</h2>
          <p><b>Frontend Developer</b></p>
          {/* TODO: write your own two lines, and add your GitHub and LinkedIn links */}
          <p>I turn ideas into friendly, accessible interfaces.</p>
          <p>React · TypeScript · Three.js</p>
          <button type="button" onClick={() => dialog.current?.close()}>Close</button>
        </div>
      </dialog>
    </Html>
  )
}
`

const styles = `
/* ---------- entrance signs ---------- */
.nameplate { display: flex; flex-direction: column; align-items: center; gap: 2px; width: max-content; padding: 9px 12px;
  border: 2px solid #c99a55; border-radius: 10px; background: #fbf4ea; color: #4a2f38; box-shadow: 0 5px 12px rgba(42,28,27,.22); }
.nameplate strong { font: 700 14px var(--font-display); }
.nameplate span { font: 600 10px var(--font-body); }
.nameplate:hover { transform: translateY(-2px); }
.door-note { position: relative; width: 140px; padding: 12px 10px 10px; border: 1px solid #c99a55; border-radius: 14px;
  background: #fbf4ea; color: #4a2f38; text-align: center; font-family: var(--font-body); box-shadow: 0 6px 14px rgba(42,28,27,.22); }
.door-note::before { content: ''; position: absolute; bottom: 100%; left: 24px; right: 24px; height: 22px;
  background: #6e513d; clip-path: polygon(0 100%, 50% 0, 100% 100%, calc(100% - 3px) 100%, 50% 3px, 3px 100%); }
.door-note::after { content: ''; position: absolute; bottom: calc(100% + 17px); left: calc(50% - 5px); width: 10px; height: 10px;
  border-radius: 50%; background: radial-gradient(circle at 35% 35%, #ffe7b0, #8d6a35); }
.door-note p { margin: 0 0 8px; font-size: 11px; line-height: 1.35; }
.door-note button, .namecard button { width: 100%; padding: 8px; border: 0; border-radius: 999px; background: #9e3f5a; color: #fff; font-weight: 700; font-size: 11px; }
.namecard { padding: 0; width: min(340px, calc(100vw - 32px)); border: 2px solid #c99a55; border-radius: 170px 170px 24px 24px;
  background: #fbf4ea; color: #4a2f38; text-align: center; font-family: var(--font-body); pointer-events: auto; }
.namecard > div { padding: 56px 28px 24px; }
.namecard h2 { margin: 8px 0 0; }
.namecard button { font-size: 14px; }
.namecard[open] { animation: card-in .35s var(--ease); }
.namecard::backdrop { background: rgba(74,47,56,.4); backdrop-filter: blur(4px); }
@keyframes card-in { from { opacity: 0; transform: translateY(18px) scale(.9); } }
.nameplate:focus-visible, .door-note button:focus-visible, .namecard button:focus-visible { outline: 3px solid #4a2f38; outline-offset: 3px; }
`

const css = read(cssPath)
  .replace("'Cormorant Garamond'", "'Fraunces'")
  .replace("'DM Sans', system-ui", "'Atkinson Hyperlegible', system-ui")

for (const f of [doorPath, cssPath]) fs.copyFileSync(f, f + '.bak')
fs.writeFileSync(doorPath, door)
fs.writeFileSync(signsPath, signs)
fs.writeFileSync(cssPath, css + styles)
if (fs.existsSync('index.html')) {
  const html = read('index.html')
  if (!html.includes('family=Tajawal')) {
    fs.writeFileSync('index.html', html.replace('&display=swap', '&family=Tajawal:wght@400;500;700&display=swap'))
  }
}
console.log('Done ✨ Backups saved as .bak')