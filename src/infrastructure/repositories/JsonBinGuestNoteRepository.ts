import { ACCENTS, type GuestNote } from '@/domain'
import type { GuestNoteRepository } from '@/application'

const BASE = 'https://api.jsonbin.io/v3/b'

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

export class JsonBinGuestNoteRepository implements GuestNoteRepository {
  private pendingList: Promise<readonly GuestNote[]> | null = null
  private pendingWrite: Promise<void> = Promise.resolve()

  constructor(
    private readonly binId: string,
    private readonly apiKey: string = '',
  ) {}

  list(): Promise<readonly GuestNote[]> {
    if (this.pendingList) return this.pendingList
    const pending = this.fetchList()
    this.pendingList = pending
    void pending.then(
      () => {
        if (this.pendingList === pending) this.pendingList = null
      },
      () => {
        if (this.pendingList === pending) this.pendingList = null
      },
    )
    return pending
  }

  private async fetchList(): Promise<readonly GuestNote[]> {
    const headers: Record<string, string> = {}
    if (this.apiKey) headers['X-Master-Key'] = this.apiKey
    const res = await fetch(`${BASE}/${this.binId}/latest`, { headers })
    if (!res.ok) throw new Error(`JSONBin read failed (${res.status})`)
    const json: unknown = await res.json()
    if (typeof json !== 'object' || json === null || !('record' in json) || !Array.isArray(json.record)) {
      throw new TypeError('JSONBin response must contain a record array')
    }
    return json.record.filter(isNote)
  }

  async add(note: GuestNote): Promise<void> {
    if (!this.apiKey) throw new Error('JSONBin write key missing (VITE_JSONBIN_KEY)')

    const write = async () => {
      const current = await this.list()
      const updated = [note, ...current.filter((n) => n.id !== note.id)].slice(0, MAX_KEPT)
      const res = await fetch(`${BASE}/${this.binId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'X-Master-Key': this.apiKey,
          'X-Bin-Versioning': 'false',
        },
        body: JSON.stringify(updated),
      })
      if (!res.ok) throw new Error(`JSONBin write failed (${res.status})`)
    }

    const pending = this.pendingWrite.then(write, write)
    this.pendingWrite = pending
    await pending
  }
}
