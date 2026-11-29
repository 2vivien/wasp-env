'use client'

import { useSyncExternalStore } from 'react'
import Link from 'next/link'
import { Button, Heading, Text, TextInput } from '@primer/react'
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

export function SettingsWorkspace({
  userEmail,
  userHandle,
}: {
  userEmail: string
  userHandle: string | null
}) {
  const preferences = useSyncExternalStore(
    preferencesStore.subscribe,
    preferencesStore.getSnapshot,
    preferencesStore.getServerSnapshot,
  )
  const update = (patch: Partial<Preferences>) => savePreferences(patch)

  return (
    <section className="wasp-dashboard-content wasp-settings" aria-labelledby="settings-title">
      <Heading as="h1" id="settings-title">
        Réglages
      </Heading>
      <div className="wasp-settings-layout">
        <aside className="wasp-settings-menu" aria-label="Sections des réglages">
          <div className="wasp-settings-menu-profile">
            <span className="wasp-settings-avatar">
              <PersonIcon size={20} aria-hidden="true" />
            </span>
            <div>
              <Text size="small">{userHandle ? `@${userHandle}` : 'Profil'}</Text>
              <Text size="small">{userEmail}</Text>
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
              <span className="wasp-settings-avatar">
                <PersonIcon size={20} aria-hidden="true" />
              </span>
              <div>
                <Text size="small">{userHandle ? `@${userHandle}` : 'Profil'}</Text>
                <Text size="small">{userEmail}</Text>
              </div>
            </div>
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
