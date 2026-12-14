# StudyVui Admin CMS — Agent Context

> File này dành cho AI agent (Antigravity Gemini / Claude / Cursor) tự đọc khi mở repo.
> Copy vào root repo `studyvui/admin-cms` để agent load tự động.

## Stack

**Next.js 14 App Router** + **TypeScript strict** + **Tailwind CSS** + **shadcn/ui** (manual config, KHÔNG dùng CLI).

| Layer | Library |
|-------|---------|
| Data fetching | TanStack Query v5 |
| State client | Zustand v5 (persisted localStorage) |
| Forms | react-hook-form + zod v4 |
| HTTP | axios với JWT auto-refresh single-flight interceptor |
| Excel | SheetJS (xlsx) — import 12 cột + export bộ sinh đề. **Ghim vào tarball CDN, không lấy từ npm** — xem mục "Nâng xlsx" bên dưới |
| Charts | recharts (dashboard / my-stats / analytics — GĐ3) |
| Test | vitest (parity eng-gen + unit math-gen) — `npm test`, hiện 335/335 |
| Asset upload | Qua backend API (`lib/api/assets.ts` → R2). KHÔNG dùng aws-sdk trong admin-cms |
| Tables | Plain HTML table (chưa dùng TanStack Table) |

## Production

- URL chính: https://admin.studyvui.vn (Vercel + Cloudflare DNS CNAME)
- URL phụ: https://admin-cms-cyan.vercel.app
- Backend API: https://api.studyvui.vn/api/v1
- Repo: **PUBLIC** trên GitHub (`studyvui/admin-cms`)

## Cấu trúc

```
app/
├── (auth)/login/page.tsx       # Public login
├── (dashboard)/
│   ├── layout.tsx              # Sidebar + topbar + auth gate
│   ├── page.tsx                # Dashboard role-aware (recharts)
│   ├── courses/page.tsx        # admin-only CRUD
│   ├── lessons/page.tsx        # CRUD bài học (editor ẩn nút) — mã G1_W01_ENG_1
│   ├── questions/page.tsx      # CRUD + dual-mode editor (MC + JSON) + mode letter/image/audio
│   ├── assets/page.tsx         # Drag-drop R2 upload (qua backend API)
│   ├── bulk-import/page.tsx    # Excel 12-col bulk import
│   ├── qa/queue/page.tsx       # QA approve/reject
│   ├── qa/audit/page.tsx       # Audit log diff viewer
│   ├── my-stats/page.tsx       # Editor productivity report
│   ├── ai-generate/page.tsx    # ✅ Sinh đề Tiếng Anh (lib/eng-gen) — ĐÃ HOẠT ĐỘNG
│   ├── ai-generate-math/page.tsx # ✅ Sinh đề Toán (lib/math-gen) — ĐÃ HOẠT ĐỘNG
│   └── news/page.tsx           # CRUD bảng tin — GĐ4
└── layout.tsx                  # Root layout
components/
├── ui/                          # shadcn primitives (button, input, dialog, ...)
├── asset-picker/                # ImagePicker + AudioPicker dialog
├── math-template/               # template-editor-modal (ngân hàng mẫu Toán)
├── question-preview/            # question-preview-modal + math-preview-edit-modal
├── permission-guard.tsx
└── shared/                      # sidebar-nav, topbar, status-badge
lib/
├── api-client.ts                # axios + JWT auto-refresh
├── api/                         # Typed API clients (auth, courses, lessons, questions,
│                                #   assets, qa, question-templates)
├── stores/auth-store.ts         # Zustand persisted
├── session-cookie.ts            # middleware presence flag
├── bulk-import.ts               # Excel 12-col parser + zod validation
├── eng-gen/                     # Bộ sinh đề Tiếng Anh (TS port, seeded, parity 313/313)
├── math-gen/                    # Bộ sinh đề Toán ("ngân hàng mẫu": template+biến+formula)
├── types.ts                     # Match Prisma DTOs
└── errors.ts                    # extractError() helper
middleware.ts                    # Cookie-based route protection
hooks/use-auth.ts                # { user, hasRole, logout, hydrated }
```

## Cấu trúc chuẩn MỌI trang phức tạp (BẮT BUỘC — tối ưu cho Claude Code)

> Trang **questions** là khuôn mẫu (`page.tsx` 439 dòng). Mọi trang lớn/mới PHẢI theo cấu trúc này.
> Mục tiêu: file nhỏ đơn nhiệm → context rẻ, edit chính xác, test được, dễ phân chia việc.

```
app/(dashboard)/<page>/
  page.tsx            # CHỈ orchestration: danh sách, lọc, state mở dialog, render data. KHÔNG logic nghiệp vụ.
  use-<page>.ts       # data hook: query + mutation (per-entity, KHÔNG generic). Mutation chỉ invalidate;
                      #   side-effect UI (đóng dialog) ở per-call `.mutate(x, { onSuccess })`.
  <thing>-dialog.tsx  # form Thêm/Sửa + sub-component lớn tách riêng.
lib/<page>/
  <page>-form.ts      # schema zod + transform THUẦN (toPayload/toFormValues/...). Có test.
  <page>-utils.ts     # helper thuần. Có test.
  labels.ts           # nhãn/hằng dùng chung page + dialog.
  __tests__/*.test.ts # vitest (env node) — round-trip/characterization.
components/            # field/modal DÙNG CHUNG nhiều trang (vd form-fields/asset-field).
```

**Quy tắc rút gọn:** (1) logic tính toán/validate/transform → `lib/` + test (JSX chỉ render data);
(2) file ≤ ~500 dòng, 1 file = 1 concern; (3) hook/field khác bản chất **KHÔNG gộp** (tránh trừu tượng sai);
(4) icon-button phải có `title`/`aria-label` (testable = accessible).

## Quy ước TEST (BẮT BUỘC — 2 tầng)

| Tầng | Công cụ | Phủ gì | Lệnh |
|------|---------|--------|------|
| Logic thuần | **vitest** (env `node`, `lib/**/*.test.ts`) | transform/validate/buildCode/payload | `npm test` |
| Luồng UI thật | **Playwright** (`e2e/`, trình duyệt thật + mock) | render/RHF/mode/payload/permission | `npm run test:e2e` |

- **KHÔNG dùng jsdom** (flaky với Radix portal). UI test = Playwright.
- E2E helper có sẵn: `e2e/helpers/auth.ts` (`loginAs(context, role)` — seed Zustand `studyvui-admin-auth`
  + cookie `sv-admin-session`, bypass login) + `e2e/helpers/mock-api.ts` (`ApiMock`: chặn `**/api/v1/**`,
  trả fixture GET, **capture body** POST/PATCH/DELETE để assert payload). **KHÔNG gọi backend thật / ghi prod.**
- Mẫu: `e2e/questions.spec.ts`. Mỗi lần refactor 1 trang: viết/giữ `e2e/<page>.spec.ts` **xanh trước+sau**
  (bằng chứng không đổi hành vi).
- Selector ổn định: `getByRole`/`getByLabel`/`getByText`. Mode-select có `aria-label`; emoji trong help text
  là marker phân biệt mode tiện assert.
- **Cổng đầy đủ trước khi commit:** `npm test` + `npx tsc --noEmit` + `npm run build` + `npx eslint .` +
  `npm run test:e2e`. **`eslint .` hiện CƯĂ xanh** — có sẵn 26 lỗi + 29 cảnh báo tồn đọng (nợ kỹ thuật, chưa dọn). So sánh với mốc nền trước khi sửa, đừng đòi số 0. (Next 16 đã gỡ `next lint`, dùng ESLint flat config trực tiếp qua
  `eslint.config.mjs`; build không còn chạy lint kèm theo, nên lỗi lint không chặn `npm run build`.)

## Nâng xlsx (SheetJS) — PHẢI LÀM TAY

`package.json` trỏ `xlsx` vào **tarball nằm ngay trong repo**, không phải dải version npm:

```
"xlsx": "file:vendor/xlsx-0.20.3.tgz"
```

**Lý do:** SheetJS rời npm từ 2023. Bản npm cao nhất là 0.18.5 và dính 2 lỗ hổng
(GHSA-4r6h-8v6p-xvw6 prototype pollution, GHSA-5pgg-2g8v-p4x9 ReDoS) mà **vĩnh viễn
không có bản vá trên npm**. Bản sạch chỉ phát hành qua CDN riêng của họ, nên ta tải
về một lần rồi commit thẳng vào `vendor/`.

**Tại sao vendor chứ không trỏ thẳng URL CDN:** trỏ URL thì mọi lần `npm ci` trên
Vercel đều phải tải được `cdn.sheetjs.com`. CDN sập đúng lúc cache miss là **kẹt
toàn bộ deploy**, kể cả hotfix không liên quan gì tới Excel. Vendor thì build
không chạm mạng ngoài nữa — đã kiểm chứng bằng `npm ci --offline` trên một bản
chép sạch: 537 gói, thành công, 0 lỗ hổng.

**Cách nâng lên bản mới:**

```bash
curl -o vendor/xlsx-<ver>.tgz https://cdn.sheetjs.com/xlsx-<ver>/xlsx-<ver>.tgz
npm install --save file:vendor/xlsx-<ver>.tgz
git rm vendor/xlsx-<ban-cu>.tgz      # dọn bản cũ, tarball ~2.4MB
```

**Hệ quả phải nhớ:**

1. **Dependabot không tự nâng được** dependency dạng `file:` — phải làm tay theo trên.
2. **`npm audit` thì VẪN bắt được** — nó đối chiếu theo tên + version trong cây phụ
   thuộc, không quan tâm tải từ đâu. Advisory mới của xlsx vẫn hiện ra.
3. **`package-lock.json` vẫn giữ hash `integrity`** của tarball, nên `npm ci` vẫn
   phát hiện được nếu file bị sửa.
4. **Test chốt ranh giới:** `lib/__tests__/bulk-import-xlsx.test.ts`. Đừng xóa.
   Nó đọc cả file do chính SheetJS ghi lẫn file dùng **bảng chuỗi dùng chung**
   (`sharedStrings.xml`) — kiểu mà Excel và Google Sheets ghi ra, tức kiểu file thật
   mà admin tải lên. Fixture sinh lại bằng
   `python lib/__tests__/fixtures/make-excel-fixture.py` (tái lập được từng byte).

## Auth flow

1. Login form → POST `/auth/login` → nhận `{ accessToken, refreshToken, user }`
2. Lưu vào Zustand store (auto-persist localStorage key `studyvui-admin-auth`)
3. Set cookie `sv-admin-session=1` để middleware biết user đã login
4. axios interceptor auto gắn `Authorization: Bearer <accessToken>`
5. Token expire → interceptor tự gọi `/auth/refresh`, single-flight (chỉ 1 refresh dù 10 request fail cùng lúc)
6. Refresh fail → logout + redirect `/login`

## Permission pattern (dùng nhất quán)

```tsx
const { hasRole, hydrated } = useAuth();
const canWrite = hasRole("admin", "editor");
const canChangeStatus = hasRole("admin", "qa", "editor");
const canDelete = hasRole("admin");
const isEditor = hasRole("editor") && !hasRole("admin");

// Status-based gating cho Question (editor chỉ sửa khi draft/review)
const canEditQuestion = (q: Question) =>
  canWrite && (!isEditor || q.status === "draft" || q.status === "review");

// Render conditionally
{canWrite && <Button>Sửa</Button>}
{canDelete && <Button variant="destructive">Xoá</Button>}
```

**Defense-in-depth**: UI ẩn nút + backend cũng enforce `@Roles()`. KHÔNG dựa duy nhất vào UI hide.

## Status workflow gating

| Status | Editor sửa? | Editor change status? |
|--------|------------|----------------------|
| `draft` | ✅ | → `review` |
| `review` | ✅ | → `draft` (pull back) |
| `approved` | ❌ 403 | ❌ |
| `published` | ❌ 403 | ❌ |
| `deprecated` | ❌ 403 | ❌ |

Backend service-level check, frontend dùng `canEditQuestion(q)` helper.

## Common patterns

### TanStack Query

```typescript
const { data, isLoading, error } = useQuery({
  queryKey: ["lessons", { courseId, status }],
  queryFn: () => lessonsApi.list({ courseId, status }),
  enabled: !!courseId,  // Conditional fetching
});

const mutation = useMutation({
  mutationFn: (input) => lessonsApi.create(input),
  onSuccess: () => queryClient.invalidateQueries({ queryKey: ["lessons"] }),
  onError: (err) => alert(extractError(err)),
});
```

### Form với react-hook-form + zod

```typescript
const schema = z.object({
  code: z.string().min(3).regex(/^[A-Z0-9_]+$/),
  difficulty: z.number().int().min(1).max(5),
});
const form = useForm({ resolver: zodResolver(schema) });
// Lưu ý: input number register với { valueAsNumber: true }
<Input {...form.register("difficulty", { valueAsNumber: true })} type="number" />
```

### Select với sentinel (Radix không cho value="")

```typescript
const ALL = "__all__";
<Select value={filter} onValueChange={setFilter}>
  <SelectItem value={ALL}>Tất cả</SelectItem>
  <SelectItem value="published">Xuất bản</SelectItem>
</Select>
// Khi query: pass filter !== ALL ? filter : undefined
```

## Pattern KHÔNG được dùng (đã gặp bug)

| ❌ | ✅ |
|----|----|
| `value=""` trong Radix Select | Dùng sentinel `__all__` |
| `searchParams.get("x")` không có optional chaining | `searchParams?.get("x") ?? ""` |
| `usePathname()` thẳng tay | `usePathname() ?? "/"` |
| Editor được tạo/sửa Lesson | Chỉ admin (đã tighten 2026-05-29) |
| `Question.authorId` field | KHÔNG có trong schema, dùng `audit_logs.action='create'` JOIN |
| Cast UUID = TEXT thẳng PostgreSQL | Cast `q.id::text` trong SQL raw query |

## TypeScript strict notes

- Next.js types coi `searchParams` nullable trong server context — phải optional chaining
- Strict null check pass local nhưng có thể fail trên Vercel/CF build → optional chaining luôn
- Avoid `as any` trừ khi thật cần (vd workaround Prisma XOR type)

## Deploy

- Push `main` → Vercel auto deploy https://admin.studyvui.vn (~2 phút)
- Push `dev` → Vercel preview URL
- Build command: `npm run build` (Next.js)
- Output: `.next/`
- Region: Vercel Edge Network (Singapore PoP gần nhất)

## ENV vars

| Var | Required | Mô tả |
|-----|---------|-------|
| `NEXT_PUBLIC_API_URL` | ✅ | `https://api.studyvui.vn/api/v1` (prod) hoặc `http://localhost:3001/api/v1` (local) |

KHÔNG có secret nào trong env (JWT secret ở backend, repo public OK).

## CORS

Backend phải cho phép origin của admin CMS. Hiện trong `CORS_ORIGINS` Railway:
```
https://admin.studyvui.vn
https://admin-cms-cyan.vercel.app
https://admin-cms-hoangnguyenngockhanh-s-projects.vercel.app
http://localhost:3000
```

Khi thêm preview URL mới → phải update env Railway.

## Tài liệu chi tiết

Trong repo gốc `studyvui/frontend`:
- `PLAN/BACKEND/ke_hoach_admin_cms_nextjs.html` — kế hoạch 8 phases + post-Phase 8 enhancements + bảng lỗi đã gặp
- `PLAN/setup_may_moi.html` — setup máy mới + workflow git đa máy
- `README/PLAN.md` — Buoc 9 GD6 (source-of-truth)

## Tài khoản demo production

| Role | Email | Password |
|------|-------|----------|
| Admin | `admin@studyvui.vn` | (do chủ dự án giữ, không ghi ở repo công khai) |
| Editor | `editor@studyvui.vn` | (do chủ dự án giữ, không ghi ở repo công khai) |

⚠️ Repo này CÔNG KHAI: không ghi mật khẩu thật vào đây. Local: đặt `SEED_ADMIN_PASSWORD` và `SEED_USER_PASSWORD` trước khi chạy `npx prisma db seed` ở backend.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
