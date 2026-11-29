'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@primer/react'
import { SignOutIcon } from '@primer/octicons-react'
import { authClient } from '@/lib/auth-client'
import { broadcastVaultLock, lockKeyStore } from '@/src/crypto/key-store'

export function SignOutButton() {
  const router = useRouter()
  const [busy, setBusy] = useState(false)

  async function handleSignOut() {
    setBusy(true)
    lockKeyStore()
    broadcastVaultLock()
    const result = await authClient.signOut()
    router.replace('/')
    router.refresh()
    if (result.error) setBusy(false)
  }

  return (
    <Button variant="invisible" disabled={busy} onClick={() => void handleSignOut()}>
      <SignOutIcon size={16} aria-hidden="true" />
      {busy ? 'Déconnexion…' : 'Se déconnecter'}
    </Button>
  )
}
