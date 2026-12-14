# Ghi chú đối chiếu Chương 3 với source

Tài liệu này ghi nhận các điểm mâu thuẫn hoặc chưa xác minh. Chương 3 hiện tại được giữ nguyên theo yêu cầu.

## Mâu thuẫn đã xác nhận

### Số bảng và snapshot

- Chương 3 nói `docs/tskt.md` ghi 19 bảng theo snapshot `0017`.
- `src/db/schema.ts` hiện có 20 khai báo `pgTable`; journal hiện có 20 migration và các SQL migration tạo tổng cộng 20 bảng.
- Snapshot `drizzle/meta/0017_snapshot.json` có 19 bảng. Snapshot `0018_snapshot.json` đã có bảng thứ 20, `assignment_submission_events`; migration `0019_secure_submission_events.sql` thêm RLS/policy cho bảng này.
- `docs/tskt.md` trong worktree hiện đã được cập nhật theo 20 bảng. Vì vậy câu trong Chương 3 đang tham chiếu trạng thái tài liệu cũ; xem [DIAGRAM-INDEX.md](./DIAGRAM-INDEX.md), mục “Điểm cần xem lại”.

## Làm rõ cách diễn đạt nghiệp vụ

### Học bài và lưu tiến độ

- `GET /api/lessons` yêu cầu Student đã đăng nhập và chỉ trả nội dung khóa học đã ghi danh, với bài học đã xuất bản.
- `POST /api/lessons/answer` kiểm tra câu hỏi thuộc bài học đã xuất bản và việc ghi danh, sau đó trả đúng/sai cùng giải thích. Endpoint này không ghi `lesson_progress`.
- `POST /api/lessons/progress` là thao tác riêng để lưu `in_progress` hoặc `completed`.
- Câu trong Chương 3 mô tả việc trả lời và lưu tiến độ trong cùng một luồng nghiệp vụ; sơ đồ tách riêng hai request để không hàm ý endpoint trả lời tự lưu tiến độ.

## Chưa xác minh

### Nhà cung cấp PostgreSQL production

- Source tạo `pg.Pool` từ `DATABASE_URL` hoặc `DATABASE_URL_DEVELOPMENT` và dùng Drizzle dialect PostgreSQL.
- Các migration có RLS/policy cấp cho role `service_role`; logic migration-safety cũng nhận diện hostname Supabase.
- Cấu hình URL production không nằm trong source đã kiểm tra; không kết nối database production trong nhiệm vụ này. Sơ đồ ghi **PostgreSQL theo mô hình Supabase**, nhưng không khẳng định host runtime đang chạy nếu chưa xem cấu hình triển khai an toàn (không đưa credential vào tài liệu).

### Guest và role

- `users.role` chỉ gồm `student`, `teacher`, `admin`.
- Guest không phải role trong database. `GET /api/questions?mode=exam` cho phép tạo bộ câu hỏi không cần đăng nhập; `POST /api/attempts` có nhánh chấm thi thử guest nhưng không lưu attempt bền vững.
- Use Case tổng quan chỉ vẽ ba role theo yêu cầu; Guest chỉ xuất hiện trong sơ đồ bài tập/thi thử để ghi nhận nhánh anonymous có thật.

### Render và kiểm chứng hình ảnh

- Mermaid CLI 12.2.0 được cài dưới dạng development dependency; 30/30 sơ đồ đã render thành SVG bằng script của repository.
- Tất cả SVG đã được kiểm tra XML, phần tử gốc `svg` và `viewBox`. Đã rà cỡ chữ ước tính cho cả bộ theo vùng in A4; chi tiết nằm trong [DIAGRAM-INDEX.md](./DIAGRAM-INDEX.md), mục “Đánh giá in A4”. Activity 01–09 và Sequence 01–09 đã được tách/gọn để trình bày; một số hình đại diện được xem trực quan.
- Các Sequence dùng lifeline API/DB gọn hơn; Auth và Drizzle được mô tả trong thông điệp API→DB thay vì tách thành cột riêng. Activity 07 và 09 là hai phần trình bày của cùng request/transaction công bố kết quả, không phải endpoint riêng.
- Sequence đăng nhập tập trung vào kiểm tra credentials và tạo session; các cập nhật login statistics/achievements không được vẽ để giữ hình gọn.

## Phạm vi nguồn đã đối chiếu

- Schema và DB: `src/db/schema.ts`, `src/db/index.ts`, `src/db/environment.ts`, `drizzle/0000`–`0019` và `drizzle/meta/0018_snapshot.json`.
- Session và role: `src/lib/auth.ts`, `src/lib/role-access.ts`, `src/app/api/auth/login/route.ts`, `src/app/api/auth/session/route.ts`, `src/app/api/auth/firebase/route.ts`.
- Học bài: `src/app/api/lessons/route.ts`, `src/app/api/lessons/answer/route.ts`, `src/app/api/lessons/progress/route.ts`.
- Bài tập: `src/app/api/teacher/courses/route.ts`, `src/app/api/assignments/route.ts`, `src/app/api/assignments/[id]/route.ts`, `src/app/api/assignments/[id]/start/route.ts`, `src/app/api/assignments/[id]/submissions/route.ts`.
- Chấm/công bố: `src/app/api/teacher/submissions/route.ts`, `src/app/api/teacher/assignments/[id]/publish-results/route.ts`.
- Thi thử: `src/app/api/questions/route.ts`, `src/app/api/attempts/route.ts`, `src/app/api/attempts/[id]/route.ts`, `src/lib/queries.ts`.
- Tích hợp ngoài: `src/components/auth-form.tsx`, `src/app/api/auth/forgot-password/route.ts`, `src/app/api/feedback/route.ts`.
