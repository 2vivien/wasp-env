import 'server-only'
import { eq } from 'drizzle-orm'
import { db } from './db'
import { notifications, user } from './db/schema'
import { env } from './env'

export type NotificationInput = {
  userId: string
  kind: string
  message: string
  targetKind?: string
  targetId?: string
}

export function buildBrevoPayload(input: { to: string; subject: string; text: string }) {
  return {
    sender: { email: env.BREVO_FROM_EMAIL ?? '', name: env.BREVO_FROM_NAME ?? 'Wasp' },
    to: [{ email: input.to }],
    subject: input.subject,
    textContent: input.text,
  }
}

async function sendEmail(to: string, message: string) {
  if (!env.BREVO_API_KEY || !env.BREVO_FROM_EMAIL) return
  try {
    await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'api-key': env.BREVO_API_KEY,
      },
      body: JSON.stringify(
        buildBrevoPayload({
          to,
          subject: 'Notification Wasp',
          text: message,
        }),
      ),
    })
  } catch {
    // L'e-mail est best-effort : la notification applicative reste enregistrée.
  }
}

export async function notify(input: NotificationInput) {
  await db.insert(notifications).values({
    id: crypto.randomUUID(),
    userId: input.userId,
    kind: input.kind,
    message: input.message,
    targetKind: input.targetKind ?? null,
    targetId: input.targetId ?? null,
  })
  const [recipient] = await db
    .select({ email: user.email })
    .from(user)
    .where(eq(user.id, input.userId))
    .limit(1)
  if (recipient) await sendEmail(recipient.email, input.message)
}
