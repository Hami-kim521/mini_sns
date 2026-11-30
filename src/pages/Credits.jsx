import credits from '../lib/credits.json'
import { useLang } from '../lib/i18n.jsx'
import { imageSrc } from '../lib/supabase.js'

export default function Credits() {
  const { t } = useLang()
  return (
    <div className="page">
      <h1>{t('credits')}</h1>
      <p className="note">Wikimedia Commons · resized to 960px</p>
      <ul className="credits">
        {Object.entries(credits).map(([file, c]) => (
          <li key={file}>
            <img src={imageSrc(`images/${file}`)} alt="" loading="lazy" />
            <div>
              <a href={c.source} target="_blank" rel="noreferrer">{c.title}</a>
              <small>{c.attribution || c.author} · {c.license}</small>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
