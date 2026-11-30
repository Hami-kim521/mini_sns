-- AroundBusan 스키마
-- 같은 Supabase 프로젝트의 다른 앱과 섞이지 않도록 모든 객체에 ab_ 접두어를 사용합니다.
-- 비밀번호는 테이블에 저장하지 않고 Supabase Auth(auth.users)가 암호화해서 관리합니다.

create schema if not exists ab_private;

-- 1) 사용자
create table public.ab_users (
  id             bigint generated always as identity primary key,
  auth_id        uuid unique references auth.users (id) on delete cascade,
  username       text not null unique check (username ~ '^[a-z0-9_]{3,20}$'),
  email          text,                                   -- 비공개
  real_name      text check (char_length(real_name) <= 50),  -- 비공개 (DB에만 저장)
  display_name   text not null check (char_length(display_name) between 1 and 30),
  bio            text check (char_length(bio) <= 200),
  avatar_url     text check (avatar_url ~ '^https://'),
  liked_post_ids bigint[] not null default '{}',         -- 비공개 (별도 좋아요 테이블 없음)
  is_demo        boolean not null default false,         -- 예시 데이터 구분
  created_at     timestamptz not null default now()
);

-- 2) 게시물
create table public.ab_posts (
  id          bigint generated always as identity primary key,
  user_id     bigint not null references public.ab_users (id) on delete cascade,
  category    text not null check (category in ('heritage', 'course')),
  title       text not null check (char_length(title) between 1 and 100),
  title_en    text,
  caption     text check (char_length(caption) <= 5000),
  caption_en  text,
  location    text check (char_length(location) <= 200),
  location_en text,
  image_title text check (char_length(image_title) <= 100),  -- 대표 사진 제목
  image_url   text check (image_url ~ '^(https://|images/)'), -- 대표 사진 링크
  image_urls  text[] not null default '{}' check (cardinality(image_urls) <= 10),
  likes_count integer not null default 0 check (likes_count >= 0),
  created_at  timestamptz not null default now()
);
create index ab_posts_user_id_idx on public.ab_posts (user_id);
create index ab_posts_category_created_idx on public.ab_posts (category, created_at desc);

-- 3) 댓글
create table public.ab_comments (
  id         bigint generated always as identity primary key,
  post_id    bigint not null references public.ab_posts (id) on delete cascade,
  user_id    bigint not null references public.ab_users (id) on delete cascade,
  content    text not null check (char_length(btrim(content)) between 1 and 500),
  created_at timestamptz not null default now()
);
create index ab_comments_post_id_idx on public.ab_comments (post_id);
create index ab_comments_user_id_idx on public.ab_comments (user_id);

-- 4) 저장한 장소
create table public.ab_saved_posts (
  user_id    bigint not null references public.ab_users (id) on delete cascade,
  post_id    bigint not null references public.ab_posts (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, post_id)
);
create index ab_saved_posts_post_id_idx on public.ab_saved_posts (post_id);

-- 현재 로그인한 사용자의 번호 (보안 정책에서 사용)
create function ab_private.current_user_id() returns bigint
language sql stable security definer set search_path = '' as $$
  select id from public.ab_users where auth_id = (select auth.uid())
$$;
grant usage on schema ab_private to anon, authenticated;
revoke all on function ab_private.current_user_id() from public;
grant execute on function ab_private.current_user_id() to anon, authenticated;

-- 로그인 후 호출: 프로필이 없으면 만들고, 본인 정보(비공개 항목 포함)를 돌려줍니다.
create function public.ab_ensure_profile() returns public.ab_users
language plpgsql security definer set search_path = '' as $$
declare
  v_uid  uuid := auth.uid();
  v_auth record;
  v_row  public.ab_users;
  v_name text;
begin
  if v_uid is null then
    raise exception 'login required';
  end if;
  select * into v_row from public.ab_users where auth_id = v_uid;
  if found then
    return v_row;
  end if;

  select email, raw_user_meta_data as meta into v_auth from auth.users where id = v_uid;
  v_name := 'busan_' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 8);

  insert into public.ab_users (auth_id, username, email, real_name, display_name)
  values (
    v_uid,
    v_name,
    v_auth.email,
    left(coalesce(v_auth.meta ->> 'real_name', v_auth.meta ->> 'full_name', v_auth.meta ->> 'name'), 50),
    -- 실명이 화면에 노출되지 않도록, 닉네임이 없으면 자동 생성 아이디를 사용합니다.
    left(coalesce(nullif(btrim(v_auth.meta ->> 'display_name'), ''), v_name), 30)
  )
  on conflict (auth_id) do update set auth_id = excluded.auth_id
  returning * into v_row;
  return v_row;
end
$$;

-- 좋아요 켜기/끄기: 중복 좋아요를 막고 likes_count 를 함께 갱신합니다.
create function public.ab_toggle_like(p_post_id bigint)
returns table (liked boolean, likes_count integer)
language plpgsql security definer set search_path = '' as $$
#variable_conflict use_column
declare
  v_user  public.ab_users;
  v_liked boolean;
  v_count integer;
begin
  select * into v_user from public.ab_users u where u.auth_id = auth.uid() for update;
  if not found then
    raise exception 'login required';
  end if;
  v_liked := not (p_post_id = any (v_user.liked_post_ids));

  update public.ab_posts p
     set likes_count = greatest(p.likes_count + case when v_liked then 1 else -1 end, 0)
   where p.id = p_post_id
  returning p.likes_count into v_count;
  if not found then
    raise exception 'post not found';
  end if;

  update public.ab_users u
     set liked_post_ids = case when v_liked
           then array_append(u.liked_post_ids, p_post_id)
           else array_remove(u.liked_post_ids, p_post_id) end
   where u.id = v_user.id;

  return query select v_liked, v_count;
end
$$;

revoke all on function public.ab_ensure_profile() from public, anon;
revoke all on function public.ab_toggle_like(bigint) from public, anon;
grant execute on function public.ab_ensure_profile() to authenticated;
grant execute on function public.ab_toggle_like(bigint) to authenticated;

-- 게시물이 삭제되면 좋아요 목록에서도 제거
create function ab_private.cleanup_likes() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  update public.ab_users set liked_post_ids = array_remove(liked_post_ids, old.id)
   where old.id = any (liked_post_ids);
  return old;
end
$$;
revoke all on function ab_private.cleanup_likes() from public;
create trigger ab_posts_cleanup_likes after delete on public.ab_posts
  for each row execute function ab_private.cleanup_likes();

-- 권한: 기본 권한을 모두 회수하고 필요한 열만 허용
revoke all on public.ab_users, public.ab_posts, public.ab_comments, public.ab_saved_posts from anon, authenticated;

grant select (id, username, display_name, bio, avatar_url, is_demo, created_at) on public.ab_users to anon, authenticated;
grant update (username, real_name, display_name, bio, avatar_url) on public.ab_users to authenticated;

grant select on public.ab_posts to anon, authenticated;
grant insert (user_id, category, title, caption, location, image_title, image_url, image_urls) on public.ab_posts to authenticated;
grant update (category, title, caption, location, image_title, image_url, image_urls) on public.ab_posts to authenticated;
grant delete on public.ab_posts to authenticated;

grant select on public.ab_comments to anon, authenticated;
grant insert (post_id, user_id, content) on public.ab_comments to authenticated;
grant delete on public.ab_comments to authenticated;

grant select, delete on public.ab_saved_posts to authenticated;
grant insert (user_id, post_id) on public.ab_saved_posts to authenticated;

-- 행 수준 보안(RLS)
alter table public.ab_users enable row level security;
alter table public.ab_posts enable row level security;
alter table public.ab_comments enable row level security;
alter table public.ab_saved_posts enable row level security;

create policy "ab users readable" on public.ab_users for select using (true);
create policy "ab users update own" on public.ab_users for update to authenticated
  using (auth_id = (select auth.uid())) with check (auth_id = (select auth.uid()));

create policy "ab posts readable" on public.ab_posts for select using (true);
create policy "ab posts insert own" on public.ab_posts for insert to authenticated
  with check (user_id = (select ab_private.current_user_id()));
create policy "ab posts update own" on public.ab_posts for update to authenticated
  using (user_id = (select ab_private.current_user_id()))
  with check (user_id = (select ab_private.current_user_id()));
create policy "ab posts delete own" on public.ab_posts for delete to authenticated
  using (user_id = (select ab_private.current_user_id()));

create policy "ab comments readable" on public.ab_comments for select using (true);
create policy "ab comments insert own" on public.ab_comments for insert to authenticated
  with check (user_id = (select ab_private.current_user_id()));
create policy "ab comments delete own" on public.ab_comments for delete to authenticated
  using (user_id = (select ab_private.current_user_id()));

create policy "ab saved select own" on public.ab_saved_posts for select to authenticated
  using (user_id = (select ab_private.current_user_id()));
create policy "ab saved insert own" on public.ab_saved_posts for insert to authenticated
  with check (user_id = (select ab_private.current_user_id()));
create policy "ab saved delete own" on public.ab_saved_posts for delete to authenticated
  using (user_id = (select ab_private.current_user_id()));

-- 사진 저장소
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('ab-post-images', 'ab-post-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/gif']);

create policy "ab images upload own folder" on storage.objects for insert to authenticated
  with check (bucket_id = 'ab-post-images' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "ab images select own" on storage.objects for select to authenticated
  using (bucket_id = 'ab-post-images' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "ab images delete own" on storage.objects for delete to authenticated
  using (bucket_id = 'ab-post-images' and (storage.foldername(name))[1] = (select auth.uid())::text);
