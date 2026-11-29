'use client'

import { useCallback, useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import useSWR from 'swr'
import { Text } from '@primer/react'
import { PersonIcon } from '@primer/octicons-react'
import { loadPreferences } from '@/lib/preferences'
import { lockKeyStore, broadcastVaultLock } from '@/src/crypto/key-store'
import { CommandPalette } from './command-palette'
import { MOBILE_ITEMS, SIDEBAR_ITEMS } from './nav-items'
import { NavIcon } from './nav-icons'
import { NotificationsBell } from './notifications-bell'
import messages from '@/messages/fr.json'

const PUBLIC_PREFIXES = [
  '/',
  '/l',
  '/login',
  '/onboarding',
  '/share/private',
  '/unlock',
  '/conditions',
]

function isPublicPath(pathname: string): boolean {
  return PUBLIC_PREFIXES.some(
    (prefix) => pathname === prefix || (prefix !== '/' && pathname.startsWith(`${prefix}/`)),
  )
}

async function fetchMe(url: string) {
  const response = await fetch(url, { cache: 'no-store' })
  if (!response.ok) throw new Error('Profil indisponible')
  return response.json() as Promise<{
    profile: { handle: string | null } | null
    user: { name: string; email: string; image: string | null } | null
  }>
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [accountOpen, setAccountOpen] = useState(false)
  const profile = useSWR('/api/me', fetchMe, { revalidateOnFocus: false })

  const lock = useCallback(() => {
    lockKeyStore()
    broadcastVaultLock()
    router.refresh()
  }, [router])

  useEffect(() => {
    loadPreferences()
  }, [])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      if (target && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)) return
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setPaletteOpen(true)
      }
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'l') {
        event.preventDefault()
        lock()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [lock])

  if (isPublicPath(pathname)) return <>{children}</>

  return (
    <div className="wasp-app-shell">
      <aside className="wasp-sidebar" aria-label="Navigation principale">
        <div className="wasp-sidebar-top">
          <Link className="wasp-sidebar-brand" href="/dashboard" aria-label="Wasp, vue générale">
            <Image
              src="/wasp-05.png"
              alt="Wasp"
              width={2825}
              height={1061}
              className="wasp-brand-image"
              priority
            />
          </Link>
        </div>
        <nav>
          <ul>
            {SIDEBAR_ITEMS.map((item) => (
              <li key={item.href}>
                <Link href={item.href} aria-current={pathname === item.href ? 'page' : undefined}>
                  <NavIcon itemKey={item.key} />
                  <span>{messages.nav[item.key]}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="wasp-sidebar-footer">
          <div className="wasp-sidebar-identity">
            {profile.data?.user?.image ? (
              <Image
                src={profile.data.user.image}
                alt=""
                width={36}
                height={36}
                unoptimized
                className="wasp-user-avatar"
              />
            ) : (
              <span className="wasp-settings-avatar">
                <PersonIcon size={20} aria-hidden="true" />
              </span>
            )}
            <div>
              <Text size="small">
                {profile.data?.user?.name ?? profile.data?.profile?.handle ?? 'Profil'}
              </Text>
              <Text size="small">{profile.data?.user?.email ?? ''}</Text>
            </div>
          </div>
        </div>
      </aside>
      <div className="wasp-app-main">
        <header className="wasp-topbar">
          <div className="wasp-topbar-search">
            <input
              type="search"
              aria-label={messages.nav.search}
              placeholder={`${messages.nav.search}…`}
              value={searchQuery}
              onFocus={() => setPaletteOpen(true)}
              onChange={(event) => {
                setSearchQuery(event.target.value)
                setPaletteOpen(true)
              }}
            />
            <kbd>⌘K</kbd>
          </div>
          <NotificationsBell />
          <div className="wasp-topbar-account">
            <button
              type="button"
              className="wasp-sidebar-account-button"
              aria-label="Ouvrir le menu du compte"
              aria-expanded={accountOpen}
              onClick={() => setAccountOpen((current) => !current)}
            >
              {profile.data?.user?.image ? (
                <Image src={profile.data.user.image} alt="" width={32} height={32} unoptimized />
              ) : (
                <PersonIcon size={18} aria-hidden="true" />
              )}
            </button>
            {accountOpen && (
              <div className="wasp-sidebar-account-menu">
                <Link href="/settings" onClick={() => setAccountOpen(false)}>
                  Réglages
                </Link>
                <Link href="/security" onClick={() => setAccountOpen(false)}>
                  Sécurité
                </Link>
                <Link href="/activity" onClick={() => setAccountOpen(false)}>
                  Activité
                </Link>
                <Link href="/conditions" onClick={() => setAccountOpen(false)}>
                  Aide et conditions
                </Link>
              </div>
            )}
          </div>
        </header>
        <main className="wasp-app-content">{children}</main>
      </div>
      <nav className="wasp-mobile-nav" aria-label="Navigation mobile">
        {MOBILE_ITEMS.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            aria-current={pathname === item.href ? 'page' : undefined}
          >
            {messages.nav[item.key]}
          </Link>
        ))}
      </nav>
      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        initialQuery={searchQuery}
      />
    </div>
  )
}
