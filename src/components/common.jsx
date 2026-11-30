import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useLang } from '../lib/i18n.jsx'
import { imageSrc } from '../lib/supabase.js'

export function Status({ loading, error, empty, onRetry, emptyText }) {
  const { t } = useLang()
  if (loading) return <p className="status" role="status">{t('loading')}</p>
  if (error) {
    return (
      <div className="status" role="alert">
        <p>{t('error')}</p>
        {onRetry && <button className="btn ghost" onClick={onRetry}>{t('retry')}</button>}
      </div>
    )
  }
  if (empty) return <p className="status">{emptyText ?? t('empty')}</p>
  return null
}

export function LoginRequired() {
  const { t } = useLang()
  return (
    <div className="status">
      <p>{t('needLogin')}</p>
      <Link className="btn" to="/auth">{t('goLogin')}</Link>
    </div>
  )
}

export function Avatar({ user, size = 36 }) {
  const style = { width: size, height: size }
  return user?.avatar_url
    ? <img className="avatar" src={user.avatar_url} alt="" style={style} />
    : <span className="avatar" style={style} aria-hidden="true">{user?.display_name?.[0] ?? '?'}</span>
}

// 실수로 지우지 않도록 두 번 눌러야 삭제됩니다.
export function DeleteButton({ onConfirm }) {
  const { t } = useLang()
  const [armed, setArmed] = useState(false)
  useEffect(() => {
    if (!armed) return undefined
    const timer = setTimeout(() => setArmed(false), 3000)
    return () => clearTimeout(timer)
  }, [armed])
  return (
    <button type="button" className="text-btn danger"
      onClick={() => (armed ? onConfirm() : setArmed(true))}>
      {armed ? t('confirmDelete') : t('delete')}
    </button>
  )
}

export function PostCard({ post }) {
  const { t, pick } = useLang()
  return (
    <Link to={`/posts/${post.id}`} className="card">
      <div className="card-img">
        <img src={imageSrc(post.image_url)} alt={post.image_title ?? ''} loading="lazy" />
        <span className={`badge ${post.category}`}>{t(post.category)}</span>
      </div>
      <h3>{pick(post, 'title')}</h3>
      <p>{pick(post, 'location') || post.author?.display_name}</p>
      <small>♥ {post.likes_count}</small>
    </Link>
  )
}
