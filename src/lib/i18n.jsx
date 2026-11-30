import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

// [한국어, 영어]
const TEXT = {
  tabHome: ['홈', 'Home'], tabCategory: ['카테고리', 'Explore'], tabPost: ['게시물', 'Post'], tabMy: ['마이', 'My'],
  tagline: ['역사를 따라 걷는 부산', 'Walk through Busan\'s history'],
  events: ['여행 이벤트', 'Travel events'],
  heritage: ['문화유산', 'Heritage'], course: ['여행코스', 'Course'], all: ['전체', 'All'],
  homeHeritage: ['부산의 문화유산', 'Busan heritage'], homeCourse: ['추천 여행코스', 'Travel courses'],
  reviews: ['다녀온 사람들의 리뷰', 'Visitor reviews'], noReviews: ['아직 리뷰가 없어요.', 'No reviews yet.'],
  viewAll: ['전체보기', 'View all'], sample: ['예시', 'Sample'],
  more: ['더보기', 'Load more'], empty: ['아직 게시물이 없어요.', 'No posts yet.'],
  loading: ['불러오는 중…', 'Loading…'],
  error: ['문제가 생겼어요. 잠시 후 다시 시도해 주세요.', 'Something went wrong. Please try again.'],
  retry: ['다시 시도', 'Retry'],
  like: ['좋아요', 'Like'], save: ['저장', 'Save'], saved: ['저장됨', 'Saved'], share: ['공유', 'Share'],
  location: ['위치', 'Location'], comments: ['댓글', 'Comments'],
  commentPlaceholder: ['다녀온 후기를 남겨 주세요', 'Share your review'], submit: ['등록', 'Post'],
  loginToComment: ['로그인하고 댓글 남기기', 'Log in to comment'],
  delete: ['삭제', 'Delete'], confirmDelete: ['한 번 더 누르면 삭제', 'Tap again to delete'],
  otherPosts: ['더 많은 여행지와 코스', 'More places and courses'],
  notFound: ['게시물을 찾을 수 없어요.', 'Post not found.'],
  translate: ['영어로 번역', 'Translate to English'], translating: ['번역 중…', 'Translating…'],
  original: ['원문 보기', 'Show original'],
  machineNote: ['자동 번역 (MyMemory)', 'Machine translation (MyMemory)'],
  translateFail: ['번역에 실패했어요.', 'Translation failed.'],
  writeTitle: ['여행 이야기 공유하기', 'Share your trip'],
  needLogin: ['로그인이 필요한 기능이에요.', 'Please log in to use this.'],
  goLogin: ['로그인 하러 가기', 'Go to log in'],
  fCategory: ['분류', 'Category'], fTitle: ['제목', 'Title'], fAuthor: ['작성자', 'Author'],
  fDate: ['작성일', 'Date'], fLocation: ['위치 (선택)', 'Location (optional)'],
  step1: ['1. 내용 (선택)', '1. Story (optional)'], step2: ['2. 사진 첨부 (선택, 최대 5장)', '2. Photos (optional, up to 5)'],
  step3: ['3. 대표 사진 선택', '3. Choose a cover photo'], step4: ['대표 사진 제목', 'Cover photo title'],
  addPhoto: ['사진 추가', 'Add photos'], remove: ['빼기', 'Remove'],
  publish: ['게시하기', 'Publish'], publishing: ['게시하는 중…', 'Publishing…'],
  writeNote: ['게시물에는 댓글과 좋아요를 받을 수 있어요.', 'Others can like and comment on your post.'],
  login: ['로그인', 'Log in'], signup: ['회원가입', 'Sign up'], logout: ['로그아웃', 'Log out'],
  email: ['이메일', 'Email'], password: ['비밀번호 (6자 이상)', 'Password (6+ characters)'],
  nickname: ['닉네임 (공개)', 'Nickname (public)'],
  realName: ['이름 (선택, 비공개)', 'Real name (optional, private)'],
  orSns: ['SNS 계정으로 계속하기', 'Or continue with'],
  google: ['Google로 계속하기', 'Continue with Google'], kakao: ['카카오로 계속하기', 'Continue with Kakao'],
  apple: ['Apple로 계속하기', 'Continue with Apple'],
  snsNotReady: ['이 SNS 로그인은 아직 준비 중이에요. 이메일로 이용해 주세요.', 'This sign-in is not available yet. Please use email.'],
  checkEmail: ['확인 메일을 보냈어요. 메일의 링크를 누른 뒤 로그인해 주세요.', 'Check your inbox and confirm your email, then log in.'],
  errCredentials: ['이메일 또는 비밀번호가 맞지 않아요.', 'Wrong email or password.'],
  errNotConfirmed: ['이메일 확인이 필요해요. 받은 메일의 링크를 눌러 주세요.', 'Please confirm your email first.'],
  errRegistered: ['이미 가입된 이메일이에요.', 'This email is already registered.'],
  errRate: ['요청이 많아요. 잠시 후 다시 시도해 주세요.', 'Too many requests. Please try later.'],
  errEmailAddress: ['이 이메일 주소로는 지금 가입할 수 없어요.', 'This email address cannot be used right now.'],
  myPosts: ['내 게시글', 'My posts'], savedPlaces: ['저장한 장소', 'Saved places'],
  myLikes: ['남긴 좋아요', 'Likes given'], myComments: ['남긴 댓글', 'Comments'], posts: ['게시글', 'Posts'],
  editProfile: ['프로필 수정', 'Edit profile'], username: ['아이디 (영문 소문자·숫자·_ 3~20자)', 'Username (a-z, 0-9, _ / 3–20)'],
  bio: ['소개글', 'Bio'], avatar: ['프로필 사진', 'Profile photo'],
  apply: ['저장하기', 'Save changes'], cancel: ['취소', 'Cancel'],
  usernameTaken: ['이미 사용 중인 아이디예요.', 'That username is taken.'],
  credits: ['사진 출처', 'Photo credits'],
  eventNote: ['일정은 방문 전 공식 안내를 확인해 주세요.', 'Please check official notices for dates.'],
}

const LangContext = createContext(null)

export function LangProvider({ children }) {
  const [lang, setLang] = useState(() => {
    try {
      const stored = localStorage.getItem('ab-lang')
      if (stored) return stored
    } catch { /* 저장소를 쓸 수 없는 환경 */ }
    return navigator.language?.startsWith('ko') ? 'ko' : 'en'
  })

  useEffect(() => {
    document.documentElement.lang = lang
    try { localStorage.setItem('ab-lang', lang) } catch { /* 무시 */ }
  }, [lang])

  const t = useCallback((key) => TEXT[key]?.[lang === 'en' ? 1 : 0] ?? key, [lang])
  // 게시물의 영어 필드가 있으면 영어 모드에서 우선 사용합니다.
  const pick = useCallback(
    (row, field) => (lang === 'en' && row?.[`${field}_en`]) || row?.[field] || '',
    [lang],
  )
  const formatDate = useCallback(
    (value) => new Date(value).toLocaleDateString(lang === 'en' ? 'en-US' : 'ko-KR',
      { year: 'numeric', month: 'short', day: 'numeric' }),
    [lang],
  )
  const value = useMemo(() => ({ lang, setLang, t, pick, formatDate }), [lang, t, pick, formatDate])
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>
}

export const useLang = () => useContext(LangContext)
