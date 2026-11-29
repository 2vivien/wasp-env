import {
  ArchiveIcon,
  FileCodeIcon,
  GearIcon,
  HistoryIcon,
  HomeIcon,
  KeyIcon,
  LinkIcon,
  MailIcon,
  OrganizationIcon,
  PeopleIcon,
  ProjectIcon,
} from '@primer/octicons-react'
import type { NavItem } from './nav-items'

const ICONS = {
  dashboard: HomeIcon,
  vaults: ArchiveIcon,
  projects: ProjectIcon,
  secrets: KeyIcon,
  env: FileCodeIcon,
  shared: PeopleIcon,
  sharing: LinkIcon,
  invitations: MailIcon,
  groups: OrganizationIcon,
  activity: HistoryIcon,
  settings: GearIcon,
} satisfies Record<NavItem['key'], typeof HomeIcon>

export function NavIcon({ itemKey }: { itemKey: NavItem['key'] }) {
  const Icon = ICONS[itemKey]
  return <Icon size={16} aria-hidden="true" />
}
