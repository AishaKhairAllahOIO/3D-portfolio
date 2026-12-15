/** The room: back wall at z0, left wall at x0, floor at y = 0. A closed room, and you are inside it. */
export const ROOM = { x0: -4, x1: 4, z0: -2.6, z1: 3.8, height: 4.15 } as const

/** The front door sits in the right wall, at this z. */
export const DOOR_Z = 1.95

/** The little hallway behind the front door (outside the room, along +x). */
export const HALL = { depth: 3.9, width: 2.4, height: 2.7, cameraX: ROOM.x1 + 3.5 } as const
