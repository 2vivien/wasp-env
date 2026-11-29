import { eq } from 'drizzle-orm'
import { redirect } from 'next/navigation'
import { getCurrentSession } from '@/lib/auth/session'
import { db } from '@/lib/db'
import { profiles } from '@/lib/db/schema'
import { SettingsWorkspace } from '@/components/settings/settings-workspace'

export const dynamic = 'force-dynamic'

export default async function SettingsPage() {
  const session = await getCurrentSession()
  if (!session?.user) redirect('/login?callbackURL=%2Fsettings')
  const [profile] = await db
    .select({
      handle: profiles.handle,
      displayName: profiles.displayName,
      avatarUrl: profiles.avatarUrl,
      bio: profiles.bio,
    })
    .from(profiles)
    .where(eq(profiles.userId, session.user.id))
    .limit(1)

  return (
    <SettingsWorkspace
      user={{
        name: session.user.name,
        email: session.user.email,
        image: session.user.image ?? null,
      }}
      profile={profile ?? null}
    />
  )
}
