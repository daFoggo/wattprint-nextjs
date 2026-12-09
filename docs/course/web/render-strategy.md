# Chiến lược render từng trang

Đề Web nhóm 8 yêu cầu chọn đúng CSR, SSR, SSG, ISR cho từng trang và ghi lý do. Doc này ghi lựa chọn thực tế trong mã, kiểm ngày 2026-12-09 trên Next.js 16.4.6. Đường dẫn nằm trong repo wattprint-nextjs.

## Cách Next.js 16.4 chia render

Cả hai app bật `cacheComponents` và `partialPrefetching` (`apps/web/next.config.ts:39`, `apps/dashboard/next.config.ts:43-44`). Với hai cờ này Next.js không buộc cả route vào một kiểu. Ranh giới tĩnh và động nằm ở từng component. Phần không đọc dữ liệu theo request được dựng sẵn lúc build thành static shell. Phần đọc cookie, session hoặc backend nằm trong `<Suspense>` và được stream ở mỗi request ([Rendering Philosophy](https://nextjs.org/docs/app/guides/rendering-philosophy)).

Vì vậy bảng dưới dùng sáu nhãn.

| Nhãn | Nghĩa trong repo |
|---|---|
| SSG | Cả trang dựng lúc build, không có phần chờ request |
| PPR | Shell dựng lúc build, các khối `<Suspense>` render và stream mỗi request |
| SSR | Render đầy đủ mỗi request, không có shell dựng sẵn |
| ISR | Dựng một lần, làm mới theo `cacheLife` hoặc khi có URL mới |
| CSR | Chạy trong trình duyệt, tải sau khi trang đã hiện |
| Route Handler | Hàm HTTP, không có UI |

Chưa có route nào dùng ISR theo URL. Không có `revalidate`, không có `generateStaticParams` ngoài danh sách ngôn ngữ. Lý do ở mục "Vì sao chưa có ISR" bên dưới.

## Landing (apps/web)

| Trang | Kiểu | Lý do | Nguồn |
|---|---|---|---|
| `/` và `/en` | SSG | Nội dung giống nhau cho mọi khách, không đọc cookie hay session. Chỉ có hai ngôn ngữ, nên danh sách tham số biết trước lúc build. Cần tải nhanh và index tốt | `app/[locale]/layout.tsx:16` (`generateStaticParams`), `app/[locale]/page.tsx:20` (`generateMetadata`) |
| `/terms`, `/privacy` | SSG | Văn bản pháp lý cố định, ngày sửa nằm trong `LAST_EDITED` | `app/[locale]/terms/page.tsx:24`, `app/[locale]/privacy/page.tsx:41`, `lib/seo.ts:24` |
| Mọi đường dẫn khác | SSR | Trang bắt mọi đường dẫn luôn gọi `notFound()`. Không có shell để dựng sẵn nên khai báo `instant = false` | `app/[locale]/[...rest]/page.tsx:4` |
| `/sitemap.xml` | SSG | Danh sách ba trang, ngày sửa là hằng số nên không gọi `new Date()` và được dựng lúc build | `app/sitemap.ts:9`, `lib/seo.ts:24` |
| `/robots.txt` | SSG | Quy tắc cố định theo biến môi trường lúc build | `app/robots.ts:9` |
| `error.tsx`, `global-error.tsx`, `not-found.tsx` | CSR | Error boundary phải là Client Component vì cần nút thử lại. `not-found` là Server Component | `app/[locale]/error.tsx`, `app/global-error.tsx`, `app/[locale]/not-found.tsx` |

Nhóm Metadata API của landing dùng `generateMetadata` ở layout và từng trang, gồm `alternates` hai ngôn ngữ và Open Graph. Chúng chạy lúc build cùng trang, nên thẻ SEO có sẵn trong HTML đầu tiên. Trang chủ landing còn nhúng dữ liệu có cấu trúc JSON-LD (`apps/web/components/landing/structured-data.tsx:51`).

## Dashboard (apps/dashboard)

Mọi trang trong dashboard cần session của người dùng và dữ liệu riêng của nhà họ. Dữ liệu này không chia sẻ giữa người dùng nên không thể dựng sẵn hoàn toàn. Shell gồm sidebar, tiêu đề trang và khung skeleton dựng lúc build. Dữ liệu stream vào qua các `<Suspense>` có skeleton đúng kích thước (`app/[locale]/(dashboard)/layout.tsx:32`). Đây là PPR.

| Trang | Kiểu | Lý do | Nguồn |
|---|---|---|---|
| `/dashboard` tổng quan | PPR | Mỗi ô (cảnh báo, thiết bị, hóa đơn, nhật ký) stream độc lập, ô chậm không chặn ô nhanh | `(pages)/dashboard/page.tsx` |
| `/dashboard/devices` | PPR | Danh sách thiết bị của nhà đang chọn | `(pages)/dashboard/devices/page.tsx` |
| `/dashboard/devices/[id]` | PPR | `params` được đọc trong `<Suspense>` để shell vẫn dựng được cho mọi id | `(pages)/dashboard/devices/[id]/page.tsx:51` |
| `/dashboard/bill` | PPR | Hóa đơn, bậc giá và các kỳ trước, ba khối stream riêng | `(pages)/dashboard/bill/page.tsx` |
| `/dashboard/statistics` | PPR | Bảy ô thống kê, mỗi ô một truy vấn | `(pages)/dashboard/statistics/page.tsx` |
| `/dashboard/alerts` | PPR | `?page=` là `searchParams`, chỉ đọc bên dưới `<Suspense>` | `(pages)/dashboard/alerts/page.tsx:103` |
| `/dashboard/plan`, `plan/history`, `plan/[id]` | PPR | Kế hoạch tiết kiệm theo nhà | `(pages)/dashboard/plan/` |
| `/dashboard/settings/*` | PPR | Layout cố định, tab đọc URL trong `<Suspense>` | `(pages)/dashboard/settings/layout.tsx` |
| `/dashboard/copilot` (Wappi) | PPR cho khung, CSR cho cuộc trò chuyện | Khung dựng sẵn. Danh sách hội thoại, đồng ý và câu trả lời tải từ trình duyệt qua `/api/copilot/*`, câu trả lời đến theo SSE. Panel bên cạnh tải bằng `next/dynamic` với `ssr: false` | `(chat)/dashboard/copilot/page.tsx`, `features/copilot/components/copilot-panel.tsx:16-19` |
| `/sign-in` | PPR | Form tĩnh nằm trong shell. Lỗi OAuth đọc `searchParams` và danh sách nhà demo nằm trong `<Suspense>` | `(auth)/sign-in/page.tsx:67-74` |
| `/` | SSR | Chỉ chuyển hướng sang `/dashboard`, không có shell | `app/[locale]/page.tsx:7` (`instant = false`) |
| `/api/copilot/*` | Route Handler, động | Gọi `connection()` để luôn chạy theo request và dùng token của phiên | `app/api/copilot/consents/route.ts:13` |
| `/auth/callback`, `/auth/expired` | Route Handler, động | Đổi mã OAuth và xóa phiên | `app/auth/callback/route.ts:12`, `app/auth/expired/route.ts:15` |
| `/robots.txt` | SSG | Chặn mọi crawler, dashboard nằm sau đăng nhập | `app/robots.ts:4` |

Chuyển trang giữa các mục dashboard là CSR. Router tải RSC payload của route mới, hiện skeleton của từng ô trong lúc chờ, không tải lại cả trang.

### Dữ liệu chia sẻ được cache

Một số truy vấn đọc dữ liệu giống nhau cho mọi người dùng và dùng `"use cache"`.

| Truy vấn | Thời hạn | Nguồn |
|---|---|---|
| Danh sách nhà demo ở trang đăng nhập | `cacheLife("hours")` | `features/auth/queries.ts:10-11` |
| Danh sách 34 tỉnh, thành, giống nhau cho mọi người | `cacheLife("days")` | `features/home/queries.ts:41-42` |
| Phiên đăng nhập | `"use cache: private"`, tồn tại tối đa 1 giờ, chỉ trong trình duyệt | `lib/dal.ts:27-28` |

Đây là ISR ở mức dữ liệu. Trang không chứa kết quả cache, chỉ hàm truy vấn.

## Vì sao chưa có ISR theo URL

ISR theo URL hợp với trang công khai có nhiều URL, ví dụ danh mục sản phẩm. Landing chỉ có ba URL, dựng hết lúc build nên SSG là đủ. Dashboard có URL động `devices/[id]` và `plan/[id]`, nhưng nội dung của chúng thuộc về một người dùng. Cache theo URL sẽ lẫn dữ liệu giữa các nhà. Vì vậy hai route này dùng PPR và đọc `params` trong `<Suspense>`.

Nếu sau này landing có blog, cách làm theo hướng dẫn chính thức là `generateStaticParams` cho các bài chính, bài còn lại dựng khi có khách đầu tiên ([ISR with Cache Components](https://nextjs.org/docs/app/guides/incremental-static-regeneration-cache-components)).

## Loading và error

| Tệp | Có ở | Vai trò |
|---|---|---|
| `loading.tsx` | Không có, có chủ ý (xem mục dưới) | Thay bằng `<Suspense>` quanh từng ô của trang |
| `error.tsx` | Landing, dashboard, màn đăng nhập | Bắt lỗi bất ngờ, có nút thử lại, chữ qua i18n |
| `global-error.tsx` | Cả hai app | Bắt lỗi của root layout. Tự có `<html>`, chữ viết thẳng vì không có provider ngôn ngữ |
| `not-found.tsx`, `forbidden.tsx` | Landing và dashboard (`forbidden` chỉ dashboard) | Trạng thái 404 và 403 |

### Vì sao không dùng `loading.tsx`

`loading.tsx` là cách viết tắt của một `<Suspense>` bọc cả `page.tsx` và các route con. Tài liệu Next.js nói rõ file này không bọc `layout.tsx` của cùng segment, và cũng cho đặt `<Suspense>` trực tiếp quanh từng component để stream riêng từng phần ([loading.js](https://nextjs.org/docs/app/api-reference/file-conventions/loading), đã đọc ngày 2026-12-09). Tài liệu không bắt buộc file này.

WattPrint chọn cách thứ hai ở mọi trang dashboard. Phần vỏ của trang (tiêu đề, thanh bên) là static shell. Mỗi ô dữ liệu nằm trong `<Suspense>` riêng với skeleton đúng kích thước ô thật, ví dụ `alerts/page.tsx` bọc `Fired` và `Watched` mỗi cái một boundary. Hậu quả:

- Ô nhanh hiện ngay, ô chậm không giữ cả trang. Một `loading.tsx` ở mức trang sẽ thay cả trang bằng một khung chung cho tới khi ô chậm nhất xong.
- Khi chuyển trang, shell tĩnh cùng skeleton của từng ô được prefetch, nên điều hướng vẫn tức thì mà không cần fallback ở mức route.
- Một `loading.tsx` thêm vào chỉ lặp lại đúng các skeleton đó và phải sửa theo mỗi khi kích thước một ô đổi.

Điều kiện để lập luận này đúng: trang không `await` dữ liệu động ở cấp trên cùng (ngoài `<Suspense>`). Quy tắc này đã có trong `.claude/rules/routes.md`. Nếu một trang vi phạm, `next build` báo lỗi blocking route, và khi đó mới thêm `loading.tsx`.

Landing không có gì để chờ vì mọi trang là SSG.

## Tài liệu chính thức đã đọc

- [Rendering Philosophy](https://nextjs.org/docs/app/guides/rendering-philosophy), tĩnh và động theo từng component.
- [ISR with Cache Components](https://nextjs.org/docs/app/guides/incremental-static-regeneration-cache-components), `generateStaticParams`, App Shell.
- [sitemap.xml](https://nextjs.org/docs/app/api-reference/file-conventions/metadata/sitemap), sitemap sinh bằng mã và điều kiện được dựng lúc build.
- Bản cùng phiên bản nằm trong `node_modules/next/dist/docs/01-app/`: `error.md`, `01-metadata/robots.md`, `02-guides/public-static-pages.md`.

## Bằng chứng và lệnh tái lập

Chạy tại thư mục gốc `wattprint-nextjs`:

```powershell
pnpm --filter web test
pnpm --filter dashboard exec vitest run app/__tests__/boundaries.test.ts
pnpm check
```

Kết quả ngày 2026-12-09: `apps/web` 6 tệp / 21 test qua (`global-error.test.ts`, `seo.test.ts` kiểm `jsonLd` và `sectionHref`, `legal.test.ts`, `rewrites.test.ts`, `multi-zone.test.ts`, `wappi-steps.test.ts`; chưa có unit test riêng cho `sitemap.ts` và `robots.ts`); `apps/dashboard/app/__tests__/boundaries.test.ts` 4 test qua.
