'use client'

import { useSyncExternalStore, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Button, Heading, Text, TextInput, Textarea, ToggleSwitch } from '@primer/react'
import { ChevronRightIcon, PersonIcon } from '@primer/octicons-react'
import { preferencesStore, savePreferences, type Preferences } from '@/lib/preferences'
import { SecurityBackup } from '@/components/security/security-backup'
import { IdentityKeyMaintenance } from '@/components/security/identity-key-maintenance'
import { SignOutButton } from './sign-out-button'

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
      setStatus('Compte mis à jour.')
    } catch {
      setStatus('Mise à jour impossible. Réessayez.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="wasp-dashboard-content wasp-settings-page" aria-labelledby="settings-title">
      <Heading as="h1" id="settings-title">
        Réglages
      </Heading>
      <div className="wasp-settings-column">
        <div className="wasp-settings-profile-card">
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
            <Text>{profile?.handle ?? user.name}</Text>
            <Text size="small">{user.email}</Text>
          </div>
        </div>

        <Text className="wasp-settings-group-label">Général</Text>
        <div className="wasp-settings-group">
          <div className="wasp-settings-row" id="theme-label">
            <Text>Thème</Text>
            <select
              aria-labelledby="theme-label"
              value={preferences.theme}
              onChange={(event) => update({ theme: event.target.value as Preferences['theme'] })}
            >
              <option value="light">Clair</option>
              <option value="dark">Sombre</option>
              <option value="system">Système</option>
            </select>
          </div>
          <div className="wasp-settings-row" id="language-label">
            <Text>Langue</Text>
            <select
              aria-labelledby="language-label"
              value={preferences.language}
              onChange={() => update({ language: 'fr' })}
            >
              <option value="fr">Français</option>
            </select>
          </div>
          <div className="wasp-settings-row" id="density-label">
            <Text>Densité</Text>
            <select
              aria-labelledby="density-label"
              value={preferences.density}
              onChange={(event) =>
                update({ density: event.target.value as Preferences['density'] })
              }
            >
              <option value="comfortable">Confortable</option>
              <option value="compact">Compact</option>
            </select>
          </div>
          <div className="wasp-settings-row" id="sidebar-label">
            <Text>Barre latérale repliée</Text>
            <ToggleSwitch
              aria-labelledby="sidebar-label"
              checked={preferences.sidebarCollapsed}
              onChange={(checked) => update({ sidebarCollapsed: checked })}
            />
          </div>
          <div className="wasp-settings-row" id="remask-label">
            <Text>Remasquer à la perte de focus</Text>
            <ToggleSwitch
              aria-labelledby="remask-label"
              checked={preferences.remaskOnBlur}
              onChange={(checked) => update({ remaskOnBlur: checked })}
            />
          </div>
        </div>

        <Text className="wasp-settings-group-label">Compte</Text>
        <div className="wasp-settings-group">
          <div className="wasp-settings-row">
            <Text>Nom affiché</Text>
            <TextInput
              aria-label="Nom affiché"
              value={displayName}
              maxLength={50}
              onChange={(event) => setDisplayName(event.target.value)}
            />
          </div>
          <div className="wasp-settings-row">
            <Text>Biographie</Text>
            <Textarea
              aria-label="Biographie"
              value={bio}
              maxLength={160}
              rows={2}
              onChange={(event) => setBio(event.target.value)}
            />
          </div>
          <div className="wasp-settings-row">
            <Button variant="default" disabled={busy} onClick={() => void saveAccount()}>
              {busy ? 'Enregistrement…' : 'Enregistrer le profil'}
            </Button>
          </div>
          {status && (
            <div className="wasp-settings-row">
              <Text size="small" role="status">
                {status}
              </Text>
            </div>
          )}
          <Link className="wasp-settings-link" href="/security">
            Phrase, récupération et sessions <ChevronRightIcon size={16} aria-hidden="true" />
          </Link>
          <Link className="wasp-settings-link" href="/activity">
            Journal d’activité <ChevronRightIcon size={16} aria-hidden="true" />
          </Link>
          <Link className="wasp-settings-link" href="/conditions">
            Conditions d’utilisation <ChevronRightIcon size={16} aria-hidden="true" />
          </Link>
          <div className="wasp-settings-row">
            <SignOutButton />
          </div>
        </div>

        <Text className="wasp-settings-group-label">Sécurité</Text>
        <div className="wasp-settings-group">
          <div className="wasp-settings-row">
            <Text>Verrouillage automatique (minutes)</Text>
            <TextInput
              aria-label="Verrouillage automatique"
              type="number"
              min={1}
              max={120}
              value={preferences.idleMinutes}
              onChange={(event) => update({ idleMinutes: Number(event.target.value) })}
            />
          </div>
          <div className="wasp-settings-row">
            <Text>Délai de révélation (secondes)</Text>
            <TextInput
              aria-label="Délai de révélation"
              type="number"
              min={5}
              max={60}
              value={preferences.revealSeconds}
              onChange={(event) => update({ revealSeconds: Number(event.target.value) })}
            />
          </div>
          <div className="wasp-settings-row">
            <Text>Effacement du presse-papiers (secondes)</Text>
            <TextInput
              aria-label="Effacement du presse-papiers"
              type="number"
              min={10}
              max={120}
              value={preferences.clipboardSeconds}
              onChange={(event) => update({ clipboardSeconds: Number(event.target.value) })}
            />
          </div>
          <IdentityKeyMaintenance />
        </div>

        <Text className="wasp-settings-group-label">Données</Text>
        <div className="wasp-settings-group wasp-settings-group-flat">
          <SecurityBackup />
        </div>
      </div>
    </section>
  )
}
