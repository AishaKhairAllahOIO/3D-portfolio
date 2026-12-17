import { ACCENTS, type GuestNote } from '@/domain'
import type { GuestNoteRepository } from '@/application'

const BASE = 'https://api.jsonbin.io/v3/b'
// the wall shows 9 notes and the panel lists up to 12 — keep enough on the server
const MAX_KEPT = 24

const isNote = (x: unknown): x is GuestNote => {
  const n = x as GuestNote
  return (
    !!n &&
    typeof n.id === 'string' &&
    typeof n.author === 'string' &&
    typeof n.message === 'string' &&
    typeof n.createdAt === 'number' &&
    (ACCENTS as readonly string[]).includes(n.accent)
  )
}

/**
 * Shared guest-notes wall backed by JSONBin.io (https://jsonbin.io).
 * Every visitor reads the same bin, so a note stuck by one visitor shows up
 * for everybody (the wall also refreshes periodically — see NotesLoader).
 *
 * Setup (one-time, free):
 *  1. Create an account at jsonbin.io — use a dedicated account for this site,
 *     because the write key ends up inside the public bundle and anyone can
 *     read it. A dedicated account limits the damage to this one bin.
 *  2. Create a new Bin with initial content: []
 *  3. Set the bin to PUBLIC (reads need no key) or PRIVATE (reads need key too)
 *  4. Copy your Master Key  →  VITE_JSONBIN_KEY
 *  5. Copy the Bin ID       →  VITE_JSONBIN_BIN_ID
 *  6. Add both to .env.local (never commit that file)
 *
 * How it works:
 *  - list()  → GET  /v3/b/{id}/latest   (reads the JSON array)
 *  - add()   → PUT  /v3/b/{id}          (writes the whole updated array back)
 *
 * Concurrency note: JSONBin has no atomic append. Two simultaneous visitors
 * doing add() at the same instant may lose one note. For a portfolio demo
 * this is an acceptable trade-off; for production use a real DB.
 */
export class JsonBinGuestNoteRepository implements GuestNoteRepository {
  constructor(
    private readonly binId: string,
    private readonly apiKey: string = '',
    private readonly seed: readonly GuestNote[] = [],
  ) {}

  async list(): Promise<readonly GuestNote[]> {
    const headers: Record<string, string> = {}
    if (this.apiKey) headers['X-Master-Key'] = this.apiKey
    const res = await fetch(`${BASE}/${this.binId}/latest`, { headers })
    if (!res.ok) return [...this.seed]
    const json = (await res.json()) as { record: unknown }
    const data = json?.record
    return Array.isArray(data) ? data.filter(isNote) : [...this.seed]
  }

  async add(note: GuestNote): Promise<void> {
    if (!this.apiKey) throw new Error('JSONBin write key missing (VITE_JSONBIN_KEY)')
    // read → prepend → write back
    const current = await this.list()
    const updated = [note, ...current.filter((n) => n.id !== note.id)].slice(0, MAX_KEPT)
    const res = await fetch(`${BASE}/${this.binId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'X-Master-Key': this.apiKey,
        'X-Bin-Versioning': 'false', // don't pile up a version per note
      },
      body: JSON.stringify(updated),
    })
    if (!res.ok) throw new Error(`JSONBin write failed (${res.status})`)
  }
}
