'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Button, Text } from '@primer/react'
import { XIcon } from '@primer/octicons-react'
import { authClient } from '@/lib/auth-client'
import { GoogleIcon } from './google-icon'

const ERRORS: Record<string, string> = {
  access_denied: 'Connexion annulée.',
  cancelled: 'Connexion annulée.',
  email_not_verified: 'Ce compte Google n’est pas vérifié.',
}

/** Popup de connexion ouverte directement depuis la page d'accueil. */
export function LoginPopupHost() {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [callbackURL, setCallbackURL] = useState('/')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [localError, setLocalError] = useState<string | null>(null)
  const closeRef = useRef<HTMLButtonElement>(null)

  const close = useCallback(() => {
    setOpen(false)
    setLocalError(null)
    if (new URLSearchParams(window.location.search).has('login')) router.replace('/')
  }, [router])

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    if (params.get('login') !== '1') return
    // Ouverture unique depuis l'URL : aucun état dérivé pendant le rendu.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCallbackURL(params.get('callbackURL') ?? '/')
    const code = params.get('error')
    setError(code ? (ERRORS[code] ?? 'Connexion impossible. Réessayez.') : null)
    setOpen(true)
  }, [])

  useEffect(() => {
    if (!open) return
    closeRef.current?.focus()
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [open, close])

  async function signIn() {
    setBusy(true)
    setLocalError(null)
    const result = await authClient.signIn.social({ provider: 'google', callbackURL })
    if (result.error) {
      setLocalError('Connexion impossible. Réessayez.')
      setBusy(false)
    }
  }

  if (!open) return null

  return (
    <div
      className="wasp-login-overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) close()
      }}
    >
      <div className="wasp-login-dialog" role="dialog" aria-modal="true" aria-label="Connexion">
        <button
          ref={closeRef}
          type="button"
          className="wasp-login-close"
          onClick={close}
          aria-label="Fermer"
        >
          <XIcon size={20} />
        </button>
        <div className="wasp-login-art">
          <Image
            src="/auth.png"
            alt=""
            width={1600}
            height={1600}
            priority
            className="wasp-login-art-image"
          />
          <Image
            src="/wasp-05.png"
            alt="Wasp"
            width={2825}
            height={1061}
            priority
            className="wasp-login-logo"
          />
        </div>
        <Button variant="default" size="large" disabled={busy} onClick={() => void signIn()}>
          <GoogleIcon size={20} />
          {busy ? 'Redirection vers Google…' : 'Continuer avec Google'}
        </Button>
        {(error ?? localError) && (
          <Text role="alert" className="wasp-auth-error">
            {error ?? localError}
          </Text>
        )}
        <Text size="small" className="wasp-login-footnote">
          En vous connectant, vous gardez le contrôle de vos clés de chiffrement et vous acceptez
          nos <Link href="/conditions">conditions d’utilisation</Link>.
        </Text>
      </div>
    </div>
  )
}
