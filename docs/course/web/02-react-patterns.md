# Nhóm 2: Kiến trúc và pattern React

Tài liệu đối chiếu yêu cầu nhóm 2 của `docs/course/web/de-bai-web.pdf` với mã nguồn trong `wattprint-nextjs`. Kiểm ngày 2026-12-09.

## Đề yêu cầu

Đề yêu cầu tổ chức thư mục theo feature, viết ít nhất 2 custom hook có kiểu generic, và áp dụng ít nhất 1 pattern trong HOC, Render Props hoặc Compound Component kèm giải thích lý do chọn.

## Cấu trúc thư mục theo feature

Dashboard tách nghiệp vụ thành 9 feature độc lập trong `apps/dashboard/features/`: `auth`, `billing`, `copilot`, `energy`, `home`, `insight`, `plan`, `privacy`, `weather`. Mỗi feature giữ đủ `schemas.ts`, `server.ts`, `queries.ts`, `actions.ts`, `components/` và `__tests__/`.

Luật ESLint cấm feature import từ `app/` và cấm import chéo giữa các feature (`apps/dashboard/eslint.config.js:8-18`). Mọi việc ghép dữ liệu từ nhiều feature chỉ diễn ra trong `apps/dashboard/app/`.

## Hai custom hook generic

Nhóm tự viết 2 custom hook generic trong `apps/dashboard/hooks/` và dùng trực tiếp trong tính năng thật:

| Hook | Chữ ký và mục đích | Nơi sử dụng | Test |
|---|---|---|---|
| `useVirtualRows<T>` | Bọc `@tanstack/react-virtual` với ngưỡng kích hoạt mặc định 30 dòng; trả về danh sách phần tử ảo, tổng chiều cao và hàm đo chiều cao động | `apps/dashboard/features/copilot/components/copilot-thread.tsx:171` | `apps/dashboard/hooks/use-virtual-rows.test.tsx` (3 test) |
| `useDebouncedValue<T>` | Trì hoãn cập nhật giá trị tìm kiếm 200 ms để tránh lọc lại danh sách sau từng phím gõ | `apps/dashboard/features/privacy/components/members.tsx:51` (hiện ô tìm từ 8 thành viên) | `apps/dashboard/hooks/use-debounced-value.test.tsx` (2 test) |

Định nghĩa hai hook nằm tại `apps/dashboard/hooks/use-virtual-rows.ts:16` và `apps/dashboard/hooks/use-debounced-value.ts:6`.

## Compound Component: DetailSheet

Nhóm chọn Compound Component qua bộ 8 thành phần trong `apps/dashboard/components/shared/detail-sheet.tsx`:

- `DetailSheetContent` (`detail-sheet.tsx:82`) giữ Context nội bộ điều phối trạng thái đóng mở và bố cục hai cột trên màn hình lớn.
- Các phần ghép gồm `DetailSheetHeader` (`:193`), `DetailSheetClose` (`:209`), `DetailSheetSplit` (`:220`), `DetailSheetList` (`:236`), `DetailSheetMain` (`:252`), `DetailSheetPaneHeader` (`:265`) và `DetailSheetPaneBody` (`:281`).
- Nơi dùng thực tế: biểu mẫu tạo cảnh báo `apps/dashboard/features/insight/components/add-alert.tsx:27-29`.

Lý do chọn Compound Component thay cho một component nhận nhiều prop cấu hình:

- Sheet tạo cảnh báo vừa có danh sách chọn nguồn bên trái vừa có phần cấu hình chi tiết bên phải, kèm tiêu đề và nút đóng dùng chung Context.
- Tách thành các phần ghép giúp nơi gọi tự sắp xếp thứ tự tiêu đề, danh sách và nội dung chính mà không phải truyền cờ điều kiện lồng nhau hay prop render.
- Không dùng HOC vì React 19 ưu tiên hook và composition. Không dùng Render Props vì JSX lồng hàm khó đọc hơn các phần tử ghép cùng cấp.

## Hạn chế đã biết

- Dashboard chỉ có đúng 2 custom hook generic do nhóm viết (`useVirtualRows<T>` và `useDebouncedValue<T>`). Hai hook generic khác trong `packages/ui` (`useShake<T>`, `useInteractionActivity<T>`) thuộc mã Hairline vendored nên không tính là mã nhóm viết.
- `DetailSheet` hiện chỉ có 1 nơi dùng (`add-alert.tsx`). Các màn hình khác dùng dialog hoặc trang riêng nên nhóm không ép dùng thêm chỗ giả.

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
