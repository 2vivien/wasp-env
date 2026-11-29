'use client'

import { useState } from 'react'
import Link from 'next/link'
import useSWR from 'swr'
import { BellIcon } from '@primer/octicons-react'
import { Text } from '@primer/react'

type Notification = {
  id: string
  message: string
  kind: string
  targetKind: string | null
  targetId: string | null
  createdAt: string
  readAt: string | null
}

type Response = { notifications: Notification[]; unreadCount: number }

async function fetchNotifications(url: string): Promise<Response> {
  const response = await fetch(url, { cache: 'no-store' })
  if (!response.ok) throw new Error('Notifications indisponibles')
  return response.json() as Promise<Response>
}

export function NotificationsBell() {
  const [open, setOpen] = useState(false)
  const data = useSWR<Response>('/api/notifications', fetchNotifications, {
    refreshInterval: 60000,
  })

  async function markRead(id?: string) {
    await fetch('/api/notifications', {
      method: 'PATCH',
      headers: { 'content-type': 'application/json', origin: window.location.origin },
      body: JSON.stringify(id ? { id } : {}),
    })
    await data.mutate()
  }

  const count = data.data?.unreadCount ?? 0

  return (
    <div className="wasp-notifications">
      <button
        type="button"
        className="wasp-notifications-button"
        aria-label={`Notifications${count ? `, ${count} non lues` : ''}`}
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
      >
        <BellIcon size={18} aria-hidden="true" />
        {count > 0 && <span className="wasp-notifications-count">{count}</span>}
      </button>
      {open && (
        <div className="wasp-notifications-menu">
          <div className="wasp-notifications-head">
            <Text size="small">Notifications</Text>
            {count > 0 && (
              <button type="button" onClick={() => void markRead()}>
                Tout marquer comme lu
              </button>
            )}
          </div>
          {(data.data?.notifications.length ?? 0) === 0 && (
            <Text size="small">Aucune notification.</Text>
          )}
          {data.data?.notifications.map((item) => (
            <div className="wasp-notifications-item" key={item.id}>
              <Text size="small">{item.message}</Text>
              <div className="wasp-inline-action">
                <button type="button" onClick={() => void markRead(item.id)}>
                  Marquer comme lu
                </button>
                {item.targetKind === 'project' && item.targetId && (
                  <Link href={`/projects/${item.targetId}`} onClick={() => setOpen(false)}>
                    Ouvrir
                  </Link>
                )}
                {item.targetKind === 'secret' && item.targetId && (
                  <Link href={`/secrets/${item.targetId}`} onClick={() => setOpen(false)}>
                    Ouvrir
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
