# Chương 4. Lựa chọn kỹ thuật

## 4.1 Quản lý state: Zustand và Context

Đáp ứng mục d của đề, nhóm yêu cầu 3 (state toàn cục, Context cho state ít đổi, giải thích lựa chọn).

Nguyên tắc: state nào cũng có một chủ. Dữ liệu nghiệp vụ (tổng quan, hóa đơn, thiết bị, cảnh báo) thuộc về server, đọc trong Server Component bằng `React.cache`, không sao chép vào store client để tránh lệch khi công tơ hay thành viên khác cập nhật. Chỉ state thuần giao diện hoặc state chỉ tồn tại ở trình duyệt mới vào client.

| State | Công cụ | Vì sao | Vị trí |
|---|---|---|---|
| Hội thoại Wappi: danh sách, hội thoại đang mở, đồng ý, trạng thái hỏi | **Zustand** (store factory) | Đổi liên tục theo gói SSE, nhiều component ở nhiều route cùng đọc; selector chỉ render lại component đọc đúng lát cắt | `features/copilot/store.ts:64`, `copilot-provider.tsx:150` |
| Mở/đóng panel Wappi | Context + `useMemo` | Chỉ đổi khi người dùng bấm; tách khỏi luồng tin để không render lại cả cây | `copilot-provider.tsx:397` |
| Theme sáng/tối | Context (`next-themes`) | Ít đổi, áp toàn app | `packages/ui-patterns/src/theme-provider.tsx` |
| Ngôn ngữ vi/en | `NextIntlClientProvider` | Chỉ đổi khi đổi đường dẫn | `apps/dashboard/app/[locale]/layout.tsx` |
| Sidebar, `DetailSheet` | Context | State UI cục bộ | `components/layout/sidebar/sidebar.tsx:22`, `components/shared/detail-sheet.tsx:69` |

Bảng 4.1. Mỗi loại state một công cụ. Đường dẫn tính từ `apps/dashboard/`.

**Vì sao Zustand, không phải Redux Toolkit.** Toàn dashboard chỉ có một vùng state client chung và đổi liên tục là Wappi. Zustand không cần slice hay middleware để chứa luồng SSE (luồng đọc nằm ở provider), và tài liệu của Zustand có sẵn mẫu `createStore` dạng factory cho Next.js (`docs/client-state.md`). Quyết định này là D13: không đưa Sidebar và detail sheet vào store chỉ để "có store".

### 4.1.1 Thí nghiệm: rò state giữa hai người dùng khi SSR

Rủi ro của store toàn cục trong Next.js: server dùng một tiến trình cho nhiều request, nên một store khai báo ở cấp module là *một* đối tượng chung cho mọi người dùng. Ghi từ request của An có thể bị request của Bình đọc thấy. Cách tránh là tạo store trong factory, mỗi provider một store (`store.ts:63-64`: "never a module-level store").

Để kiểm chứng thay vì chỉ tin tài liệu, nhóm viết một thử nghiệm nhỏ (`docs/course/web/evidence/ssr-leak.mjs`) dùng đúng `zustand` và `react-dom/server` của dashboard. Hai "request" chạy đồng thời trong một tiến trình, mỗi request ghi hội thoại của người dùng mình, chờ một lượt I/O, rồi render. Sau đó một khách thứ ba (không ghi gì) đọc store.

| Cách tạo store | `renderToString` của An | `renderToString` của Bình | State khách thứ ba đọc bằng `getState()` |
|---|---|---|---|
| Một store cấp module (sai) | `threads: []` | `threads: []` | `["bob-chat"]` (rò) |
| Một store mỗi request (đúng, như `createCopilotStore`) | `threads: []` | `threads: []` | `[]` |

Bảng 4.2. Kết quả chạy ngày 2026-12-09. Chạy lại: `node docs/course/web/evidence/ssr-leak.mjs` (từ thư mục gốc `wattprint-nextjs`). Dữ liệu là dữ liệu giả (`alice-chat`, `bob-chat`).

Đọc kết quả cho đúng, vì nó không đơn giản như "HTML bị rò":

- HTML do `renderToString` sinh ra **không** chứa dữ liệu của người kia ở cả hai cột đầu. Lý do: Zustand v5 dùng `getInitialState()` làm snapshot phía server của `useStore`, nên SSR hook không đọc state đã bị ghi.
- Rò vẫn xảy ra ở cột cuối: store cấp module giữ `bob-chat` sau khi request của Bình kết thúc, và bất kỳ mã server nào đọc `getState()` (ví dụ một provider khởi tạo từ store) sẽ thấy dữ liệu của Bình. Đây là lý do cấm store cấp module, không phải vì HTML sinh ra bị lẫn ngay.
- Thí nghiệm chỉ mô phỏng hai request trong một tiến trình Node, không chạy qua `next start` với hai trình duyệt.

Tiếp theo là rò giữa hai người dùng *trong cùng một trình duyệt* (đăng xuất rồi người khác đăng nhập). Layout dashboard không `await` phiên để giữ PPR, nên cách cô lập là `adoptUser(userId)`: component `CopilotUser` chạy trong `<Suspense>` gọi hàm này, và khi `userId` đổi, store trở về `getInitialState()` còn provider hủy request đang chạy (`store.ts:76-80`, `copilot-provider.tsx:99-100`). Ba test chứng minh: `store.test.ts` ("adoptUser keeps state for the same user and empties it for another", "two stores for two users do not share state") và `copilot-provider.test.tsx` ("drops a late answer of the previous user"). Chạy lại: `pnpm --filter dashboard exec vitest run features/copilot/__tests__/store.test.ts features/copilot/__tests__/copilot-provider.test.tsx` (10 test qua). Đây là lý do nhóm không tải lại cả trang sau khi xóa tài khoản (D23).

## 4.2 Pattern React

Đáp ứng nhóm yêu cầu 2 (từ 2 custom hook generic, từ 1 pattern HOC/Render Props/Compound).

**Hai custom hook generic** viết trong `apps/dashboard/hooks/` và dùng trong tính năng thật:

| Hook | Làm gì | Dùng ở | Test |
|---|---|---|---|
| `useVirtualRows<T>` (`use-virtual-rows.ts:16`) | Bọc `@tanstack/react-virtual`; chỉ ảo hóa từ 30 dòng trở lên | Thread chat Wappi, `copilot-thread.tsx:171` | 3 test |
| `useDebouncedValue<T>` (`use-debounced-value.ts:6`) | Trì hoãn giá trị tìm kiếm 200 ms | Ô tìm thành viên, `features/privacy/components/members.tsx:51` | 2 test |

Bảng 4.3. Hook generic do nhóm viết. `T` là kiểu phần tử, nên cùng một hook phục vụ danh sách tin nhắn lẫn bất kỳ danh sách nào khác.

**Pattern: Compound Component** cho `DetailSheet` (`components/shared/detail-sheet.tsx:82-281`): một vỏ `DetailSheetContent` giữ Context nội bộ, kèm 7 phần ghép (`Header`, `Close`, `Split`, `List`, `Main`, `PaneHeader`, `PaneBody`). Dùng ở form tạo cảnh báo (`features/insight/components/add-alert.tsx:27-29`), nơi bên trái là danh sách chọn nguồn, bên phải là cấu hình chi tiết.

Vì sao Compound: nơi gọi tự sắp xếp thứ tự tiêu đề, danh sách, nội dung mà không truyền cờ điều kiện lồng nhau; HOC thêm lớp bọc và che kiểu prop trong khi React 19 ưu tiên hook và composition; Render Props làm JSX lồng hàm khó đọc.

Giới hạn trung thực: `DetailSheet` chỉ có một nơi dùng, và dashboard chỉ có đúng hai hook generic của nhóm (hai hook generic khác nằm trong mã Hairline vendored nên không tính). Nhóm không ép dùng thêm chỗ giả cho đủ số lượng.

## 4.3 Chiến lược render từng trang

Đáp ứng nhóm yêu cầu 8 (chọn đúng CSR, SSR, SSG, ISR cho từng trang, giải thích).

Với `cacheComponents` và `partialPrefetching` bật ở cả hai app (`apps/web/next.config.ts:39`, `apps/dashboard/next.config.ts:43-44`), Next.js 16.4 không buộc cả route vào một kiểu: phần không đọc dữ liệu theo request được dựng sẵn thành *static shell*, phần đọc cookie hay backend nằm trong `<Suspense>` và được stream mỗi request. Nên bảng dưới dùng thêm nhãn **PPR** (Partial Prerendering) bên cạnh SSG, SSR, ISR, CSR. Chi tiết từng trang ở `docs/course/web/render-strategy.md`.

| Trang | Kiểu | Lý do chọn |
|---|---|---|
| Landing `/`, `/en`, `/terms`, `/privacy` | **SSG** | Nội dung giống nhau với mọi khách, chỉ hai ngôn ngữ nên biết trước tham số (`apps/web/app/[locale]/layout.tsx:16`); cần tải nhanh và index tốt |
| `/sitemap.xml`, `/robots.txt` | SSG | Nội dung cố định lúc build (`app/sitemap.ts:9`, `app/robots.ts:9`) |
| Đường dẫn bất kỳ khác ở landing | SSR | Luôn gọi `notFound()`, không có shell để dựng sẵn |
| Dashboard: tổng quan, thiết bị, hóa đơn, thống kê, cảnh báo, kế hoạch, cài đặt | **PPR** | Cần phiên và dữ liệu riêng của nhà nên không dựng sẵn hết được; khung (thanh bên, tiêu đề, skeleton) dựng lúc build, từng ô dữ liệu stream độc lập qua `<Suspense>` |
| `/dashboard/devices/[id]`, `plan/[id]` | PPR | `params` đọc trong `<Suspense>`; không dùng ISR theo URL vì nội dung thuộc về một nhà, cache theo URL sẽ lẫn dữ liệu giữa các nhà |
| `/dashboard/copilot` (Wappi) | PPR cho khung, **CSR** cho hội thoại | Lịch sử, đồng ý và câu trả lời tải từ trình duyệt qua `/api/copilot/*`, trả lời đến theo SSE; panel tải bằng `next/dynamic` với `ssr: false` (`copilot-panel.tsx:16`) |
| `/sign-in` | PPR | Form tĩnh trong shell; lỗi OAuth và danh sách nhà demo đọc trong `<Suspense>` |
| `/api/copilot/*`, `/auth/callback` | Route Handler (động) | Luôn chạy theo request, dùng token của phiên |
| Chuyển trang trong dashboard | CSR | Router chỉ tải RSC payload của route mới và hiện skeleton từng ô |

Bảng 4.4. Kiểu render từng trang (nguồn `docs/course/web/render-strategy.md`, đối chiếu mã ngày 2026-12-09).

Hai quyết định có chủ ý:

- **Không dùng ISR theo URL.** ISR hợp với trang công khai nhiều URL (danh mục sản phẩm). Landing chỉ có ba URL nên SSG đủ; dashboard có URL động nhưng dữ liệu theo nhà. ISR chỉ xuất hiện ở mức *dữ liệu*: danh sách nhà demo `cacheLife("hours")` (`features/auth/queries.ts:10-11`), danh sách 34 tỉnh thành `cacheLife("days")` (`features/home/queries.ts:41-42`).
- **Không dùng `loading.tsx`.** Thay vào đó mỗi ô dữ liệu có `<Suspense>` riêng với skeleton đúng kích thước (quyết định D24). Một `loading.tsx` ở mức trang sẽ thay cả trang bằng một khung chung cho tới khi ô chậm nhất xong; với `<Suspense>` từng ô, ô nhanh hiện ngay. Điều kiện để đúng: trang không `await` dữ liệu động ở cấp trên cùng; nếu vi phạm, `next build` báo "blocking route" và khi đó mới thêm `loading.tsx`. Tài liệu Next.js về `loading.js` không bắt buộc tệp này (đã đọc 2026-12-09, trích trong `render-strategy.md`).

Trạng thái: nhóm yêu cầu 8 là "Một phần" vì thiếu `loading.tsx` theo đúng chữ của đề và chưa có route ISR theo URL; cả hai đã có lý do ở trên. Chạy lại phần kiểm thử: `pnpm --filter web test` (21 test) và `pnpm --filter dashboard exec vitest run app/__tests__/boundaries.test.ts` (4 test), đều qua ngày 2026-12-09.
