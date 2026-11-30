import { useCallback, useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { PostCard, Status } from '../components/common.jsx'
import { useLang } from '../lib/i18n.jsx'
import { POST_SELECT, supabase } from '../lib/supabase.js'

const PAGE_SIZE = 6
const CATEGORIES = ['all', 'heritage', 'course']

export default function PostList() {
  const { t } = useLang()
  const [params, setParams] = useSearchParams()
  const category = CATEGORIES.includes(params.get('cat')) ? params.get('cat') : 'all'
  const [state, setState] = useState({ posts: [], total: 0, loading: true, error: null })
  const request = useRef(0) // 늦게 도착한 이전 응답은 무시

  const load = useCallback(async (from) => {
    const id = ++request.current
    setState((s) => ({ ...(from ? s : { posts: [], total: 0 }), loading: true, error: null }))
    let query = supabase.from('ab_posts').select(POST_SELECT, { count: 'exact' })
      .order('created_at', { ascending: false }).order('id', { ascending: false })
      .range(from, from + PAGE_SIZE - 1)
    if (category !== 'all') query = query.eq('category', category)
    const { data, count, error } = await query
    if (id !== request.current) return
    setState((s) => {
      if (error) return { ...s, loading: false, error }
      const seen = new Set(s.posts.map((p) => p.id))
      return { posts: [...s.posts, ...data.filter((p) => !seen.has(p.id))], total: count, loading: false, error: null }
    })
  }, [category])

  useEffect(() => { load(0) }, [load])

  const { posts, total, loading, error } = state
  return (
    <div className="page">
      <div className="chips" role="tablist">
        {CATEGORIES.map((c) => (
          <button key={c} role="tab" aria-selected={c === category} className={c === category ? 'on' : ''}
            onClick={() => setParams(c === 'all' ? {} : { cat: c }, { replace: true })}>
            {t(c)}
          </button>
        ))}
      </div>
      <div className="grid">{posts.map((post) => <PostCard key={post.id} post={post} />)}</div>
      <Status loading={loading} error={error} empty={!loading && !error && posts.length === 0}
        onRetry={() => load(posts.length)} />
      {!loading && !error && posts.length < total && (
        <button className="btn ghost block" onClick={() => load(posts.length)}>
          {t('more')} ({posts.length}/{total})
        </button>
      )}
    </div>
  )
}
