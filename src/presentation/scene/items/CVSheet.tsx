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
  ctx.font = '700 38px Arial, sans-serif'
  ctx.fillText('CURRICULUM VITAE', width / 2, 43)

  ctx.fillStyle = '#4a3540'
  ctx.font = '700 27px Arial, sans-serif'
  ctx.fillText(name, width / 2, 122)
  ctx.fillStyle = '#8d5968'
  ctx.font = '500 18px Arial, sans-serif'
  ctx.fillText(role, width / 2, 151)
  ctx.fillStyle = '#665b5b'
  ctx.font = '12px Arial, sans-serif'
  ctx.fillText('Damascus, Syria | aishakhairallah262005@gmail.com', width / 2, 176)

  const left = 58
  const maxWidth = width - left * 2
  let y = 216
  const section = (title: string, paragraphs: string[]) => {
    ctx.textAlign = 'left'
    ctx.textBaseline = 'alphabetic'
    ctx.fillStyle = '#b5546b'
    ctx.font = '700 16px Arial, sans-serif'
    ctx.fillText(title, left, y)
    y += 14
    ctx.fillStyle = '#51474a'
    ctx.font = '12px Arial, sans-serif'
    for (const paragraph of paragraphs) {
      let line = ''
      for (const word of paragraph.split(/\s+/)) {
        const candidate = line ? `${line} ${word}` : word
        if (line && ctx.measureText(candidate).width > maxWidth) {
          ctx.fillText(line, left, y)
          line = word
          y += 15
        } else {
          line = candidate
        }
      }
      if (line) {
        ctx.fillText(line, left, y)
        y += 18
      }
    }
    y += 8
  }

  section('SUMMARY', [
    'Artificial Intelligence Engineering student and Frontend Developer building responsive web and mobile applications.',
    'React, TypeScript, Flutter, REST APIs, state management, Clean Architecture, and Git workflows.',
  ])
  section('CORE SKILLS', [
    'React 19, TypeScript, JavaScript, HTML5, CSS3, Tailwind CSS, Three.js, Flutter, Dart, BLoC.',
    'TanStack Query, Zustand, RESTful APIs, Git, GitHub, Python, C++, Java, PHP.',
  ])
  section('EXPERIENCE', [
    'Frontend Developer Trainee | Sanad Youth - Freelancers Hub',
    'Sep 13 - Dec 10, 2026 | 120 training hours.',
    'Led the user-facing module for Kanz Tools and independently built Kanbot.',
  ])
  section('KEY PROJECTS', [
    'School Management System - administrative web platform.',
    'Kanz Tools - equipment rental user platform (team project).',
    'Kanbot - AI-powered sprint and task management client.',
    'Sakan Go - real estate and apartment rental mobile platform.',
  ])
  section('EDUCATION & LANGUAGES', [
    'B.E. in Information Technology - Artificial Intelligence, Damascus University (2022 - Expected 2028).',
    'Arabic: Native | English: Intermediate.',
  ])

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
      <RoundedBox args={[0.58, 0.018, 0.78]} radius={0.012} smoothness={3} position={[0, 0.01, 0]}>
        <meshStandardMaterial color="#fffaf3" roughness={0.95} />
      </RoundedBox>
      <mesh position={[0, 0.0205, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.54, 0.74]} />
        <meshBasicMaterial map={texture} toneMapped={false} />
      </mesh>
    </group>
  )
}
