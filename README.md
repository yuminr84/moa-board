# 모아보드 (MOA BOARD) — 함께 붙이는 카드 보드

보드 주인이 보드를 만들고 링크를 나눠 주면, 링크를 받은 사람은 가입 없이 카드(이름·내용·사진·색)를 붙입니다. 계정·보드·카드·사진은 Supabase에 저장되어 모든 기기에서 같이 보이고, 카드를 붙이거나 지우면 새로고침 없이 모두의 화면에 나타납니다(Supabase Realtime).

## 파일

사이트 파일은 모두 `public/` 폴더에 있습니다. 이 폴더만 웹에 올라갑니다.

| 파일 | 하는 일 |
|---|---|
| `public/index.html` | 첫 화면. 소개와 「보드 만들기」 버튼 |
| `public/login.html` | 이메일·비밀번호로 가입하고 로그인 |
| `public/dashboard.html` | 로그인한 사람의 보드 목록, 새 보드 만들기, 링크 복사, 로그아웃 |
| `public/board.html?id=보드id` | 보드 화면. 카드를 보고 붙인다. 보드 주인은 카드를 지운다 |
| `public/app.js` | 모든 페이지가 같이 쓰는 함수: Supabase 연결, 계정 · 보드 · 카드 · 사진 저장, 실시간, 알림, 시간 표시 |
| `public/style.css` | 모든 페이지의 디자인. 색과 글꼴은 맨 위 `:root`에서 바꾼다 |

레포 맨 위의 `wrangler.jsonc`는 Cloudflare Workers 배포 설정, `supabase/migrations/`는 Supabase에 적용한 DB·권한 규칙·Storage SQL, `DEPLOY_CHECKLIST.md`는 배포 체크리스트입니다.

## 내 컴퓨터에서 열기

- 이 폴더에서 `wrangler dev` 를 실행하고 `http://localhost:8787` 을 연다.
- 또는 `python3 -m http.server 8000 --directory public` 을 실행하고 `http://localhost:8000` 을 연다.

## 배포하기 (Cloudflare Workers)

- `wrangler deploy` — `public/` 폴더를 Cloudflare에 올린다. 처음 한 번은 `wrangler login` 이 필요하다.

## 알아 둘 한계

- 보드는 링크를 아는 사람만 찾아오지만, 공개용 키로 조회하면 모든 보드의 이름·설명이 보인다 (설계 A-1). 비공개 보드가 필요하면 권한 규칙을 바꾼다.
- 누구나 카드를 붙일 수 있다. 장난 카드는 보드 주인이 지운다.
- 사진은 2MB까지, JPEG·PNG·WebP만. 앱이 긴 변 800px로 줄여서 올린다.
- 카드는 보드마다 최근 300장까지 불러온다.
- Supabase 무료 프로젝트는 오래 쓰지 않으면 일시 정지된다.
