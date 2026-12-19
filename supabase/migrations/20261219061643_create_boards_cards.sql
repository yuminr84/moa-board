-- 2-2. 모아보드 테이블 만들기
-- 지금 app.js가 브라우저(localStorage)에 저장하는 boards · cards 모양을 그대로 옮긴다.
-- 계정(users)은 Supabase Auth(auth.users)가 맡으므로 테이블을 만들지 않는다.

-- 보드: 보드 주인이 만든다
create table public.boards (
  id          uuid primary key default gen_random_uuid(),
  owner       uuid not null default auth.uid()
              references auth.users (id) on delete cascade,
  title       text not null check (char_length(title) between 1 and 60),
  description text check (char_length(description) <= 200),
  created_at  timestamptz not null default now()
);

-- 카드: 링크를 받은 사람이 붙인다
create table public.cards (
  id          uuid primary key default gen_random_uuid(),
  board_id    uuid not null references public.boards (id) on delete cascade,
  author_name text not null check (char_length(author_name) between 1 and 20),
  content     text not null check (char_length(content) between 1 and 1000),
  color       text not null default 'butter'
              check (color in ('butter', 'peach', 'mint', 'sky', 'lilac', 'paper')),
  image_url   text check (char_length(image_url) <= 1000),
  created_at  timestamptz not null default now()
);

-- 자주 쓰는 조회를 빠르게: "내 보드 최신순", "이 보드의 카드 최신순"
create index boards_owner_created_at_idx on public.boards (owner, created_at desc);
create index cards_board_id_created_at_idx on public.cards (board_id, created_at desc);

-- 보안: 권한 규칙(RLS)을 켠다.
-- 규칙(policy)을 아직 하나도 만들지 않았으므로, 2-3에서 규칙을 추가하기 전까지는
-- 공개용 키로는 아무도 읽거나 쓸 수 없다 (안전한 기본값).
alter table public.boards enable row level security;
alter table public.cards  enable row level security;
