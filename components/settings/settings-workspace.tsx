'use client'

import { useSyncExternalStore, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Button, Heading, Text, TextInput, Textarea } from '@primer/react'
import { preferencesStore, savePreferences, type Preferences } from '@/lib/preferences'
import { SecurityBackup } from '@/components/security/security-backup'
import { IdentityKeyMaintenance } from '@/components/security/identity-key-maintenance'
import { SignOutButton } from './sign-out-button'
import {
  ChevronRightIcon,
  DatabaseIcon,
  PaintbrushIcon,
  PersonIcon,
  ShieldIcon,
} from '@primer/octicons-react'

type Profile = {
  handle: string | null
  displayName: string | null
  avatarUrl: string | null
  bio: string | null
}

export function SettingsWorkspace({
  user,
  profile,
}: {
  user: { name: string; email: string; image: string | null }
  profile: Profile | null
}) {
  const preferences = useSyncExternalStore(
    preferencesStore.subscribe,
    preferencesStore.getSnapshot,
    preferencesStore.getServerSnapshot,
  )
  const update = (patch: Partial<Preferences>) => savePreferences(patch)
  const [displayName, setDisplayName] = useState(profile?.displayName ?? '')
  const [handle, setHandle] = useState(profile?.handle ?? '')
  const [bio, setBio] = useState(profile?.bio ?? '')
  const [status, setStatus] = useState('')
  const [busy, setBusy] = useState(false)

  async function saveAccount() {
    setBusy(true)
    setStatus('')
    try {
      const response = await fetch('/api/me/profile', {
        method: 'PATCH',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ displayName: displayName.trim() || null, bio: bio || null }),
      })
      if (!response.ok) throw new Error('Profil non enregistré')

      if (handle && handle !== profile?.handle) {
        const handleResponse = await fetch('/api/me/handle', {
          method: 'PUT',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ handle }),
        })
        if (!handleResponse.ok) {
          const body = (await handleResponse.json()) as { error?: { code?: string } }
          setStatus(
            body.error?.code === 'HANDLE_CHANGE_COOLDOWN'
              ? 'Le nom d’utilisateur est modifiable une fois tous les 30 jours.'
              : 'Nom d’utilisateur indisponible ou invalide.',
          )
          return
        }
      }
      setStatus('Compte mis à jour.')
    } catch {
      setStatus('Mise à jour impossible. Réessayez.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="wasp-dashboard-content wasp-settings" aria-labelledby="settings-title">
      <Heading as="h1" id="settings-title">
        Réglages
      </Heading>
      <div className="wasp-settings-layout">
        <aside className="wasp-settings-menu" aria-label="Sections des réglages">
          <div className="wasp-settings-menu-profile">
            {user.image ? (
              <Image
                src={user.image}
                alt=""
                width={44}
                height={44}
                unoptimized
                className="wasp-user-avatar"
              />
            ) : (
              <span className="wasp-settings-avatar">
                <PersonIcon size={20} aria-hidden="true" />
              </span>
            )}
            <div>
              <Text size="small">{profile?.handle ?? user.name}</Text>
              <Text size="small">{user.email}</Text>
            </div>
          </div>
          <nav className="wasp-settings-menu-nav">
            <a href="#compte">
              <PersonIcon size={16} aria-hidden="true" />
              <span>Compte</span>
              <ChevronRightIcon size={16} aria-hidden="true" />
            </a>
            <a href="#apparence">
              <PaintbrushIcon size={16} aria-hidden="true" />
              <span>Apparence</span>
              <ChevronRightIcon size={16} aria-hidden="true" />
            </a>
            <a href="#securite">
              <ShieldIcon size={16} aria-hidden="true" />
              <span>Sécurité</span>
              <ChevronRightIcon size={16} aria-hidden="true" />
            </a>
            <a href="#donnees">
              <DatabaseIcon size={16} aria-hidden="true" />
              <span>Données</span>
              <ChevronRightIcon size={16} aria-hidden="true" />
            </a>
          </nav>
          <div className="wasp-settings-menu-footer">
            <SignOutButton />
          </div>
        </aside>

        <div className="wasp-settings-panels">
          <section className="wasp-vault-card" id="compte" aria-labelledby="account-title">
            <Heading as="h2" id="account-title">
              Compte
            </Heading>
            <div className="wasp-settings-identity">
              {user.image ? (
                <Image
                  src={user.image}
                  alt=""
                  width={44}
                  height={44}
                  unoptimized
                  className="wasp-user-avatar"
                />
              ) : (
                <span className="wasp-settings-avatar">
                  <PersonIcon size={20} aria-hidden="true" />
                </span>
              )}
              <div>
                <Text size="small">{displayName || user.name}</Text>
                <Text size="small">{user.email}</Text>
              </div>
            </div>
            <label className="wasp-field">
              <span>Nom affiché</span>
              <TextInput
                value={displayName}
                maxLength={50}
                onChange={(event) => setDisplayName(event.target.value)}
              />
            </label>
            <label className="wasp-field">
              <span>Nom d’utilisateur</span>
              <TextInput
                value={handle}
                maxLength={20}
                onChange={(event) => setHandle(event.target.value)}
              />
            </label>
            <label className="wasp-field">
              <span>Biographie</span>
              <Textarea
                value={bio}
                maxLength={160}
                rows={3}
                onChange={(event) => setBio(event.target.value)}
              />
            </label>
            <div className="wasp-inline-action">
              <Button variant="default" disabled={busy} onClick={() => void saveAccount()}>
                {busy ? 'Enregistrement…' : 'Enregistrer le profil'}
              </Button>
            </div>
            {status && (
              <Text size="small" role="status">
                {status}
              </Text>
            )}
          </section>

          <section className="wasp-vault-card" id="apparence" aria-labelledby="appearance-title">
            <Heading as="h2" id="appearance-title">
              Apparence
            </Heading>
            <label className="wasp-field">
              <span>Thème</span>
              <select
                value={preferences.theme}
                onChange={(event) => update({ theme: event.target.value as Preferences['theme'] })}
              >
                <option value="light">Clair</option>
                <option value="dark">Sombre</option>
                <option value="system">Système</option>
              </select>
            </label>
            <label className="wasp-field">
              <span>Densité</span>
              <select
                value={preferences.density}
                onChange={(event) =>
                  update({ density: event.target.value as Preferences['density'] })
                }
              >
                <option value="comfortable">Confortable</option>
                <option value="compact">Compact</option>
              </select>
            </label>
            <label className="wasp-field">
              <span>Barre latérale repliée</span>
              <input
                type="checkbox"
                checked={preferences.sidebarCollapsed}
                onChange={(event) => update({ sidebarCollapsed: event.target.checked })}
              />
            </label>
            <Text size="small">Langue : Français. Prêt pour l’anglais.</Text>
          </section>

          <section className="wasp-vault-card" id="securite" aria-labelledby="security-title">
            <Heading as="h2" id="security-title">
              Sécurité
            </Heading>
            <label className="wasp-field">
              <span>Verrouillage automatique (minutes)</span>
              <TextInput
                type="number"
                min={1}
                max={120}
                value={preferences.idleMinutes}
                onChange={(event) => update({ idleMinutes: Number(event.target.value) })}
              />
            </label>
            <label className="wasp-field">
              <span>Délai de révélation (secondes)</span>
              <TextInput
                type="number"
                min={5}
                max={60}
                value={preferences.revealSeconds}
                onChange={(event) => update({ revealSeconds: Number(event.target.value) })}
              />
            </label>
            <label className="wasp-field">
              <span>Effacement du presse-papiers (secondes)</span>
              <TextInput
                type="number"
                min={10}
                max={120}
                value={preferences.clipboardSeconds}
                onChange={(event) => update({ clipboardSeconds: Number(event.target.value) })}
              />
            </label>
            <label className="wasp-field">
              <span>Remasquer à la perte de focus</span>
              <input
                type="checkbox"
                checked={preferences.remaskOnBlur}
                onChange={(event) => update({ remaskOnBlur: event.target.checked })}
              />
            </label>
            <IdentityKeyMaintenance />
            <div className="wasp-inline-action">
              <Button as={Link} href="/security">
                Phrase, récupération et sessions
              </Button>
              <Button as={Link} href="/activity">
                Journal d’activité
              </Button>
            </div>
          </section>

          <section className="wasp-vault-card" id="donnees" aria-labelledby="data-title">
            <Heading as="h2" id="data-title">
              Données
            </Heading>
            <SecurityBackup />
          </section>
        </div>
      </div>
    </section>
  )
}
