# TÀI LIỆU THÔNG SỐ KỸ THUẬT HỆ THỐNG STUDYHUB

> Tài liệu đối chiếu source, schema Drizzle và migration trong repository hiện tại. Chưa kết nối hoặc kiểm tra database production. Mục “đã xác minh” nghĩa là có căn cứ trong source/migration, không đồng nghĩa đã xác minh dữ liệu đang chạy.

## 1. Tổng quan hệ thống

| Thuộc tính | Mô tả |
| --- | --- |
| Tên | StudyHub |
| Mục đích | Nền tảng học tập, luyện tập và khảo thí trực tuyến cho sinh viên VMU. |
| Vai trò | `student`, `teacher`, `admin`. |
| Môn có trong source | Tin học, Tiếng Anh và Chính Trị cho question bank/thi thử; danh mục bài tập có thêm Pháp Luật. Danh mục được khai báo trong [`src/lib/subjects.ts`](../src/lib/subjects.ts). |
| Khóa học Pháp Luật | Seed source tạo một bài học đề cương và một bài tập gồm 10 câu tự luận. Không có câu trắc nghiệm; học viên phải được ghi danh thủ công. Seed chưa được chạy vào database trong lần cập nhật này. |
| Tổ chức nội dung | Câu hỏi theo chủ đề/môn học, khóa học/bài học, bài tập, đề thi thử và kết quả. |
| Giới hạn được xác minh | Chưa có automated test bao phủ toàn bộ API, UI E2E hay database integration với PostgreSQL thật. |

Trang chủ và các route trong [`src/app`](../src/app), cùng các API trong [`src/app/api`](../src/app/api), là căn cứ cho phạm vi chức năng bên dưới.

## 2. Công nghệ và môi trường

| Thành phần | Công nghệ/phiên bản khai báo | Vai trò | Vị trí |
| --- | --- | --- | --- |
| Web framework | Next.js 16.5.0 | App Router, server rendering, API route handlers | [`package.json`](../package.json), [`src/app`](../src/app) |
| UI | React 19.2.6, TypeScript 5.9.3 | Giao diện và kiểu dữ liệu | [`package.json`](../package.json), [`src/components`](../src/components) |
| CSS | Tailwind CSS 4.1.17 và CSS tùy chỉnh | Trình bày giao diện | [`package.json`](../package.json), [`src/app/globals.css`](../src/app/globals.css) |
| Cơ sở dữ liệu | PostgreSQL, `pg` 8.20.0 | Lưu người dùng, nội dung, bài làm và tiến độ | [`src/db/index.ts`](../src/db/index.ts) |
| ORM/migration | Drizzle ORM 0.45.2, Drizzle Kit 0.31.11 | Truy vấn, schema, migration | [`src/db/schema.ts`](../src/db/schema.ts), [`drizzle.config.ts`](../drizzle.config.ts) |
| Xác thực Google | Firebase Web SDK `@firebase/app` / `@firebase/auth` | Popup Google ở trình duyệt; API server xác minh ID token qua Identity Toolkit | [`src/lib/firebase-client.ts`](../src/lib/firebase-client.ts), [`src/app/api/auth/firebase/route.ts`](../src/app/api/auth/firebase/route.ts) |
| Email | Resend REST API | Gửi email đặt lại mật khẩu | [`src/app/api/auth/forgot-password/route.ts`](../src/app/api/auth/forgot-password/route.ts) |
| Thông báo ngoài | Discord webhook | Báo feedback mới nếu cấu hình | [`src/app/api/feedback/route.ts`](../src/app/api/feedback/route.ts) |
| Nội dung và chuyển động | Tiptap 3.32, GSAP 3.15, Framer Motion 14, Lenis 1.3 | Soạn thảo bài học và hiệu ứng giao diện | [`package.json`](../package.json), [`src/lib/lesson-content.ts`](../src/lib/lesson-content.ts) |
| Biểu tượng | Lucide React 1.52 | Icon UI | [`package.json`](../package.json) |
| Kiểm thử | Vitest 3.2.4, `@vitest/coverage-v8` 3.2.4 | Unit/API route tests trong Node | [`vitest.config.ts`](../vitest.config.ts), [`docs/test-report.md`](./test-report.md) |
| Hosting production | Vercel và Supabase PostgreSQL theo bối cảnh dự án | Hosting ứng dụng và PostgreSQL production | Không tìm thấy file cấu hình Vercel/Supabase deployment đủ để xác minh từng thiết lập môi trường. |

Repository không khai báo `engines` trong package manifest; phiên bản Node dùng trong lần kiểm tra này là 24.12.0, không phải cam kết phiên bản runtime production.

## 3. Kiến trúc tổng thể

StudyHub là một ứng dụng Next.js App Router. Server Components và Client Components dùng chung giao diện React; các route handler dưới `src/app/api` xử lý request, gọi helper nghiệp vụ và truy cập PostgreSQL qua Drizzle. Firebase chỉ tham gia luồng đăng nhập Google; tài khoản/session ứng dụng được lưu trong bảng PostgreSQL riêng.

```mermaid
flowchart LR
  Browser[Trình duyệt]
  Next[Next.js App Router]
  Pages[React pages và components]
  API[API route handlers]
  Logic[src/lib nghiệp vụ và xác thực]
  Drizzle[Drizzle ORM]
  PG[(PostgreSQL / Supabase)]
  Firebase[Firebase Web Auth / Identity Toolkit]
  Resend[Resend]
  Discord[Discord webhook]

  Browser --> Pages
  Pages --> API
  Next --> Pages
  API --> Logic
  Logic --> Drizzle
  Drizzle --> PG
  Pages --> Firebase
  API --> Firebase
  API --> Resend
  API --> Discord
```

### Luồng request chính

1. Trình duyệt yêu cầu route Next.js; trang có thể đọc session ở server qua `getCurrentUser`.
2. Client gọi API route cho thao tác cần lưu/đọc dữ liệu.
3. API kiểm tra input, session và role theo từng route; không có một middleware chung được xác minh cho toàn bộ API.
4. Route hoặc helper trong [`src/lib/queries.ts`](../src/lib/queries.ts) thực hiện truy vấn Drizzle.
5. Database được kết nối bằng Node PostgreSQL driver `pg`; giao diện Supabase không được gọi trực tiếp từ ứng dụng.

## 4. Cấu trúc thư mục

| Đường dẫn | Trách nhiệm |
| --- | --- |
| [`src/app`](../src/app) | Trang App Router, layout theo vai trò và API route handlers. |
| [`src/app/api`](../src/app/api) | API cho auth, câu hỏi, bài làm, nội dung, giáo viên, quản trị và các chức năng khác. |
| [`src/components`](../src/components) | Giao diện dùng chung, trải nghiệm học/thi, landing page, teacher/admin. |
| [`src/db`](../src/db) | Pool PostgreSQL, Drizzle schema và scripts seed. |
| [`src/lib`](../src/lib) | Auth/session, phân quyền, truy vấn, chấm điểm, nội dung bài học và subject catalog. |
| [`drizzle`](../drizzle) | 20 SQL migration và snapshot/journal Drizzle. |
| [`public`](../public) | Tài nguyên tĩnh, gồm hình ảnh landing page. |
| [`docs`](.) | Hướng dẫn vận hành và tài liệu kỹ thuật của dự án. |
| [`package.json`](../package.json), [`next.config.ts`](../next.config.ts), [`drizzle.config.ts`](../drizzle.config.ts), [`tsconfig.json`](../tsconfig.json), [`eslint.config.mjs`](../eslint.config.mjs) | Dependencies, build, database, TypeScript và lint. |

## 5. Chức năng theo nghiệp vụ

| Nhóm | Mục đích và luồng đã xác minh | Vai trò / giới hạn |
| --- | --- | --- |
| Tài khoản và xác thực | Đăng ký, đăng nhập email/mật khẩu, đăng xuất, session, đổi/đặt lại mật khẩu; đăng nhập Google qua Firebase. | Sinh viên mặc định là `student`; role được đọc từ DB. |
| Hồ sơ | Đọc/cập nhật hồ sơ và avatar. | Người dùng thao tác trên hồ sơ tài khoản của mình theo API hiện có. |
| Môn học/chủ đề | Subject catalog và liên kết chủ đề nằm trong [`src/lib/subjects.ts`](../src/lib/subjects.ts); topic/câu hỏi được truy vấn từ DB. | Ba subject có question bank; Pháp Luật chỉ là môn bài tập, không có bảng `subjects` riêng trong schema. |
| Ngân hàng câu hỏi | Tìm/lấy câu hỏi và các nhóm chủ đề; seed subject có nguồn dữ liệu riêng. | Trả câu hỏi công khai theo response API; không khẳng định mọi câu hỏi production đã có đủ. |
| Ôn tập/luyện tập | Chọn câu hỏi, nộp câu trả lời, tính đúng/sai và xem giải thích. | Có luồng guest và tài khoản; kết quả guest lưu cục bộ, kết quả tài khoản có thể lưu DB. |
| Thi thử | Tạo/tiếp tục phiên thi, lưu câu trả lời, đánh dấu xem lại, thời gian; nộp bài và tạo kết quả. | Phiên server lưu ở `mock_exam_sessions`; payload phải khớp câu hỏi phiên. |
| Chấm điểm/kết quả | Tính số câu đúng, lưu attempt/answers; ghi streak/thành tích ở luồng tương ứng. | Bài luận trong assignment cần teacher chấm thủ công. |
| Lịch sử | Danh sách attempt và chi tiết câu trả lời. | Có lọc theo user ở các helper/route; response tùy endpoint. |
| Bài học/tiến độ | Đọc bài học, câu hỏi đính kèm và cập nhật tiến độ/trả lời. | Nội dung bài học có parser/sanitizer trong [`src/lib/lesson-content.ts`](../src/lib/lesson-content.ts). |
| Bài tập | Giáo viên giao bài; sinh viên bắt đầu, gửi câu trả lời và xem submission theo chính sách bài tập. | Hỗ trợ nhiều loại câu hỏi, gồm essay; essay không tự tạo điểm cuối cùng. |
| Giáo viên | Quản lý khóa học/nội dung, ngân hàng câu hỏi và bài nộp. | Trang/layout yêu cầu teacher hoặc admin; API có kiểm soát riêng. |
| Quản trị | Quản lý user và feedback. | Yêu cầu admin ở server. |
| Thông báo | Đọc và cập nhật trạng thái đã đọc. | API xác định user qua session. |
| Feedback | Lưu feedback, có thể gửi notification Discord. | Feedback được ghi DB trước; Discord webhook là tùy chọn. |
| Bảng xếp hạng/thành tích | Đọc leaderboard, thành tích và cập nhật thành tích đang trang bị. | Thống kê dựa trên dữ liệu hiện có; không bảo đảm có record ở mọi môi trường. |

Các luồng trên được đối chiếu với page/API/source. Chúng không chứng minh dữ liệu thực tế trên production có đầy đủ.

## 6. Người dùng, xác thực và phân quyền

### Vai trò

| Vai trò | Quyền thể hiện trong source |
| --- | --- |
| `student` | Học, luyện tập/thi, xem lịch sử/hồ sơ và thao tác bài tập được giao. Không được vào `/teacher/*` hoặc `/admin/*`. |
| `teacher` | Có thể vào `/teacher/*`; quản lý tài nguyên theo quyền sở hữu/teacher id. Không được dùng chức năng admin. |
| `admin` | Được vào `/admin/*` và `/teacher/*`; API quản trị riêng kiểm tra role admin. |

[`src/app/admin/layout.tsx`](../src/app/admin/layout.tsx) và [`src/app/teacher/layout.tsx`](../src/app/teacher/layout.tsx) bảo vệ route giao diện phía server. API cũng có kiểm tra user/role tại handler; bảo vệ giao diện không thay thế kiểm tra API.

### Session ứng dụng

- Tên cookie hiện tại là `ontin_session`; đây là định danh tương thích đang được dùng, không được tự đổi khi rebrand.
- Cookie có `HttpOnly`, `SameSite=Lax`, `Path=/`, thời hạn 30 ngày; `Secure` bật khi `NODE_ENV=production`.
- Token ngẫu nhiên 32 byte mã hóa base64url; DB chỉ lưu SHA-256 token hash cùng `user_id`, `expires_at`.
- `getCurrentUser` đọc cookie, tìm hash, kiểm tra hạn session và `users.is_active`.
- Logout xóa session tương ứng và cookie; đổi mật khẩu xóa các session khác; reset mật khẩu xóa toàn bộ session của user.
- Session bảng `sessions` là session đăng nhập; `mock_exam_sessions` là trạng thái bài thi, hai khái niệm khác nhau.
- Các khóa browser storage/event còn tiền tố `ontin`; đổi có thể làm mất trạng thái đã lưu và chưa nằm trong phạm vi tài liệu này.

Căn cứ: [`src/lib/auth.ts`](../src/lib/auth.ts), [`src/db/schema.ts`](../src/db/schema.ts), các API auth trong [`src/app/api/auth`](../src/app/api/auth).

### Email/mật khẩu và Google

- Mật khẩu được băm bằng Node `scrypt`, salt ngẫu nhiên, so sánh bằng `timingSafeEqual`; policy hiện yêu cầu 5–20 ký tự, có chữ hoa, số và ký tự đặc biệt.
- Firebase Web SDK mở Google popup tại client. Client gửi ID token tới `/api/auth/firebase`.
- API server gọi `identitytoolkit.googleapis.com/v1/accounts:lookup`, kiểm tra Google provider và email đã xác minh, rồi tạo/tìm user cục bộ, tạo session DB và cookie.
- Source không dùng Firebase Admin SDK/service-account credential. Không thay project Firebase hoặc luồng token nếu chưa có phê duyệt và phương án tương thích.

Authentication xác định danh tính/session; authorization kiểm tra `role` và quyền sở hữu dữ liệu tại server. Role không lấy từ field client gửi lên để cấp quyền.

## 7. Thiết kế cơ sở dữ liệu

Schema được khai báo trong [`src/db/schema.ts`](../src/db/schema.ts). Hiện có 20 bảng; migration `0018_shallow_wolverine.sql` bổ sung `assignment_submission_events`, còn `0019_secure_submission_events.sql` cấu hình RLS/policy cho bảng này. Snapshot `0017` có 19 bảng; snapshot `0018` đã phản ánh đủ 20 bảng. Đây là đối chiếu source/migration trong repository, không xác minh database production.

| Bảng | Mục đích; PK và trường chính | FK / xóa liên quan | Unique, index, check |
| --- | --- | --- | --- |
| `users` | Tài khoản; PK `id`; `email`, `password_hash`, `role`, `is_active`, hồ sơ, streak, ngày đăng nhập. | Không có FK. | `email` unique; role check chỉ `student/teacher/admin`. |
| `sessions` | Phiên đăng nhập; PK `id`; `user_id`, `token_hash`, `expires_at`. | `user_id → users`, cascade. | `token_hash` unique. |
| `password_reset_tokens` | Token đặt lại mật khẩu; PK `id`; user, hash, hạn và `used_at`. | `user_id → users`, cascade. | `token_hash` unique. |
| `notifications` | Thông báo user; PK `id`; title/message/read/created. | `user_id → users`, cascade. | Không khai báo index phụ trong schema. |
| `user_achievements` | Thành tích đã nhận; PK `id`; user/key/earned time. | `user_id → users`, cascade. | Unique `(user_id, achievement_key)`. |
| `feedbacks` | Phản hồi; PK UUID `id`; user nullable, type/content/image/status/time. | `user_id → users`, `SET NULL`. | Index `(status, created_at)`; check type và status. |
| `courses` | Khóa học; PK `id`; teacher/title/description. | `teacher_id → users`, cascade. | Không khai báo index phụ. |
| `course_enrollments` | Đăng ký khóa học; PK `id`; course/user/time. | Course và user, cascade. | Unique `(course_id, user_id)`; index `user_id`. |
| `lessons` | Bài học; PK `id`; course/title/content/publish/order. | `course_id → courses`, cascade. | Index `(course_id, sort_order)`. |
| `lesson_progress` | Tiến độ bài học theo user; PK `id`; status/start/complete/update. | User và lesson, cascade. | Unique `(user_id, lesson_id)`; index `(user_id, status)`; check status. |
| `lesson_questions` | Câu hỏi gắn bài học; PK `id`; lesson/question/order. | Lesson và question, cascade. | Unique `(lesson_id, question_id)`; index `(lesson_id, sort_order)`. |
| `assignments` | Bài tập theo course; PK `id`; subject/skill/title/due/duration/category/publish. | `course_id → courses`, cascade. | Không khai báo index phụ. |
| `assignment_questions` | Nội dung câu hỏi của bài tập; PK `id`; JSON options/đáp án, loại, explanation/order. | Assignment cascade; source question nullable, `SET NULL`. | Index `(assignment_id, sort_order)`. |
| `assignment_submissions` | Bài làm; PK `id`; assignment/user/content/answers/score/timestamps. | Assignment và user, cascade. | Index `assignment_id`, `user_id`, `(assignment_id, user_id)`. |
| `assignment_submission_events` | Sự kiện trong bài làm; PK `id`; submission/type/time. | `submission_id → assignment_submissions`, cascade. | Index `(submission_id, recorded_at)`; check loại sự kiện. |
| `topics` | Chủ đề; PK text `id` (slug); subject/name/icon/colors/order. | Không có FK subject. | Không khai báo index phụ. |
| `questions` | Ngân hàng câu hỏi; PK `id`; topic/content/options/correct/explanation/difficulty/source key. | `topic_id → topics`, cascade. | Unique `source_key`; index `(topic_id, difficulty)`. |
| `attempts` | Lượt làm bài; PK `id`; user/topic/mode/exam/count/time. | User và topic nullable, `SET NULL`. | Index `(user_id, mode, created_at)` và `(mode, exam_id)`. |
| `attempt_answers` | Câu trả lời trong attempt; PK `id`; question/selected/correct/review. | Attempt và question, cascade. | Index `attempt_id`, `question_id`. |
| `mock_exam_sessions` | Trạng thái thi thử; PK `id`; token hash, question ids, answers, timer, pause/submit. | User nullable, `SET NULL`. | `token_hash` unique. |

Các cột `subject_id`, `role`, loại câu hỏi và trạng thái phần lớn là `text`; không có bảng `subjects` hay PostgreSQL enum tương ứng trong schema. Quan hệ trên là các FK được khai báo trực tiếp, không suy luận thêm từ tên trường.

```mermaid
erDiagram
  USERS ||--o{ SESSIONS : has
  USERS ||--o{ PASSWORD_RESET_TOKENS : requests
  USERS ||--o{ NOTIFICATIONS : receives
  USERS ||--o{ USER_ACHIEVEMENTS : earns
  USERS o|--o{ FEEDBACKS : sends
  USERS ||--o{ COURSES : teaches
  USERS ||--o{ COURSE_ENROLLMENTS : joins
  USERS ||--o{ LESSON_PROGRESS : tracks
  USERS ||--o{ ASSIGNMENT_SUBMISSIONS : submits
  USERS o|--o{ ATTEMPTS : owns
  USERS o|--o{ MOCK_EXAM_SESSIONS : owns
  COURSES ||--o{ COURSE_ENROLLMENTS : includes
  COURSES ||--o{ LESSONS : contains
  COURSES ||--o{ ASSIGNMENTS : assigns
  LESSONS ||--o{ LESSON_PROGRESS : tracks
  LESSONS ||--o{ LESSON_QUESTIONS : links
  QUESTIONS ||--o{ LESSON_QUESTIONS : appears
  TOPICS ||--o{ QUESTIONS : groups
  TOPICS o|--o{ ATTEMPTS : topic
  ASSIGNMENTS ||--o{ ASSIGNMENT_QUESTIONS : contains
  QUESTIONS o|--o{ ASSIGNMENT_QUESTIONS : source
  ASSIGNMENTS ||--o{ ASSIGNMENT_SUBMISSIONS : receives
  ASSIGNMENT_SUBMISSIONS ||--o{ ASSIGNMENT_SUBMISSION_EVENTS : records
  ATTEMPTS ||--o{ ATTEMPT_ANSWERS : contains
  QUESTIONS ||--o{ ATTEMPT_ANSWERS : answers
```

### RLS

Các migration bật RLS và tạo policy `FOR ALL TO service_role USING (true) WITH CHECK (true)` cho `feedbacks`, `courses`, `lessons`, `assignments`, `assignment_submissions`, `assignment_submission_events`, `course_enrollments`, `lesson_questions`, `assignment_questions`. Ứng dụng dùng tài khoản trong `public.users` và kiểm tra quyền ở server; không dùng Supabase Auth `auth.users`. Quyền thực tế của `DATABASE_URL` trên môi trường triển khai chưa được kiểm tra.

## 8. Danh mục API

Inventory gồm 49 HTTP method trên 34 route files, liệt kê riêng từng method dựa trên handler trong `src/app/api/**/route.ts`. Authentication, role, input và response khác nhau theo route; không coi các response là một contract chung. Route chưa được test không có nghĩa là đã được nghiệm thu.

| Method | Endpoint | Quyền truy cập | Input chính | Response / lỗi chính |
|---|---|---|---|---|
| GET | `/api/achievements` | Đã đăng nhập | Không | Danh sách danh hiệu và tiến trình của người dùng. |
| PATCH | `/api/achievements` | Đã đăng nhập | JSON `achievementKey` (danh hiệu đã đạt hoặc `null`) | `{ ok }`; 400 nếu key không hợp lệ, 403 nếu chưa đạt danh hiệu. |
| GET | `/api/admin/feedbacks` | Admin | Không | Danh sách phản hồi kèm trạng thái và thông tin người gửi. |
| PATCH | `/api/admin/feedbacks` | Admin | JSON `id` (UUID), `status` (`pending`/`resolved`) | Phản hồi đã cập nhật; 400 dữ liệu sai, 404 không tìm thấy hoặc trạng thái đã đổi. |
| DELETE | `/api/admin/feedbacks` | Admin | JSON `ids` (1–200 UUID) hoặc `allResolved: true` | Chỉ xóa phản hồi đã giải quyết; `{ deletedCount, deletedIds }`. |
| GET | `/api/admin/users` | Admin | Không | Danh sách tài khoản để quản trị. |
| POST | `/api/admin/users` | Admin | JSON tên, email, mật khẩu | Tạo tài khoản giáo viên (201); lỗi xác thực hoặc email trùng. |
| PATCH | `/api/admin/users` | Admin | JSON `id`; tùy chọn `role`, `isActive`, `password` | Cập nhật vai trò/trạng thái/mật khẩu; không cho tự khóa/hạ quyền/đặt lại mật khẩu, cũng không thể vô hiệu hóa admin cuối cùng. Đổi mật khẩu hoặc khóa tài khoản sẽ xóa session của tài khoản đó. |
| GET | `/api/assignments` | Học sinh | Không | Danh sách bài tập đã xuất bản trong khóa học đã tham gia, kèm tình trạng nộp bài. |
| GET | `/api/assignments/[id]` | Học sinh đã đăng ký khóa học | Path `id`; tùy chọn query xem bài nộp gần nhất | Chi tiết bài tập và câu hỏi; nội dung đáp án phụ thuộc trạng thái bài làm/cấu hình hiển thị. |
| POST | `/api/assignments/[id]/start` | Học sinh đã đăng ký khóa học | Path `id` | Bắt đầu hoặc tiếp tục phiên làm bài. Lỗi nếu bài không khả dụng, không có câu hỏi hoặc phiên xung đột/hết hạn. |
| PATCH | `/api/assignments/[id]/start` | Học sinh đã đăng ký khóa học | Path `id`; JSON session, câu hỏi, đáp án và vị trí hiện tại | Lưu tiến trình phiên; lỗi 400/404/409 nếu dữ liệu hoặc phiên không hợp lệ. |
| POST | `/api/assignments/[id]/submissions` | Học sinh đã đăng ký khóa học | Path `id`; JSON session, câu hỏi và đáp án | Nộp bài (201), điểm/đáp án chấm tự động và trạng thái chờ chấm nếu có câu tự luận. |
| GET | `/api/attempts` | Không bắt buộc đăng nhập | Không | Tối đa 30 lượt làm gần đây của tài khoản hiện tại; không có session thì trả danh sách rỗng. |
| POST | `/api/attempts` | Không bắt buộc đăng nhập | JSON câu trả lời, chế độ, chủ đề hoặc phiên thi và thời lượng | Kết quả chấm; lượt luyện tập/thi được lưu theo điều kiện đăng nhập và phiên hợp lệ. Dữ liệu sai trả 400. |
| GET | `/api/attempts/[id]` | Không bắt buộc đăng nhập | Path `id` | Chi tiết lượt làm thuộc tài khoản hiện tại; 404 nếu không tồn tại hoặc không thuộc quyền xem. |
| POST | `/api/auth/change-password` | Đã đăng nhập | JSON mật khẩu hiện tại, mật khẩu mới và xác nhận | `{ ok: true }`; lỗi nếu mật khẩu hiện tại hoặc chính sách mật khẩu không đạt. |
| POST | `/api/auth/firebase` | Không | JSON `idToken`, tùy chọn `next` | Xác minh Google ID token qua Firebase Identity Toolkit, tạo/cập nhật tài khoản và session cookie; 503 nếu thiếu cấu hình, 401 token/provider/email không hợp lệ, 403 tài khoản bị khóa. |
| POST | `/api/auth/forgot-password` | Không | JSON email | Thông báo chung để tránh tiết lộ tài khoản tồn tại; tạo và gửi liên kết đặt lại khi cấu hình email sẵn sàng. |
| POST | `/api/auth/login` | Không | JSON email, mật khẩu, tùy chọn `next` | Thông tin người dùng và đường dẫn điều hướng kèm session cookie; 401 thông tin sai, 403 tài khoản bị khóa. |
| POST | `/api/auth/logout` | Không | Không | Xóa session hiện tại nếu có và cookie; `{ ok: true }`. |
| POST | `/api/auth/register` | Không | JSON tên, email, mật khẩu, xác nhận và tùy chọn `next` | Tạo tài khoản học sinh (201) kèm session cookie; 400 dữ liệu sai, 409 email đã dùng. |
| POST | `/api/auth/reset-password` | Không | JSON token, mật khẩu mới và xác nhận | Đặt lại mật khẩu; 400 token hết hạn/không hợp lệ hoặc mật khẩu sai chính sách. |
| GET | `/api/auth/session` | Không | Cookie session (nếu có) | `{ user }`; `user` là `null` nếu chưa đăng nhập. |
| GET | `/api/bank` | Không | Query tìm kiếm/chủ đề/phân trang | Kết quả tra cứu ngân hàng câu hỏi theo bộ lọc. |
| POST | `/api/feedback` | Đã đăng nhập | Multipart `type`, `content`, tùy chọn ảnh PNG/JPEG/WebP tối đa 3 MB | Lưu phản hồi (201); kết quả nêu rõ Discord đã nhận thông báo hay chưa. Lỗi lưu DB trả 500. |
| GET | `/api/health` | Không | Không | Kiểm tra DB bằng truy vấn `select 1`; `{ ok: true }` hoặc 500 `{ ok: false }`. |
| GET | `/api/lessons` | Học sinh | Query tùy chọn `courseId` | Không có `courseId`: danh sách khóa học đã đăng ký và tóm tắt bài học; có ID: nội dung bài học/câu hỏi của khóa học. ID sai 400, chưa đăng ký 403. |
| POST | `/api/lessons/answer` | Học sinh đã đăng ký khóa học | JSON `lessonId`, `questionId`, `optionIndex` | Kết quả đúng/sai, chỉ số đáp án đúng và giải thích; 400 input sai, 404 câu hỏi không thuộc bài học hợp lệ. |
| POST | `/api/lessons/progress` | Học sinh đã đăng ký khóa học | JSON `lessonId`, `status` (`in_progress`/`completed`) | Upsert tiến độ, trả trạng thái và thời điểm hoàn tất; 400 input sai, 403 chưa đăng ký. |
| GET | `/api/mock-exams` | Không | Không | Danh sách đề thi thử và số liệu liên quan người dùng hiện tại (nếu có). |
| GET | `/api/mock-exams/sessions` | Đã đăng nhập | Không | Danh sách phiên thi thử đang tạm dừng của người dùng. |
| POST | `/api/mock-exams/sessions` | Đã đăng nhập | JSON token phiên, đáp án, cờ đánh dấu và vị trí hiện tại | Lưu tiến trình tạm dừng; lỗi 400 nếu phiên/dữ liệu không hợp lệ. |
| POST | `/api/mock-exams/sessions/[id]/resume` | Đã đăng nhập | Path `id` | Khôi phục phiên thi của người dùng; lỗi nếu phiên không hợp lệ, hết hạn hoặc không thuộc người dùng. |
| GET | `/api/notifications` | Đã đăng nhập | Không | Tối đa 20 thông báo đã lưu, nhắc ôn tập/ngày thi, số chưa đọc và số ngày đến kỳ thi. |
| PATCH | `/api/notifications` | Đã đăng nhập | JSON `id` hoặc mảng `ids` tối đa 20 | Đánh dấu đã đọc các thông báo thuộc người dùng; `{ ok: true }`. |
| GET | `/api/profile` | Đã đăng nhập | Không | Hồ sơ của người dùng hiện tại. |
| PATCH | `/api/profile` | Đã đăng nhập | JSON tên, trường, lớp, ngày thi | Cập nhật hồ sơ; ngày thi mới tạo thông báo trong cùng transaction. Dữ liệu sai trả 400. |
| GET | `/api/profile/avatar` | Đã đăng nhập | Không | Trả bytes ảnh JPEG/PNG/WebP riêng tư; 404 nếu chưa có ảnh hợp lệ. |
| POST | `/api/profile/avatar` | Đã đăng nhập | Multipart `avatar`, tối đa 1 MB | Lưu ảnh đã kiểm tra chữ ký file và trả URL; lỗi 400 nếu loại/size/bytes không hợp lệ. |
| GET | `/api/questions` | Không | Query chủ đề/môn học, giới hạn tối đa 60, mode, đề thi | Trả câu hỏi theo chế độ; có thể giới hạn theo `subjectId`; chế độ thi có thể tạo session và trả header `X-Ontin-Exam-Session` cho người đã đăng nhập. Lỗi nếu đề không tồn tại hoặc không đủ câu hỏi. |
| GET | `/api/teacher/courses` | Giáo viên (khóa của mình) hoặc admin (tất cả) | Không | Danh sách khóa học kèm bài học, bài tập, học sinh và số liệu nộp bài. |
| POST | `/api/teacher/courses` | Giáo viên/admin; thao tác theo khóa học phải đúng quyền sở hữu | JSON `kind`: `course`, `enrollment`, `lesson` hoặc `assignment` và dữ liệu tương ứng | Tạo nội dung/ghi danh học sinh (201); kiểm tra input, câu hỏi, bài tập và quyền khóa học. |
| PATCH | `/api/teacher/courses` | Giáo viên/admin; phải có quyền với khóa học | JSON `kind`, `id` và trường cập nhật tương ứng | Cập nhật khóa học/bài học/bài tập; không cho chuyển bài tập về nháp sau khi có bài nộp hoặc đổi câu hỏi sau khi học sinh bắt đầu. |
| DELETE | `/api/teacher/courses` | Giáo viên/admin; phải có quyền với khóa học | Query `kind` và `id` (course/enrollment/lesson/assignment) | Xóa đối tượng được chỉ định; `{ ok: true }`, 400 nếu ID/loại không hợp lệ, 404 nếu không tìm thấy hoặc không có quyền. |
| GET | `/api/teacher/question-bank` | Giáo viên hoặc admin | Query `ids` hoặc các bộ lọc `q`, `topicId`, `difficulty`, `status`, `selectedIds`, `page`, `pageSize` | Trả câu hỏi theo ID hoặc danh sách phân trang kèm tổng số trang và chủ đề. |
| GET | `/api/teacher/submissions` | Giáo viên (khóa của mình) hoặc admin (tất cả) | Không | Bài đã nộp kèm câu hỏi, đáp án đã chọn và kết quả chấm tự động. |
| PATCH | `/api/teacher/submissions` | Giáo viên sở hữu khóa học hoặc admin | JSON `id`, `score` (0–100), `feedback` (tối đa 2.000 ký tự) | Lưu điểm/nhận xét và tạo thông báo cho học sinh; 404 nếu bài nộp không thuộc phạm vi. |
| GET | `/api/topics` | Không | Không | Danh sách chủ đề và thông tin tổng hợp câu hỏi. |

Các endpoint có session dựa trên cookie `ontin_session`; role/ownership được kiểm tra trong handler. Các giới hạn và lỗi nêu trên là những nhánh chính thể hiện trực tiếp trong mã nguồn, không thay thế kiểm thử contract cho từng route. Không có route API nào thực hiện migration hoặc seed database.

## 9. Quy trình nghiệp vụ

### Đăng nhập Google và tạo session

```mermaid
sequenceDiagram
  actor U as Người dùng
  participant B as Browser
  participant F as Firebase
  participant A as API Next.js
  participant D as PostgreSQL
  U->>B: Chọn đăng nhập Google
  B->>F: signInWithPopup
  F-->>B: Firebase ID token
  B->>A: POST /api/auth/firebase
  A->>F: Identity Toolkit accounts:lookup
  F-->>A: Identity/email/provider status
  A->>D: Tìm hoặc tạo users; tạo session hash
  D-->>A: User/session
  A-->>B: Response và HttpOnly cookie
```

### Làm bài và lưu attempt

1. Client lấy câu hỏi/phiên thi từ API tương ứng.
2. Với luyện tập tài khoản, API chấm câu trả lời bằng dữ liệu câu hỏi phía server; giao diện không là nguồn đáng tin cậy cho đáp án chuẩn.
3. Lưu bài dùng transaction để ghi attempt, answer rows và cập nhật streak/thành tích ở luồng có tài khoản.
4. Thi thử kiểm tra phiên server, token, thời hạn, trạng thái và danh sách câu hỏi trước khi lưu kết quả.
5. Guest có thể giữ kết quả/tiến độ trong `sessionStorage`; đó không phải dữ liệu bền vững trên server.

### Bài học, bài tập và phân quyền

- Giáo viên quản lý nội dung qua API teacher; các handler kiểm tra role/quan hệ sở hữu phù hợp.
- Student bắt đầu bài tập và gửi submission; bài luận có luồng teacher chấm.
- Admin quản lý tài khoản và feedback qua API admin.
- Việc mô tả này phản ánh các route/helper hiện có, không thay thế việc kiểm thử thực tế từng nhánh.

## 10. Cấu hình môi trường

| Biến | Bắt buộc? | Phạm vi | Tác dụng / vị trí |
| --- | --- | --- | --- |
| `DATABASE_URL` | Bắt buộc để chạy app/Drizzle | Server secret | PostgreSQL URL; bắt buộc ở [`src/db/index.ts`](../src/db/index.ts) và [`drizzle.config.ts`](../drizzle.config.ts). |
| `NEXT_PUBLIC_FIREBASE_API_KEY` | Cần cho đăng nhập Google | Web config; API server cũng dùng | Firebase Web app và Identity Toolkit lookup; [`src/lib/firebase-client.ts`](../src/lib/firebase-client.ts), [`src/app/api/auth/firebase/route.ts`](../src/app/api/auth/firebase/route.ts). |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | Cần cho đăng nhập Google | Client | Cấu hình Firebase Web app. |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | Cần cho đăng nhập Google | Client | Cấu hình Firebase Web app. |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | Cần cho đăng nhập Google | Client | Cấu hình Firebase Web app. |
| `RESEND_API_KEY` | Chỉ bắt buộc khi bật reset email | Server secret | Bearer key gửi mail qua Resend. |
| `RESEND_FROM_EMAIL` | Chỉ bắt buộc khi bật reset email | Server | Sender đã được xác minh với Resend. |
| `APP_URL` | Chỉ bắt buộc khi bật reset email | Server | URL gốc tạo liên kết reset; cả ba biến Resend cần có để API hoạt động. |
| `DISCORD_FEEDBACK_WEBHOOK_URL` | Tùy chọn | Server secret | Gửi thông báo feedback; feedback vẫn được lưu DB khi thiếu webhook. |
| `NODE_ENV` | Do môi trường/framework quyết định | Runtime | Điều khiển `Secure` của cookie và pool global/non-production. |

Không ghi giá trị bí mật vào tài liệu. Các biến `NEXT_PUBLIC_*` được bundle/send tới client; không đặt private key/service-account credentials trong nhóm này. Mẫu hiện tại nằm ở [`.env.example`](../.env.example). Không xác minh được khác biệt giá trị giữa local, preview và production vì cấu hình triển khai là bên ngoài repository.

## 11. Migration và seed

- Drizzle đọc schema [`src/db/schema.ts`](../src/db/schema.ts), ghi migration trong [`drizzle`](../drizzle), cấu hình ở [`drizzle.config.ts`](../drizzle.config.ts).
- Journal hiện có 20 migration từ `0000_furry_naoko` đến `0019_secure_submission_events`; snapshot mới nhất được commit là `0018` và chưa chứa thay đổi policy chỉ có trong migration `0019`.
- Nhóm thay đổi tiêu biểu: bảng học/thi gốc (`0000`), user/session/reset token (`0001`), phiên thi thử (`0002`), vai trò và course/lesson/assignment/feedback (`0008`), enrollment (`0010`), câu hỏi bài tập và liên kết bài học (`0011`), tiến độ bài học (`0015`), subject/source key (`0017`), sự kiện bài nộp (`0018`) và RLS/policy tương ứng (`0019`).
- Migration `0009` tạo unique index `(assignment_id, user_id)`; `0011` drop và tạo lại index thường theo schema hiện tại. Đây là diễn tiến migration, không đổi lịch sử.
- `npm run db:generate` sinh migration; `npm run db:migrate` áp dụng các SQL migration theo `DATABASE_URL`.
- `npm run db:seed` nạp dữ liệu mẫu trong `src/db/seed.ts`; `npm run db:seed:subjects` nhập 190 câu từ `subject-question-bank-data.json` cùng 30 câu tiếng Anh chuyển thể trong `src/lib/english-written-question-bank.ts`, script kiểm tra tổng 220 câu trước khi ghi.
- `npm run db:seed:law-course -- <teacherId>` tạo khóa học Pháp Luật, một bài học đề cương và một bài tập 10 câu tự luận cho tài khoản giáo viên/quản trị viên đang hoạt động. Seed không tạo câu trắc nghiệm, không ghi danh học sinh và từ chối tạo trùng khóa học cho cùng chủ sở hữu.
- Các lệnh migrate/seed thao tác database đang được cấu hình. Chỉ chạy với DB local/test đã xác nhận; không chạy trên production trong nhiệm vụ này.

## 12. Triển khai và vận hành

- Bối cảnh dự án nêu Next.js chạy trên Vercel và production database là Supabase PostgreSQL.
- Không tìm thấy `vercel.json`, Firebase deployment config hoặc cấu hình environment theo từng Vercel environment trong repository. Domain, redirect URI, Firebase authorized domains, pooler URL và secret production phải được xác minh tại dịch vụ tương ứng.
- Local: cài npm dependencies, cấu hình `.env` từ `.env.example`, chuẩn bị PostgreSQL local/dev, chạy migration đã kiểm tra rồi `npm run dev`.
- Build: `npm run build`; chạy build local bằng `npm run start`.
- DB pool trong [`src/db/index.ts`](../src/db/index.ts) đặt `max: 1`, connection timeout 10 giây và idle timeout 10 giây; có thể ảnh hưởng throughput và cần đối chiếu giới hạn Supabase/Vercel trước khi đổi.
- Log lỗi hiện chủ yếu dùng `console.error` tại API route; chưa xác minh có dịch vụ observability tập trung.
- Không có thông tin production cụ thể hoặc credential trong tài liệu này.

## 13. Bảo mật và giới hạn đã xác minh

| Hạng mục | Trạng thái từ source |
| --- | --- |
| Password hashing | Có: `scrypt` với salt ngẫu nhiên; so sánh password bằng `timingSafeEqual`. |
| Session | Token ngẫu nhiên; DB lưu SHA-256 hash; cookie HttpOnly, SameSite Lax, Secure khi production, hết hạn 30 ngày. |
| Authentication | Tài khoản app tự quản lý trong bảng `users`; không phải Supabase Auth. |
| Authorization | Có kiểm tra role ở layout server và API; từng endpoint có hành vi riêng. |
| Firebase | API gọi Identity Toolkit bằng API key Web; yêu cầu Google provider và email xác minh. Chưa có bằng chứng về Firebase Admin SDK trong dependencies. |
| Input validation | Có kiểm tra theo route/helper; chưa có một schema validator dùng chung cho mọi API. |
| SQL/database | Query qua Drizzle và `pg`; schema có FK/check/index. Không có kiểm thử database thật trong bộ test hiện tại. |
| RLS | Các migration đã bật RLS/policy cho nhóm bảng được liệt kê ở mục 7; quyền database runtime chưa xác minh. |
| Webhook/email | Discord/Resend chỉ được gọi từ server; không đặt URL/token server trong `NEXT_PUBLIC_*`. |
| Vận hành secret | `.env*` bị ignore, ngoại trừ `.env.example`; không đọc hoặc đưa secret thật vào tài liệu. |

Đây không phải kết luận hệ thống an toàn tuyệt đối hay một security audit. Những điểm chưa kiểm tra production được ghi là chưa xác minh.

## 14. Kiểm thử và trạng thái chất lượng

Kết quả command và phạm vi chưa được kiểm thử được ghi tại [`docs/test-report.md`](./test-report.md). Lần xác minh gần nhất: 34/34 test pass; lint không lỗi nhưng có 3 warning; typecheck và build pass. Test không kết nối database production, không chạy migration/seed và mock external services.

## 15. Hạn chế và định hướng

### Đã xác minh

- Question bank và thi thử dùng Tin học, Tiếng Anh và Chính Trị. Pháp Luật là subject cho bài tập/khóa học, không có topic hay câu hỏi trắc nghiệm.
- Automated test mới bao phủ một tập helper và một số API route; không phải full API/E2E/database regression.
- Không có cấu hình deployment production đủ để xác minh domain, secret, Firebase Console hoặc database role.

### Cần đánh giá thêm

- So sánh schema/migration với database staging/production theo quy trình được duyệt; việc đối chiếu trong tài liệu chỉ dùng snapshot source.
- Bổ sung test cho API còn lại và tích hợp PostgreSQL trên database test riêng.
- Rà soát cấu hình Vercel/Supabase/Firebase tại dashboard mà không thay đổi project/cookie/redirect trong bước này.
- Đánh giá riêng 19 advisory được npm báo lúc cài test dependency; không tự chạy nâng cấp hàng loạt.

### Dự kiến

Khóa học Pháp Luật chỉ xuất hiện với học viên sau khi seed được áp dụng trên database đã chọn và giáo viên ghi danh thủ công. Chưa xác minh dữ liệu trên bất kỳ database production nào.

## 16. Quy tắc và căn cứ

- Tài liệu viết bằng tiếng Việt; tên kỹ thuật, endpoint, bảng và biến môi trường giữ nguyên như source.
- API contract lấy từ từng route handler; schema từ [`src/db/schema.ts`](../src/db/schema.ts) và các migration.
- Test result lấy từ command đã chạy, không suy diễn từ việc có file test.
- Đường dẫn repository được dẫn về source để tiện đối chiếu. Cấu hình ngoài repository, production data và hành vi chưa test được đánh dấu rõ là chưa xác minh.
