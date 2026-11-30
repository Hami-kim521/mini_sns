import { Link } from 'react-router-dom'
import { useLang } from '../lib/i18n.jsx'

export default function Header() {
  const { lang, setLang } = useLang()
  return (
    <header className="header">
      <Link to="/" className="logo">Around<span>Busan</span></Link>
      <div className="lang" role="group" aria-label="Language">
        {[['ko', '한'], ['en', 'EN']].map(([code, label]) => (
          <button key={code} className={lang === code ? 'on' : ''} aria-pressed={lang === code}
            onClick={() => setLang(code)}>{label}</button>
        ))}
      </div>
    </header>
  )
}
