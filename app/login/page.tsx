import Image from 'next/image'
import Link from 'next/link'
import { XIcon } from '@primer/octicons-react'
import { Text } from '@primer/react'
import { auth } from '@/lib/auth'
import { safeCallbackPath } from '@/lib/auth/paths'
import { GoogleSignInButton } from '@/components/auth/google-sign-in-button'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'

type LoginPageProps = {
  searchParams: Promise<{ error?: string; callbackURL?: string | string[] }>
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const query = await searchParams
  const callbackPath = safeCallbackPath(
    typeof query.callbackURL === 'string' ? query.callbackURL : undefined,
  )
  const session = await auth.api.getSession({ headers: await headers() })
  if (session?.user) redirect(callbackPath)

  const errorMessage =
    query.error === 'access_denied' || query.error === 'cancelled'
      ? 'Connexion annulée.'
      : query.error === 'email_not_verified'
        ? 'Ce compte Google n’est pas vérifié.'
        : query.error
          ? 'Connexion impossible. Réessayez.'
          : null

  return (
    <main className="wasp-login-wrap">
      <section className="wasp-login-card wasp-login-popup" aria-label="Connexion">
        <Link href="/" className="wasp-login-close" aria-label="Fermer la connexion">
          <XIcon size={20} />
        </Link>
        <div className="wasp-login-art">
          <Image
            src="/auth.jpg"
            alt=""
            width={1600}
            height={1600}
            priority
            className="wasp-login-art-image"
          />
        </div>
        <GoogleSignInButton callbackURL={callbackPath} />
        {errorMessage && (
          <Text role="alert" className="wasp-auth-error">
            {errorMessage}
          </Text>
        )}
        <Text size="small" className="wasp-login-footnote">
          En vous connectant, vous gardez le contrôle de vos clés de chiffrement et vous acceptez
          nos <Link href="/conditions">conditions d’utilisation</Link>.
        </Text>
      </section>
    </main>
  )
}
