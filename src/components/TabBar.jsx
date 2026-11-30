import { NavLink } from 'react-router-dom'
import { useLang } from '../lib/i18n.jsx'

const ICONS = {
  home: 'M3 11 12 3l9 8M5 10v10h5v-6h4v6h5V10',
  grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  pen: 'M4 20h4L20 8l-4-4L4 16zM14 6l4 4',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 4-6 8-6s8 2 8 6',
}
const TABS = [
  ['/', 'home', 'tabHome'], ['/posts', 'grid', 'tabCategory'],
  ['/write', 'pen', 'tabPost'], ['/my', 'user', 'tabMy'],
]

export default function TabBar() {
  const { t } = useLang()
  return (
    <nav className="tabbar">
      {TABS.map(([to, icon, label]) => (
        <NavLink key={to} to={to} end={to === '/'}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d={ICONS[icon]} /></svg>
          <span>{t(label)}</span>
        </NavLink>
      ))}
    </nav>
  )
}
