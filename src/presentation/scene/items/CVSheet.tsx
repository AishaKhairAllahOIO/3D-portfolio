import { useEffect, useMemo } from 'react'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import { useLocale } from '../../hooks/useLocale'
import { usePortfolio } from '../../state/PortfolioContext'

function makeCvTexture(name: string, role: string) {
  const width = 512
  const height = 720
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('2D canvas is not supported')

  ctx.fillStyle = '#fffaf3'
  ctx.fillRect(0, 0, width, height)
  ctx.fillStyle = '#d8919d'
  ctx.fillRect(0, 0, width, 84)
  ctx.fillStyle = '#fffaf3'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = '700 42px Arial, sans-serif'
  ctx.fillText('CURRICULUM VITAE', width / 2, 43)

  ctx.fillStyle = '#4a3540'
  ctx.font = '700 30px Arial, sans-serif'
  ctx.fillText(name, width / 2, 122)
  ctx.fillStyle = '#8d5968'
  ctx.font = '500 21px Arial, sans-serif'
  ctx.fillText(role, width / 2, 151)
  ctx.fillStyle = '#665b5b'
  ctx.font = '15px Arial, sans-serif'
  ctx.fillText('Damascus, Syria | aishakhairallah262005@gmail.com', width / 2, 176)

  const left = 58
  const maxWidth = width - left * 2
  let y = 218
  const section = (title: string, paragraph: string) => {
    ctx.textAlign = 'left'
    ctx.textBaseline = 'alphabetic'
    ctx.fillStyle = '#b5546b'
    ctx.font = '700 22px Arial, sans-serif'
    ctx.fillText(title, left, y)
    y += 27
    ctx.fillStyle = '#51474a'
    ctx.font = '16px Arial, sans-serif'
    let line = ''
    for (const word of paragraph.split(/\s+/)) {
      const candidate = line ? `${line} ${word}` : word
      if (line && ctx.measureText(candidate).width > maxWidth) {
        ctx.fillText(line, left, y)
        line = word
        y += 20
      } else {
        line = candidate
      }
    }
    if (line) {
      ctx.fillText(line, left, y)
      y += 20
    }
    y += 9
  }

  section('PROFILE', 'Artificial Intelligence Engineering student and Frontend Developer focused on responsive web and mobile applications.')
  section('SKILLS', 'React 19, TypeScript, Flutter, REST APIs, Zustand, TanStack Query, Git, and Clean Architecture.')
  section('EXPERIENCE', 'Frontend Developer Trainee at Sanad Youth (120 hours). Led Kanz Tools user module and independently built Kanbot.')
  section('PROJECTS', 'School Management System · Kanz Tools · Kanbot · Sakan Go.')
  section('EDUCATION', 'B.E. Information Technology - Artificial Intelligence, Damascus University (expected 2028).')
  section('LANGUAGES', 'Arabic: Native · English: Intermediate.')

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  return texture
}

export function CVSheet() {
  const { portfolio } = usePortfolio()
  const { t } = useLocale()
  const texture = useMemo(
    () => makeCvTexture(t(portfolio.profile.name), t(portfolio.profile.role)),
    [portfolio.profile.name, portfolio.profile.role, t],
  )

  useEffect(() => () => texture.dispose(), [texture])
  return (
    <group rotation={[0, -0.08, 0]}>
      <RoundedBox args={[0.68, 0.018, 0.88]} radius={0.012} smoothness={3} position={[0, 0.01, 0]}>
        <meshStandardMaterial color="#fffaf3" roughness={0.95} />
      </RoundedBox>
      <mesh position={[0, 0.0205, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.64, 0.84]} />
        <meshBasicMaterial map={texture} toneMapped={false} />
      </mesh>
    </group>
  )
}
