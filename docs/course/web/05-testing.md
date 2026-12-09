# Nhóm 5: Kiểm thử

Tài liệu đối chiếu yêu cầu nhóm 5 của `docs/course/web/de-bai-web.pdf` với mã nguồn trong `wattprint-nextjs`. Kiểm ngày 2026-12-09.

## Đề yêu cầu

Đề yêu cầu dùng Jest hoặc Vitest cùng React Testing Library với ít nhất 15 test case gồm unit test hàm hoặc reducer, test component có tương tác người dùng, test bất đồng bộ có mock API, và độ phủ coverage tối thiểu 50% ở thư mục logic chính.

## Cấu hình và số liệu kiểm thử

Monorepo dùng Vitest 5 ở 5 gói (`apps/dashboard`, `apps/web`, `packages/auth`, `packages/ui`, `packages/ui-patterns`). Môi trường mặc định là `node`; 12 tệp test component và hook trong dashboard khai báo `// @vitest-environment jsdom` ở dòng đầu và dùng chung `apps/dashboard/test/setup-jsdom.ts` (`apps/dashboard/vitest.config.ts:10-11`).

Tổng số test hiện tại qua `pnpm -r test`:

| Gói | Số tệp test | Số test qua |
|---|---:|---:|
| `apps/dashboard` | 80 | 399 |
| `packages/auth` | 7 | 38 |
| `apps/web` | 6 | 21 |
| `packages/ui` | 4 | 10 |
| `packages/ui-patterns` | 0 | 0 |
| Tổng toàn repo | 97 | 468 |

## Phân loại test theo yêu cầu đề

| Loại test | Đại diện trong mã nguồn | Vị trí |
|---|---|---|
| Unit test hàm và store | Tính hóa đơn và kế hoạch (33 test), dự báo hóa đơn (14 test), store Zustand Wappi (6 test), helper múi giờ Việt Nam (5 test), ma trận phân quyền (11 test) | `apps/dashboard/features/plan/__tests__/math.test.ts`, `apps/dashboard/features/billing/__tests__/forecast.test.ts`, `apps/dashboard/features/copilot/__tests__/store.test.ts`, `apps/dashboard/lib/__tests__/time.test.ts`, `packages/auth/src/__tests__/permissions.test.ts` |
| Test component có tương tác người dùng (RTL và `user-event`) | Xác nhận hủy watch, nhập mã vào nhà, gõ câu hỏi và bấm gợi ý chat Wappi, xác nhận xóa lịch sử, tìm kiếm danh sách thành viên, phản hồi cảnh báo | `apps/dashboard/features/insight/components/__tests__/watch-list.test.tsx`, `apps/dashboard/features/home/components/__tests__/join-home.test.tsx`, `apps/dashboard/features/copilot/__tests__/copilot-thread.interaction.test.tsx`, `apps/dashboard/features/privacy/components/__tests__/delete-row.test.tsx`, `apps/dashboard/features/privacy/components/__tests__/members.test.tsx`, `apps/dashboard/features/insight/components/__tests__/alert-feedback.test.tsx` |
| Test bất đồng bộ có mock API | Mock tầng `server.ts`, `@/lib/http` hoặc `fetch` cho Server Action, Route Handler, `CopilotProvider` và DAL (bao gồm ca hết phiên 401) | `apps/dashboard/features/plan/__tests__/actions.test.ts`, `apps/dashboard/features/privacy/__tests__/queries.test.ts`, `apps/dashboard/features/copilot/__tests__/copilot-provider.test.tsx`, `apps/dashboard/app/api/copilot/__tests__/read-routes.test.ts`, `apps/dashboard/lib/__tests__/dal.test.ts` |

## Độ phủ coverage

`apps/dashboard/vitest.config.ts:15-24` cấu hình `@vitest/coverage-v8` cho phạm vi logic chính `features/**/{math,schemas,actions,store,queries}.ts` và `lib/**/*.{ts,tsx}`, loại trừ `**/__tests__/**`, với ngưỡng cứng `thresholds.lines: 60` (cao hơn mức 50% của đề).

Kết quả chạy thật ngày 2026-12-09 (80 tệp, 399 test):

| Chỉ số | Kết quả | Chi tiết |
|---|---:|---|
| Lines | 91,76% | 635 / 692 |
| Statements | 89,97% | 700 / 778 |
| Branches | 83,17% | 341 / 410 |
| Functions | 90,54% | 182 / 201 |

So với baseline trước gói WEB-1 (73,73% lines trên 57 tệp, 302 test), độ phủ tăng thêm 18,03 điểm phần trăm.

## Hạn chế đã biết

- `apps/keycloak-theme` và `packages/ui-patterns` chưa có test tự động.
- Phiên bản `vitest` (`5.0.4`) và `@vitest/coverage-v8` (`5.1.2`) hơi lệch bản phụ nên Vitest in cảnh báo lúc chạy coverage, nhưng bộ test và báo cáo chạy thành công.
- Bộ e2e Playwright hiện chỉ có 2 spec cơ bản (`apps/dashboard/e2e/`) và chỉ cấu hình trình duyệt desktop; chưa có bài kiểm tra tự động cho kích thước màn hình điện thoại.

## Tài liệu chính thức

- [Vitest: Coverage](https://vitest.dev/guide/coverage.html)
- [React Testing Library: Introduction](https://testing-library.com/docs/react-testing-library/intro/)

## Bằng chứng và lệnh tái lập

Chạy tại thư mục gốc `wattprint-nextjs`:

```powershell
pnpm -r test
pnpm --filter dashboard test:coverage
```
