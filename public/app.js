// 모든 페이지가 같이 쓰는 함수 모음
// 계정 · 보드 · 카드 · 사진은 Supabase에 저장한다 (모든 기기에서 같은 데이터)

// ---------- Supabase 연결 ----------

// 공개용 키(publishable key): 웹페이지에 보여도 되는 키. 무엇을 할 수 있는지는 DB 권한 규칙(RLS)이 정한다.
// ⚠️ secret / service_role 키는 절대 여기에 넣지 않는다.
const SUPABASE_URL = "https://aqkagcwtfgpnxcswkmxc.supabase.co";
const SUPABASE_KEY = "sb_publishable_lRjJbs3XU2G2kKlSbwKqLw_iTVkgpPh";
const PHOTO_BUCKET = "card-images";

const db = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

// 카드 색: CSS 클래스 이름 → 화면에 보이는 이름 (DB도 이 6가지만 받는다)
const CARD_COLORS = {
  butter: "노랑", peach: "살구", mint: "민트",
  sky: "하늘", lilac: "라벤더", paper: "흰색",
};

// 태그를 만든다. 글자는 textContent로 넣어서 HTML로 해석되지 않게 한다.
function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

function toast(message) {
  let box = document.querySelector(".toast");
  if (!box) box = document.body.appendChild(el("div", "toast"));
  box.textContent = message;
  box.classList.add("show");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => box.classList.remove("show"), 2600);
}

function newId() {
  return crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2);
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

// Supabase 오류를 화면에 보여 줄 한국어 메시지로 바꿔 던진다
function fail(error, fallback) {
  const text = error?.message || "";
  if (/fetch|network/i.test(text)) throw new Error("인터넷 연결을 확인해 주세요");
  if (/row-level security|permission denied/i.test(text)) throw new Error("이 작업을 할 권한이 없습니다");
  if (/check constraint/i.test(text)) throw new Error("글자 수나 색이 허용 범위를 벗어났습니다");
  if (/exceeded the maximum allowed size|too large/i.test(text)) throw new Error("사진이 너무 큽니다 (2MB까지)");
  if (/mime type/i.test(text)) throw new Error("사진 파일만 올릴 수 있습니다");
  throw new Error(fallback + (text ? " (" + text + ")" : ""));
}

// ---------- 계정 (Supabase Auth) ----------

// 이 함수들은 실패하면 화면에 그대로 보여 줄 한국어 메시지로 Error를 던진다
// 돌려주는 값: { user, needsConfirm } — needsConfirm이면 가입 확인 메일을 보낸 것
async function signUp(email, password) {
  email = email.trim().toLowerCase();
  if (password.length < 6) throw new Error("비밀번호를 6자 이상으로 정해 주세요.");
  const { data, error } = await db.auth.signUp({
    email, password,
    options: { emailRedirectTo: new URL("dashboard.html", location.href).href },
  });
  if (error) {
    if (/already registered/i.test(error.message)) throw new Error("이미 가입된 이메일입니다. 로그인 탭에서 들어오세요.");
    if (/password/i.test(error.message)) throw new Error("비밀번호를 더 길고 복잡하게 정해 주세요.");
    fail(error, "가입하지 못했습니다");
  }
  // 메일 확인을 켠 경우, 이미 가입된 이메일이면 오류 대신 빈 identities가 온다
  if (data.user && data.user.identities?.length === 0) throw new Error("이미 가입된 이메일입니다. 로그인 탭에서 들어오세요.");
  return { user: data.user, needsConfirm: !data.session };
}

async function signIn(email, password) {
  email = email.trim().toLowerCase();
  const { data, error } = await db.auth.signInWithPassword({ email, password });
  if (error) {
    if (/invalid login/i.test(error.message)) throw new Error("이메일 또는 비밀번호가 맞지 않습니다.");
    if (/not confirmed/i.test(error.message)) throw new Error("가입 확인 메일의 링크를 먼저 눌러 주세요.");
    fail(error, "로그인하지 못했습니다");
  }
  return { id: data.user.id, email: data.user.email };
}

async function signOut() {
  await db.auth.signOut();
}

// 로그인한 사람: { id, email } 또는 null
async function currentUser() {
  const { data } = await db.auth.getSession();
  const user = data.session?.user;
  return user ? { id: user.id, email: user.email } : null;
}

// ---------- 보드 ----------

// 내 보드, 최신순. 보드마다 card_count(카드 수)를 붙인다
async function listMyBoards(userId) {
  const { data, error } = await db.from("boards")
    .select("id, owner, title, description, created_at, cards(count)")
    .eq("owner", userId)
    .order("created_at", { ascending: false });
  if (error) fail(error, "보드 목록을 불러오지 못했습니다");
  return data.map(({ cards, ...b }) => ({ ...b, card_count: cards[0]?.count ?? 0 }));
}

// 주인(owner)은 DB가 로그인한 사람으로 채운다
async function createBoard({ title, description }) {
  if (!(await currentUser())) throw new Error("로그인이 필요합니다");
  const { data, error } = await db.from("boards")
    .insert({ title, description: description || null })
    .select()
    .single();
  if (error) fail(error, "보드를 만들지 못했습니다");
  return data;
}

async function getBoard(id) {
  if (!UUID.test(id)) return null;
  const { data, error } = await db.from("boards").select("*").eq("id", id).maybeSingle();
  if (error) fail(error, "보드를 불러오지 못했습니다");
  return data;
}

// ---------- 카드 ----------

// 최근 300장, 최신순. 더 필요하면 "더 보기" 페이지 나누기를 붙인다
async function listCards(boardId) {
  const { data, error } = await db.from("cards")
    .select("*")
    .eq("board_id", boardId)
    .order("created_at", { ascending: false })
    .limit(300);
  if (error) fail(error, "카드를 불러오지 못했습니다");
  return data;
}

// photo: 줄인 사진(Blob) 또는 null. 사진은 Storage의 <보드 id>/<새 이름>.jpg 에 올리고 주소만 카드에 저장한다
async function addCard({ board_id, author_name, content, color, photo }) {
  let image_url = null;
  if (photo) {
    const path = board_id + "/" + newId() + ".jpg"; // 매번 새 이름 (덮어쓰기는 막혀 있다)
    const { error } = await db.storage.from(PHOTO_BUCKET)
      .upload(path, photo, { contentType: "image/jpeg", upsert: false });
    if (error) fail(error, "사진을 올리지 못했습니다");
    image_url = db.storage.from(PHOTO_BUCKET).getPublicUrl(path).data.publicUrl;
  }
  const { data, error } = await db.from("cards")
    .insert({ board_id, author_name, content, color, image_url })
    .select()
    .single();
  if (error) fail(error, "카드를 붙이지 못했습니다");
  return data;
}

// 보드 주인만 지울 수 있다 (DB 규칙). 사진이 있으면 Storage에서도 지운다
async function deleteCard(card) {
  const { count, error } = await db.from("cards").delete({ count: "exact" }).eq("id", card.id);
  if (error) fail(error, "카드를 지우지 못했습니다");
  if (count === 0) throw new Error("보드 주인만 지울 수 있습니다");
  const path = photoPath(card.image_url);
  if (path) {
    // remove()는 권한이 없으면 오류 대신 빈 목록을 돌려주므로, 지운 파일 수도 확인한다
    const { data: removed, error: photoError } = await db.storage.from(PHOTO_BUCKET).remove([path]);
    if (photoError || !removed?.length) console.warn("사진 파일을 지우지 못했습니다", path, photoError);
  }
}

// 사진 주소 → Storage 안의 위치 (<보드 id>/<이름>.jpg)
function photoPath(url) {
  const marker = "/" + PHOTO_BUCKET + "/";
  return url && url.includes(marker) ? decodeURIComponent(url.split(marker)[1]) : null;
}

// 이 보드의 카드가 붙거나 지워지면 바로 알려 준다 (Supabase Realtime)
// onStatus("SUBSCRIBED" | "CHANNEL_ERROR" | "TIMED_OUT" | "CLOSED")
function watchCards(boardId, { onInsert, onDelete, onStatus }) {
  return db.channel("cards:" + boardId)
    .on("postgres_changes", { event: "INSERT", schema: "public", table: "cards", filter: "board_id=eq." + boardId },
      payload => onInsert(payload.new))
    // 지운 카드는 id만 온다 (다른 보드의 카드 id면 화면에 없으므로 무시된다)
    .on("postgres_changes", { event: "DELETE", schema: "public", table: "cards" },
      payload => onDelete(payload.old.id))
    .subscribe(status => onStatus && onStatus(status));
}

// ---------- 그 밖 ----------

function boardLink(id) {
  return new URL("board.html?id=" + id, location.href).href;
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    toast("링크를 복사했습니다");
  } catch {
    prompt("아래 링크를 복사하세요", text);
  }
}

function timeAgo(iso) {
  const sec = Math.round((new Date(iso) - Date.now()) / 1000);
  const rtf = new Intl.RelativeTimeFormat("ko", { numeric: "auto" });
  for (const [unit, size] of [["day", 86400], ["hour", 3600], ["minute", 60]]) {
    if (Math.abs(sec) >= size) return rtf.format(Math.round(sec / size), unit);
  }
  return "방금";
}
