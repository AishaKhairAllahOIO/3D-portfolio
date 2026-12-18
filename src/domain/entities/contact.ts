export const CONTACT_KINDS = ['email', 'github', 'linkedin', 'instagram', 'behance', 'whatsapp'] as const
export type ContactKind = (typeof CONTACT_KINDS)[number]

export interface ContactLink {
  readonly id: string
  readonly kind: ContactKind
  readonly label: string
  readonly href: string
}
