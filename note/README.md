# StudyHub — Ghi chú dự án

## Giới thiệu

StudyHub là nền tảng học tập và khảo thí trực tuyến dành cho sinh viên. Hệ thống tập trung học liệu, câu hỏi, bài luyện tập, bài thi thử và kết quả học tập trên cùng một giao diện.

- **Đồ án:** StudyHub — Học tập và khảo thí trực tuyến
- **Đơn vị:** Khoa CNTT, Trường Cao đẳng VMU
- **Nhóm hiển thị trên trang:** WEB DEVELOPER
- **Lớp/khóa hiển thị:** CNT65CĐ / khóa học 2025–2027
- **Giảng viên:** Trưởng Khoa Khoa CNTT, giáo viên chủ nhiệm lớp CNT65CĐ

> Hãy xác nhận lại tên chính thức của giảng viên, thông tin nhóm, mốc thời gian và phân công thực tế trước khi dùng nội dung này làm hồ sơ nộp.

## Chức năng chính

- Tạo tài khoản, đăng nhập bằng email/mật khẩu hoặc Google; quản lý phiên đăng nhập.
- Học bài, tìm câu hỏi theo chủ đề, luyện tập và làm bài thi thử có tính giờ.
- Chấm điểm, xem giải thích, theo dõi lịch sử và tiến độ.
- Quản lý khóa học, bài học, bài tập và câu hỏi cho vai trò giáo viên.
- Quản lý tài khoản và phản hồi cho vai trò quản trị.
- Hồ sơ cá nhân, thông báo, thành tích, bảng xếp hạng và gửi phản hồi.
- Landing page giới thiệu đề tài, giảng viên, sản phẩm và thành viên.

## Công nghệ

- Next.js App Router, React, TypeScript.
- PostgreSQL; Drizzle ORM và `pg` để truy vấn, quản lý schema và migration.
- Tailwind CSS kết hợp CSS tùy chỉnh.
- Firebase Authentication cho luồng đăng nhập Google; Resend cho email đặt lại mật khẩu; Discord webhook cho thông báo phản hồi (cần cấu hình).
- Tiptap cho trình soạn thảo nội dung bài học; GSAP, Framer Motion và Lenis cho chuyển động/giao diện; Lucide React cho biểu tượng.

Danh sách phiên bản khai báo và mô tả chi tiết nằm trong [BAOCAO.md](../BAOCAO.md).

## Chạy dự án ở môi trường phát triển

Yêu cầu Node.js tương thích với phiên bản Next.js trong `package.json`, npm, và một cơ sở dữ liệu PostgreSQL có thể truy cập.

1. Cài dependencies:

   ```powershell
   npm ci
   ```

2. Tạo `.env.local` từ `.env.example`, sau đó điền cấu hình cần dùng. Tối thiểu cần `DATABASE_URL`. Không commit `.env.local` hoặc chia sẻ khóa API, mật khẩu database, email token hay webhook URL.

3. Tạo/cập nhật cấu trúc database và (nếu cần) dữ liệu mẫu:

   ```powershell
   npm run db:migrate
   npm run db:seed
   ```

   Chỉ chạy seed trên database dùng để phát triển/kiểm thử sau khi đã kiểm tra dữ liệu đích.

4. Chạy ứng dụng:

   ```powershell
   npm run dev
   ```

   Mở `http://localhost:3000`.

## Lệnh thường dùng

| Lệnh | Mục đích |
|---|---|
| `npm run dev` | Chạy máy chủ phát triển |
| `npm run build` | Tạo bản build production |
| `npm run start` | Chạy bản build production |
| `npm run lint` | Kiểm tra ESLint |
| `npm run typecheck` | Kiểm tra kiểu TypeScript |
| `npm run db:generate` | Sinh migration từ Drizzle schema |
| `npm run db:migrate` | Áp dụng migration |
| `npm run db:seed` | Nạp dữ liệu mẫu |

Hiện `package.json` chưa khai báo script chạy automated test riêng; cần bổ sung hoặc ghi rõ quy trình kiểm thử thủ công trước khi nghiệm thu.

## Cấu trúc mã nguồn

- `src/app/`: trang Next.js và API route handlers.
- `src/components/`: giao diện dùng chung, trải nghiệm học/thi, cổng giáo viên/quản trị và landing page.
- `src/lib/`: xác thực, truy vấn, phân quyền và logic nghiệp vụ dùng chung.
- `src/db/`: kết nối PostgreSQL, schema và dữ liệu mẫu.
- `drizzle/`: migration SQL.
- `public/images/landing/`: hình ảnh landing page và ảnh minh họa chức năng.
- `docs/`: ghi chú cấu hình và vận hành.

## Tài liệu

- [Báo cáo tổng hợp đồ án](../BAOCAO.md): kiến trúc, công nghệ, dữ liệu, phân công và kế hoạch tham khảo.
- [Thiết lập phân quyền và phản hồi](../docs/admin-feedback-setup.md): migration, cấp quyền admin, webhook và lưu ý phân quyền.