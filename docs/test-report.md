# Báo cáo kiểm thử StudyHub

## Công nghệ và cấu hình

- Vitest 3.2.4, chạy trong môi trường Node.js; `@vitest/coverage-v8` 3.2.4 tạo coverage report.
- Cấu hình trong `vitest.config.ts`; test đặt tại `tests/unit/` và `tests/api/`.
- Không cài jsdom, Testing Library hoặc Playwright vì bộ test hiện tại kiểm tra helper và route phía server, chưa kiểm thử component/UI hay E2E.
- Các test API mock database, auth và request Firebase. Không dùng `DATABASE_URL`, không kết nối database thật, không gửi email/webhook và không gọi Firebase thật.

## Scripts

| Lệnh | Mục đích | Đã chạy |
| --- | --- | --- |
| `npm run test` | Chạy toàn bộ test một lần | Có |
| `npm run test:watch` | Theo dõi thay đổi và chạy lại test | Chưa |
| `npm run test:coverage` | Chạy test và báo cáo coverage bằng V8 | Có |
| `npm run lint` | ESLint toàn repository | Có |
| `npm run typecheck` | TypeScript kiểm tra kiểu | Có |
| `npm run build` | Next.js production build | Có |

## Test đã viết

| File | Nội dung |
| --- | --- |
| `tests/unit/password-policy.test.ts` | Giới hạn độ dài, chữ hoa, chữ số và ký tự đặc biệt. |
| `tests/unit/role-access.test.ts` | Trang đích theo role, chặn đường dẫn staff và redirect không an toàn. |
| `tests/unit/assignment-questions.test.ts` | Kiểm tra câu trả lời; chấm một lựa chọn, nhiều lựa chọn, câu trả lời ngắn và bài luận cần chấm thủ công. |
| `tests/unit/grade-answers.test.ts` | Chấm câu đúng/sai/chưa trả lời; từ chối bài rỗng và câu hỏi không tồn tại. Database được mock. |
| `tests/unit/lesson-content.test.ts` | Nội dung bài học dạng văn bản cũ, lọc link không an toàn và tạo ID heading. |
| `tests/unit/auth-session.test.ts` | Lưu hash thay vì session token thô và các thuộc tính cookie production. Database được mock. |
| `tests/unit/subject-exams.test.ts` | Kiểm tra đủ 100 câu Chính Trị/120 câu tiếng Anh, đáp án hợp lệ, số đề và ánh xạ các nhóm tự luận tiếng Anh cũ. |
| `tests/api/mock-exam-questions.test.ts` | Kiểm tra đề tiếng Anh trả 60 câu, đề Chính Trị trả 50 câu không trùng ID và luyện tập gộp lọc đúng theo môn. Database/auth được mock. |
| `tests/api/auth-and-admin-routes.test.ts` | API quản trị từ chối người chưa đăng nhập/student; Firebase route xử lý body lỗi, token thiếu/quá dài và phản hồi token bị từ chối. Database và `fetch` được mock. |
| `tests/unit/law-course-content.test.ts` | Kiểm tra nguồn câu hỏi tự luận và nội dung đề cương Pháp Luật. |
| `tests/unit/question-bank-filters.test.ts` | Kiểm tra nhóm lọc Chính Trị/Tiếng Anh và lựa chọn Pháp Luật không có trắc nghiệm. |

## Kết quả thực thi

Kết quả cuối cùng quan sát được:

- `npm run test`: **34 thành công / 0 thất bại / 0 bỏ qua**, 11/11 test files đạt.
- `npm run test:coverage`: **34 thành công / 0 thất bại / 0 bỏ qua**. Trong 8 source files được cấu hình để đo coverage: statements **26.65%**, branches **72.82%**, functions **44.44%**, lines **26.65%**. Đây không phải coverage toàn repository; `src/lib/queries.ts` có nhiều logic chưa được test nên kéo thấp coverage tổng.
- `npm run lint`: exit code 0, **0 lỗi và 3 cảnh báo** `@next/next/no-location-assign-relative-destination` trong `src/components/portal-logout-button.tsx`, `src/components/site-access-gate.tsx` và `src/components/site-navbar.tsx`.
- `npm run typecheck`: exit code 0.
- `npm run build`: exit code 0 với Next.js 16.5.0.

## Chưa được kiểm thử

- Các API route còn lại và các luồng thành công đầy đủ của đăng nhập/đăng ký, Firebase, bài học, bài tập, teacher/admin.
- Hành vi tích hợp thật với PostgreSQL, transaction, constraints, migration hoặc seed. Không có `TEST_DATABASE_URL` được cung cấp; không kết luận database integration đã đạt.
- Firebase success path, Resend, Discord webhook và các external service thật.
- Automated component React/E2E và luồng học/thi đầy đủ chưa được kiểm thử. Đã smoke-check trên trình duyệt production build trang Pháp luật, chuyên đề Chính Trị và các thay đổi landing page.
- Session hết hạn được xác minh bằng database thật; hiện chỉ có test helper tạo session/cookie và test route với dependency mock.

## Hạn chế và lưu ý

- Bộ test hiện là nền tảng ban đầu, không thay thế kiểm thử hồi quy toàn bộ 34 API route handler hoặc kiểm thử trên môi trường staging.
- Coverage chỉ gồm các source files liệt kê trong `vitest.config.ts`; không được hiểu là tỷ lệ bao phủ toàn ứng dụng.
- Lệnh cài test dependency báo cáo 19 advisory trong dependency tree (14 moderate, 1 high, 4 critical). Không chạy `npm audit fix` và không nâng cấp dependency hàng loạt trong phạm vi này; cần đánh giá riêng trước khi thay đổi dependency.
