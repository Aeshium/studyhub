# TEST READINESS - STUDYHUB

## 1. Audit cấu hình database

- Mã nguồn sử dụng `DATABASE_URL_DEVELOPMENT` cho các thao tác local/development.
- Ứng dụng local không được phép fallback sang Production.
- Trên Vercel Preview/Development, runtime sử dụng `DATABASE_URL_DEVELOPMENT`.
- Trên Vercel Production, runtime sử dụng `DATABASE_URL`.
- Production migration có script preflight/read-only và xác nhận tương tác riêng, không chạy migration nếu target hoặc ledger không khớp.

Đã kiểm tra tên biến môi trường mà không xuất secret:

- `DATABASE_URL_DEVELOPMENT`: được cấu hình tới Supabase remote trong môi trường hiện tại.
- `DATABASE_URL`: được cấu hình tới Supabase remote trong môi trường hiện tại.
- Không có URL local trong các biến database hiện có.
- Cả hai URL đều là remote, vì vậy không được dùng cho database test trong nhiệm vụ này.

## 2. Migration

Migration ledger có 20 migration entry trong `drizzle/meta/_journal.json`.

Migration cần kiểm tra:

- `0018_shallow_wolverine.sql` thêm bảng `assignment_submission_events`, các cột exam của `assignments`, foreign key, index và check constraint.
- `0019_secure_submission_events.sql` bật RLS, thu hồi quyền, cấp quyền cho `service_role` và tạo policy server access.

Các migration đã được áp dụng thành công trên database test local độc lập. Kết quả không được dùng làm bằng chứng Production đã migrate.

## 3. Công cụ kiểm thử

- Vitest 3.2.4 là công cụ unit/API test đã có.
- Không tìm thấy direct dependency Playwright hoặc cấu hình Playwright trong project.
- Puppeteer là dependency transitive của Mermaid CLI, không phải framework E2E cho API/portal.
- Không cài framework E2E mới.
- API route test hiện chủ yếu dùng mock và không thay thế E2E.

## 4. Tài khoản test và dữ liệu

Test local đã tạo dữ liệu riêng trên database `studyhub_test`:

- Tài khoản teacher test.
- Tài khoản student test.
- Tài khoản student không có quyền teacher.
- Tài khoản admin test.

Mật khẩu chỉ được dùng cho mục test và không ghi trong các báo cáo kết quả. Tài khoản test không thuộc Production.

## 5. API nghiệp vụ đã sẵn sàng cho E2E

Các route liên quan đã được kiểm tra source:

- `POST /api/auth/login`.
- `POST /api/teacher/courses` với `kind=course`, `kind=enrollment`, `kind=assignment`.
- `POST /api/assignments/{id}/start`.
- `POST /api/assignments/{id}/submissions`.
- `GET /api/assignments/{id}`.
- `GET/PATCH /api/teacher/submissions`.
- `POST /api/teacher/assignments/{id}/publish-results`.

Các route có kiểm tra session, role và ownership theo implementation hiện tại.

## 6. Những gì đã thực hiện an toàn

- Tạo PostgreSQL cluster độc lập trên port local `55432`.
- Tạo database `studyhub_test`.
- Tạo Supabase-compatible roles chỉ trong test cluster để chạy migration RLS.
- Áp dụng 20 migration.
- Xác minh ledger, bảng, index, constraint và RLS.
- Chạy 11 API E2E assertions qua Next.js local.
- Chạy 10 lần đọc tuần tự cho API khóa học và bài tập.
- Chạy lại 89 unit/API test; typecheck; lint.
- Không truy cập hoặc ghi Production.
- Không chạy seed Production.

## 7. Những gì chưa thực hiện hoặc còn thiếu

- Kiểm thử browser đầy đủ bằng Playwright/Cypress chưa thực hiện.
- Kỳ thi, refresh, mất mạng, submit twice và auto-submit hết hạn chưa chạy toàn trình.
- Công bố kết quả kỳ thi chưa chạy trong E2E; test hiện xác minh bài tập tự luận/chấm/hiển thị kết quả.
- Không có bằng chứng Production đã migrate.
- Không có deployment URL/dashboard được xác minh trong workspace hiện tại.
- Không thực hiện stress/load test.

## 8. Quy tắc trước mọi lần ghi dữ liệu

Trước migration hoặc seed:

1. Xác nhận server chỉ là local/test.
2. Xác nhận database name là `studyhub_test`.
3. Xác nhận port/host không trùng target Production.
4. Không dùng `DATABASE_URL` hoặc `DATABASE_URL_DEVELOPMENT` remote.
