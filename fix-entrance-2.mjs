import fs from 'node:fs'
import path from 'node:path'

const files = fs.readdirSync('src', { recursive: true }).map((f) => path.join('src', f))
const doorPath = files.find((f) => path.basename(f) === 'Door.tsx')
const signsPath = files.find((f) => path.basename(f) === 'EntranceSigns.tsx')
const cssPath = files.find((f) => f.endsWith('.css') && fs.readFileSync(f, 'utf8').includes('.namecard'))
if (!doorPath || !signsPath || !cssPath) throw new Error('Run fix-entrance.mjs first, from the project root.')

const read = (f) => fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n')
let door = read(doorPath)
let signs = read(signsPath)
const css = read(cssPath)
if (css.includes('/* entrance fix 2 */')) throw new Error('Already applied.')

// the door note: move it off the swinging leaf, next to the nameplate
const note = door.match(/^.*<DoorNote .*\n/m)?.[0]
const plate = door.match(/^.*<NamePlate \/>.*\n/m)?.[0]
if (!note || !plate) throw new Error('Door.tsx is different than expected.')
door = door.replace(note, '').replace(plate, plate + note)
// the vine was buried inside the wall, and the pot was behind the side wall
door = door
  .replace('<DoorVine />', '<group position={[0, 0, -0.07]}><DoorVine /></group>')
  .replace('<FlowerPot position={[1.3, 0, -0.28]} />', '<FlowerPot position={[0.82, 0, -0.34]} />')

signs = signs
  .replace('position={[0.5, 1.6, -0.09]}', 'position={[0, 1.62, -0.12]}')
  .replace(/^.*React · TypeScript.*\n/m, '')

const styles = `
/* entrance fix 2 */
.namecard { width: min(250px, calc(100vw - 32px)); border-radius: 110px 110px 18px 18px; }
.namecard > div { padding: 26px 18px 16px; }
.namecard h2 { font-size: 19px; }
.namecard p { margin: 8px 0; font-size: 12.5px; }
.namecard button { padding: 7px; font-size: 12px; }
`

fs.writeFileSync(doorPath, door)
fs.writeFileSync(signsPath, signs)
fs.writeFileSync(cssPath, css + styles)
console.log('Done ✨')