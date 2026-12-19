-- 2-5 시험에서 찾은 버그 고치기: 카드를 지워도 사진 파일이 Storage에 남음
-- 원인: Storage의 remove()(파일 지우기)는 DELETE 규칙과 함께 SELECT(조회) 규칙도 있어야 파일을 찾아 지운다.
--       2-4에서 목록 훑어보기를 막으려고 SELECT 규칙을 만들지 않았더니, 지우기가 오류 없이 0개로 끝났다.
-- 해결: SELECT를 "그 보드의 주인만, 자기 보드 폴더만"으로 연다.
--       손님(로그인 안 함)과 다른 사람은 여전히 파일 목록을 볼 수 없다. 사진 주소로 보는 것은 원래대로(public 버킷).

create policy "card-images: 보드 주인만 자기 보드 사진 조회"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'card-images'
    and exists (
      select 1 from public.boards b
      where b.id::text = (storage.foldername(name))[1]
        and b.owner = (select auth.uid())
    )
  );
