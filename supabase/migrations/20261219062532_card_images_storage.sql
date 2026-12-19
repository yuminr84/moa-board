-- 2-4. 사진 저장 (Storage)
-- 앱은 사진을 긴 변 800px JPEG로 줄인 뒤 올린다 (보통 100KB 안팎).
-- 파일 위치 규칙: card-images/<보드 id>/<파일 이름>.jpg
-- 카드(cards.image_url)에는 사진 주소만 저장한다.

-- ---------- 버킷 ----------

-- public = true: 사진 주소를 아는 사람은 누구나 볼 수 있음 (카드를 누구나 읽는 것과 같음)
-- 크기 2MB까지, 이미지 파일 형식만
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'card-images',
  'card-images',
  true,
  2 * 1024 * 1024,
  array['image/jpeg', 'image/png', 'image/webp']
);

-- ---------- 규칙 (storage.objects) ----------

-- 올리기: 누구나 (가입 없이 카드에 사진 붙이기). 단, 있는 보드의 폴더에만
create policy "card-images: 누구나 있는 보드 폴더에 올리기"
  on storage.objects for insert
  to anon, authenticated
  with check (
    bucket_id = 'card-images'
    and exists (
      select 1 from public.boards b
      where b.id::text = (storage.foldername(name))[1]
    )
  );

-- 지우기: 그 보드의 주인만 (카드를 지울 때 사진도 같이 지우기 위해)
create policy "card-images: 보드 주인만 지우기"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'card-images'
    and exists (
      select 1 from public.boards b
      where b.id::text = (storage.foldername(name))[1]
        and b.owner = (select auth.uid())
    )
  );

-- 목록 보기·덮어쓰기: 규칙을 만들지 않음
--  → 사진 주소로 보는 것은 되지만(public 버킷), 버킷 안 파일 목록을 훑어보거나
--    남이 올린 사진을 같은 이름으로 덮어쓰는 것은 아무도 못 함
