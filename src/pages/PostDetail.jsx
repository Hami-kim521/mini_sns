import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Slider from '../components/Slider.jsx'
import Translatable from '../components/Translatable.jsx'
import { Avatar, DeleteButton, PostCard, Status } from '../components/common.jsx'
import { useAuth } from '../lib/auth.jsx'
import credits from '../lib/credits.json'
import { useLang } from '../lib/i18n.jsx'
import { removeImages } from '../lib/images.js'
import { COMMENT_SELECT, POST_SELECT, imageSrc, supabase } from '../lib/supabase.js'
import { useQuery } from '../lib/useQuery.js'

function Actions({ post }) {
  const { t } = useLang()
  const { profile, refreshProfile } = useAuth()
  const navigate = useNavigate()
  const [likes, setLikes] = useState(post.likes_count)
  const [saved, setSaved] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const liked = profile?.liked_post_ids.includes(post.id) ?? false

  useEffect(() => {
    if (!profile) return
    supabase.from('ab_saved_posts').select('post_id').eq('user_id', profile.id).eq('post_id', post.id)
      .maybeSingle().then(({ data }) => setSaved(Boolean(data)))
  }, [profile?.id, post.id]) // eslint-disable-line react-hooks/exhaustive-deps

  const run = async (action) => {
    if (!profile) { navigate('/auth'); return }
    setBusy(true)
    setMessage('')
    const error = await action()
    if (error) setMessage(t('error'))
    setBusy(false)
  }

  const toggleLike = () => run(async () => {
    const { data, error } = await supabase.rpc('ab_toggle_like', { p_post_id: post.id })
    if (!error) {
      setLikes(data[0].likes_count)
      await refreshProfile()
    }
    return error
  })

  const toggleSave = () => run(async () => {
    const table = supabase.from('ab_saved_posts')
    const { error } = saved
      ? await table.delete().eq('user_id', profile.id).eq('post_id', post.id)
      : await table.insert({ user_id: profile.id, post_id: post.id })
    if (!error) setSaved(!saved)
    return error
  })

  return (
    <>
      <div className="actions">
        <button className={liked ? 'on pink' : ''} aria-pressed={liked} disabled={busy} onClick={toggleLike}>
          {liked ? '♥' : '♡'} {t('like')} {likes}
        </button>
        <button className={saved ? 'on' : ''} aria-pressed={saved} disabled={busy} onClick={toggleSave}>
          {saved ? '★' : '☆'} {saved ? t('saved') : t('save')}
        </button>
      </div>
      {message && <p className="form-error" role="alert">{message}</p>}
    </>
  )
}

function Comments({ postId }) {
  const { t, formatDate } = useLang()
  const { profile } = useAuth()
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  const q = useQuery(() => supabase.from('ab_comments').select(COMMENT_SELECT)
    .eq('post_id', postId).order('created_at'), [postId])

  const submit = async (e) => {
    e.preventDefault()
    if (!text.trim()) return
    setBusy(true)
    const { error } = await supabase.from('ab_comments')
      .insert({ post_id: postId, user_id: profile.id, content: text.trim() })
    setBusy(false)
    setFailed(Boolean(error))
    if (!error) { setText(''); q.reload() }
  }

  const remove = async (id) => {
    const { error } = await supabase.from('ab_comments').delete().eq('id', id)
    setFailed(Boolean(error))
    q.reload()
  }

  return (
    <section className="section">
      <h2>{t('comments')} {q.data?.length ?? ''}</h2>
      <Status loading={q.loading && !q.data} error={q.error} onRetry={q.reload}
        empty={q.data?.length === 0} emptyText={t('noReviews')} />
      <ul className="comments">
        {q.data?.map((c) => (
          <li key={c.id}>
            <Avatar user={c.author} />
            <div>
              <strong>{c.author.display_name}</strong>
              {c.author.is_demo && <em className="sample">{t('sample')}</em>}
              <small>{formatDate(c.created_at)}</small>
              <Translatable text={c.content} />
              {profile?.id === c.user_id && <DeleteButton onConfirm={() => remove(c.id)} />}
            </div>
          </li>
        ))}
      </ul>
      {profile ? (
        <form className="comment-form" onSubmit={submit}>
          <input value={text} onChange={(e) => setText(e.target.value)} maxLength={500}
            placeholder={t('commentPlaceholder')} aria-label={t('comments')} />
          <button className="btn" disabled={busy || !text.trim()}>{t('submit')}</button>
        </form>
      ) : (
        <Link className="btn ghost block" to="/auth">{t('loginToComment')}</Link>
      )}
      {failed && <p className="form-error" role="alert">{t('error')}</p>}
    </section>
  )
}

export default function PostDetail() {
  const { id } = useParams()
  const postId = Number(id) || 0
  const { t, pick, lang, formatDate } = useLang()
  const { profile } = useAuth()
  const navigate = useNavigate()
  const [deleteFailed, setDeleteFailed] = useState(false)
  const q = useQuery(() => supabase.from('ab_posts').select(POST_SELECT).eq('id', postId).maybeSingle(), [postId])
  const others = useQuery(() => supabase.from('ab_posts').select(POST_SELECT).neq('id', postId)
    .order('created_at', { ascending: false }).limit(20), [postId])

  const post = q.data
  if (!post) {
    return <Status loading={q.loading} error={q.error} empty={!q.loading} emptyText={t('notFound')} onRetry={q.reload} />
  }

  // 같은 분류의 다른 글을 먼저 보여 줍니다.
  const related = [...(others.data ?? [])]
    .sort((a, b) => (b.category === post.category) - (a.category === post.category))
    .slice(0, 4)
  const images = post.image_urls.length ? post.image_urls : [post.image_url].filter(Boolean)

  const remove = async () => {
    const { error } = await supabase.from('ab_posts').delete().eq('id', post.id)
    if (error) { setDeleteFailed(true); return }
    await removeImages(images)
    navigate('/posts', { replace: true })
  }

  return (
    <article>
      {images.length > 0 && (
        <div className="detail-slider">
          <Slider slides={images.map((url) => {
            const credit = credits[url.replace('images/', '')]
            return (
              <figure>
                <img src={imageSrc(url)} alt={post.image_title ?? pick(post, 'title')} />
                {credit && <figcaption>© {credit.author} · {credit.license}</figcaption>}
              </figure>
            )
          })} />
        </div>
      )}
      <div className="page">
        <span className={`badge inline ${post.category}`}>{t(post.category)}</span>
        <h1>{pick(post, 'title')}</h1>
        <div className="who">
          <Avatar user={post.author} />
          <div>
            <strong>{post.author.display_name}</strong>
            <small>{formatDate(post.created_at)}</small>
          </div>
          {profile?.id === post.user_id && <DeleteButton onConfirm={remove} />}
        </div>
        {deleteFailed && <p className="form-error" role="alert">{t('error')}</p>}
        {post.location && <p className="location">📍 {pick(post, 'location')}</p>}
        <Actions post={post} />
        {lang === 'en' && post.caption_en
          ? <p className="pre body">{post.caption_en}</p>
          : <Translatable className="body" text={post.caption} />}

        <Comments postId={post.id} />

        <section className="section">
          <h2>{t('otherPosts')}</h2>
          <div className="grid">{related.map((p) => <PostCard key={p.id} post={p} />)}</div>
        </section>
      </div>
    </article>
  )
}
