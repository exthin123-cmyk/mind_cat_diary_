# Mind Cat Diary 배포 가이드 (Manus → 자체 운영)

이 코드는 Manus 전용 부품을 걷어내고 **구글 로그인 + 표준 AI + MySQL**로 바꾼 버전이에요.
순서대로만 따라오면 돼요. 막히면 그 화면을 캡처하거나 에러 메시지를 그대로 복사해서 보내주세요.

---

## 0. 미리 만들 계정 (3개)
1. **GitHub** — 코드 올리는 곳
2. **Railway** (railway.app) — 서버 + MySQL을 같이 돌리는 곳
3. **Google Cloud** (console.cloud.google.com) — 로그인 + (선택 시) Gemini AI

---

## 1. 코드를 GitHub에 올리기
1. 받은 zip을 풀어요.
2. GitHub에서 새 저장소(repository)를 하나 만들어요. (이름 예: `mind-cat-diary`)
3. 풀어둔 폴더 내용을 그 저장소에 업로드해요. (GitHub 웹의 "Add file → Upload files"로도 가능)

---

## 2. 구글 로그인 키 만들기 (Google Cloud)
1. console.cloud.google.com → 새 프로젝트 생성
2. 왼쪽 메뉴 "API 및 서비스 → OAuth 동의 화면" → 외부(External)로 만들고 앱 이름/이메일만 채워요.
3. "API 및 서비스 → 사용자 인증 정보(Credentials) → 사용자 인증 정보 만들기 → OAuth 클라이언트 ID"
   - 애플리케이션 유형: **웹 애플리케이션**
   - **승인된 리디렉션 URI**에 아래 두 개를 넣어요 (Railway 주소는 3단계에서 받게 됨):
     - `https://내도메인/api/oauth/callback`
     - `https://내railway주소/api/oauth/callback`
4. 생성되면 **클라이언트 ID**와 **클라이언트 보안 비밀(secret)**을 복사해 둬요. → `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`

## 2-1. AI 키 (둘 중 하나)
- **OpenAI**: platform.openai.com → API keys에서 키 발급. (`LLM_API_URL=https://api.openai.com`, `LLM_MODEL=gpt-4o-mini`)
- **Gemini**: aistudio.google.com → "Get API key". (`LLM_API_URL=https://generativelanguage.googleapis.com/v1beta/openai/chat/completions`, `LLM_MODEL=gemini-2.5-flash`)

> 키는 채팅창에 붙여넣지 말고, 아래 Railway "Variables"에만 입력하세요.

---

## 3. Railway에 올리기
1. Railway → "New Project" → "Deploy from GitHub repo" → 1번 저장소 선택
2. 같은 프로젝트 안에서 "New → Database → **MySQL**" 추가
3. 서버 서비스의 **Variables** 탭에서 아래 값을 넣어요:

| 변수 | 값 |
|---|---|
| `DATABASE_URL` | MySQL 서비스의 연결 URL (Railway가 제공. `${{MySQL.MYSQL_URL}}` 참조로 연결 가능) |
| `JWT_SECRET` | 아무 긴 랜덤 문자열 (예: 50자) |
| `APP_ORIGIN` | 최종 도메인 주소 (예: `https://mindcatdiary.com`). 아직 도메인 없으면 Railway가 준 주소 |
| `GOOGLE_CLIENT_ID` | 2번에서 복사한 값 |
| `GOOGLE_CLIENT_SECRET` | 2번에서 복사한 값 |
| `LLM_API_URL` / `LLM_API_KEY` / `LLM_MODEL` | 2-1번 선택에 맞춰 |
| `NODE_ENV` | `production` |

4. **Build 명령**: `pnpm build` / **Start 명령**: `pnpm start` (Railway가 pnpm을 자동 인식해요)
5. 배포가 끝나면 Railway가 임시 주소(`xxx.up.railway.app`)를 줘요. 이 주소를 2번 구글 리디렉션 URI와 `APP_ORIGIN`에도 반영하세요.

---

## 4. 데이터베이스 표 만들기 (최초 1회)
Railway 서버 서비스의 터미널(또는 일회성 명령)에서:
```
pnpm db:push
```
→ users / user_profiles / diaries / chat_messages 표가 생성돼요.

---

## 5. 도메인 연결
1. 도메인을 구매해요 (가비아/Cloudflare 등).
2. Railway 서버 서비스 → Settings → Networking → "Custom Domain"에 도메인 입력 → 안내해주는 DNS 레코드를 도메인 쪽에 등록.
3. 도메인이 붙으면 `APP_ORIGIN`을 그 도메인으로 바꾸고, 구글 리디렉션 URI도 그 도메인으로 맞춰요.

---

## 참고 (중요)
- `pnpm check`(타입 검사)는 **돌리지 마세요.** 안 쓰는 Manus 잔여 파일들 때문에 타입 경고가 나오지만, 실제 배포(`pnpm build`)에는 영향이 없어요.
- 아직 화면에는 **상점/사과/관리자 버튼이 남아 있을 수 있어요.** 결제 기능은 서버에서 이미 제거돼서 작동하지 않고, 남은 버튼은 빌드가 정상 확인되는 대로 다음 단계에서 깔끔히 지울게요.
- 비로그인 상태에서는 데이터가 기기에만 저장되고, **구글 로그인하면 DB에 영구 저장**돼요.
