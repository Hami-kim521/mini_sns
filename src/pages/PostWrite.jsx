import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { LoginRequired, Status } from '../components/common.jsx'
import { useAuth } from '../lib/auth.jsx'
import { useLang } from '../lib/i18n.jsx'
import { removeImages, uploadImage } from '../lib/images.js'
import { supabase } from '../lib/supabase.js'

const MAX_PHOTOS = 5
const baseName = (name) => name.replace(/\.[^.]+$/, '').slice(0, 100)

export default function PostWrite() {
  const { t, formatDate } = useLang()
  const { loading, profile, session } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ category: 'course', title: '', caption: '', location: '' })
  const [photos, setPhotos] = useState([]) // { file, preview }
  const [cover, setCover] = useState(0)
  const [imageTitle, setImageTitle] = useState('')
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  const photosRef = useRef(photos)
  photosRef.current = photos

  // 화면을 벗어나면 미리보기 메모리를 해제합니다.
  useEffect(() => () => photosRef.current.forEach((p) => URL.revokeObjectURL(p.preview)), [])

  if (loading) return <Status loading />
  if (!profile) return <LoginRequired />

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value })

  const addPhotos = (e) => {
    const added = [...e.target.files].filter((f) => f.type.startsWith('image/'))
      .slice(0, MAX_PHOTOS - photos.length)
      .map((file) => ({ file, preview: URL.createObjectURL(file) }))
    if (!photos.length && added.length) setImageTitle(baseName(added[0].file.name))
    setPhotos([...photos, ...added])
    e.target.value = ''
  }

  const chooseCover = (i) => {
    setCover(i)
    setImageTitle(baseName(photos[i].file.name))
  }

  const removePhoto = (i) => {
    URL.revokeObjectURL(photos[i].preview)
    const next = photos.filter((_, n) => n !== i)
    setPhotos(next)
    if (i === cover) {
      setCover(0)
      setImageTitle(next.length ? baseName(next[0].file.name) : '')
    } else if (i < cover) {
      setCover(cover - 1)
    }
  }

  const submit = async (e) => {
    e.preventDefault()
    if (!form.title.trim()) return
    setBusy(true)
    setFailed(false)
    const urls = []
    try {
      for (const photo of photos) urls.push((await uploadImage(photo.file, session.user.id)).url)
      // 대표 사진을 맨 앞으로
      const ordered = urls.length ? [urls[cover], ...urls.filter((_, i) => i !== cover)] : []
      const { data, error } = await supabase.from('ab_posts').insert({
        user_id: profile.id,
        category: form.category,
        title: form.title.trim(),
        caption: form.caption.trim() || null,
        location: form.location.trim() || null,
        image_title: ordered.length ? imageTitle.trim() || null : null,
        image_url: ordered[0] ?? null,
        image_urls: ordered,
      }).select('id').single()
      if (error) throw error
      navigate(`/posts/${data.id}`, { replace: true })
    } catch {
      await removeImages(urls) // 실패하면 올린 사진 정리
      setFailed(true)
      setBusy(false)
    }
  }

  return (
    <form className="page form" onSubmit={submit}>
      <h1>{t('writeTitle')}</h1>

      <fieldset>
        <legend>{t('fCategory')}</legend>
        <div className="chips">
          {['course', 'heritage'].map((c) => (
            <button type="button" key={c} className={form.category === c ? 'on' : ''}
              aria-pressed={form.category === c} onClick={() => setForm({ ...form, category: c })}>{t(c)}</button>
          ))}
        </div>
      </fieldset>

      <label>{t('fTitle')}
        <input value={form.title} onChange={set('title')} maxLength={100} required />
      </label>
      <div className="two">
        <label>{t('fAuthor')}<input value={profile.display_name} readOnly /></label>
        <label>{t('fDate')}<input value={formatDate(new Date())} readOnly /></label>
      </div>
      <label>{t('fLocation')}
        <input value={form.location} onChange={set('location')} maxLength={200} />
      </label>
      <label>{t('step1')}
        <textarea rows={7} value={form.caption} onChange={set('caption')} maxLength={5000} />
      </label>

      <fieldset>
        <legend>{t('step2')}</legend>
        {photos.length < MAX_PHOTOS && (
          <label className="btn ghost block file">
            ＋ {t('addPhoto')}
            <input type="file" accept="image/*" multiple onChange={addPhotos} />
          </label>
        )}
      </fieldset>

      {photos.length > 0 && (
        <fieldset>
          <legend>{t('step3')}</legend>
          <div className="thumbs">
            {photos.map((p, i) => (
              <div key={p.preview} className={i === cover ? 'thumb on' : 'thumb'}>
                <button type="button" aria-pressed={i === cover} onClick={() => chooseCover(i)}>
                  <img src={p.preview} alt={p.file.name} />
                </button>
                <button type="button" className="text-btn" onClick={() => removePhoto(i)}>{t('remove')}</button>
              </div>
            ))}
          </div>
          <label>{t('step4')}
            <input value={imageTitle} onChange={(e) => setImageTitle(e.target.value)} maxLength={100} />
          </label>
        </fieldset>
      )}

      <p className="note">{t('writeNote')}</p>
      {failed && <p className="form-error" role="alert">{t('error')}</p>}
      <button className="btn block" disabled={busy || !form.title.trim()}>
        {busy ? t('publishing') : t('publish')}
      </button>
    </form>
  )
}
