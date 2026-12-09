# Yêu cầu bổ sung, đề tự chọn và quyết định kiến trúc W1 đến W11

Tài liệu gom phần yêu cầu ngoài 8 nhóm chính của `docs/course/web/de-bai-web.pdf` (mục Ngoài ra, mục 4 Đề tự chọn, mục 5 Sản phẩm nộp) và bảng tóm tắt các quyết định kiến trúc W1 đến W11 đã thẩm định ngày 2026-12-09.

## Yêu cầu ngoài 8 nhóm chính

| Mục | Thực tế trong repo | Vị trí và bằng chứng |
|---|---|---|
| Git theo tính năng | `wattprint-nextjs`: 179 commit (`dafoggo` 110, `hlee1405` 40, `tranglou1003` 29); `wattprint-fastapi`: 408 commit (`dafoggo` 220, `tranglou1003` 97, `hlee1405` 89, `dungdq` 2, không thuộc nhóm); `wattprint-expo`: 213 commit (`dafoggo` 132, `hlee1405` 42, `tranglou1003` 39) theo chuẩn Conventional Commits, kiểm bằng commitlint và husky. Chưa dùng nhánh tính năng và pull request theo quyết định D12 | `commitlint.config.mjs`, lệnh `git rev-list --count HEAD; git shortlog -sne HEAD` |
| Tệp `.env.example` | Có đủ cho cả hai ứng dụng web và dashboard, không chứa giá trị bí mật thật | `apps/dashboard/.env.example`, `apps/web/.env.example` |
| Không commit secret | `.env` và `.env.local` nằm trong `.gitignore`; `git ls-files` không chứa tệp `.env` thật | `.gitignore` |
| Giao diện di động | Giao diện dashboard và landing dùng lớp responsive Tailwind (`sm:`, `md:`, `lg:`). Có ứng dụng di động riêng ở repo `wattprint-expo`. Chưa có bài kiểm tra tự động trên khung hình 375 px | `apps/dashboard/components/`, `apps/web/components/` |

## Điều kiện đề tự chọn (mục 4 đề)

| Điều kiện | Hiện trạng | Vị trí |
|---|---|---|
| Đủ 8 nhóm yêu cầu chung | Xem [requirement-map.md](requirement-map.md) | `docs/course/web/requirement-map.md` |
| Ít nhất 3 vai trò kể cả khách | 5 vai trò: khách vãng lai, khách demo (`viewer`), thành viên (`member` mức `full` và `daily`), chủ nhà (`owner`), và quản trị realm (`admin`) | `packages/auth/src/permissions.ts:34-49` |
| Ít nhất 5 thực thể có quan hệ | Hơn 5 bảng quan hệ ở backend: `tb_home`, `tb_home_member`, `tb_meter`, `tb_device`, `tb_bill`, `tb_reading`, `tb_alert`, `tb_savings_plan` (`services/core/app/modules/insight/models/model_savings_plan.py:35`) | `wattprint-fastapi`: `services/core/app/modules/`, `services/account/account_service/models/` |
| Ít nhất 1 nghiệp vụ khó ngoài CRUD | Tính hóa đơn điện bậc thang có VAT và chia tỷ lệ theo ngày khi biểu giá đổi giữa kỳ; phân tách điện từng thiết bị bằng mô hình NILM; trợ lý Wappi gọi 17 công cụ dữ liệu có kiểm tra quyền và đồng ý | `apps/dashboard/features/plan/math.ts:13`, `wattprint-fastapi`: `services/core/app/modules/billing/services/bill.py` |
| Bằng chứng giảng viên duyệt đề xuất | Chưa lưu tệp biên bản duyệt đề xuất trong repo | Hạn chế cần bổ sung ngoài git |

## Tóm tắt quyết định kiến trúc W1 đến W11

Mười một điểm giao giữa Next.js 16.4 và quy chuẩn repo đã được rà soát và chốt:

| Mã | Chủ đề | Quyết định hiện hành | Vị trí |
|---|---|---|---|
| W1 | Cache dữ liệu theo người dùng | Đọc tươi bằng `React.cache` và làm mới bằng `refresh()` thay vì `"use cache: private"` + `updateTag`, vì dữ liệu công tơ đổi từ ngoài dashboard và private cache từng treo | `docs/data-fetching.md`, `apps/dashboard/features/*/queries.ts` |
| W2 | `io()` trước `getDemoHomes` | Giữ `await io()` trước fetch có cache để tránh lỗi prerender khi build CI không có backend | `apps/dashboard/features/auth/queries.ts` |
| W3 | Làm mới token trong `proxy.ts` | Giữ refresh trong `proxy.ts` (chỉ chạy khi token còn dưới 60 giây) vì Server Component không ghi được cookie; phân quyền vẫn ở DAL | `apps/dashboard/proxy.ts:37`, `packages/auth/src/keycloak/proxy.ts` |
| W4 | `forbidden()` trong `<Suspense>` | Chấp nhận mã HTTP 200 khi shell đã stream; người chưa đăng nhập vẫn nhận chuyển hướng 3xx ở `proxy.ts` | `docs/routing-and-layouts.md`, `apps/dashboard/app/[locale]/(dashboard)/(pages)/dashboard/settings/members/page.tsx:24` |
| W5 | Wappi đọc qua Route Handler | Giữ ngoại lệ tải theo yêu cầu qua `/api/copilot/*` để không kéo lịch sử chat vào mọi trang dashboard khi panel đang đóng | `docs/performance-optimization.md`, `apps/dashboard/app/api/copilot/` |
| W6 | Múi giờ Việt Nam (D9) | Chốt một múi giờ cố định `VN_TIMEZONE = "Asia/Ho_Chi_Minh"` và bộ helper dùng chung để loại lệch hydrate | `apps/dashboard/lib/time.ts:1-16` |
| W7 | Lọc catalog i18n ở landing | Chỉ truyền `common` và `landing` xuống client, giữ `legal` ở server | `apps/web/app/[locale]/layout.tsx:43,52` |
| W8 | `connection()` trong Route Handler | Giữ `connection()` trong các Route Handler `/api/copilot/*` để chặn prerender và buộc chạy theo request thật; dùng `io()` trong Server Component | `apps/dashboard/app/api/copilot/chat/route.ts:19`, `docs/advanced-patterns.md` |
| W9 | Cô lập state Wappi theo user (D23) | Dùng `store.adoptUser(userId)` trong `CopilotUser` dưới `<Suspense>` để làm rỗng store và hủy request cũ khi đổi người dùng, không cần tải lại cả trang | `apps/dashboard/features/copilot/store.ts:76-80`, `apps/dashboard/features/copilot/components/copilot-provider.tsx:99-100` |
| W10 | CSP không nonce | Giữ hai chính sách CSP riêng cho `web` và `dashboard` không dùng nonce vì nonce vô hiệu hóa Partial Prerendering | `apps/dashboard/next.config.ts`, `apps/web/next.config.ts` |
| W11 | Gọi Server Action | Nút một chạm và toggle dùng `useTransition` với action có tham số typed; truyền action qua prop khi cần tắt ghi cho khách demo hoặc dễ test | `apps/dashboard/features/home/actions.ts`, `apps/dashboard/features/plan/actions.ts` |

## Tài liệu chính thức

- [Next.js: io()](https://nextjs.org/docs/app/api-reference/functions/io)
- [Next.js: Preserving UI State](https://nextjs.org/docs/app/guides/preserving-ui-state)
- Tài liệu Next.js 16.4.6 đóng gói trong repo: `apps/dashboard/node_modules/next/dist/docs/01-app/02-guides/content-security-policy.md`, `apps/dashboard/node_modules/next/dist/docs/01-app/01-getting-started/07-mutating-data.md`

## Lệnh tái lập

Chạy tại thư mục gốc `wattprint-nextjs`:

```powershell
git rev-list --count HEAD
git shortlog -sne HEAD
pnpm --filter dashboard exec vitest run lib/__tests__/time.test.ts
pnpm check
```
