# Chương 4. Lựa chọn kỹ thuật

## 4.1 Quản lý state: Zustand và Context

Dữ liệu nghiệp vụ (tổng quan, hóa đơn, thiết bị, cảnh báo) thuộc về server, đọc trong Server Component bằng `React.cache`, không sao chép vào store client để tránh lệch. Chỉ state giao diện hoặc state chỉ có ở trình duyệt mới vào client.

| State | Công cụ | Vì sao | Vị trí (từ `apps/dashboard/`) |
|---|---|---|---|
| Hội thoại Wappi: danh sách, hội thoại đang mở, đồng ý | **Zustand**, store factory | Đổi liên tục theo gói SSE, nhiều component cùng đọc; selector chỉ render lại phần đọc đúng lát cắt | `features/copilot/store.ts:64`, `components/copilot-provider.tsx:167` |
| Mở/đóng panel Wappi | Context + `useMemo` | Chỉ đổi khi bấm; tách khỏi luồng tin | `components/copilot-provider.tsx:417` |
| Theme, ngôn ngữ | Context (`next-themes`, `NextIntlClientProvider`) | Ít đổi, áp toàn app | `packages/ui-patterns/src/theme-provider.tsx` |
| Sidebar | Context | State UI cục bộ | `components/layout/sidebar/sidebar.tsx:22` |
| Hành động Wappi vừa xong (hàng "đang lưu", hàng bị hoàn tác) | `useSyncExternalStore` chỉ ghi ở trình duyệt, snapshot server rỗng | Thẻ chat và trang Cảnh báo, Kế hoạch ở hai feature khác nhau; hàng mới hiện ngay, xóa khi trang đã liệt kê hoặc khi đổi người dùng | `lib/settled-actions.ts:59` |

Bảng 4.1. Mỗi loại state một công cụ [2][3].

Chọn Zustand thay Redux Toolkit vì dashboard chỉ có một vùng state client chung đổi liên tục là Wappi. Zustand không cần slice hay middleware, có sẵn mẫu `createStore` dạng factory cho Next.js [2], và việc gọi mạng, đọc SSE nằm ở provider (`store.ts:33`) nên store test được bằng hàm thuần. Sidebar và detail sheet không vào store chỉ để "có store".

### 4.1.1 Thí nghiệm: rò state giữa hai người dùng khi SSR

Server dùng một tiến trình cho nhiều request, nên store cấp module là một đối tượng chung cho mọi người dùng. Mã dùng factory, mỗi provider một store (`store.ts:63-64`). Script `evidence/ssr-leak.mjs` chạy hai "request" đồng thời trong một tiến trình Node rồi cho khách thứ ba đọc `getState()` (dữ liệu giả): store cấp module để lại `["bob-chat"]` (**rò**), store mỗi request trả `[]`. HTML của hai người không lẫn nhau ở cả hai cách vì Zustand v5 dùng `getInitialState()` làm snapshot phía server.

Rò giữa hai người dùng *trong cùng một trình duyệt* (đăng xuất, người khác đăng nhập) được chặn bằng `adoptUser(userId)`: khi `userId` đổi, store về `getInitialState()` và provider hủy request đang chạy (`store.ts:76-80`; 4 test ở `__tests__/store.test.ts`, `copilot-provider.test.tsx`). Cơ chế giữ/đặt lại state theo [4].

## 4.2 Pattern React

**Hai custom hook generic** trong `apps/dashboard/hooks/` [5], đều dùng trong tính năng thật:

| Hook | Làm gì | Dùng ở | Test |
|---|---|---|---|
| `useVirtualRows<T>` (`use-virtual-rows.ts:16`) | Bọc `@tanstack/react-virtual`, chỉ ảo hóa từ 30 dòng | Thread chat Wappi, `copilot-thread.tsx:171` | 3 |
| `useDebouncedValue<T>` (`use-debounced-value.ts:6`) | Trì hoãn giá trị tìm kiếm 200 ms | Ô tìm thành viên, `members.tsx:51` | 2 |

Bảng 4.2. Hook generic do nhóm viết; `T` là kiểu phần tử.

**Compound Component và composition.** Nhóm ghép phần (composition) thay vì một component to nhận nhiều prop: Dialog, Sheet và Breadcrumb của `@workspace/ui` là bộ phần ghép, và 9 tệp trong `apps/dashboard` ghép chúng trực tiếp. Phần nhóm tự viết là `components/shared/detail-sheet.tsx`, xuất 8 phần ghép quanh `DetailSheetContent` (`:82`) để nơi gọi tự đặt tiêu đề, nút đóng và thân; biểu mẫu tạo cảnh báo dùng nó (`features/insight/components/add-alert.tsx:119-126`). Nhóm bỏ HOC (React 19 ưu tiên hook) và Render Props (JSX khó đọc).

## 4.3 Chiến lược render từng trang

Với `cacheComponents` bật ở cả hai app (`apps/web/next.config.ts:39`, `apps/dashboard/next.config.ts:43-44`), Next.js 16.4 không buộc cả route vào một kiểu: phần không đọc dữ liệu theo request được dựng sẵn thành *static shell*, phần đọc cookie hay backend nằm trong `<Suspense>` và stream mỗi request [6]. Bảng dưới vì vậy thêm nhãn **PPR** (Partial Prerendering).

| Trang | Kiểu | Lý do chọn |
|---|---|---|
| Landing `/`, `/en`, `/terms`, `/privacy` | **SSG** | Giống nhau với mọi khách, chỉ hai ngôn ngữ nên biết trước tham số (`apps/web/app/[locale]/layout.tsx:16`) |
| SEO của landing | SSG, Metadata API, JSON-LD | `/sitemap.xml`, `/robots.txt` cố định lúc build (`app/sitemap.ts:9`, `app/robots.ts:9`) [9]; `generateMetadata` ở `app/[locale]/layout.tsx:20`; JSON-LD `@graph` thoát `<` (`lib/seo.ts:33`) |
| Dashboard: tổng quan, thiết bị, hóa đơn, thống kê, cảnh báo, kế hoạch, cài đặt, `/sign-in` | **PPR** | Cần phiên và dữ liệu riêng của nhà; khung dựng lúc build, từng ô stream độc lập qua `<Suspense>`; trang `devices/[id]`, `plan/[id]` đọc `params` trong `<Suspense>` |
| `/dashboard/copilot` (Wappi) | PPR (khung) + **CSR** (hội thoại) | Lịch sử và câu trả lời tải từ trình duyệt qua `/api/copilot/*`, trả lời theo SSE; panel tải bằng `next/dynamic`, `ssr: false` (`copilot-panel.tsx:16`) |
| `/api/copilot/*`, `/auth/callback` | Route Handler | Luôn chạy theo request, dùng token của phiên |

Bảng 4.3. Kiểu render từng trang.

- **Không dùng ISR theo URL.** ISR hợp với trang công khai nhiều URL [7]; landing chỉ có ba URL nên SSG đủ, còn cache theo URL ở dashboard sẽ lẫn dữ liệu giữa các nhà. ISR chỉ ở mức *dữ liệu* (`cacheLife`, bên dưới).
- **Không dùng loading.tsx.** Mỗi ô dữ liệu có `<Suspense>` riêng với skeleton đúng kích thước nên ô nhanh hiện ngay, còn `loading.tsx` thay cả trang bằng một khung chung tới khi ô chậm nhất xong; tài liệu Next.js cho đặt `<Suspense>` quanh từng component [8]. Nếu một trang `await` dữ liệu động ở cấp trên cùng, `next build` báo "blocking route" và khi đó mới thêm `loading.tsx`.

- **Cache có chủ ý.** Mặc định không cache. `"use cache"` kèm `cacheLife` cho dữ liệu dùng chung (danh sách nhà demo 1 giờ, 34 tỉnh 1 ngày), `"use cache: private"` cho phiên (`features/auth/queries.ts:13-14`, `features/home/queries.ts:41-42`, `lib/dal.ts:27-28`).
- **Một lần đọc mỗi request.** `React.cache` bọc truy vấn nên nhiều ô cùng đọc chỉ gọi backend một lần (`features/energy/queries.ts:47`). `apiFetch` còn đọc mỗi đường dẫn GET một lần; một lần ghi làm các lần đọc sau tải lại, và token được so sánh chứ không làm khóa cache (`lib/http.ts:26-63`).
