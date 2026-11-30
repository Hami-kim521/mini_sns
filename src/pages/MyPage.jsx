import { useState } from 'react'
import { Avatar, LoginRequired, PostCard, Status } from '../components/common.jsx'
import { useAuth } from '../lib/auth.jsx'
import { useLang } from '../lib/i18n.jsx'
import { uploadImage } from '../lib/images.js'
import { POST_SELECT, supabase } from '../lib/supabase.js'
import { useQuery } from '../lib/useQuery.js'

function ProfileForm({ onClose }) {
  const { t } = useLang()
  const { profile, session, refreshProfile } = useAuth()
  const [form, setForm] = useState({
    display_name: profile.display_name,
    username: profile.username,
    real_name: profile.real_name ?? '',
    bio: profile.bio ?? '',
  })
  const [avatar, setAvatar] = useState(null)
  const [busy, setBusy] = useState(false)
  const [errorKey, setErrorKey] = useState('')
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setErrorKey('')
    try {
      const update = {
        display_name: form.display_name.trim(),
        username: form.username,
        real_name: form.real_name.trim() || null,
        bio: form.bio.trim() || null,
      }
      if (avatar) update.avatar_url = (await uploadImage(avatar, session.user.id)).url
      const { error } = await supabase.from('ab_users').update(update).eq('id', profile.id)
      if (error) throw error
      await refreshProfile()
      onClose()
    } catch (error) {
      setErrorKey(error.code === '23505' ? 'usernameTaken' : 'error')
      setBusy(false)
    }
  }

  return (
    <form className="form" onSubmit={submit}>
      <label>{t('avatar')}
        <input type="file" accept="image/*" onChange={(e) => setAvatar(e.target.files[0] ?? null)} />
      </label>
      <label>{t('nickname')}<input value={form.display_name} onChange={set('display_name')} maxLength={30} required /></label>
      <label>{t('username')}
        <input value={form.username} onChange={set('username')} pattern="[a-z0-9_]{3,20}" required />
      </label>
      <label>{t('realName')}<input value={form.real_name} onChange={set('real_name')} maxLength={50} /></label>
      <label>{t('bio')}<textarea rows={3} value={form.bio} onChange={set('bio')} maxLength={200} /></label>
      {errorKey && <p className="form-error" role="alert">{t(errorKey)}</p>}
      <div className="two">
        <button type="button" className="btn ghost" onClick={onClose}>{t('cancel')}</button>
        <button className="btn" disabled={busy || !form.display_name.trim()}>{t('apply')}</button>
      </div>
    </form>
  )
}

function Dashboard() {
  const { t, formatDate } = useLang()
  const { profile } = useAuth()
  const [tab, setTab] = useState('myPosts')
  const [editing, setEditing] = useState(false)

  const mine = useQuery(() => supabase.from('ab_posts').select(POST_SELECT).eq('user_id', profile.id)
    .order('created_at', { ascending: false }), [profile.id])
  const saved = useQuery(() => supabase.from('ab_saved_posts')
    .select(`created_at, post:ab_posts!ab_saved_posts_post_id_fkey(${POST_SELECT})`)
    .eq('user_id', profile.id).order('created_at', { ascending: false }), [profile.id])
  const comments = useQuery(async () => {
    const { count, error } = await supabase.from('ab_comments')
      .select('id', { count: 'exact', head: true }).eq('user_id', profile.id)
    return { data: count, error }
  }, [profile.id])

  const list = tab === 'myPosts' ? mine : saved
  const posts = tab === 'myPosts' ? mine.data : saved.data?.map((row) => row.post)
  const stats = [
    ['posts', mine.data?.length],
    ['myLikes', profile.liked_post_ids.length],
    ['myComments', comments.data],
  ]

  return (
    <div className="page">
      <section className="profile">
        <Avatar user={profile} size={72} />
        <div>
          <h1>{profile.display_name}</h1>
          <p>@{profile.username}</p>
          <small>{profile.email} · {formatDate(profile.created_at)}</small>
        </div>
      </section>
      {profile.bio && <p className="pre">{profile.bio}</p>}

      {editing ? <ProfileForm onClose={() => setEditing(false)} /> : (
        <>
          <div className="two">
            <button className="btn ghost" onClick={() => setEditing(true)}>{t('editProfile')}</button>
            <button className="btn ghost" onClick={() => supabase.auth.signOut({ scope: 'local' })}>{t('logout')}</button>
          </div>
          <dl className="stats">
            {stats.map(([key, value]) => (
              <div key={key}><dt>{t(key)}</dt><dd>{value ?? '–'}</dd></div>
            ))}
          </dl>
          <div className="tabs" role="tablist">
            {['myPosts', 'savedPlaces'].map((key) => (
              <button key={key} role="tab" aria-selected={tab === key} className={tab === key ? 'on' : ''}
                onClick={() => setTab(key)}>{t(key)}</button>
            ))}
          </div>
          <Status loading={list.loading} error={list.error} empty={posts?.length === 0} onRetry={list.reload} />
          <div className="grid">{posts?.map((post) => <PostCard key={post.id} post={post} />)}</div>
        </>
      )}
    </div>
  )
}

export default function MyPage() {
  const { loading, profile, session } = useAuth()
  if (loading) return <Status loading />
  if (!session) return <LoginRequired />
  if (!profile) return <Status error onRetry={() => window.location.reload()} />
  return <Dashboard />
}
