import type { SectionId } from '@/domain'
import { DOOR_Z, HALL } from './layout'

export type Vec3 = readonly [number, number, number]
export interface CameraView {
  position: Vec3
  target: Vec3
}

export const DOOR_ENTRY_SECONDS = 2.25
export const ENTRY_HOP_SECONDS = 0.45
export const DOOR_EXIT_SECONDS = 3.1

/** Where the camera stands for each section. Tweak the numbers to taste. */
export const CAMERA_VIEWS: Record<SectionId, CameraView> = {
  home: { position: [0.5, 1.95, 3.5], target: [0.0, 1.65, -1.0] },
  projects: { position: [0.0, 1.7, 0.7], target: [0.0, 1.35, -1.9] },
  skills: { position: [0.0, 2.7, 1.7], target: [0.0, 2.65, -2.5] },
  about: { position: [2.95, 2.15, 0.1], target: [2.95, 2.0, -2.57] },
  experience: { position: [1.95, 2.75, -0.75], target: [1.95, 2.5, 3.8] },
  contact: { position: [2.2, 1.95, -0.75], target: [3.58, 1.08, -0.75] },
  // the wall calendar on the left wall opens the memory gallery, so this view stands
  // in front of that calendar (the agenda), not by the name board on the right wall
  memory: { position: [-0.9, 2.1, -1.25], target: [-3.95, 2.25, -1.25] },
  notes: { position: [-1.95, 2.75, -0.75], target: [-1.95, 2.5, 3.8] },
}

/** In the hallway, facing the front door: where the visitor waits before entering (and ends up after leaving). */
export const HALLWAY_VIEW: CameraView = { position: [HALL.cameraX, 1.62, DOOR_Z], target: [3.0, 1.175, DOOR_Z] }

/** Just inside the doorway: the camera passes here on its way in and out. */
export const DOORWAY_VIEW: CameraView = { position: [3.3, 1.7, DOOR_Z], target: [2.0, 1.55, DOOR_Z] }
