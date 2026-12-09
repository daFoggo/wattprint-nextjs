# Nhóm 1: TypeScript

Tài liệu đối chiếu yêu cầu nhóm 1 của `docs/course/web/de-bai-web.pdf` với mã nguồn trong `wattprint-nextjs`. Kiểm ngày 2026-12-09.

## Đề yêu cầu

Đề bắt buộc cấu hình `strict: true`, không dùng `any` trừ chỗ có chú thích lý do, có ít nhất 1 generic tự viết, có utility type (`Partial`, `Pick`, `Omit`, `Record`), có type guard, và dùng chung kiểu dữ liệu giữa các tầng.

## Cách cài đặt trong mã nguồn

| Tiêu chí | Cài đặt thực tế | Vị trí |
|---|---|---|
| `strict: true` | Bật trong cấu hình nền; mọi `tsconfig.json` trong `apps/` và `packages/` kế thừa qua `nextjs.json` hoặc `react-library.json` | `packages/typescript-config/base.json:18` |
| Không dùng `any` | Không có `any` trong mã do nhóm viết. Duy nhất 1 chỗ nằm trong component Hairline vendored, kèm `eslint-disable-next-line` | `packages/ui/src/components/hairline/filter-bar.tsx:61-62` |
| Generic tự viết | Hàm gọi API `apiFetch<T>`, kiểu kết quả action `ActionResult<T>`, hàm tính kế hoạch `plannedDevices<A>`, hai hook `useVirtualRows<T>` và `useDebouncedValue<T>` | `apps/dashboard/lib/http.ts:29`, `apps/dashboard/lib/action-result.ts:7`, `apps/dashboard/features/plan/math.ts:171`, `apps/dashboard/hooks/use-virtual-rows.ts:16`, `apps/dashboard/hooks/use-debounced-value.ts:6` |
| Utility type | Dùng `Record`, `Pick`, `Omit`, `Partial`, `ReturnType` xuyên suốt `apps/dashboard` và `packages/auth`. Ví dụ ma trận quyền `Record<MemberKind, readonly HomePermission[]>` và kiểu store `ReturnType<typeof createCopilotStore>` | `packages/auth/src/permissions.ts:44`, `apps/dashboard/features/copilot/store.ts:84`, `apps/dashboard/features/plan/math.ts:202` |
| Type guard | Thu hẹp `unknown` và union bằng predicate `is`: `isExpectedDataError`, `isActionStatus`, `isRecord`, `isRun`, lọc phần tử DOM trong `copilot-panel.tsx`. Hàm `errorCode` đọc mã lỗi từ thân `unknown` không ép kiểu `as` | `apps/dashboard/lib/errors.ts:17`, `apps/dashboard/lib/errors.ts:35`, `apps/dashboard/features/auth/account.ts:18`, `apps/dashboard/i18n/client-messages.ts:33`, `apps/dashboard/features/insight/components/watch-list.tsx:31`, `apps/dashboard/features/copilot/components/copilot-panel.tsx:68` |
| Kiểu dùng chung giữa các tầng | Schema Zod nằm ở `features/*/schemas.ts`, suy ra kiểu bằng `z.infer` cho cả tầng `server.ts`, `actions.ts`, `queries.ts` và component. Gói `@workspace/auth` xuất `HomeRole`, `Detail`, `HomeMember`, `Permission` cho dashboard | `packages/auth/src/permissions.ts:8-34`, `apps/dashboard/features/home/schemas.ts`, `apps/dashboard/features/insight/schemas.ts` |

## Hạn chế đã biết

- Tệp `packages/ui/src/components/hairline/filter-bar.tsx:61-62` có một `any` trong mã Hairline vendored. Tệp này nằm trong vùng vendored không sửa tay, chỉ mang chỉ thị tắt ESLint chứ chưa có dòng giải thích lý do bằng chữ.
- Tệp `apps/keycloak-theme/src/kc.gen.tsx` có `@ts-nocheck` do công cụ keycloakify sinh tự động.
- Backend viết bằng Python (FastAPI) nên không chia sẻ trực tiếp kiểu TypeScript sang backend. Ranh giới giữa hai tầng được kiểm lúc chạy bằng schema Zod ở `features/*/server.ts`.

## Tài liệu chính thức

- [TSConfig Reference: strict](https://www.typescriptlang.org/tsconfig#strict)
- [TypeScript Handbook: Generics](https://www.typescriptlang.org/docs/handbook/2/generics.html)
- [TypeScript Handbook: Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html)
- [TypeScript Handbook: Utility Types](https://www.typescriptlang.org/docs/handbook/utility-types.html)

## Bằng chứng và lệnh tái lập

Chạy tại thư mục gốc `wattprint-nextjs`:

```powershell
pnpm turbo run typecheck
pnpm check
```

Kết quả ngày 2026-12-09: `pnpm check` hoàn thành 17/17 task không lỗi, mọi gói qua bước kiểm kiểu với `strict: true`.
