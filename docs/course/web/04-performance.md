# Nhóm 4: Hiệu năng

Tài liệu đối chiếu yêu cầu nhóm 4 của `docs/course/web/de-bai-web.pdf` với mã nguồn trong `wattprint-nextjs`. Số đo chi tiết và ảnh chụp màn hình nằm tại [evidence/evidence.md](evidence/evidence.md), tài liệu này chỉ tóm tắt vị trí mã nguồn và kết quả chính. Kiểm ngày 2026-12-09.

## Đề yêu cầu

Đề yêu cầu code-splitting bằng `React.lazy` hoặc dynamic import, dùng `memo`, `useMemo` hoặc `useCallback` ở chỗ có lý do, danh sách dài từ 200 dòng trở lên dùng virtualization hoặc phân trang, và có số đo Profiler hoặc Lighthouse trước và sau tối ưu.

## Các kỹ thuật đã áp dụng

| Kỹ thuật | Cài đặt thực tế | Vị trí |
|---|---|---|
| Code-splitting | Tách phần đồ họa Wappi và thân panel chat bằng `next/dynamic` với `ssr: false`; tách biểu mẫu hồ sơ người dùng trong theme Keycloak bằng `React.lazy` | `apps/dashboard/features/copilot/components/copilot-panel.tsx:16`, `apps/dashboard/features/copilot/components/wappi-avatar.tsx:15`, `apps/web/components/landing/wappi-band.tsx:26`, `apps/keycloak-theme/src/login/KcPage.tsx:15` |
| `useMemo` và `useCallback` | Memo giá trị `PanelContext` để mở đóng panel không render lại consumer khác; ổn định tham chiếu `stop`, `loadThreads`, `askConsent`, `loadConsents`, `react` dùng trong dependency của effect | `apps/dashboard/features/copilot/components/copilot-provider.tsx:191,204,233,239,288,397` |
| Phân trang phía server (240 cảnh báo mô phỏng) | Route `/dashboard/alerts?page=N` đọc `searchParams` trong `<Suspense>`, mỗi trang 20 dòng, lấy tổng từ header `X-Total-Count` để dựng `AlertPager` bằng hai thẻ `<Link>` | `apps/dashboard/features/insight/server.ts:19-27`, `apps/dashboard/app/[locale]/(dashboard)/(pages)/dashboard/alerts/page.tsx:96-117` |
| Virtualization (240 tin nhắn mô phỏng) | `CopilotThread` dùng hook `useVirtualRows` bọc `@tanstack/react-virtual`, tự kích hoạt từ 30 tin nhắn trở lên | `apps/dashboard/hooks/use-virtual-rows.ts:16`, `apps/dashboard/features/copilot/components/copilot-thread.tsx:171` |
| Lọc catalog i18n gửi xuống client | Landing chỉ truyền hai namespace `common` và `landing` cho `NextIntlClientProvider`, giữ toàn bộ `legal` ở server | `apps/web/app/[locale]/layout.tsx:43,52` |

## Tóm tắt kết quả đo trước và sau

Mọi bản ghi thử nghiệm đều là dữ liệu mô phỏng sinh bằng script seed ở backend (quyết định D15 và D17). Xem đầy đủ quy trình, môi trường, ảnh chụp và tệp nhật ký `.jsonl` tại [evidence/evidence.md](evidence/evidence.md).

- Cảnh báo (`/dashboard/alerts`, 240 bản ghi mô phỏng cộng các cảnh báo có sẵn của nhà demo, Lighthouse mobile, trung vị 3 lần): hiệu năng không đổi (99 trước so với 98 sau, LCP 1 856 ms so với 1 861 ms, TBT 102 ms so với 138 ms, CLS 0). Lý do: bản trước đã cắt cứng 20 dòng nên trọng lượng trang giống nhau; phân trang theo `X-Total-Count` (13 trang ở bản đo này, mỗi trang 20 dòng) giúp truy cập hết các cảnh báo sau trang đầu.
- Hội thoại Wappi (1 cuộc hội thoại 240 tin mô phỏng, Chrome Performance API trên khung hình 412 px, CPU chậm 4 lần, trung vị 3 lần): thời gian mở giảm từ 3 916 ms xuống 550 ms, số node DOM giảm từ 11 188 xuống 1 583, long task dài nhất giảm từ 2 082 ms xuống 242 ms, JS heap sau GC giảm từ 11,8 MB xuống 8,7 MB.

## Hạn chế đã biết

- Chưa chụp được biểu đồ flame graph của React Profiler qua công cụ tự động; nhóm thay bằng Lighthouse mobile, Chrome Performance API (long task, DOM node, heap) và đếm node DOM trực tiếp.
- Ảnh chụp màn hình 375 px cho bốn trang chính (gồm trang cảnh báo) đã được chụp bằng script `docs/course/web/evidence/shot.mjs` (`puppeteer-core`) và lưu tại `docs/course/web/report/img/h6-*-375.png`; việc kiểm bằng mắt trên điện thoại thật vẫn chưa làm (xem mục Not done trong [evidence/evidence.md](evidence/evidence.md)).
- Danh sách thiết bị không dùng virtualization theo quyết định D17 vì quy chuẩn dữ liệu cấm sinh thiết bị giả; danh sách này dùng `DataTable` có sẵn phân trang 10 dòng và ô tìm kiếm.

## Tài liệu chính thức

- [TanStack Virtual: Introduction](https://tanstack.com/virtual/latest/docs/introduction)
- [React: useMemo Reference](https://react.dev/reference/react/useMemo)
- [Next.js: Lazy Loading](https://nextjs.org/docs/app/guides/lazy-loading) (đối chiếu cùng bản nội bộ `apps/dashboard/node_modules/next/dist/docs/01-app/`)

## Bằng chứng và lệnh tái lập

Script đo và nhật ký từng lần chạy nằm tại `docs/course/web/evidence/perf/` (`measure.mjs`, `chat.mjs`, `login.mjs`, `alerts-runs.jsonl`, `chat-runs.jsonl`). Lệnh tái lập seed 240 dòng và lệnh chạy đo trước và sau ghi đầy đủ tại mục Reproduce trong [evidence/evidence.md](evidence/evidence.md).
