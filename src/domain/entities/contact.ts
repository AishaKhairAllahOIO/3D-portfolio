export const CONTACT_KINDS = ['email', 'github', 'linkedin', 'instagram', 'behance', 'whatsapp'] as const
export type ContactKind = (typeof CONTACT_KINDS)[number]

export interface ContactLink {
  readonly id: string
  readonly kind: ContactKind
  /** What the visitor sees, e.g. a handle or an address. */
  readonly label: string
  readonly href: string
}
