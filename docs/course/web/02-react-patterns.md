# Nhóm 2: Kiến trúc và pattern React

Tài liệu đối chiếu yêu cầu nhóm 2 của `docs/course/web/de-bai-web.pdf` với mã nguồn trong `wattprint-nextjs`. Kiểm ngày 2026-12-09.

## Đề yêu cầu

Đề yêu cầu tổ chức thư mục theo feature, viết ít nhất 2 custom hook có kiểu generic, và áp dụng ít nhất 1 pattern trong HOC, Render Props hoặc Compound Component kèm giải thích lý do chọn.

## Cấu trúc thư mục theo feature

Dashboard tách nghiệp vụ thành 9 feature độc lập trong `apps/dashboard/features/`: `auth`, `billing`, `copilot`, `energy`, `home`, `insight`, `plan`, `privacy`, `weather`. Mỗi feature chỉ tạo các tệp cần dùng trong bộ `schemas.ts`, `server.ts`, `queries.ts`, `actions.ts`, `components/` và `__tests__/` (ví dụ `billing`, `energy`, `weather` chỉ đọc nên không có `actions.ts`; `copilot` đọc theo yêu cầu qua Route Handler nên không có `queries.ts`).

Luật ESLint cấm feature import từ `app/` và cấm import chéo giữa các feature (`apps/dashboard/eslint.config.js:8-18`). Mọi việc ghép dữ liệu từ nhiều feature chỉ diễn ra trong `apps/dashboard/app/`.

## Hai custom hook generic

Nhóm tự viết 2 custom hook generic trong `apps/dashboard/hooks/` và dùng trực tiếp trong tính năng thật:

| Hook | Chữ ký và mục đích | Nơi sử dụng | Test |
|---|---|---|---|
| `useVirtualRows<T>` | Bọc `@tanstack/react-virtual` với ngưỡng kích hoạt mặc định 30 dòng; trả về danh sách phần tử ảo, tổng chiều cao và hàm đo chiều cao động | `apps/dashboard/features/copilot/components/copilot-thread.tsx:171` | `apps/dashboard/hooks/use-virtual-rows.test.tsx` (3 test) |
| `useDebouncedValue<T>` | Trì hoãn cập nhật giá trị tìm kiếm 200 ms để tránh lọc lại danh sách sau từng phím gõ | `apps/dashboard/features/privacy/components/members.tsx:51` (hiện ô tìm từ 8 thành viên) | `apps/dashboard/hooks/use-debounced-value.test.tsx` (2 test) |

Định nghĩa hai hook nằm tại `apps/dashboard/hooks/use-virtual-rows.ts:16` và `apps/dashboard/hooks/use-debounced-value.ts:6`.

## Compound Component: DetailSheet

Tệp `apps/dashboard/components/shared/detail-sheet.tsx` xuất 8 thành phần ghép cho khung sheet:

- `DetailSheetContent` (`detail-sheet.tsx:82`) giữ `DetailSheetContext` (`detail-sheet.tsx:69-73`) chỉ chứa `storageKey`, `width`, `onWidthCommit` (độ rộng sheet lưu vào `localStorage`) và tự render thành phần nội bộ `DetailSheetResizeHandle` (`detail-sheet.tsx:117,126`). Chỉ riêng `DetailSheetResizeHandle` gọi `useDetailSheet()`; không có thành phần xuất khẩu nào trong 7 phần còn lại đọc Context này.
- Bảy thành phần bố cục còn lại là `DetailSheetHeader` (`:193`), `DetailSheetClose` (`:209`), và năm phần hai cột `DetailSheetSplit` (`:220`), `DetailSheetList` (`:236`), `DetailSheetMain` (`:252`), `DetailSheetPaneHeader` (`:265`), `DetailSheetPaneBody` (`:281`).
- Nơi dùng thực tế duy nhất là biểu mẫu tạo cảnh báo `apps/dashboard/features/insight/components/add-alert.tsx:102-125`, và nơi này chỉ dùng 3 phần (`DetailSheetContent`, `DetailSheetHeader`, `DetailSheetClose`) bọc một thẻ `div` cuộn bình thường. Năm phần hai cột (`DetailSheetSplit`, `DetailSheetList`, `DetailSheetMain`, `DetailSheetPaneHeader`, `DetailSheetPaneBody`) hiện chưa được gọi ở đâu.

Lý do thiết kế theo Compound Component:

- Ghép khe (slot composition): nơi gọi tự đặt `DetailSheetHeader`, `DetailSheetClose`, `SheetTitle` và phần thân cuộn theo đúng bố cục riêng mà không cần truyền nhiều prop cấu hình lồng nhau vào một component đơn.
- Phần kéo chỉnh độ rộng (`DetailSheetResizeHandle`) nằm gọn bên trong `DetailSheetContent` qua Context nội bộ, nên nơi gọi chỉ cần truyền `storageKey` một lần.
- Không dùng HOC vì React 19 ưu tiên hook và composition. Không dùng Render Props vì JSX lồng hàm khó đọc hơn các phần tử ghép cùng cấp.

## Hạn chế đã biết

- Dashboard chỉ có đúng 2 custom hook generic do nhóm viết (`useVirtualRows<T>` và `useDebouncedValue<T>`). Hai hook generic khác trong `packages/ui` (`useShake<T>`, `useInteractionActivity<T>`) thuộc mã Hairline vendored nên không tính là mã nhóm viết.
- `DetailSheet` do nhóm viết hiện dùng ở 1 nơi (`add-alert.tsx:102-125`) và chỉ dùng 3 trên 8 phần ghép; 5 phần bố cục hai cột (`Split`, `List`, `Main`, `PaneHeader`, `PaneBody`) hiện chưa có màn hình nào dùng, nên nhóm làm rõ giới hạn này ở [requirement-map.md](requirement-map.md).

## Tài liệu chính thức

- [React: Reusing Logic with Custom Hooks](https://react.dev/learn/reusing-logic-with-custom-hooks)
- [React: Passing Data Deeply with Context](https://react.dev/learn/passing-data-deeply-with-context)

## Bằng chứng và lệnh tái lập

Chạy tại thư mục gốc `wattprint-nextjs`:

```powershell
pnpm --filter dashboard exec vitest run hooks/use-virtual-rows.test.tsx hooks/use-debounced-value.test.tsx features/privacy/components/__tests__/members.test.tsx
pnpm --filter dashboard lint
```

Kết quả ngày 2026-12-09: 3 file test qua (7 test), lint ranh giới feature xanh.
