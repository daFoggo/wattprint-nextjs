# Chương 5. Hiệu năng và kiểm thử

## 5.1 Các kỹ thuật đã áp dụng

Đáp ứng mục e của đề, nhóm yêu cầu 4 (code-splitting, memo, danh sách dài, số đo trước/sau).

| Kỹ thuật | Cài đặt | Vị trí |
|---|---|---|
| Code-splitting | `next/dynamic` với `ssr: false` cho panel Wappi và avatar; `React.lazy` cho form hồ sơ trong theme Keycloak | `features/copilot/components/copilot-panel.tsx:16`, `wappi-avatar.tsx:15`, `apps/web/components/landing/wappi-band.tsx:26`, `apps/keycloak-theme/src/login/KcPage.tsx:15` |
| `useMemo`, `useCallback` | Giữ ổn định giá trị Context của panel và các hàm dùng trong dependency của effect | `copilot-provider.tsx:191,204,233,239,288,397` |
| Phân trang phía server | `/dashboard/alerts?page=N`, 20 dòng mỗi trang, tổng từ header `X-Total-Count`, bộ chuyển trang là hai thẻ `<Link>` | `features/insight/server.ts:19-27`, `app/[locale]/(dashboard)/(pages)/dashboard/alerts/page.tsx:96-117` |
| Virtualization | `useVirtualRows` (`@tanstack/react-virtual`) cho thread chat Wappi, bật từ 30 tin | `hooks/use-virtual-rows.ts:16`, `copilot-thread.tsx:171` |

Bảng 5.1. Kỹ thuật tối ưu. Đường dẫn tính từ `apps/dashboard/`, trừ khi ghi khác.

Đề yêu cầu một danh sách từ 200 dòng trở lên. Nhóm dùng **dữ liệu mô phỏng** để có danh sách đủ dài: 240 cảnh báo cho nhà "REFIT House 2" và 240 tin nhắn (12 hội thoại × 20, một hội thoại nới lên 240) cho khách demo, sinh bằng script seed `services/core/scripts/seed_alerts_demo.py` và `services/copilot/scripts/seed_chat_demo.py` ở repo `wattprint-fastapi` (quyết định D15, D17). Mọi số đo dưới đây dùng dữ liệu này; không có số nào là dữ liệu của một nhà thật. Danh sách thiết bị không ảo hóa, vì quy tắc dữ liệu cấm sinh thiết bị giả; nó dùng `DataTable` có sẵn phân trang 10 dòng và ô tìm kiếm.

## 5.2 Kết quả đo trước và sau

Đáp ứng nhóm yêu cầu 4 (số đo trước/sau tối ưu).

Điều kiện đo (`docs/course/web/evidence/evidence.md`): bản production (`next build` + `next start`) trên một máy, Chrome headless đã cài, Lighthouse 12.8.2 (mobile: 412 px, CPU chậm 4 lần, 4G chậm, chỉ mục hiệu năng). "Trước" là commit `69f4342`, "sau" là `39b0d1f`, hai commit cách nhau 21 commit chứ không chỉ riêng phần danh sách. Mỗi bên đo 3 lần xen kẽ, bảng ghi trung vị; mọi lần đo nằm ở `evidence/perf/alerts-runs.jsonl` và `chat-runs.jsonl`. Nhà demo "REFIT House 2" đăng nhập bằng đúng luồng nút bấm.

**Cảnh báo (240 dòng mô phỏng): không cải thiện hiệu năng.**

| Trung vị của 3 lần | Hiệu năng Lighthouse | LCP | TBT | CLS | Node DOM |
|---|---:|---:|---:|---:|---:|
| Trước (không phân trang, `limit` 20) | 99 | 1 856 ms | 102 ms | 0 | 815 |
| Sau (`?page=1`, 20 dòng/trang) | 98 | 1 861 ms | 138 ms | 0 | 822 |

Bảng 5.2. Cảnh báo. Chạy lại: `node measure.mjs before 11096 /dashboard/alerts 1` và `node measure.mjs after 11095 "/dashboard/alerts?page=1" 1` (mỗi lệnh 3 lần, xen kẽ; công cụ trong `evidence/perf/`, cách dựng hai bản ở mục Reproduce của `evidence.md`).

Số đo không đổi, và điều này đúng như dự kiến: bản "trước" đã cắt cứng 20 dòng, nên hai trang nặng như nhau. Phân trang không làm trang nhanh hơn; nó làm 220 cảnh báo còn lại xem được (13 trang). Đây là sửa lỗi chức năng, không phải tối ưu tốc độ, và báo cáo không tính nó là tối ưu. Một lần đo "sau" có CLS 0,526 và hiệu năng 73 (ba lần: 98, 73, 99); trung vị loại lần này, và nhóm không tái hiện được nó ở hai lần còn lại.

**Chat Wappi (một hội thoại 240 tin mô phỏng): cải thiện rõ.** Lighthouse không đo được màn hình này (hội thoại mở bằng một cú bấm, không có URL), nên dùng Performance API của Chrome qua Puppeteer: khung 412 × 823, CPU chậm 4 lần, mở hội thoại, cuộn lên 10 × 1 200 px, GC rồi đọc bộ đếm.

| Trung vị của 3 lần | Mở hội thoại | Node DOM | JS heap sau GC | Long task (số / tổng / dài nhất) |
|---|---:|---:|---:|---:|
| Trước (render cả 240 tin) | 3 916 ms | 11 188 | 11,8 MB | 9 / 4 116 ms / 2 082 ms |
| Sau (ảo hóa, 18 dòng trong DOM) | 550 ms | 1 583 | 8,7 MB | 21 / 2 543 ms / 242 ms |

Bảng 5.3. Chat Wappi. Chạy lại: `PROFILE=C:/w/prof node chat.mjs before 11096 1` và `... after 11095 1` (3 lần xen kẽ; cần seed chat cho khách và quyền đồng ý `wappi`, xem `evidence.md`).

Mở hội thoại nhanh hơn khoảng 7 lần; khối xử lý dài nhất giảm từ 2,1 giây xuống 0,24 giây. Cái giá: long task tăng từ 9 lên 21 vì cửa sổ ảo render lại khi cuộn, nhưng mỗi cái ngắn hơn nhiều.

**Không có flame graph React Profiler.** Đề yêu cầu "Profiler hoặc Lighthouse"; nhóm dùng Lighthouse và Performance API, vì không chụp được flame graph React Profiler qua công cụ tự động. Trang đăng nhập (`/sign-in`) không bị ảnh hưởng bởi phần này: 78 so với 78 điểm, chỉ giữ làm dòng kiểm tra không thoái lui (`lighthouse-sign-in-runs.json`).

Các số trên đo trên một máy, 3 lần mỗi bên: đủ để thấy chênh lệch 7 lần của chat, không đủ để khẳng định chênh lệch vài điểm Lighthouse. Ảnh chụp ở `evidence/` (`alerts-page1-desktop-pager.jpg`, `wappi-240-messages-desktop-bottom.jpg`).

## 5.3 Kiểm thử

Đáp ứng mục e, nhóm yêu cầu 5 (≥ 15 test; unit, component có tương tác, bất đồng bộ có mock; độ phủ ≥ 50%).

Vitest 5 chạy ở năm gói; 12 tệp test component dùng `jsdom`, React Testing Library và `user-event` (`apps/dashboard/test/setup-jsdom.ts`, khai báo `// @vitest-environment jsdom` ở đầu tệp, mặc định môi trường là `node`, `vitest.config.ts:10`).

| Gói | Tệp test | Test qua |
|---|---:|---:|
| `apps/dashboard` | 80 | 399 |
| `packages/auth` | 7 | 38 |
| `apps/web` | 6 | 21 |
| `packages/ui` | 4 | 10 |
| Tổng | 97 | 468 |

Bảng 5.4. Chạy lại ngày 2026-12-09: `pnpm -r test`. Đã chạy lại khi viết chương này, kết quả khớp bảng.

Mỗi loại test của đề có đại diện thật (đường dẫn từ `apps/dashboard/`): unit hàm và store (tính hóa đơn bậc thang 33 test, `features/plan/__tests__/math.test.ts`; store Wappi 6 test), component có tương tác (`features/insight/components/__tests__/watch-list.test.tsx`, `features/copilot/__tests__/copilot-thread.interaction.test.tsx`), bất đồng bộ có mock API (`features/plan/__tests__/actions.test.ts`, `lib/__tests__/dal.test.ts` có ca hết phiên 401).

**Độ phủ.** Phạm vi đo là logic chính: `features/**/{math,schemas,actions,store,queries}.ts` và `lib/**/*.{ts,tsx}` (`vitest.config.ts:15-24`), ngưỡng cứng 60% lines, cao hơn mức 50% của đề. Kết quả chạy lại: `pnpm --filter dashboard test:coverage` → **91,76% lines (635/692)**, 80 tệp, 399 test qua. Trước gói tối ưu test, độ phủ là 73,73% (57 tệp, 302 test, số ghi ở `docs/course/web/05-testing.md`, không chạy lại được vì mã đã đổi).

Giới hạn: độ phủ chỉ tính logic chính, không tính component; `apps/keycloak-theme` và `packages/ui-patterns` chưa có test. Bộ e2e Playwright có hai spec cơ bản (`apps/dashboard/e2e/`) chạy trình duyệt desktop, chưa có kiểm thử tự động ở màn hình điện thoại; ảnh 375 px ở chương 6 chụp thủ công.
