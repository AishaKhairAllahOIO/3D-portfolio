import { readFile, writeFile } from 'node:fs/promises'

async function applyPatch(path, patches, label) {
  const source = await readFile(path, 'utf8')
  if (patches.every(([, replacement]) => source.includes(replacement))) return
  if (!patches.every(([original]) => source.includes(original))) {
    throw new Error(`${label} source no longer matches the known warning patch points`)
  }

  const patched = patches.reduce((text, [original, replacement]) => text.replace(original, replacement), source)
  await writeFile(path, patched)
}

const htmlPath = 'node_modules/@react-three/drei/web/Html.js'
const rootLine = '  const root = React.useRef(null);'
const createRootLine = '      const currentRoot = root.current = ReactDOM.createRoot(el);'
const cleanupLine = '        queueMicrotask(() => currentRoot.unmount());'
const rootReplacement = `${rootLine}\n  const cleanupGeneration = React.useRef(0);`
const createRootReplacement = [
  '      const currentRoot = root.current ?? (root.current = ReactDOM.createRoot(el));',
  '      cleanupGeneration.current += 1;',
].join('\n')
const cleanupReplacement = [
  '        const scheduledGeneration = ++cleanupGeneration.current;',
  '        queueMicrotask(() => {',
  '          if (cleanupGeneration.current !== scheduledGeneration) return;',
  '          currentRoot.unmount();',
  '          if (root.current === currentRoot) root.current = null;',
  '        });',
].join('\n')

await applyPatch(htmlPath, [
  [rootLine, rootReplacement],
  [createRootLine, createRootReplacement],
  [cleanupLine, cleanupReplacement],
], 'Drei Html')

await applyPatch('node_modules/three-stdlib/loaders/GLTFLoader.js', [
  [
    `if (materialParams.iridescenceThicknessRange === void 0) {
      materialParams.iridescenceThicknessRange = [100, 400];
    }`,
    `if (materialParams.iridescenceThicknessMinimum === void 0) {
      materialParams.iridescenceThicknessMinimum = 100;
    }
    if (materialParams.iridescenceThicknessMaximum === void 0) {
      materialParams.iridescenceThicknessMaximum = 400;
    }`,
  ],
  [
    'materialParams.iridescenceThicknessRange[0] = extension.iridescenceThicknessMinimum;',
    'materialParams.iridescenceThicknessMinimum = extension.iridescenceThicknessMinimum;',
  ],
  [
    'materialParams.iridescenceThicknessRange[1] = extension.iridescenceThicknessMaximum;',
    'materialParams.iridescenceThicknessMaximum = extension.iridescenceThicknessMaximum;',
  ],
], 'three-stdlib GLTFLoader')
