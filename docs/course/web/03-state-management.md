# Nhóm 3: Quản lý state

Tài liệu đối chiếu yêu cầu nhóm 3 của `docs/course/web/de-bai-web.pdf` với mã nguồn trong `wattprint-nextjs`. Kiểm ngày 2026-12-09.

## Đề yêu cầu

Đề yêu cầu dùng Redux Toolkit hoặc Zustand cho state toàn cục, dùng Context cho state ít thay đổi như theme hoặc ngôn ngữ, và giải thích lý do chọn giải pháp đó.

## Phân chia giải pháp state trong WattPrint

| Loại state | Công cụ | Lý do chọn | Vị trí |
|---|---|---|---|
| Dữ liệu phiên trò chuyện Wappi (danh sách hội thoại, tin đang stream, đồng ý, trạng thái gửi) | Zustand store factory kèm Context | Tin nhắn cập nhật theo từng gói SSE. Selector của Zustand chỉ render lại component đọc đúng lát cắt dữ liệu, tránh đẩy lại toàn bộ cây dưới layout | `apps/dashboard/features/copilot/store.ts:64`, `apps/dashboard/features/copilot/components/copilot-provider.tsx:150` |
| Trạng thái đóng mở thanh panel Wappi | React Context tách riêng có `useMemo` | Chỉ đổi khi người dùng mở hoặc đóng panel, tách khỏi dữ liệu luồng tin nhắn | `apps/dashboard/features/copilot/components/copilot-provider.tsx:397` |
| Theme sáng tối | React Context qua `next-themes` | Ít thay đổi, áp chung toàn bộ ứng dụng | `packages/ui-patterns/src/theme-provider.tsx` |
| Ngôn ngữ vi và en | `NextIntlClientProvider` | Chỉ đổi khi chuyển đường dẫn ngôn ngữ | `apps/web/app/[locale]/layout.tsx:52`, `apps/dashboard/app/[locale]/layout.tsx` |
| Thanh bên sidebar và khung `DetailSheet` | React Context | Chỉ giữ trạng thái UI cục bộ ít đổi | `apps/dashboard/components/layout/sidebar/sidebar.tsx:22`, `apps/dashboard/components/shared/detail-sheet.tsx:69` |
| Dữ liệu nghiệp vụ từ server (tổng quan, hóa đơn, thiết bị, cảnh báo, kế hoạch) | Server Component và `React.cache` | Không đẩy bản sao vào store client để tránh lệch dữ liệu khi công tơ hoặc thành viên khác cập nhật | `apps/dashboard/features/*/queries.ts` |

## Lý do chọn Zustand thay cho Redux Toolkit

- Toàn bộ dashboard chỉ có một vùng state client dùng chung giữa nhiều route và thay đổi liên tục là trợ lý Wappi. Dữ liệu còn lại đọc trực tiếp trên server.
- Zustand nhẹ, không cần boilerplate slice hay middleware để xử lý luồng SSE đang nằm sẵn ở provider.
- Zustand hỗ trợ mẫu `createStore` dạng factory theo tài liệu Next.js chính thức, giúp mỗi phiên render trên server có một thực thể store riêng.

## Chống rò state giữa người dùng (SSR và đổi tài khoản)

Store được tạo bằng factory `createCopilotStore()` (`apps/dashboard/features/copilot/store.ts:64`), không khai báo biến store cấp module. `CopilotProvider` khởi tạo một thực thể store qua `useState(createCopilotStore)` (`apps/dashboard/features/copilot/components/copilot-provider.tsx:150`).

Vì layout dashboard không được `await` session ở cấp trên cùng để giữ PPR, việc cô lập theo người dùng dùng phương thức `adoptUser(userId)` (`apps/dashboard/features/copilot/store.ts:76-80`). Component `CopilotUser` chạy bên trong `<Suspense>` gọi `adoptUser(userId)` (`copilot-provider.tsx:99-100`). Khi `userId` thay đổi, store đặt lại toàn bộ trường về `store.getInitialState()` và provider hủy các request đang chạy của người trước (quyết định D23).

## Hạn chế đã biết

- Việc fetch, đọc SSE và gọi Server Action vẫn đặt trong `CopilotProvider`, còn store chỉ giữ state dữ liệu và hành động cập nhật thuần. Cách tách này giữ store dễ kiểm thử đơn vị nhưng khiến provider vẫn đảm nhiệm lớp điều phối mạng.

## Tài liệu chính thức

- [Zustand: Setup with Next.js](https://zustand.docs.pmnd.rs/guides/nextjs)
- [React: Passing Data Deeply with Context](https://react.dev/learn/passing-data-deeply-with-context)
- [Next.js: Preserving UI State](https://nextjs.org/docs/app/guides/preserving-ui-state)

## Bằng chứng và lệnh tái lập

Bộ test kiểm chứng hai store của hai người dùng không chia sẻ state, `adoptUser` làm rỗng store khi đổi người dùng, và câu trả lời đến trễ của người trước bị bỏ qua.

Chạy tại `wattprint-nextjs/apps/dashboard`:

```powershell
pnpm exec vitest run features/copilot/__tests__/store.test.ts features/copilot/__tests__/copilot-provider.test.tsx features/copilot/__tests__/copilot-thread.interaction.test.tsx
```

Kết quả ngày 2026-12-09: `store.test.ts` 6 test, `copilot-provider.test.tsx` 4 test, `copilot-thread.interaction.test.tsx` 4 test, tất cả qua.
