import { Link } from 'react-router-dom'
import Slider from '../components/Slider.jsx'
import Translatable from '../components/Translatable.jsx'
import { Avatar, PostCard, Status } from '../components/common.jsx'
import { EVENTS } from '../lib/events.js'
import { useLang } from '../lib/i18n.jsx'
import { COMMENT_SELECT, POST_SELECT, imageSrc, supabase } from '../lib/supabase.js'
import { useQuery } from '../lib/useQuery.js'

function Section({ title, to, children }) {
  const { t } = useLang()
  return (
    <section className="section">
      <div className="section-head">
        <h2>{title}</h2>
        {to && <Link to={to}>{t('viewAll')} ›</Link>}
      </div>
      {children}
    </section>
  )
}

function PostRow({ category }) {
  const q = useQuery(() => supabase.from('ab_posts').select(POST_SELECT).eq('category', category)
    .order('created_at', { ascending: false }).limit(6), [category])
  return (
    <>
      <Status loading={q.loading} error={q.error} empty={q.data?.length === 0} onRetry={q.reload} />
      <div className="row">{q.data?.map((post) => <PostCard key={post.id} post={post} />)}</div>
    </>
  )
}

export default function Home() {
  const { t, pick, formatDate } = useLang()
  const reviews = useQuery(() => supabase.from('ab_comments')
    .select(`${COMMENT_SELECT}, post:ab_posts!ab_comments_post_id_fkey(id,title,title_en)`)
    .order('created_at', { ascending: false }).limit(5), [])

  return (
    <>
      <div className="hero-text">
        <h1>{t('tagline')}</h1>
      </div>
      <section className="events" aria-label={t('events')}>
        <Slider autoPlay={4500} slides={EVENTS.map((event) => (
          <Link to={event.to} className="event">
            <img src={imageSrc(event.image)} alt="" />
            <div>
              <span>{t('events')}</span>
              <h2>{pick(event, 'title')}</h2>
              <p>{pick(event, 'desc')}</p>
            </div>
          </Link>
        ))} />
        <p className="note">{t('eventNote')}</p>
      </section>

      <Section title={t('homeHeritage')} to="/posts?cat=heritage"><PostRow category="heritage" /></Section>
      <Section title={t('homeCourse')} to="/posts?cat=course"><PostRow category="course" /></Section>

      <Section title={t('reviews')}>
        <Status loading={reviews.loading} error={reviews.error} onRetry={reviews.reload}
          empty={reviews.data?.length === 0} emptyText={t('noReviews')} />
        <ul className="reviews">
          {reviews.data?.map((review) => (
            <li key={review.id}>
              <div className="who">
                <Avatar user={review.author} />
                <div>
                  <strong>{review.author.display_name}</strong>
                  {review.author.is_demo && <em className="sample">{t('sample')}</em>}
                  <small>{formatDate(review.created_at)}</small>
                </div>
              </div>
              <Translatable text={review.content} />
              <Link to={`/posts/${review.post.id}`}>{pick(review.post, 'title')} ›</Link>
            </li>
          ))}
        </ul>
      </Section>

      <footer className="footer"><Link to="/credits">{t('credits')}</Link></footer>
    </>
  )
}
