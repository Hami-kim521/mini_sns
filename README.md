# AroundBusan 🌊

부산의 역사와 문화유산 투어를 중심으로 한 모바일 여행 앱입니다.

**접속 주소:** https://hami-kim521.github.io/mini_sns/

## 주요 기능

- 홈: 여행 이벤트 슬라이드, 문화유산 / 여행코스 소개, 리뷰
- 카테고리: 2열 카드 목록, 더보기
- 상세: 사진 슬라이드, 좋아요, 저장, 댓글, 다른 여행지 추천
- 게시물: 내 여행코스 공유 (사진 최대 5장, 대표 사진 선택)
- 로그인 / 회원가입: 이메일, SNS(Google·카카오·Apple, 설정 필요)
- 마이페이지: 프로필, 내 게시글, 좋아요·댓글 수, 저장한 장소
- 한국어 / 영어 전환, 사용자 글 영어 번역

## 실행 방법

```bash
npm install
cp .env.example .env.local   # Supabase 주소와 publishable key 입력
npm run dev
```

## 기술 구성

React + Vite, React Router(HashRouter), Supabase(Auth · Postgres · Storage)

## 데이터베이스

SQL은 `supabase/migrations/` 에 있습니다. 다른 앱과 같은 프로젝트를 쓰므로 `ab_` 접두어를 사용합니다.

| 테이블 | 설명 |
|---|---|
| `ab_users` | 프로필. 이메일·실명·좋아요 목록은 비공개 |
| `ab_posts` | 게시물. `likes_count`, `image_title`, 사진 링크 |
| `ab_comments` | 댓글(리뷰) |
| `ab_saved_posts` | 저장한 장소 |

비밀번호는 Supabase Auth가 암호화해 관리하며 테이블에 저장하지 않습니다.

## 배포

`main` 브랜치에 push하면 GitHub Actions(`.github/workflows/deploy.yml`)가 빌드해 GitHub Pages에 배포합니다.
빌드에 필요한 값은 저장소의 Actions Variables(`VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`)에 등록합니다.
publishable key는 브라우저에 공개되는 값이며, 데이터는 RLS 정책으로 보호합니다.

## SNS 로그인 / 이메일 설정 (Supabase 대시보드)

1. Authentication → URL Configuration → Redirect URLs 에 `https://hami-kim521.github.io/mini_sns/**` 추가
2. Authentication → Providers 에서 Google / Kakao / Apple 활성화 (각 서비스의 Client ID 필요)
3. 일반 사용자의 이메일 가입을 받으려면 Custom SMTP 설정 필요

## 사진 출처

사진은 Wikimedia Commons의 자유 이용 라이선스 자료이며, 앱의 "사진 출처" 화면과 `src/lib/credits.json` 에 저작자와 라이선스를 표기합니다.

이벤트 일정은 매년 달라지므로 공식 안내를 확인해 주세요. 초기 리뷰는 화면 확인용 예시입니다.
