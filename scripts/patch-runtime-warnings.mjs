import { readFile, writeFile } from 'node:fs/promises'

const htmlPath = 'node_modules/@react-three/drei/web/Html.js'
const html = await readFile(htmlPath, 'utf8')
const fixedHtml = html.replace(
  '        currentRoot.unmount();',
  '        queueMicrotask(() => currentRoot.unmount());',
)
if (fixedHtml !== html) await writeFile(htmlPath, fixedHtml)
