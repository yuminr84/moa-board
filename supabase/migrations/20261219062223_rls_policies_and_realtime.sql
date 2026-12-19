-- 2-3. 권한 규칙(RLS)과 실시간 설정
-- 설계: 읽기는 누구나 · 보드는 주인만 만들고 고치고 지움 · 카드는 누구나 붙이고 보드 주인만 지움 · 실시간은 cards만
-- anon = 로그인 안 한 사람(공개용 키), authenticated = 로그인한 사람

-- ---------- boards (보드) ----------

-- 읽기: 누구나 (링크를 받은 사람이 보드 이름·설명을 봐야 하므로)
create policy "boards: 누구나 읽기"
  on public.boards for select
  to anon, authenticated
  using (true);

-- 만들기: 로그인한 사람만, 주인은 반드시 자기 자신
create policy "boards: 로그인한 사람이 자기 보드 만들기"
  on public.boards for insert
  to authenticated
  with check (owner = (select auth.uid()));

-- 고치기: 주인만, 주인을 다른 사람으로 바꿀 수 없음
create policy "boards: 주인만 고치기"
  on public.boards for update
  to authenticated
  using (owner = (select auth.uid()))
  with check (owner = (select auth.uid()));

-- 지우기: 주인만
create policy "boards: 주인만 지우기"
  on public.boards for delete
  to authenticated
  using (owner = (select auth.uid()));

-- ---------- cards (카드) ----------

-- 읽기: 누구나
create policy "cards: 누구나 읽기"
  on public.cards for select
  to anon, authenticated
  using (true);

-- 붙이기: 누구나 (가입 없이). 있는 보드에만 붙일 수 있음은 board_id 연결(외래 키)이 보장
create policy "cards: 누구나 붙이기"
  on public.cards for insert
  to anon, authenticated
  with check (true);

-- 고치기: 규칙을 만들지 않음 → 아무도 못 고침 (지금 앱에 카드 수정 기능이 없음)

-- 지우기: 그 보드의 주인만
create policy "cards: 보드 주인만 지우기"
  on public.cards for delete
  to authenticated
  using (
    exists (
      select 1 from public.boards b
      where b.id = cards.board_id
        and b.owner = (select auth.uid())
    )
  );

-- ---------- 실시간 ----------

-- cards만 실시간으로 보낸다: 새 카드·지운 카드가 새로고침 없이 모두의 화면에 나타남
-- 실시간도 위의 읽기 규칙을 따른다
alter publication supabase_realtime add table public.cards;
