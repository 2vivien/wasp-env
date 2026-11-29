import { describe, expect, it } from 'vitest'
import { buildBrevoPayload } from './notifications'

describe('notifications e-mail', () => {
  it('construit un payload Brevo sans exposer la clé API', () => {
    const payload = buildBrevoPayload({
      to: 'destinataire@example.test',
      subject: 'Partage reçu',
      text: 'Une personne vous a partagé un secret.',
    })
    expect(payload.to).toEqual([{ email: 'destinataire@example.test' }])
    expect(payload.subject).toBe('Partage reçu')
    expect(payload.textContent).toContain('partagé')
    expect(JSON.stringify(payload)).not.toContain('BREVO_API_KEY')
  })
})
