# StudyHub

StudyHub là nền tảng học tập và khảo thí trực tuyến dành cho sinh viên VMU. Source có nội dung cho Tin học, Tiếng Anh, Chính Trị và khóa học Pháp Luật. Question bank tiếng Anh có 120 câu sau khi chạy seed chuyên đề; Pháp Luật có một bài học đề cương và bài tập gồm 10 câu tự luận, không có câu hỏi trắc nghiệm.

## Chức năng hiện có

- Đăng ký, đăng nhập bằng email/mật khẩu và đăng nhập Google qua Firebase.
- Xem chủ đề, học bài, luyện tập và thi thử.
- Thi thử gồm 10 đề Chính Trị (50 câu/đề) và 10 đề Tiếng Anh (60 câu/đề).
- Học đề cương Pháp Luật và làm 10 câu tự luận sau khi giáo viên ghi danh vào khóa học.
- Xem kết quả, lịch sử làm bài và tiến độ học tập.
- Bài tập theo khóa học, chức năng dành cho giáo viên và quản trị viên.
- Thông báo và gửi phản hồi.

Danh sách trên được tổng hợp từ các trang, API và module hiện có trong `src/app`, `src/components` và `src/lib`.

## Công nghệ

- Next.js 16.5, React 19 và TypeScript 5.9.
- PostgreSQL với Drizzle ORM và `pg`.
- Firebase Authentication cho luồng đăng nhập Google.
- Tailwind CSS 4.

## Yêu cầu

- Node.js tương thích với phiên bản Next.js của dự án và npm.
- PostgreSQL cho ứng dụng và các lệnh Drizzle.
- Cấu hình riêng nếu cần sử dụng Google Login, gửi email đặt lại mật khẩu hoặc thông báo Discord.

## Cài đặt và chạy local

```bash
npm install
```

Tạo file `.env` từ `.env.example` (trên PowerShell: `Copy-Item .env.example .env`) rồi cập nhật cấu hình local. `.env` được Git bỏ qua; không đưa credential thật vào `.env.example`.

| Biến | Phạm vi | Khi nào cần |
| --- | --- | --- |
| `DATABASE_URL` | Server | Bắt buộc để ứng dụng và Drizzle kết nối PostgreSQL. |
| `NEXT_PUBLIC_FIREBASE_API_KEY` | Client config; cũng được API server dùng để xác minh token | Cần cho đăng nhập Google. |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | Client config | Cần cho đăng nhập Google. |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | Client config | Cần cho đăng nhập Google. |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | Client config | Cần cho đăng nhập Google. |
| `RESEND_API_KEY` | Server secret | Cần cùng `RESEND_FROM_EMAIL` và `APP_URL` để gửi email đặt lại mật khẩu. |
| `RESEND_FROM_EMAIL` | Server | Địa chỉ gửi đã xác minh với Resend; cần cho email đặt lại mật khẩu. |
| `APP_URL` | Server | URL gốc được dùng tạo liên kết đặt lại mật khẩu. |
| `DISCORD_FEEDBACK_WEBHOOK_URL` | Server secret | Tùy chọn; chỉ dùng để gửi thông báo Discord khi có feedback. |

Các giá trị Firebase có tiền tố `NEXT_PUBLIC_` là cấu hình ứng dụng web được gửi tới trình duyệt, không phải service-account credential. Không đặt private key hoặc credential máy chủ trong biến public.

Chạy ứng dụng:

```bash
npm run dev
```

Mở địa chỉ local do Next.js hiển thị trong terminal.

## Kiểm tra, build và migration

Các lệnh hiện có:

```bash
npm run test
npm run test:watch
npm run test:coverage
npm run lint
npm run typecheck
npm run build
npm run start
```

Test dùng Vitest trong môi trường Node. Các route test mock authentication, database và Firebase request; test không kết nối database hoặc dịch vụ bên ngoài. Phạm vi test và giới hạn hiện tại được ghi trong `docs/test-report.md`.

Các lệnh Drizzle:

```bash
npm run db:generate
npm run db:migrate
```

`db:generate` tạo migration từ schema; `db:migrate` áp dụng các migration lên database trong `DATABASE_URL`. Chỉ chạy với database local/dev đã chọn và kiểm tra đúng đích kết nối trước khi migrate. Không chạy seed hoặc migration từ hướng dẫn này trên production.

Các lệnh seed ghi dữ liệu vào database đang cấu hình; chỉ dùng trên database local/dev phù hợp sau khi xác nhận đích kết nối. `npm run db:seed:law-course -- <teacherId>` tạo khóa học Pháp Luật, bài học đề cương và bài tập 10 câu tự luận; lệnh này không ghi danh học sinh. Giáo viên cần ghi danh học sinh thủ công qua cổng quản lý khóa học.

## Triển khai

Dự án được thiết kế để triển khai ứng dụng Next.js trên Vercel và sử dụng PostgreSQL; thông tin dự án hiện nêu Supabase PostgreSQL cho production. Cấu hình các biến môi trường cần thiết trong môi trường triển khai tương ứng, giữ bí mật các biến server-side và kiểm tra migration theo quy trình được duyệt trước khi áp dụng. README này không chứa URL hay credential production.
