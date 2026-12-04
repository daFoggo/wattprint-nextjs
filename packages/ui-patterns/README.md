# @workspace/ui-patterns

Các mẫu giao diện mà cả ba app dùng chung: `app-logo`, `theme-provider`, `theme-toggle`, avatar Wappi (`wappi`), `link-button` và `ajv-browser` (bản thay thế Ajv cho trình duyệt: Ajv dùng `eval`, bị chính sách CSP của bản production chặn; dashboard trỏ `ajv/dist/2020.js` về đây).

Dựng trên `@workspace/ui`. Lệnh: `pnpm --filter @workspace/ui-patterns lint`, `typecheck`.

Nút và icon hành động:

| Import | Dùng khi |
| :--- | :--- |
| `action-icons` | icon cho link (dùng được trong Server Component) |
| `pending-button` | nút gọi việc bất đồng bộ: tự hiện loading |
| `intent-button` | hành động quen thuộc (thêm, xoá, quay lại...): thêm sẵn icon và variant |

Quy tắc viết component: `docs/design-system.md`, mục "Component rules".
