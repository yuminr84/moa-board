# 모아보드 배포 체크리스트

목표: 다른 사람이 **링크 하나로 같은 보드를 열고, 카드를 붙이면 모두의 화면에 보이게** 하는 것.

## 이 문서 읽는 법

- `- [x]` 끝난 일, `- [ ]` 남은 일
- **[사용자]** 가 붙은 일은 **직접 해야 하는 일**입니다 (로그인·승인·비밀번호·휴대폰 확인처럼 Claude가 대신할 수 없는 일). 할 일과 화면 위치를 같이 적어 둡니다.
- 표시가 없는 일은 Claude가 합니다. 브라우저 작업은 Aside로 합니다.

## 먼저 알아 둘 것

지금 모아보드는 계정·보드·카드를 전부 **각자의 브라우저(localStorage)** 에 저장합니다 (`app.js`의 `readList` / `writeList`).
그래서 웹에 올리기만 하면 이렇게 됩니다.

- 링크는 열린다 → 화면은 보인다
- 하지만 내가 만든 보드를 친구가 열면 **"보드 없음"** 이 나오고, 친구가 붙인 카드는 **친구 브라우저에만** 저장된다

## 사용하는 도구 (수업과 같은 구성)

| 역할 | 도구 | 누가 |
|---|---|---|
| 코드 보관 | GitHub (`yuminr84/moa-board`) | Claude가 커밋하고 `git push` |
| 사이트 배포 | Cloudflare Workers (정적 파일) | Claude가 `wrangler deploy` |
| 데이터 · 로그인 · 사진 | Supabase | 프로젝트 생성은 사용자, 설정·코드는 Claude |

| 단계 | 하는 일 | 결과 |
|---|---|---|
| 0단계 | 내 Mac 준비 (프로그램 설치, 로그인) | 배포 명령을 쓸 수 있음 |
| 1단계 | Cloudflare Workers에 사이트 올리기 | 누구나 링크로 열 수 있음 (데이터는 여전히 각자) |
| 2단계 | 데이터를 Supabase로 옮기기 | 같은 보드·카드를 모두가 함께 봄 |
| 3단계 | 최종 확인 | 두 기기에서 같이 쓰는 것 확인 |

---

## 0단계 — 내 Mac 준비

- [x] Git 2.54.0, Node.js v24.20.0 / npm 11.19.0, Homebrew 확인
- [x] GitHub CLI(`gh`) 2.108.0 설치 (`brew install gh`)
- [x] Wrangler 4.176.0 설치 (`npm install -g wrangler`, 구성 요소 esbuild·workerd 설치 허용)
- [x] Git 이름 `Yumin Jang`, 이메일 GitHub 공개용 주소(`…@users.noreply.github.com`) 설정
- [x] **[사용자]** GitHub 로그인 (`gh auth login`) → `yuminr84`
- [x] `gh auth setup-git`으로 git push가 GitHub 로그인을 쓰도록 연결, 레포 push 권한 확인
- [x] **[사용자]** Cloudflare 로그인 (`wrangler login`) → `Jangyumin@gmail.com's Account`
- [x] Aside에서 GitHub · Cloudflare · Supabase · Clarity · Search Console 로그인 확인

---

## 1단계 — Cloudflare Workers로 올리기

빌드가 필요 없는 HTML·CSS·JS라서 설정 파일 하나만 더 만들면 됩니다.

### 1-1. 폴더 정리

지금은 레포 맨 위에 사이트 파일과 문서(`README.md`, 이 체크리스트)가 섞여 있습니다. 그대로 올리면 문서도 웹에서 열리므로, 사이트 파일만 따로 모읍니다.

- [x] `public/` 폴더를 만들고 사이트 파일 6개를 옮긴다: `index.html`, `login.html`, `dashboard.html`, `board.html`, `app.js`, `style.css` (페이지끼리 상대 주소로 연결돼 있어 코드 수정은 필요 없었음)
- [x] `README.md`, `DEPLOY_CHECKLIST.md`는 레포 맨 위에 그대로 둔다
- [x] README를 새 폴더 구조와 배포 방법에 맞게 고친다

### 1-2. 설정 파일 만들기와 미리 보기

- [x] 레포 맨 위에 `wrangler.jsonc` 파일을 만든다 (Worker 이름 `moa-board`, 사이트 폴더 `./public`)
- [x] _(추가)_ `.gitignore` 만들기: Wrangler 임시 폴더 `.wrangler/`와 비밀 값 파일(`.dev.vars`, `.env`)이 GitHub에 올라가지 않게
- [x] `wrangler dev`로 내 컴퓨터에서 미리 보기 (`http://127.0.0.1:8787`) → Aside에서 첫 화면·로그인 화면, 글꼴까지 예전과 같음
- [x] _(추가)_ 미리 보기에서 확인: `README.md`·`wrangler.jsonc`·체크리스트는 404(안 열림), `board.html?id=x`는 `/board?id=x`로 바뀌고 `?id=`는 유지됨

### 1-3. GitHub에 올리기

- [x] 바뀐 파일을 커밋한다
- [x] `git push`로 GitHub `main`에 올린다

### 1-4. Cloudflare에 배포

- [x] `wrangler deploy`로 배포한다 (파일 6개 업로드, 버전 `c3654d6d`)
- [x] 배포 주소를 이 문서에 적는다 → **배포 주소: https://moa-board.moa-board.workers.dev**
- [x] _(추가)_ 처음 배포한 주소는 보안 인증서(HTTPS) 발급에 1~2분 걸림 → 약 80초 뒤부터 열림

### 1-5. 확인 (Aside)

- [x] 배포 주소가 열리는지 확인 (첫 화면, 글꼴 Noto Sans KR, 콘솔 오류 없음)
- [x] `README.md`, `wrangler.jsonc`, `DEPLOY_CHECKLIST.md`, `.gitignore`가 배포 주소에서 **열리지 않는지**(404) 확인
- [x] 배포 주소에서 「보드 만들기」 → 로그인 화면, 로그인 없이 대시보드 → 로그인 화면으로 돌아감, 없는 보드 → "보드를 찾을 수 없습니다" 확인
- [x] 가입 → 보드 만들기 → 「링크 복사」 링크로 열기 → 카드 붙이기 흐름 확인 (`board.html?id=…`가 `/board?id=…`로 바뀌어도 같은 보드가 열림). 테스트용 계정이 필요해서 배포 사이트와 같은 파일인 내 컴퓨터 미리 보기에서 확인함
- [x] **[사용자]** 휴대폰에서 배포 주소를 열어 화면이 깨지지 않는지 확인 (2026-12-19, 3단계 두 기기 시험 때 휴대폰에서 정상 사용) — 휴대폰 브라우저에 `moa-board.moa-board.workers.dev`를 입력하고, 첫 화면 → 「보드 만들기」를 눌러 글자가 잘리거나 버튼이 화면 밖으로 나가지 않는지 봐 주세요
- [x] ~~**[사용자]** _(추가, 선택)_ 배포 주소에서 직접 가입해 보기~~ → 2단계에서 Supabase 가입으로 바뀌어 2-5·3단계에서 확인함. (옛 설명: 지금은 데이터가 각자 브라우저에만 저장되므로, 가입 정보도 그 브라우저에만 남습니다

> 여기까지 하면 "링크로 열리는 앱"은 됩니다. **같이 쓰는 앱**은 2단계가 끝나야 됩니다.

---

## 2단계 — Supabase로 데이터 공유하기

Supabase는 DB · 로그인 · 사진 저장 · 실시간 알림을 한 번에 주고, 프런트엔드 JS에서 바로 부를 수 있어서 지금 구조(서버 코드 없는 정적 사이트)를 그대로 유지할 수 있습니다. 무료 플랜으로 시작할 수 있습니다.

### 2-0. Supabase 플러그인 연결 (수업 방식)

- [x] **[사용자]** Claude 플러그인 카드에서 **supabase** 플러그인 설치 → 계정에 켜짐 확인
- [x] **[사용자]** 새 Claude Code 세션을 이 폴더(`moa-board`)에서 열기 — 플러그인은 설치 뒤에 시작한 세션에서만 불러와짐
- [ ] **[사용자]** 새 세션 입력창에 `/mcp` 입력 → `supabase` 선택 → 로그인(Authenticate) → 브라우저에서 Supabase 접근 승인
  - 2026-12-19 기준: 플러그인은 세션에 불러와졌지만 아직 로그인 전. 아래 커넥터로 이미 연결되므로 필수는 아님
- [x] 연결 확인: Claude가 Supabase 조직·프로젝트 목록을 읽어 봄
  - 2026-12-19 확인: claude.ai의 Supabase 커넥터로 계정 연결됨
  - 조직: `yumin's Org` 1개
  - 프로젝트: 0개 → 2-1에서 새로 만들어야 함

### 2-1. 프로젝트 만들기

- [x] **[사용자]** 어느 조직에 만들지 결정 → **`yumin's Org`** (2026-12-19 결정)
  - 참고: Supabase 커넥터 → `yumin's Org`만 보임 / Aside 브라우저 대시보드 → `JUNGYEONGJIN916's Org`만 보임 → Supabase 계정이 두 개이거나, 커넥터 승인 때 `yumin's Org`만 허용했을 수 있음
- [x] 새 프로젝트 생성: Supabase 커넥터로 만듦 (비용 확인 결과 **$0/월**, 무료)
  - 이름 `moa-board`, 지역 `ap-northeast-2` (서울), Postgres 17, 상태 `ACTIVE_HEALTHY`
  - 프로젝트 ID: `aqkagcwtfgpnxcswkmxc`
  - DB 비밀번호는 커넥터가 만들 때 Supabase가 자동으로 정함 (Claude도 모름). 앱은 비밀번호 없이 공개용 키로 접속하므로 필요 없음. 나중에 DB에 직접 접속할 일이 생기면 대시보드 → Project Settings → Database에서 새로 정하면 됨
- [x] Project URL과 공개용 키 확인 → 2-5에서 코드에 넣음
  - Project URL: `https://aqkagcwtfgpnxcswkmxc.supabase.co`
  - 공개용 키: `default` publishable key (`sb_publishable_…`) 사용 예정 — 웹페이지에 보여도 되는 키
- [x] 새 프로젝트에 테이블 없음 확인 (빈 상태에서 시작)
- [x] **[사용자]** _(추가)_ Aside 브라우저에서 `yumin's Org`가 보이는 Supabase 계정으로 다시 로그인
  - 2026-12-19 Claude 확인: Aside 대시보드에 `yumin's Org`(Free Plan · 프로젝트 1개)가 보이고, `moa-board` 프로젝트 페이지가 열림 → 커넥터와 브라우저가 같은 계정
- [x] ⚠️ **service_role / secret key는 절대 코드에 넣지 않는다** (모든 권한을 가진 키)

### 2-2. 테이블 만들기 (Supabase 커넥터 `apply_migration`)

지금 `app.js`의 데이터 모양을 그대로 옮깁니다. SQL 파일: `supabase/migrations/20261219061643_create_boards_cards.sql`

- [x] `boards` 테이블: `id uuid`, `owner uuid` (→ `auth.users.id`, 로그인한 사람으로 자동), `title text` (1~60자), `description text` (200자까지), `created_at timestamptz`
- [x] `cards` 테이블: `id uuid`, `board_id uuid` (→ `boards.id`, on delete cascade), `author_name text` (1~20자), `content text` (1~1000자), `color text` (앱의 6가지 색만), `image_url text`, `created_at timestamptz`
- [x] `users` 테이블은 만들지 않는다 → Supabase Auth가 대신한다 (직접 만든 비밀번호 해시 코드는 2-5에서 삭제)
- [x] _(추가)_ 글자 수·색 제한을 DB에도 넣음 → 화면을 거치지 않고 보내도 DB가 막음
- [x] _(추가)_ 조회용 색인 2개: 내 보드 최신순, 보드별 카드 최신순
- [x] _(추가)_ 두 테이블 모두 RLS 켬 (규칙이 없어서 2-3 전까지는 아무도 읽고 쓸 수 없음)
- [x] 실행 확인 (2026-12-19): 마이그레이션 `create_boards_cards` 기록됨, 테이블 2개·색인 4개·RLS 켜짐, Aside Table Editor에 `boards`·`cards` 보임
  - Supabase 보안 점검: "RLS는 켜졌는데 규칙이 없음"(INFO) 2건 → 2-3에서 규칙을 만들면 사라짐

### 2-3. 권한 규칙 (RLS) — 가장 중요

공개용 키는 웹페이지에 그대로 보이므로, **누가 무엇을 할 수 있는지는 DB 규칙으로 막아야** 합니다.
SQL 파일: `supabase/migrations/20261219062223_rls_policies_and_realtime.sql` (2026-12-19 적용, 설계 A-1 "읽기는 누구나")

- [x] 두 테이블 모두 **Row Level Security 켜기** (2-2에서 켬)
- [x] `boards` 읽기: 누구나 (링크를 받은 사람이 보드를 봐야 하므로)
- [x] `boards` 만들기·수정·삭제: `owner = auth.uid()` 인 로그인 사용자만 (주인을 다른 사람으로 바꾸기도 막음)
- [x] `cards` 읽기: 누구나
- [x] `cards` 만들기: 누구나 (가입 없이 붙이기) — 글자 수·색 제한은 2-2에서 DB에 넣음
- [x] `cards` 고치기: 규칙 없음 → 아무도 못 고침 (앱에 수정 기능 없음)
- [x] `cards` 삭제: 그 보드의 주인만 (`board_id`의 `owner = auth.uid()`)
- [x] _(추가)_ 실시간: `cards`만 켬 (`supabase_realtime`에 `public.cards`)
- [x] 규칙 시험 (시험 데이터는 모두 되돌림, 시험 후 boards 0 · cards 0 · 시험 계정 0 확인)
  - 비로그인: 보드 읽기 ✅ · 카드 붙이기 ✅ · 보드 만들기 ❌막힘 · 보드 고치기 0개 · 카드 고치기 0장 · **카드 지우기 0장**
  - 다른 로그인 사용자: 남의 보드 고치기·지우기 0개 · 남의 보드 카드 지우기 0장 · 주인을 속여 보드 만들기 ❌막힘
  - 보드 주인: 보드 만들기 ✅ (주인 자동 입력) · 자기 보드 카드 지우기 ✅ · 주인을 남에게 넘기기 ❌막힘
  - DB 제한: 없는 색 카드 ❌막힘 · 없는 보드에 카드 ❌막힘
- [x] Supabase 보안 점검: 경고 0건 ("규칙 없음" 안내 사라짐). 성능 점검의 "색인 안 쓰임"(INFO) 2건은 데이터가 아직 없어서 나오는 것
- [ ] _(나중에, 선택)_ 보드 지우기 버튼 (DB 규칙은 이미 "주인만 지우기"로 되어 있어 화면만 추가하면 됨) · 카드 올린 사람이 자기 카드 지우기
- [ ] _(나중에)_ 비공개 보드가 필요해지면 A-2(링크를 아는 사람만 보드 읽기)로 바꾸기

### 2-4. 사진 저장 (Storage)

지금은 사진을 카드 안에 통째로(data URL) 넣고 있어서 DB가 금방 커집니다.
SQL 파일: `supabase/migrations/20261219062532_card_images_storage.sql` (2026-12-19 적용)

- [x] Storage 버킷 `card-images` 생성 (public 읽기 — 사진 주소로 누구나 보기)
- [x] 업로드 규칙: 이미지 파일만(JPEG·PNG·WebP), 크기 제한 2MB (앱은 긴 변 800px JPEG로 줄여 올려서 보통 100KB 안팎)
- [x] _(추가)_ 파일 위치 규칙 `card-images/<보드 id>/<파일 이름>.jpg` — 있는 보드 폴더에만 누구나 올리기, 지우기는 그 보드 주인만, 덮어쓰기는 아무도 못 함, 목록 보기는 보드 주인이 자기 보드 폴더만 (2-5에서 고침)
- [x] 카드에는 사진 대신 `image_url`만 저장 → 2-5 코드에서 처리 (`image_url` 칸은 2-2에서 만듦)
- [x] 시험 (시험 데이터는 모두 되돌림, 시험 후 파일 0 · 보드 0 · 시험 계정 0 확인)
  - DB 규칙: 있는 보드 폴더에 올리기 ✅ · 없는 보드 폴더 ❌막힘 · 폴더 없이 맨 위 ❌막힘 · 목록 훑어보기 0개 · 덮어쓰기 0개
  - 지우기 규칙 계산: 다른 사람 ❌ · 보드 주인 ✅ (Supabase가 SQL로 파일 지우기를 막아 두어서, 실제 지우기는 2-5에서 앱으로 확인)
  - Storage API로 실제 전송: 텍스트 파일 ❌415 · 2.1MB 사진 ❌413 · 없는 보드 폴더 ❌403 · 파일 목록 `[]`
- [x] Supabase 보안 점검 경고 0건, Aside Storage 화면에 `card-images` (Public · 2 MB · image/jpeg, image/png, image/webp) 보임
- [x] _(추가, 2-5에서)_ 카드를 지울 때 사진 파일도 같이 지우기 (저절로 지워지지 않음) — 2-5에서 버그를 찾아 고침
- [x] _(추가, 2-5에서)_ 사진은 매번 새 이름(무작위 번호)으로 올리기 (덮어쓰기를 막아 두었으므로)

### 2-5. 코드 바꾸기

`app.js`에 저장 함수가 한곳에 모여 있어서, **함수 이름은 그대로 두고 속만 바꾸면** 페이지 HTML은 거의 안 건드려도 됩니다.

- [x] 모든 HTML에서 `app.js` 앞에 Supabase JS 라이브러리 추가 (`@supabase/supabase-js@2.120.1` 버전 고정 + integrity 검사값)
- [x] `app.js` 맨 위에서 Project URL + 공개용 키(publishable key)로 클라이언트 생성 — secret / service_role 키는 넣지 않음
- [x] `signUp` / `signIn` / `signOut` / `currentUser` → Supabase Auth 호출로 교체 (직접 만든 비밀번호 해시 코드 삭제). 메일 확인을 켠 경우 "확인 메일을 보냈습니다" 안내
- [x] `createBoard` / `getBoard` / `listMyBoards` → `boards` 테이블 조회·추가로 교체 (카드 수는 DB에서 함께 셈)
- [x] `listCards` / `addCard` / `deleteCard` → `cards` 테이블로 교체
- [x] 카드에는 사진 대신 `image_url`만 저장 (2-4에서 넘어온 일): 사진은 Blob으로 줄여 `card-images/<보드 id>/<무작위 이름>.jpg`에 올림
- [x] 사진은 매번 새 이름으로 올리기 (2-4에서 넘어온 일)
- [x] 카드를 지울 때 사진 파일도 같이 지우기 (2-4에서 넘어온 일)
- [x] 이 함수들이 비동기(`async`)로 바뀌므로, 부르는 곳에 `await` 추가 (login · dashboard · board)
- [x] `board.html`의 "다른 탭에서 붙인 카드 바로 보이기"(`storage` 이벤트) → **Supabase Realtime 구독**으로 교체, 연결 상태를 "실시간 / 다시 연결하는 중… / 연결 끊김"으로 표시, 다시 연결되면 놓친 카드 맞추기
- [x] `showSetupNotice()`의 "이 브라우저에만 저장됩니다" 안내 문구 삭제
- [x] README의 「알아 둘 한계」 갱신
- [x] _(추가)_ 오류 메시지를 한국어로 바꾸기 (권한 없음, 글자 수, 사진 크기·형식, 인터넷 연결)
- [x] 손님(로그인 안 함) 흐름 시험 — 내 컴퓨터 미리 보기 + Aside, 시험 보드는 DB에 잠깐 만들었다 지움 (시험 후 보드·카드·계정·파일 모두 0)
  - 안내 띠 사라짐 · 비로그인 대시보드 → 로그인 화면 · 없는 보드 → "보드를 찾을 수 없습니다"
  - 두 탭 모두 "실시간" 표시 · 탭 A에서 카드 붙이기 → **탭 B에 새로고침 없이 나타남** · 새로고침해도 남음(DB 저장) · 손님 화면에 지우기 버튼 없음 · 콘솔 오류 없음
- [x] **[사용자]** 가입 → 메일 확인 → 대시보드 열림 (2026-12-19, 내 컴퓨터 미리 보기). 계정 1개 · 메일 확인 완료
- [x] 보드 주인 흐름 시험 (Aside, 사용자 로그인 상태 그대로) — 시험 보드 `[시험] 사진 카드 확인`
  - 대시보드에서 보드 만들기 ✅ · 목록에 "카드 1장 · 방금 만듦" ✅
  - 보드 화면 "내 보드" 표시 ✅ · 두 탭 "실시간" ✅ · 주인 화면에만 지우기 버튼 ✅
  - 사진 카드: 1200×900 사진 → **800×600 JPEG(5KB)**로 줄여 `card-images/<보드 id>/<무작위 이름>.jpg`에 올라감 ✅ · 탭 B에 사진 카드가 새로고침 없이 나타남 ✅
  - 카드 지우기 ✅ "카드를 지웠습니다" · 탭 B에서도 바로 사라짐 ✅ · 콘솔 오류 없음
  - ❌ **버그: 카드를 지워도 사진 파일이 Storage에 남음**
- [x] _(추가)_ 버그 고치기: Storage `remove()`는 DELETE 규칙과 함께 SELECT 규칙도 필요함 (Supabase 문서 "Storage permissions") → "보드 주인만 자기 보드 사진 조회" 규칙 추가 (`supabase/migrations/20261219064924_card_images_owner_select.sql`, 2026-12-19 적용)
- [x] _(추가)_ 앱도 고침: 사진을 0개 지웠으면 경고를 남김 (전에는 오류 없이 넘어감)
- [x] 고친 뒤 다시 시험: 사진 카드 붙이기 → 지우기 → **새 사진 파일이 Storage에서 지워짐** ✅ · 콘솔 경고 없음
  - 손님 파일 목록 보기: `[]` (전체·보드 폴더 모두) · 다른 로그인 사용자 0개 · 보드 주인은 자기 보드 파일만 보임 (남의 보드 0개)
- [x] 시험 데이터 정리 (2026-12-19, 사용자 확인 후): 남은 사진 파일 1개를 Storage API로 지움 · 시험 보드 `[시험] 사진 카드 확인` 지움 → 보드 0 · 카드 0 · 파일 0, 계정 1개(사용자 계정)는 그대로

### 2-6. 로그인 설정

2026-12-19 Claude가 Aside로 읽은 처음 설정: Site URL `http://localhost:3000`(기본값), Redirect URLs 없음, Confirm email 켜짐, 최소 비밀번호 6자

- [x] Supabase → Authentication → URL Configuration (Aside로 바꾸고 다시 읽어 확인)
  - [x] Site URL: 배포 주소 `https://moa-board.moa-board.workers.dev` ("Successfully updated site URL")
  - [x] Redirect URLs에 `https://moa-board.moa-board.workers.dev/**` 와 `http://127.0.0.1:8787/**` 추가 (Total URLs: 2)
- [x] **[사용자]** 이메일 인증을 켤지 결정 → **켜 둠** (2026-12-19 결정). 가입 후 메일의 링크를 누르면 대시보드로 들어옴
- [ ] _(추가, 확인 필요)_ Supabase 기본 메일 발송은 발송량이 적고, 조직 팀원이 아닌 주소로는 메일이 가지 않을 수 있음 → 다른 사람도 보드를 만들게 하려면 직접 SMTP 메일 서버를 연결하거나 메일 확인을 끄기 (카드 붙이기는 가입이 필요 없어서 영향 없음)

### 2-7. 다시 올리기 — Cloudflare `cf` CLI로 (2026-12-19 사용자 선택)

배포 도구를 1단계의 `wrangler`에서 Cloudflare의 새 공식 CLI `cf`로 바꿈. 실제 주소에 올리기 전에 **미리 보기 주소로 먼저 올려 확인**한다.
cf는 `wrangler.jsonc`를 읽지 않으므로 `cf … ./public`처럼 사이트 폴더를 지정해 "정적 파일만 있는 Worker"로 올린다.

- [x] 커밋 → `git push` (2-5 코드는 이미 GitHub에 있음)
- [x] `cf` 1.2.0 설치 (`npm install -g cf`, 구성 요소 workerd 설치 허용)
- [x] 로그인 없이 배포 미리 보기: `cf workers versions create ./public --dry-run` → 사이트 파일 6개만 담김, Worker 이름 `moa-board`(1단계와 같은 Worker), README·체크리스트·SQL은 안 담김
- [x] _(추가)_ `.gitignore`에 cf 빌드 폴더 `.cloudflare/` 추가
- [x] **[사용자]** cf 로그인: `cf auth login` → 브라우저에서 Cloudflare 접근 승인 (cf는 wrangler 로그인을 쓰지 않음) → `cf auth whoami`로 확인 — wrangler와 같은 계정 `Jangyumin@gmail.com's Account` (2026-12-19, 로그인 토큰은 오늘 17:13까지라 다음에 또 쓰면 다시 로그인)
- [x] 새 버전을 미리 보기 주소로 올리기: `cf workers versions create ./public --preview-alias supabase --message "Supabase 저장으로 변경" --tag v2-supabase` → 버전 **`d95f2d2e-5c71-49a1-94ec-2a8e4d643170`**, 미리 보기 주소 `https://supabase-moa-board.moa-board.workers.dev`
  - 실제 주소는 그대로인 것 확인 (아직 예전 localStorage 코드)
- [x] 미리 보기 주소에서 Aside로 확인: 손님 흐름 · 카드 · 실시간 (미리 보기 주소는 Supabase 허용 목록에 없어 가입 메일 링크는 시험 안 함)
  - README·wrangler.jsonc·체크리스트·SQL 404 ✅ · `/board.html?id=…` → `/board?id=…` (주소 뒤 정보 유지) ✅
  - 안내 띠 없음 · 비로그인 대시보드 → 로그인 화면 · 없는 보드 안내 · 손님에게 "내 보드" 안 보임 ✅
  - 두 탭 "실시간" · 한 탭에서 붙인 카드가 다른 탭에 **1~2초 안에** 나타남 (3번 반복) ✅ · 콘솔 오류 없음
  - ⚠️ 처음 한 번은 다른 탭에 10초 안에 안 나타남 (카드는 DB에 저장됨). 다시 한 3번은 모두 통과 → 실제 주소에서 한 번 더 지켜보기
  - 시험 보드·시험 계정(Claude가 SQL로 만든 것) 지움
- [x] 실제 주소에 올리기 (2026-12-19, 사용자가 미리 보기 확인 후 승인): `cf workers deployments create --worker moa-board --strategy percentage --versions '[{"version_id":"d95f2d2e-5c71-49a1-94ec-2a8e4d643170","percentage":100}]'` → 배포 `73058889-cd50-45e0-8bb2-5f07e68aa797`
  - 실제 주소 app.js가 Supabase 코드로 바뀐 것 확인 (바로 반영됨)
- [x] 실제 주소 `https://moa-board.moa-board.workers.dev`에서 Aside로 다시 확인
  - README·wrangler.jsonc·체크리스트·SQL 404 ✅ · 안내 띠 없음 · 비로그인 대시보드 → 로그인 · 없는 보드 안내 · 손님에게 "내 보드"·지우기 버튼 없음 ✅
  - 두 탭 "실시간" · 다른 탭에 카드가 1~2초 안에 나타남 (3번 모두 통과, 미리 보기 때 한 번 늦었던 일은 다시 안 생김) ✅ · 새로고침해도 카드 남음 ✅ · 콘솔 오류 없음
  - 시험 보드·시험 계정(Claude가 SQL로 만든 것) 지움 → 보드 0 · 카드 0 · 파일 0 · 계정 1(사용자)
- [ ] 문제가 생기면 되돌리기: `cf workers deployments create` 로 바로 앞 버전에 100% — 확인 창 고치기 전 `d95f2d2e-5c71-49a1-94ec-2a8e4d643170`, 1단계 `c3654d6d-57ba-4af4-9524-9e61258c2a63` (cf 문서에 rollback 전용 명령은 없음)

---

## 3단계 — 최종 확인

- [x] 로컬(`wrangler dev`)에서 2단계 기능 전부 동작 — 2-5에서 손님 흐름·보드 주인 흐름·사진·실시간 모두 확인
- [x] **[사용자]** **두 기기로 테스트**: Mac에서 보드 만들기 → 링크를 휴대폰으로 보내기 → 휴대폰에서 가입 없이 카드 붙이기 → Mac 화면에 새로고침 없이 나타나는지 (2026-12-19 실제 주소, 사용자 확인 "휴대폰에서도 실시간으로 잘 보여")
  - Supabase에서도 확인: 사용자 보드 1개에 사진 카드 3장, 사진 파일 3개(4~148KB로 줄어서 올라감)가 카드와 하나씩 맞음
- [x] 보드 주인이 아닌 사람이 카드를 지울 수 없는지 — 사용자의 실제 보드로 시험(모두 되돌림): 손님·다른 로그인 사용자가 지운 카드 0장, 고친 카드 0장, 지운 보드 0개, 손님이 보는 사진 목록 0개
- [x] 사진 카드 붙이기 / 큰 사진은 거절되는지 — 사진 카드는 휴대폰·Aside에서 성공, 실제 Storage에 2.1MB 파일과 사진이 아닌 파일을 직접 올려 보니 둘 다 거절(400)
- [x] 코드에 service_role key·비밀번호가 없는지 (`git grep -i service_role`) — `public/`에는 "넣지 말라"는 주석 한 줄뿐, 코드의 키는 공개용 `sb_publishable_…` 하나, secret 키·비밀번호 없음

## 4단계 — 내 도메인 붙이기 (`moa.jangyumin.org`)

도메인 `jangyumin.org`(2026-12-19 Cloudflare에서 등록, 같은 Cloudflare 계정)에 서브도메인 `moa`로 모아보드를 연결한다. 이름 후보 moa · board · moaboard · app · 서브도메인 없이(루트) 중 **moa** 선택 — 짧고 앱 이름이 보이며, 루트 주소는 개인 사이트용으로 남겨 둔다.

- [x] Aside로 Cloudflare 확인: 도메인 목록에 `jangyumin.org` Active · Free, DNS 기록 0개(겹치는 이름 없음)
- [x] Aside로 Cloudflare 대시보드 → Workers & Pages → `moa-board` → Domains → **Add Domain** → `jangyumin.org` → 서브도메인 `moa` (Production) → Add domain
  - DNS에 `moa.jangyumin.org` → Worker `moa-board` (Proxied) 기록이 저절로 생김
  - 약 5분 뒤 HTTPS 인증서 발급, 접속 200
- [x] Aside로 Supabase → Authentication → URL Configuration
  - Site URL: `https://moa-board.moa-board.workers.dev` → **`https://moa.jangyumin.org`** (가입 확인 메일의 기본 주소)
  - Redirect URLs에 `https://moa.jangyumin.org/**` 추가 → 모두 3개 (옛 workers.dev 주소 · 내 컴퓨터 미리 보기는 그대로 둠)
- [x] 새 주소 확인 (Aside)
  - README·wrangler.jsonc·체크리스트·SQL 404 ✅ · 인증서 `jangyumin.org` (2027-02-17까지, Cloudflare가 저절로 갱신)
  - 안내 띠 없음 · 비로그인 대시보드 → `moa.jangyumin.org/login` · 없는 보드 안내 · 손님에게 "내 보드"·지우기 버튼 없음 ✅
  - 두 탭 "실시간" · 다른 탭에 1~2초 안에 카드 나타남 · 새로고침 후에도 남음 · 콘솔 오류 없음 ✅
  - 시험 보드·시험 계정(Claude가 SQL로 만든 것) 지움
- [x] 지우기 기능 다시 확인 (2026-12-19, 새 주소, 사용자 카드 4장은 그대로)
  - 보드 주인: 시험 사진 카드(1200×900 → 줄여서 올림) 붙이기 → 지우기 버튼 → "카드를 지웠습니다" ✅ · 다른 탭에서 **0.4초 뒤** 사라짐 ✅ · 사진 파일도 Storage에서 지워짐(사진 주소 200 → 400) ✅ · 콘솔 오류 없음
  - 손님: 자기가 올린 카드도 지우기 0장 · 고치기 0장 (SQL로 시험, 모두 되돌림) ✅
- [x] _(추가)_ 버그 고침: **흰색 카드 지우기가 아무 반응 없음** (2026-12-19 사용자 발견, 확인 창이 안 뜸)
  - 원인: 브라우저 기본 확인 창 `confirm()`이 막히는 환경(카카오톡 같은 앱 안 브라우저 등)에서는 저절로 "취소"되어 지우기 요청이 서버까지 가지 않음 (Supabase 기록에 요청 0건)
  - 고침: `board.html`·`style.css` — 화면 안에 직접 그린 확인 창(취소 / 빨간 지우기)으로 바꿈 (커밋 `2b8686f`)
  - 내 컴퓨터 시험: 기본 confirm()을 일부러 막아 둔 상태에서도 지우기 됨 · 취소/Esc/바깥 누르기는 카드 유지 · 휴대폰 크기 OK · 콘솔 오류 없음
  - cf로 미리 보기 `https://confirm-moa-board.moa-board.workers.dev` (버전 `7494e580-ea3d-48f2-962f-4781cd24dea6`) 확인 → 사용자 승인 후 실제 주소 배포 (배포 `7319651b-a46b-46b8-af4d-16aac613510d`)
  - 실제 주소에서 시험 카드로 새 확인 창 지우기 ✅ · 흰색 카드는 사용자가 Mac Safari로 직접 지움 (17:29, Supabase 기록)
- [x] 옛 주소 `moa-board.moa-board.workers.dev`도 계속 열림 (같은 Worker, 같은 데이터)
- [x] **[사용자]** 새 주소에서 로그인해 보기 (로그인은 주소마다 따로라 새 주소에서는 한 번 더 로그인) — 2026-12-19 17:15 로그인 완료, Aside에서 "내 보드"·지우기 버튼 보임
  - 알아 둘 것: 카드 지우기는 **보드 주인이 그 기기·그 주소에서 로그인했을 때만** 됨 (친구가 올린 카드도 주인은 지울 수 있음, 카드 올린 손님은 못 지움). 휴대폰에서 지우려면 휴대폰에서도 로그인
  - 실제 클릭으로 지우기 다시 확인: 시험 카드 붙임 → 지우기 버튼 → "카드를 지웠습니다", DB에서도 사라짐 ✅ (사용자 카드 4장은 그대로)
- [ ] _(선택)_ 옛 workers.dev 주소를 끄거나 새 주소로 보내기 — 지금은 이미 나눠 준 링크가 깨지지 않게 그대로 둠
- [ ] _(알아 둘 것)_ 도메인은 1년마다 갱신 (만료 2027-12-19, Cloudflare Registrar)

## 11단계 — Microsoft Clarity 연결 (선택)

Clarity: 방문자가 어디를 누르고 어디까지 스크롤하는지(히트맵·녹화) 보여 주는 무료 분석 도구. 입력 칸 내용 등 민감한 글자는 기본으로 가려짐(Masking).

- [x] Aside로 Clarity 로그인 확인 (`장유민`, 프로젝트 0개)
- [x] Aside로 새 프로젝트 만들기: 이름 **`moa5`** · Website URL `https://moa.jangyumin.org` · 업종 Careers & Education → 프로젝트 ID `zvf6e81yqo`
- [x] 추적 코드를 `public/` HTML 네 파일(index·login·dashboard·board)의 `<head>` 끝에 넣음
  - **실제 주소(`moa.jangyumin.org`, `moa-board.moa-board.workers.dev`)에서만 켜짐** — 내 컴퓨터·미리 보기 주소의 시험 방문이 통계에 섞이지 않게
  - 내 컴퓨터에서 확인: 네 화면 모두 코드는 있고 Clarity는 꺼져 있음, 화면 정상, 콘솔 오류 없음 · 태그 파일 `clarity.ms/tag/zvf6e81yqo` 200
- [x] cf로 미리 보기 주소에 올려 확인: `https://clarity-moa-board.moa-board.workers.dev` (버전 `0430f0c5-141f-4631-ba94-563b30d543da`) — 세 화면 정상, 카드 3장 보임, 코드는 있고 Clarity는 꺼짐(미리 보기 주소라서), 콘솔 오류 없음
- [x] **[사용자]** 승인 후 실제 주소 배포: `cf workers deployments create` 로 `0430f0c5…`에 100% → 배포 `d0a512cb-65b8-41ee-93cf-3e4244a5fe07` (2026-12-19), 두 주소 모두 반영
- [x] 실제 주소에서 Clarity 태그가 불러와지는지 확인 (Aside) — 첫 화면·보드 화면에서 `clarity.ms/tag/zvf6e81yqo` 불러옴, 화면 정상, 콘솔 오류 없음
  - ⚠️ **Aside는 Clarity 본 스크립트(`scripts.clarity.ms`)를 막음** (추적 차단) → Aside로 연 방문은 Clarity에 기록되지 않음. 본 스크립트는 바깥에서 정상(200)이라 일반 Chrome·Safari·휴대폰 방문은 기록될 것
  - 참고: Cloudflare가 저절로 넣는 방문 통계(`static.cloudflareinsights.com/beacon`)도 페이지에 있음
- [ ] **[사용자]** 일반 브라우저(Safari·휴대폰)로 `moa.jangyumin.org`를 열어 몇 번 누르고 스크롤하기 → Clarity가 "설치 완료"로 바뀌는지 보기 (지금은 "Almost there!")
- [x] _(추가)_ 데이터 전송 확인 (2026-12-19): 추적을 막지 않는 앱 내장 브라우저로 `moa.jangyumin.org`를 열어 스크롤 → `scripts.clarity.ms` 본 스크립트 불러옴, `a.clarity.ms/collect` 4번 전송(204), 쿠키 `_clck`·`_clsk` 생김 → **코드는 정상 동작**
- [ ] Clarity 대시보드에 데이터가 들어오는지 확인 — 전송 직후에도 아직 "Almost there!" (첫 데이터가 보이기까지 최대 2시간쯤 걸릴 수 있음)
- [x] **[사용자]** 정하기: 가입 안내 옆에 「방문 분석 도구(Microsoft Clarity) 사용」 안내를 더할지 → **지금은 안 함** (2026-12-19 사용자 결정)
- [ ] _(나중에)_ 안내 문구 넣기 — Clarity 이용 약관은 사이트에 개인정보 안내를 두도록 요구하므로, 친구 말고 더 많은 사람에게 공개하기 전에는 넣기

## 12단계 — Google Search Console 등록 (`https://moa.jangyumin.org/`)

- [x] **[사용자]** 등록할 Google 계정 정하기 → Aside의 Search Console에 로그인된 **`jangyumin@gmail.com`** (Cloudflare와 같은 계정)
- [x] _(추가)_ 받은 계획의 주소 `moa5.wisgraph.com`은 내 Cloudflare 계정에 없는 다른 사람 주소(소유권 확인 불가) → **사용자 결정으로 내 주소 `moa.jangyumin.org`로 바꿈**
- [x] 등록 방식 비교(도메인 `jangyumin.org` 전체 + DNS 확인 / URL 접두어 + 여러 확인 방법) → **사용자 선택: URL 접두어** `https://moa.jangyumin.org/`
- [x] Aside로 Search Console → 웹사이트 추가 → URL 접두어 → 소유권 확인 화면 (확인은 아직 안 누름)
- [x] 확인 방법: **HTML 태그** — `public/index.html` `<head>`에 `<meta name="google-site-verification" content="DoL4lhoHLUR7DgoQkXrTt2zVNfdF4FN0TQ9ay2sJg_0" />` 넣음 (커밋 `99975d8`). 지우면 확인이 풀림
- [x] cf로 미리 보기 `https://gsc-moa-board.moa-board.workers.dev` (버전 `6f143b0d-03e0-4772-9ffa-f68423c23108`)에 태그 있음, 화면 200
- [ ] **[사용자]** 승인 후 실제 주소 배포 (Google은 실제 주소 첫 화면에서 태그를 찾음)
- [ ] Aside로 Search Console 「확인」 누르기 → "소유권 확인됨"
- [ ] _(확인 뒤, 선택)_ 사이트맵 제출 · URL 검사로 첫 화면 색인 요청

## 운영하면서

- [ ] Supabase 무료 프로젝트는 **일정 기간 사용이 없으면 일시 정지**됨 → 수업·행사 전에 한 번 열어 두기
- [ ] Supabase 대시보드에서 DB·Storage 사용량 가끔 확인
- [ ] 누구나 카드를 붙일 수 있으므로, 장난 글이 많아지면 보드 주인 삭제 기능으로 정리하거나 "카드 붙이기 잠금" 기능 고려
- [ ] (선택) **[사용자]** Cloudflare 대시보드에서 GitHub 레포를 연결하면 `git push`만 해도 자동 배포됨 (지금은 Claude가 `cf`로 직접 배포 — 2-7 참고)
