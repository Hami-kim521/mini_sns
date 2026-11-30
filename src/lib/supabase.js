import { createClient } from '@supabase/supabase-js'

export const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL
export const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

if (!SUPABASE_URL || !SUPABASE_KEY) {
  throw new Error('Supabase 환경 변수가 없습니다. .env.example 을 참고해 주세요.')
}

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: {
    // PKCE 방식은 로그인 결과를 ?code= 로 돌려줘서 HashRouter 와 충돌하지 않습니다.
    flowType: 'pkce',
    // 같은 도메인(github.io)의 다른 앱과 로그인 정보가 섞이지 않도록 구분합니다.
    storageKey: 'aroundbusan-auth',
  },
})

export const IMAGE_BUCKET = 'ab-post-images'

// posts → users 연결은 저장 테이블을 통한 경로도 있어 외래 키 이름을 지정합니다.
const AUTHOR = 'author:ab_users!ab_posts_user_id_fkey(id,username,display_name,avatar_url,is_demo)'
export const POST_SELECT = `*, ${AUTHOR}`
export const COMMENT_SELECT =
  '*, author:ab_users!ab_comments_user_id_fkey(id,username,display_name,avatar_url,is_demo)'

export const imageSrc = (url) =>
  !url ? `${import.meta.env.BASE_URL}favicon.svg`
    : url.startsWith('images/') ? `${import.meta.env.BASE_URL}${url}` : url
