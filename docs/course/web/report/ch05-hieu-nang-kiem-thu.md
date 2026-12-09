# Chương 5. Hiệu năng và kiểm thử

## 5.1 Các kỹ thuật đã áp dụng

| Kỹ thuật | Cài đặt | Vị trí |
|---|---|---|
| Code-splitting | `next/dynamic` với `ssr: false` cho panel Wappi và avatar; `React.lazy` cho form hồ sơ trong theme Keycloak | `features/copilot/components/copilot-panel.tsx:16`, `apps/keycloak-theme/src/login/KcPage.tsx:15` |
| `useMemo`, `useCallback` | Giữ ổn định giá trị Context của panel và các hàm dùng trong dependency của effect | `copilot-provider.tsx:191-397` |
| Phân trang phía server | `/dashboard/alerts?page=N`, 5 dòng mỗi trang, tổng từ header `X-Total-Count`, bộ chuyển trang là hai thẻ `<Link>` | `features/insight/server.ts:19-27`, `alert-page.ts:2` |
| Virtualization | `useVirtualRows` (`@tanstack/react-virtual`) cho thread chat Wappi, bật từ 30 tin | `hooks/use-virtual-rows.ts:16`, `copilot-thread.tsx:171` |

Bảng 5.1. Kỹ thuật tối ưu đã áp dụng [10][11][12].

Đường dẫn tính từ `apps/dashboard/`, trừ khi ghi khác. Cơ sở: virtualization [10], `useMemo` [11], code-splitting [12].

Đề yêu cầu danh sách từ 200 dòng. Nhóm dùng **dữ liệu mô phỏng**: 240 cảnh báo cho "REFIT House 2" và 240 tin nhắn cho khách demo (`seed_alerts_demo.py`, `seed_chat_demo.py` ở `wattprint-fastapi`); mọi số đo dưới đây dùng dữ liệu này. Danh sách thiết bị không ảo hóa vì không được sinh thiết bị giả, nó dùng `DataTable` phân trang 10 dòng.

## 5.2 Lighthouse toàn bộ trang

Nhóm quét Lighthouse 12.8.2 (mobile, CPU chậm 4 lần, 4G chậm) cho cả 9 trang: Landing và 8 trang dashboard. Bản production build chạy trên máy nhóm với backend local; mỗi trang tải làm nóng hai lượt rồi đo 3 lần, bảng ghi trung vị. Trang dashboard đo bằng khách demo của nhà "REFIT House 2".

| Trang | Hiệu năng | LCP (ms) | TBT (ms) | CLS | Trợ năng | Thực hành tốt | SEO |
|---|---:|---:|---:|---:|---:|---:|---:|
| Landing | 100 | 1 150 | 88 | 0 | 100 | 96 | 100 |
| Tổng quan | 99 | 2 028 | 104 | 0 | 97 → 100 | 100 | 63 |
| Thống kê | 98 | 2 120 | 70 | 0 | 96 → 100 | 96 | 63 |
| Thiết bị | 99 | 1 964 | 53 | 0 | 92 → 95 | 100 | 63 |
| Cảnh báo | 98 | 2 072 | 130 | 0 | 96 → 100 | 100 | 63 |
| Hóa đơn | 99 | 2 011 | 25 | 0 | 97 → 100 | 100 | 63 |
| Kế hoạch | 99 | 1 824 | 57 | 0 | 96 → 100 | 100 | 63 |
| Cài đặt | 99 | 2 074 | 102 | 0 | 96 → 100 | 100 | 63 |
| Wappi | 99 | 2 021 | 38 | 0 | 100 | 100 | 60 |

Bảng 5.2. Điểm Lighthouse từng trang. Mũi tên là điểm trợ năng trước và sau lần sửa cuối.

Hiệu năng 98–100 ở mọi trang, LCP dưới 2,2 giây, CLS bằng 0. Lượt đo đầu cho thấy liên kết logo trên thanh trên điện thoại không có tên truy cập (audit `link-name`) ở 8 trang; sau khi thêm `aria-label` (`components/layout/header/main-header-start.tsx`), trợ năng lên 100 ở 7 trang và Thiết bị từ 92 lên 95. Chênh vài chục ms TBT hay 1 đến 2 điểm hiệu năng giữa hai lượt đo là nhiễu của máy đo (TBT của Landing giảm từ 132 xuống 88 ms dù mã không đổi), nên không tính là cải thiện.

![Hình 5.1 Báo cáo Lighthouse của trang Tổng quan, một lượt đo (bảng 5.2 ghi trung vị 3 lượt)](img/h5-lighthouse.png)

Các điểm chưa tối đa và lý do:

- **SEO 63 (Wappi 60).** `app/robots.ts` đặt `disallow: "/"` cho dashboard riêng tư nên Lighthouse coi là không lập chỉ mục; Landing đạt 100.
- **Trợ năng 95 ở Thiết bị; thực hành tốt 96 ở Landing và Thống kê.** Hàng bảng Hairline thiếu phần tử con theo ARIA (mã vendored, không sửa tay); Landing có cảnh báo chính sách bảo mật nội dung của Chrome, Thống kê có cảnh báo `font-size`.

## 5.3 Đo trước và sau hai thay đổi

Hai thay đổi được đo trên bản production, Lighthouse mobile như trên (412 px), 3 lần xen kẽ giữa hai commit "trước" và "sau" (cách nhau 21 commit); bảng ghi trung vị.

**Cảnh báo (240 dòng mô phỏng): điểm giữ nguyên.** Trung vị 3 lần trước và sau phân trang: hiệu năng 99 và 98, LCP 1 856 và 1 861 ms, TBT 102 và 138 ms, CLS 0. Số đo không đổi, đúng dự kiến: bản "trước" đã cắt cứng 20 dòng nên hai trang nặng như nhau. Phân trang làm 13 trang cảnh báo còn lại xem được; đó là sửa chức năng, không phải tối ưu tốc độ. Một lần đo "sau" bất thường (CLS 0,526) bị trung vị loại. Số đo này lấy khi mỗi trang còn 20 dòng; sau đó nhóm giảm xuống 5 dòng nên mỗi trang còn nhẹ hơn, chưa đo lại.

**Chat Wappi (một hội thoại 240 tin mô phỏng): cải thiện rõ.** Hội thoại mở bằng một cú bấm, không có URL nên Lighthouse không đo được; nhóm dùng Performance API của Chrome qua Puppeteer (khung 412 × 823, CPU chậm 4 lần, mở hội thoại, cuộn, GC rồi đọc bộ đếm).

| Trung vị của 3 lần | Mở hội thoại | Node DOM | JS heap sau GC | Long task (số / tổng / dài nhất) |
|---|---:|---:|---:|---:|
| Trước (render cả 240 tin) | 3 916 ms | 11 188 | 11,8 MB | 9 / 4 116 ms / 2 082 ms |
| Sau (ảo hóa, 18 dòng trong DOM) | 550 ms | 1 583 | 8,7 MB | 21 / 2 543 ms / 242 ms |

Bảng 5.3. Chat Wappi.

Mở hội thoại nhanh hơn khoảng 7 lần; khối xử lý dài nhất giảm từ 2,1 giây xuống 0,24 giây. Long task tăng từ 9 lên 21 vì cửa sổ ảo render lại khi cuộn, nhưng mỗi cái ngắn hơn nhiều. Số đo trên một máy, 3 lần mỗi bên: đủ thấy chênh 7 lần của chat, không đủ khẳng định chênh vài điểm Lighthouse.

## 5.4 Kiểm thử

Vitest chạy ở bốn gói; lần chạy cuối cho **480 test qua trong 99 tệp** (`apps/dashboard` 410, `packages/auth` 38, `apps/web` 22, `packages/ui` 10). 12 tệp test component dùng `jsdom`, React Testing Library và `user-event`. Mỗi loại test của đề có đại diện thật (từ `apps/dashboard/`): unit hàm và store (hóa đơn bậc thang 33 test, `features/plan/__tests__/math.test.ts`; store Wappi 6 test), component có tương tác (`watch-list.test.tsx`, `copilot-thread.interaction.test.tsx`), bất đồng bộ có mock API (`features/plan/__tests__/actions.test.ts`, `lib/__tests__/dal.test.ts` có ca hết phiên 401).

**Độ phủ.** Phạm vi đo là logic chính: `features/**/{math,schemas,actions,store,queries}.ts` và `lib/**/*.{ts,tsx}` (`vitest.config.ts:15-24`), ngưỡng cứng 60% lines, cao hơn mức 50% của đề. Kết quả `pnpm --filter dashboard test:coverage`: **91,76% lines (635/692)**, 82 tệp, 410 test qua (trước đợt bổ sung test là 73,73%).

Giới hạn: độ phủ không tính component; `apps/keycloak-theme`, `packages/ui-patterns` chưa có test; e2e Playwright chỉ có hai spec desktop. Công cụ: Vitest [13], React Testing Library [14].
