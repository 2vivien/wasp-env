import { and, eq, isNull, ne, or } from 'drizzle-orm'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { profiles, vaults } from '@/lib/db/schema'
import { OnboardingStepper } from '@/components/identity/onboarding-stepper'
import { serverData } from '@/lib/server/guard'
import { ServerErrorNotice } from '@/components/layout/server-error-notice'

export default async function OnboardingPage() {
  const loaded = await serverData(async () => {
    const session = await auth.api.getSession({ headers: await headers() })
    if (!session?.user) return null
    const [profile] = await db
      .select({ userId: profiles.userId, handle: profiles.handle })
      .from(profiles)
      .where(eq(profiles.userId, session.user.id))
      .limit(1)

    if (!profile?.handle) {
      const source = session.user.name ?? 'membre'
      const base = source
        .normalize('NFKC')
        .toLowerCase()
        .replace(/[^a-z0-9_]/g, '')
        .slice(0, 16)
      const stem = base.length >= 3 ? base : 'membre'
      let handle = stem
      for (let attempt = 0; attempt < 5; attempt += 1) {
        const [taken] = await db
          .select({ userId: profiles.userId })
          .from(profiles)
          .where(
            and(
              eq(profiles.handleNormalized, handle),
              or(isNull(profiles.userId), ne(profiles.userId, session.user.id)),
            ),
          )
          .limit(1)
        if (!taken) break
        handle = `${stem.slice(0, 12)}${crypto.randomUUID().replace(/-/g, '').slice(0, 4)}`
      }
      if (profile) {
        await db
          .update(profiles)
          .set({ handle, handleNormalized: handle, updatedAt: new Date() })
          .where(eq(profiles.userId, session.user.id))
      } else {
        await db
          .insert(profiles)
          .values({
            userId: session.user.id,
            handle,
            handleNormalized: handle,
            onboardingStep: 'passphrase',
          })
          .onConflictDoNothing()
      }
    }
    const [vault] = await db
      .select({ id: vaults.id })
      .from(vaults)
      .where(eq(vaults.userId, session.user.id))
      .limit(1)
    return { hasHandle: Boolean(profile?.handle), hasVault: Boolean(vault) }
  })
  if (!loaded.ok) return <ServerErrorNotice retryHref="/login" />
  if (!loaded.value) redirect('/login?callbackURL=%2Fonboarding')
  if (loaded.value.hasVault) redirect('/dashboard')

  return <OnboardingStepper />
}
