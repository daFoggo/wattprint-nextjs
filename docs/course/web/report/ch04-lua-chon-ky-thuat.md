# Chương 4. Lựa chọn kỹ thuật

## 4.1 Quản lý state: Zustand và Context

Đáp ứng mục d của đề, nhóm yêu cầu 3 (state toàn cục, Context cho state ít đổi, giải thích lựa chọn).

Mỗi loại state có một chủ. Dữ liệu nghiệp vụ (tổng quan, hóa đơn, thiết bị, cảnh báo) thuộc về server, đọc trong Server Component bằng `React.cache`, không sao chép vào store client để tránh lệch khi công tơ hay thành viên khác cập nhật. Chỉ state thuần giao diện hoặc chỉ tồn tại ở trình duyệt mới vào client.

| State | Công cụ | Vì sao | Vị trí (từ `apps/dashboard/`) |
|---|---|---|---|
| Hội thoại Wappi: danh sách, hội thoại đang mở, đồng ý | **Zustand**, store factory | Đổi liên tục theo gói SSE, nhiều component cùng đọc; selector chỉ render lại phần đọc đúng lát cắt | `features/copilot/store.ts:64`, `copilot-provider.tsx:150` |
| Mở/đóng panel Wappi | Context + `useMemo` | Chỉ đổi khi bấm; tách khỏi luồng tin | `copilot-provider.tsx:397` |
| Theme, ngôn ngữ | Context (`next-themes`, `NextIntlClientProvider`) | Ít đổi, áp toàn app | `packages/ui-patterns/src/theme-provider.tsx` |
| Sidebar | Context | State UI cục bộ | `components/layout/sidebar/sidebar.tsx:22` |

Bảng 4.1. Mỗi loại state một công cụ (Context theo [3]; mẫu store factory theo [2]).

Chọn Zustand thay Redux Toolkit vì toàn dashboard chỉ có một vùng state client chung và đổi liên tục là Wappi: Zustand không cần slice hay middleware, tài liệu của nó có sẵn mẫu `createStore` dạng factory cho Next.js [2], và việc gọi mạng, đọc SSE nằm ở provider chứ không ở store (`store.ts:33`), nên store test được bằng hàm thuần. Quyết định D13: không đưa Sidebar hay detail sheet vào store chỉ để "có store".

### 4.1.1 Thí nghiệm: rò state giữa hai người dùng khi SSR

Server dùng một tiến trình cho nhiều request, nên store khai báo ở cấp module là *một* đối tượng chung cho mọi người dùng. Mã tránh điều này bằng factory, mỗi provider một store (`store.ts:63-64`). Để kiểm chứng, `docs/course/web/evidence/ssr-leak.mjs` dùng đúng `zustand` và `react-dom/server` của dashboard: hai "request" chạy đồng thời trong một tiến trình, mỗi request ghi hội thoại của người dùng mình, chờ một lượt I/O rồi render; sau đó một khách thứ ba đọc store.

| Cách tạo store | HTML của An và Bình (`renderToString`) | State khách thứ ba đọc bằng `getState()` |
|---|---|---|
| Một store cấp module (sai) | không chứa dữ liệu người kia | `["bob-chat"]`: **rò** |
| Một store mỗi request (như `createCopilotStore`) | không chứa dữ liệu người kia | `[]` |

Bảng 4.2. Chạy lại: `node docs/course/web/evidence/ssr-leak.mjs` từ thư mục gốc `wattprint-nextjs` (kết quả ngày 2026-12-09; dữ liệu giả `alice-chat`, `bob-chat`).

Kết quả không đơn giản là "HTML bị rò": Zustand v5 dùng `getInitialState()` làm snapshot phía server của `useStore`, nên HTML không lẫn. Rò nằm ở chỗ store cấp module vẫn giữ `bob-chat` sau khi request của Bình xong, và mọi mã server đọc `getState()` sẽ thấy nó. Thí nghiệm chỉ mô phỏng hai request trong một tiến trình Node, chưa chạy qua `next start` với hai trình duyệt.

Rò giữa hai người dùng *trong cùng một trình duyệt* (đăng xuất, người khác đăng nhập) được chặn bằng `adoptUser(userId)`: `CopilotUser` chạy trong `<Suspense>` gọi hàm này, và khi `userId` đổi, store về `getInitialState()` còn provider hủy request đang chạy (`store.ts:76-80`, `copilot-provider.tsx:99-100`). Test `store.test.ts` và `copilot-provider.test.tsx` kiểm điều này (10 test qua): `pnpm --filter dashboard exec vitest run features/copilot/__tests__/store.test.ts features/copilot/__tests__/copilot-provider.test.tsx`. Vì thế nhóm không tải lại trang sau khi xóa tài khoản (D23). Cơ chế giữ/đặt lại state khi điều hướng theo [4].

## 4.2 Pattern React

Đáp ứng nhóm yêu cầu 2 (từ 2 custom hook generic, từ 1 pattern HOC/Render Props/Compound).

**Hai custom hook generic** trong `apps/dashboard/hooks/` [5], đều dùng trong tính năng thật:

| Hook | Làm gì | Dùng ở | Test |
|---|---|---|---|
| `useVirtualRows<T>` (`use-virtual-rows.ts:16`) | Bọc `@tanstack/react-virtual`, chỉ ảo hóa từ 30 dòng | Thread chat Wappi, `copilot-thread.tsx:171` | 3 |
| `useDebouncedValue<T>` (`use-debounced-value.ts:6`) | Trì hoãn giá trị tìm kiếm 200 ms | Ô tìm thành viên, `members.tsx:51` | 2 |

Bảng 4.3. Hook generic do nhóm viết; `T` là kiểu phần tử.

**Pattern Compound Component: có nhưng mới dùng một phần.** `components/shared/detail-sheet.tsx` xuất 8 phần ghép quanh `DetailSheetContent` (`:82`). Nơi dùng duy nhất là biểu mẫu tạo cảnh báo (`features/insight/components/add-alert.tsx:102-125`), và nơi đó chỉ dùng 3 phần (`DetailSheetContent`, `DetailSheetHeader`, `DetailSheetClose`) bọc một thẻ `div` cuộn bình thường; các dòng 27-29 chỉ là khai báo import. Năm phần hai cột (`Split`, `List`, `Main`, `PaneHeader`, `PaneBody`) chưa có màn hình nào gọi. `DetailSheetContext` (`:69-73`) chỉ chứa `storageKey`, độ rộng và hàm lưu độ rộng, và chỉ `DetailSheetResizeHandle` nội bộ đọc nó (`:117,126`). Lý do chọn Compound: nơi gọi tự đặt tiêu đề, nút đóng và thân theo bố cục riêng thay vì truyền nhiều prop cấu hình, và phần kéo chỉnh độ rộng nằm gọn trong `DetailSheetContent`; HOC không hợp vì React 19 ưu tiên hook và composition, Render Props làm JSX lồng hàm khó đọc.

Vì vậy nhóm yêu cầu 2 được đánh dấu **Một phần** (`docs/course/web/02-react-patterns.md`): 2 hook generic đủ, nhưng pattern chỉ dùng 3 trên 8 phần ở 1 nơi. Nhóm không thêm chỗ dùng giả cho đủ số lượng.

## 4.3 Chiến lược render từng trang

Đáp ứng nhóm yêu cầu 8 (chọn đúng CSR, SSR, SSG, ISR cho từng trang, giải thích).

Với `cacheComponents` và `partialPrefetching` bật ở cả hai app (`apps/web/next.config.ts:39`, `apps/dashboard/next.config.ts:43-44`), Next.js 16.4 không buộc cả route vào một kiểu: phần không đọc dữ liệu theo request được dựng sẵn thành *static shell*, phần đọc cookie hay backend nằm trong `<Suspense>` và stream mỗi request [6]. Bảng dưới vì vậy thêm nhãn **PPR** (Partial Prerendering). Chi tiết ở `docs/course/web/render-strategy.md`.

| Trang | Kiểu | Lý do chọn |
|---|---|---|
| Landing `/`, `/en`, `/terms`, `/privacy` | **SSG** | Giống nhau với mọi khách, chỉ hai ngôn ngữ nên biết trước tham số (`apps/web/app/[locale]/layout.tsx:16`) |
| `/sitemap.xml`, `/robots.txt` | SSG | Nội dung cố định lúc build (`app/sitemap.ts:9`, `app/robots.ts:9`) [9] |
| Đường dẫn khác ở landing | SSR | Luôn `notFound()`, không có shell |
| Dashboard: tổng quan, thiết bị, hóa đơn, thống kê, cảnh báo, kế hoạch, cài đặt, `/sign-in` | **PPR** | Cần phiên và dữ liệu riêng của nhà; khung dựng lúc build, từng ô stream độc lập qua `<Suspense>` |
| `devices/[id]`, `plan/[id]` | PPR | `params` đọc trong `<Suspense>`; không ISR theo URL vì cache theo URL sẽ lẫn dữ liệu giữa các nhà |
| `/dashboard/copilot` (Wappi) | PPR (khung) + **CSR** (hội thoại) | Lịch sử và câu trả lời tải từ trình duyệt qua `/api/copilot/*`, trả lời theo SSE; panel tải bằng `next/dynamic`, `ssr: false` (`copilot-panel.tsx:16`) |
| `/api/copilot/*`, `/auth/callback` | Route Handler | Luôn chạy theo request, dùng token của phiên |
| Chuyển trang trong dashboard | CSR | Router chỉ tải RSC payload của route mới |

Bảng 4.4. Kiểu render từng trang (nguồn `render-strategy.md`, đối chiếu mã ngày 2026-12-09).

- **Không dùng ISR theo URL.** ISR hợp với trang công khai nhiều URL [7]; landing chỉ có ba URL nên SSG đủ, dashboard có URL động nhưng dữ liệu theo nhà. ISR chỉ ở mức *dữ liệu*: danh sách nhà demo `cacheLife("hours")` (`features/auth/queries.ts:11`), 34 tỉnh thành `cacheLife("days")` (`features/home/queries.ts:42`).
- **Không dùng `loading.tsx`** (D24). Mỗi ô dữ liệu có `<Suspense>` riêng với skeleton đúng kích thước, nên ô nhanh hiện ngay; một `loading.tsx` ở mức trang thay cả trang bằng một khung chung cho tới khi ô chậm nhất xong. Tài liệu Next.js về `loading.js` không bắt buộc tệp này và cho đặt `<Suspense>` quanh từng component [8] (đã đọc 2026-12-09). Điều kiện: trang không `await` dữ liệu động ở cấp trên cùng; nếu vi phạm, `next build` báo "blocking route" và khi đó mới thêm `loading.tsx`.

Nhóm yêu cầu 8 là **Một phần** vì thiếu `loading.tsx` theo chữ của đề và chưa có route ISR theo URL, cả hai có lý do ở trên. Chạy lại: `pnpm --filter web test` (21 test) và `pnpm --filter dashboard exec vitest run app/__tests__/boundaries.test.ts` (4 test), đều qua ngày 2026-12-09.
