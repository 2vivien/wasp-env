import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { auth } from '@/lib/auth'
import { safeCallbackPath } from '@/lib/auth/paths'

type LoginPageProps = {
  searchParams: Promise<{ error?: string | string[]; callbackURL?: string | string[] }>
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const query = await searchParams
  const callbackPath = safeCallbackPath(
    typeof query.callbackURL === 'string' ? query.callbackURL : undefined,
  )
  const session = await auth.api.getSession({ headers: await headers() })
  if (session?.user) redirect(callbackPath)

  const params = new URLSearchParams({ login: '1', callbackURL: callbackPath })
  const code = typeof query.error === 'string' ? query.error : undefined
  if (code) params.set('error', code)
  redirect(`/?${params.toString()}`)
}
