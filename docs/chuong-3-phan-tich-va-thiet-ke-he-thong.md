# Chương 3 — Phân tích và thiết kế hệ thống

> Bản dự thảo sơ đồ và mô tả nghiệp vụ được đối chiếu với mã nguồn, schema Drizzle và các migration hiện có trong repository. Tài liệu mô tả cấu trúc được khai báo trong source; chưa kết nối hoặc kiểm tra dữ liệu đang chạy ở production.

## 3.1. Phạm vi và căn cứ

- Vai trò được khai báo trong source: `student`, `teacher`, `admin`.
- `src/db/schema.ts` hiện khai báo **20 bảng**. Đối chiếu các migration có tổng cộng 20 lệnh `CREATE TABLE`; migration `0018` bổ sung `assignment_submission_events`, còn `0019` cấu hình RLS/policy cho bảng này.
- `docs/tskt.md` ghi 19 bảng theo snapshot `0017`; snapshot `0018` đã có bảng thứ 20 được thêm ở migration `0018`. Các ERD dưới đây theo schema và migration hiện tại.
- Mermaid chưa có loại sơ đồ Use Case UML chuyên biệt trong bộ cú pháp được dự án dùng. Các Use Case được biểu diễn bằng `flowchart` với actor, ranh giới hệ thống và quan hệ `include`; Activity, Sequence và ERD dùng cú pháp Mermaid tương ứng.
- Phần **E. Thiết kế giao diện** chưa đưa vào bản này; sẽ bổ sung chú thích vào ảnh giao diện thực tế sau khi nhận ảnh từ người dùng.

## 3.2. A — Phân tích Use Case

### 3.2.1. Use Case tổng quát

```mermaid
flowchart LR
  Admin[Admin]
  Teacher[Teacher]
  Student[Student]
  Guest[Khách truy cập]
  Google[Google / Firebase]

  subgraph StudyHub["Ranh giới hệ thống StudyHub"]
    UC_Auth((Đăng ký và đăng nhập))
    UC_Accounts((Quản lý tài khoản))
    UC_Courses((Quản lý khóa học và ghi danh))
    UC_Lessons((Quản lý và học bài))
    UC_Assignments((Tạo và giao bài tập))
    UC_Submit((Làm bài và nộp bài))
    UC_Grade((Chấm bài và công bố kết quả))
    UC_MockExam((Làm thi thử))
    UC_History((Xem kết quả và lịch sử))
    UC_Feedback((Gửi và xử lý phản hồi))
  end

  Admin --> UC_Accounts
  Admin --> UC_Courses
  Admin --> UC_Lessons
  Admin --> UC_Assignments
  Admin --> UC_Grade
  Admin --> UC_Feedback

  Guest --> UC_Auth
  Guest --> UC_MockExam
  Teacher --> UC_Courses
  Teacher --> UC_Lessons
  Teacher --> UC_Assignments
  Teacher --> UC_Grade

  Student --> UC_Auth
  Student --> UC_Courses
  Student --> UC_Lessons
  Student --> UC_Submit
  Student --> UC_MockExam
  Student --> UC_History
  Student --> UC_Feedback

  Google --> UC_Auth
```

**Lưu ý phân quyền:** Admin có thể sử dụng các API quản lý khóa học/bài nộp vốn cho Teacher và được bỏ qua kiểm tra quyền sở hữu khóa học trong các handler tương ứng. Đây là quyền thể hiện trong source, không suy ra từ tên vai trò.

### 3.2.2. Use Case quản lý tài khoản

```mermaid
flowchart LR
  Admin[Admin]
  Student[Student]
  Google[Google / Firebase]

  subgraph StudyHub["Use Case quản lý tài khoản"]
    Register((Tạo tài khoản Student))
    Login((Đăng nhập email và mật khẩu))
    GoogleLogin((Đăng nhập Google))
    Recover((Yêu cầu đặt lại mật khẩu))
    Reset((Đặt mật khẩu mới))
    ListAccounts((Xem danh sách tài khoản))
    CreateTeacher((Tạo tài khoản Teacher))
    UpdateAccount((Đổi role, trạng thái hoặc mật khẩu))
    Logout((Đăng xuất))
  end

  Student --> Register
  Student --> Login
  Student --> GoogleLogin
  Student --> Recover
  Student --> Reset
  Student --> Logout
  Google --> GoogleLogin
  Admin --> ListAccounts
  Admin --> CreateTeacher
  Admin --> UpdateAccount
```

### 3.2.3. Use Case quản lý khóa học và bài học

```mermaid
flowchart LR
  Admin[Admin]
  Teacher[Teacher]
  Student[Student]

  subgraph StudyHub["Use Case khóa học và bài học"]
    Course((Tạo, sửa hoặc xóa khóa học))
    Enroll((Ghi danh hoặc gỡ Student))
    Lesson((Tạo, sửa, xuất bản hoặc xóa bài học))
    AttachQuestions((Gắn câu hỏi ngân hàng vào bài học))
    Browse((Xem khóa học đã ghi danh))
    ReadLesson((Đọc bài học đã xuất bản))
    AnswerLesson((Trả lời câu hỏi trong bài học))
    Progress((Lưu tiến độ bài học))
  end

  Teacher --> Course
  Teacher --> Enroll
  Teacher --> Lesson
  Teacher --> AttachQuestions
  Admin --> Course
  Admin --> Enroll
  Admin --> Lesson
  Admin --> AttachQuestions
  Student --> Browse
  Student --> ReadLesson
  Student --> AnswerLesson
  Student --> Progress
```

### 3.2.4. Use Case giao bài tập và chấm bài

```mermaid
flowchart LR
  Admin[Admin]
  Teacher[Teacher]
  Student[Student]

  subgraph StudyHub["Use Case bài tập và chấm bài"]
    CreateAssignment((Tạo bài tập hoặc kỳ thi))
    SelectQuestions((Chọn câu hỏi ngân hàng))
    CustomQuestions((Tạo câu hỏi riêng))
    Publish((Xuất bản bài))
    BrowseAssignments((Xem bài được giao))
    Start((Bắt đầu làm bài))
    Save((Lưu câu trả lời và tiến trình))
    Submit((Nộp bài))
    AutoGrade((Tự động chấm câu hỏi hỗ trợ))
    Review((Xem danh sách bài nộp))
    ManualGrade((Chấm tự luận và nhận xét))
    PublishResults((Công bố kết quả kỳ thi))
  end

  Teacher --> CreateAssignment
  Teacher --> Publish
  Teacher --> Review
  Teacher --> ManualGrade
  Teacher --> PublishResults
  Admin --> CreateAssignment
  Admin --> Publish
  Admin --> Review
  Admin --> ManualGrade
  Admin --> PublishResults
  Student --> BrowseAssignments
  Student --> Start
  Student --> Save
  Student --> Submit
  Student --> AutoGrade

  CreateAssignment -.->|include| SelectQuestions
  CreateAssignment -.->|include| CustomQuestions
  Submit -.->|include| AutoGrade
  ManualGrade -.->|include| PublishResults
```

### 3.2.5. Use Case làm bài thi và xem kết quả

```mermaid
flowchart LR
  Student[Student]

  subgraph StudyHub["Use Case thi thử và kết quả"]
    ChooseExam((Chọn đề thi thử))
    GenerateQuestions((Nhận bộ câu hỏi ngẫu nhiên))
    TakeExam((Làm bài có giới hạn thời gian))
    PauseResume((Tạm dừng hoặc tiếp tục phiên thi))
    SubmitExam((Nộp bài thi))
    GradeExam((Chấm và lưu kết quả))
    ViewHistory((Xem lịch sử làm bài))
    ReviewAnswers((Xem câu trả lời và giải thích))
    ViewAssignmentExam((Xem điểm kỳ thi được giao))
  end

  Student --> ChooseExam
  Student --> TakeExam
  Student --> PauseResume
  Student --> SubmitExam
  Student --> ViewHistory
  Student --> ReviewAnswers
  Student --> ViewAssignmentExam
  ChooseExam --> GenerateQuestions
  TakeExam --> SubmitExam
  SubmitExam --> GradeExam
  GradeExam --> ViewHistory
```

### 3.2.6. Mô tả các Use Case quan trọng

#### UC-01 — Đăng ký, đăng nhập và tạo session

- **Tác nhân:** Khách truy cập hoặc Student.
- **Điều kiện trước:** Đăng ký cần email chưa tồn tại và mật khẩu đạt chính sách; đăng nhập cần tài khoản tồn tại, đang hoạt động.
- **Luồng chính:** Đăng ký kiểm tra dữ liệu, tạo tài khoản `student` mặc định và session; đăng nhập xác minh mật khẩu/tài khoản, cập nhật số lần đăng nhập và streak rồi tạo session. Cả hai luồng trả cookie `HttpOnly`.
- **Đặt lại mật khẩu:** Người dùng yêu cầu email reset → hệ thống tạo token ngẫu nhiên, chỉ lưu hash và gửi liên kết Resend có hạn một giờ → người dùng đặt mật khẩu mới → hệ thống đánh dấu token đã dùng, cập nhật hash mật khẩu và xóa session cũ.
- **Ngoại lệ:** Email đã đăng ký, dữ liệu/mật khẩu không hợp lệ, thông tin đăng nhập sai hoặc tài khoản bị khóa. Đăng nhập Google yêu cầu ID token hợp lệ, provider Google và email đã xác minh.
- **Kết quả:** Tài khoản được tạo hoặc người dùng có session ứng dụng; DB chỉ lưu hash token và thời hạn 30 ngày. Cookie `ontin_session` là `HttpOnly`, `SameSite=Lax`, và `Secure` trong production.

#### UC-02 — Admin quản lý tài khoản

- **Tác nhân:** Admin.
- **Điều kiện trước:** Đã đăng nhập bằng tài khoản Admin đang hoạt động.
- **Luồng chính:** Xem danh sách → tạo tài khoản Teacher hoặc cập nhật role/trạng thái/mật khẩu. Khi khóa tài khoản hoặc đổi mật khẩu, session hiện có của tài khoản đó bị xóa.
- **Ngoại lệ:** Người gọi không phải Admin; email trùng; dữ liệu không hợp lệ; không cho tự hạ quyền/khóa/đổi mật khẩu theo nhánh bị cấm; không cho khóa hoặc hạ quyền Admin hoạt động cuối cùng.
- **Kết quả:** Thông tin tài khoản được cập nhật hoặc API trả lỗi phù hợp; các session liên quan bị thu hồi khi cần.

#### UC-03 — Quản lý khóa học, ghi danh và bài học

- **Tác nhân:** Teacher hoặc Admin; Student ở phần học bài.
- **Điều kiện trước:** Teacher/Admin đã đăng nhập; Teacher chỉ thao tác khóa học mình sở hữu. Student phải là thành viên khóa học.
- **Luồng chính:** Tạo/sửa khóa học → ghi danh một Student đang hoạt động bằng email → tạo/sửa/xuất bản bài học, có thể gắn câu hỏi ngân hàng → Student xem bài đã xuất bản, trả lời câu hỏi và lưu trạng thái tiến độ.
- **Ngoại lệ:** Khóa học không thuộc Teacher; email không khớp Student đang hoạt động; đã ghi danh; bài học/câu hỏi/nội dung không hợp lệ; Student chưa được ghi danh hoặc bài chưa xuất bản.
- **Kết quả:** Khóa học/bài học/quan hệ ghi danh được lưu; tiến độ là `in_progress` hoặc `completed`. Câu hỏi tương tác trong bài học trả kết quả đúng/sai và giải thích, không tạo `attempt` theo endpoint này.

#### UC-04 — Tạo và xuất bản bài tập/kỳ thi

- **Tác nhân:** Teacher hoặc Admin.
- **Điều kiện trước:** Đã đăng nhập và có quyền trên khóa học.
- **Luồng chính:** Nhập tiêu đề, mô tả, hạn nộp/thời gian; chọn `practice` hoặc `exam`; chọn câu hỏi ngân hàng và/hoặc tạo câu hỏi riêng → hệ thống xác thực cấu hình → một transaction tạo `assignments` cùng các bản ghi `assignment_questions`.
- **Ngoại lệ:** Khóa học không tồn tại/không thuộc Teacher; câu hỏi không hợp lệ/không tồn tại; số lượng ngoài 1–100; loại câu hỏi hoặc cấu hình thời gian thi không hợp lệ. Kỳ thi cần thời điểm mở, thời lượng dương, chỉ hiện lời giải sau khi nộp, và hạn nộp (nếu có) sau thời điểm mở.
- **Kết quả:** Bài được lưu ở trạng thái xuất bản theo giá trị gửi lên; khi API không nhận `isPublished`, handler tạo bài ở trạng thái nháp. Các câu hỏi được lưu thành snapshot trong `assignment_questions`.

#### UC-05 — Student làm và nộp bài được giao

- **Tác nhân:** Student.
- **Điều kiện trước:** Đã đăng nhập, ghi danh khóa học; bài đã xuất bản. Với kỳ thi, bài phải đang trong cửa sổ thời gian và chưa công bố kết quả.
- **Luồng chính:** Xem bài → bắt đầu phiên (`assignment_submissions`) → lưu đáp án/vị trí hiện tại → nộp → server kiểm tra session, quyền ghi danh, bộ câu hỏi và thời hạn → chấm tự động phần hỗ trợ → cập nhật bài nộp.
- **Ngoại lệ:** Chưa ghi danh, bài chưa xuất bản/đã đóng/đã nộp, session không tồn tại/hết hạn, danh sách câu hỏi đổi hoặc câu trả lời sai định dạng. Phiên kỳ thi hết giờ có thể được tự động nộp từ các đáp án đã lưu.
- **Kết quả:** Bản ghi có thời điểm nộp và điểm nếu có thể chấm tự động. Bài có câu tự luận để `gradedAt` rỗng và tạo thông báo cho giáo viên; điểm kỳ thi chưa công bố được ẩn với Student.

#### UC-06 — Giáo viên chấm tự luận và công bố kết quả

- **Tác nhân:** Teacher sở hữu khóa học hoặc Admin.
- **Điều kiện trước:** Bài nộp đã được gửi; để công bố, bài phải là kỳ thi đã xuất bản.
- **Luồng chính:** Xem danh sách bài nộp → nhập điểm 0–100 và nhận xét tối đa 2.000 ký tự → lưu điểm/ngày chấm và thông báo cho Student. Khi công bố kỳ thi, hệ thống kiểm tra các phiên đang làm, tự nộp phiên đã hết giờ, kiểm tra mọi bài tự luận đã chấm rồi đặt `resultsPublishedAt` và thông báo cho các Student liên quan.
- **Ngoại lệ:** Không có quyền với khóa học/bài nộp; bài không phải kỳ thi; kỳ thi chưa xuất bản/đã công bố; còn Student đang làm hoặc còn bài tự luận chưa chấm.
- **Kết quả:** Điểm/nhận xét được lưu; kết quả kỳ thi trở nên hiển thị sau khi công bố thành công.

#### UC-07 — Thi thử và xem lịch sử

- **Tác nhân:** Student hoặc khách có thể làm thi thử; session lưu bền trên server gắn với tài khoản khi đã đăng nhập.
- **Điều kiện trước:** Đề thi tồn tại và ngân hàng có đủ câu hỏi; để xem lịch sử bền vững cần session tài khoản.
- **Luồng chính:** Chọn đề → API chọn câu hỏi ngẫu nhiên và không gửi đáp án đúng → với người đã đăng nhập, lưu session/token hash → làm bài, có thể lưu/tạm dừng/tiếp tục → nộp đúng bộ câu hỏi → server chấm và lưu `attempts`, `attempt_answers` → xem lịch sử/chi tiết.
- **Ngoại lệ:** Đề không tồn tại/không đủ câu hỏi; token phiên không hợp lệ, hết hạn, tạm dừng hoặc đã nộp; câu hỏi gửi lên không khớp session.
- **Kết quả:** Trả điểm và chi tiết. Guest nhận kết quả tính trong request nhưng không tạo lịch sử bền trong DB; dữ liệu guest được quản lý phía trình duyệt.

#### UC-08 — Gửi và xử lý phản hồi

- **Tác nhân:** Người dùng đã đăng nhập; Admin xử lý.
- **Điều kiện trước:** Nội dung 5–4.000 ký tự, loại phản hồi hợp lệ; ảnh tùy chọn PNG/JPEG/WebP tối đa 3 MB.
- **Luồng chính:** Lưu phản hồi trước vào DB → nếu có cấu hình webhook thì gửi thông báo Discord → Admin xem, chuyển trạng thái `pending`/`resolved`, và có thể xóa phản hồi đã giải quyết.
- **Ngoại lệ:** Dữ liệu/ảnh không hợp lệ, lỗi lưu DB, Admin không có quyền. Nếu Discord lỗi hoặc chưa cấu hình, phản hồi vẫn được lưu và API trả cảnh báo gửi thông báo thất bại.
- **Kết quả:** Feedback tồn tại trong DB độc lập với việc Discord nhận thông báo.

## 3.3. B — Sơ đồ kiến trúc tổng thể

```mermaid
flowchart LR
  Browser["Trình duyệt"]
  Next["Next.js App Router"]
  Pages["React pages / components"]
  Routes["API Route Handlers"]
  Auth["Auth và session helpers"]
  Domain["Helpers nghiệp vụ trong src/lib"]
  Drizzle["Drizzle ORM"]
  Pool["pg Pool"]
  PostgreSQL[("PostgreSQL")]

  FirebaseWeb["Firebase Web Auth"]
  IdentityToolkit["Firebase Identity Toolkit"]
  Resend["Resend REST API"]
  Discord["Discord webhook"]

  Browser -->|"HTTPS pages and /api"| Next
  Next --> Pages
  Next --> Routes
  Routes --> Auth
  Routes --> Domain
  Routes --> Drizzle
  Auth --> Drizzle
  Domain --> Drizzle
  Drizzle --> Pool
  Pool --> PostgreSQL

  Browser -->|"Google signInWithPopup"| FirebaseWeb
  FirebaseWeb -->|"ID token"| Browser
  Browser -->|"POST /api/auth/firebase"| Next
  Routes -->|"accounts:lookup xác minh ID token"| IdentityToolkit
  Routes -->|"Gửi email reset mật khẩu"| Resend
  Routes -->|"Gửi thông báo feedback nếu có cấu hình"| Discord
```

**Diễn giải theo source:**

1. Next.js App Router phục vụ pages/components và các Route Handler trong `src/app/api`.
2. Các handler xác thực session/role và thực thi logic; một phần quy tắc dùng chung nằm trong `src/lib`, còn một số handler truy vấn Drizzle trực tiếp. Sơ đồ không ngụ ý có một service layer độc lập áp dụng cho mọi API.
3. Drizzle sử dụng `pg` Pool kết nối PostgreSQL; ứng dụng không gọi Supabase Data API trực tiếp.
4. Firebase chỉ tham gia đăng nhập Google: trình duyệt lấy ID token; handler `/api/auth/firebase` xác minh qua Identity Toolkit, sau đó tài khoản và session StudyHub được lưu trong PostgreSQL.
5. Resend chỉ được gọi trong luồng gửi email đặt lại mật khẩu. Discord webhook chỉ nhận thông báo feedback sau khi feedback đã được lưu. Hai tích hợp này cần cấu hình môi trường; Discord thất bại không làm mất feedback.

## 3.4. C — ERD theo nhóm nghiệp vụ

> Các hình lặp lại `USERS`, `QUESTIONS`, `COURSES` hoặc `TOPICS` để mỗi ERD dễ đọc; tổng số bảng khác nhau của toàn bộ schema vẫn là 20. Các cạnh chỉ thể hiện foreign key khai báo trong `schema.ts`, không suy luận quan hệ từ tên cột JSON/text.

### 3.4.1. Tài khoản và xác thực

```mermaid
erDiagram
  USERS {
    int id PK
    string email UK
    string role
    boolean is_active
  }
  SESSIONS {
    int id PK
    int user_id FK
    string token_hash UK
    datetime expires_at
  }
  PASSWORD_RESET_TOKENS {
    int id PK
    int user_id FK
    string token_hash UK
    datetime expires_at
    datetime used_at
  }
  USER_ACHIEVEMENTS {
    int id PK
    int user_id FK
    string achievement_key
    datetime earned_at
  }

  USERS ||--o{ SESSIONS : has
  USERS ||--o{ PASSWORD_RESET_TOKENS : requests
  USERS ||--o{ USER_ACHIEVEMENTS : earns
```

### 3.4.2. Khóa học và nội dung học tập

```mermaid
erDiagram
  USERS {
    int id PK
    string role
  }
  COURSES {
    int id PK
    int teacher_id FK
    string title
  }
  COURSE_ENROLLMENTS {
    int id PK
    int course_id FK
    int user_id FK
    datetime enrolled_at
  }
  LESSONS {
    int id PK
    int course_id FK
    string title
    boolean is_published
    int sort_order
  }
  LESSON_PROGRESS {
    int id PK
    int user_id FK
    int lesson_id FK
    string status
    datetime completed_at
  }
  TOPICS {
    string id PK
    string subject_id
    string name
  }
  QUESTIONS {
    int id PK
    string topic_id FK
    string content
    json options
  }
  LESSON_QUESTIONS {
    int id PK
    int lesson_id FK
    int question_id FK
    int sort_order
  }

  USERS ||--o{ COURSES : teaches
  USERS ||--o{ COURSE_ENROLLMENTS : enrolls
  COURSES ||--o{ COURSE_ENROLLMENTS : has
  COURSES ||--o{ LESSONS : contains
  USERS ||--o{ LESSON_PROGRESS : tracks
  LESSONS ||--o{ LESSON_PROGRESS : has
  LESSONS ||--o{ LESSON_QUESTIONS : includes
  QUESTIONS ||--o{ LESSON_QUESTIONS : attached
  TOPICS ||--o{ QUESTIONS : groups
```

### 3.4.3. Câu hỏi, bài tập và bài nộp

```mermaid
erDiagram
  USERS {
    int id PK
    string role
  }
  COURSES {
    int id PK
    int teacher_id FK
    string title
  }
  ASSIGNMENTS {
    int id PK
    int course_id FK
    string assessment_type
    string title
    boolean is_published
    datetime results_published_at
  }
  QUESTIONS {
    int id PK
    string content
    string difficulty
  }
  ASSIGNMENT_QUESTIONS {
    int id PK
    int assignment_id FK
    int source_question_id FK
    string question_type
    json options
    json correct_answers
  }
  ASSIGNMENT_SUBMISSIONS {
    int id PK
    int assignment_id FK
    int user_id FK
    json selected_answers
    int score
    datetime submitted_at
    datetime graded_at
  }
  ASSIGNMENT_SUBMISSION_EVENTS {
    int id PK
    int submission_id FK
    string event_type
    datetime recorded_at
  }

  COURSES ||--o{ ASSIGNMENTS : assigns
  ASSIGNMENTS ||--o{ ASSIGNMENT_QUESTIONS : contains
  QUESTIONS o|--o{ ASSIGNMENT_QUESTIONS : source
  ASSIGNMENTS ||--o{ ASSIGNMENT_SUBMISSIONS : receives
  USERS ||--o{ ASSIGNMENT_SUBMISSIONS : submits
  ASSIGNMENT_SUBMISSIONS ||--o{ ASSIGNMENT_SUBMISSION_EVENTS : records
```

`source_question_id` trong `ASSIGNMENT_QUESTIONS` là nullable: câu hỏi có thể là bản sao từ ngân hàng hoặc câu hỏi tự tạo. `ASSIGNMENT_SUBMISSION_EVENTS` lưu sự kiện như chuyển tab, mất/nhận focus và vào/thoát fullscreen.

### 3.4.4. Thi thử, lượt làm và kết quả

```mermaid
erDiagram
  USERS {
    int id PK
  }
  TOPICS {
    string id PK
    string name
  }
  QUESTIONS {
    int id PK
    string topic_id FK
    string content
  }
  MOCK_EXAM_SESSIONS {
    int id PK
    int user_id FK
    string token_hash UK
    json question_ids
    json answers
    boolean is_paused
    datetime expires_at
    datetime submitted_at
  }
  ATTEMPTS {
    int id PK
    int user_id FK
    string topic_id FK
    string mode
    string exam_id
    int total_questions
    int correct_count
  }
  ATTEMPT_ANSWERS {
    int id PK
    int attempt_id FK
    int question_id FK
    int selected_index
    boolean is_correct
    boolean marked_for_review
  }

  USERS o|--o{ MOCK_EXAM_SESSIONS : owns
  USERS o|--o{ ATTEMPTS : owns
  TOPICS o|--o{ ATTEMPTS : categorizes
  TOPICS ||--o{ QUESTIONS : groups
  ATTEMPTS ||--o{ ATTEMPT_ANSWERS : contains
  QUESTIONS ||--o{ ATTEMPT_ANSWERS : answered
```

`MOCK_EXAM_SESSIONS.question_ids` là JSON, không phải foreign key tới `QUESTIONS`; `exam_id` là mã đề dạng text, không có bảng đề thi trong schema. `ATTEMPTS.user_id` và `topic_id` có thể null.

### 3.4.5. Thông báo và phản hồi

```mermaid
erDiagram
  USERS {
    int id PK
    string email
  }
  NOTIFICATIONS {
    int id PK
    int user_id FK
    string title
    datetime read_at
    datetime created_at
  }
  FEEDBACKS {
    string id PK
    int user_id FK
    string type
    string status
    string content
    datetime created_at
  }

  USERS ||--o{ NOTIFICATIONS : receives
  USERS o|--o{ FEEDBACKS : submits
```

`FEEDBACKS.user_id` nullable và dùng `ON DELETE SET NULL`; thông báo gắn với tài khoản và cascade khi user bị xóa.

## 3.5. D — Activity và Sequence

### 3.5.1. Đăng nhập email và tạo session

#### Activity

```mermaid
flowchart TD
  Start((Bắt đầu)) --> Input["Nhập email và mật khẩu"]
  Input --> Validate{"Dữ liệu hợp lệ?"}
  Validate -- "Không" --> Invalid["Trả lỗi 400"]
  Validate -- "Có" --> FindUser["Tìm tài khoản theo email"]
  FindUser --> Match{"Tài khoản và mật khẩu khớp?"}
  Match -- "Không" --> Unauthorized["Trả lỗi 401"]
  Match -- "Có" --> Active{"Tài khoản đang hoạt động?"}
  Active -- "Không" --> Blocked["Trả lỗi 403"]
  Active -- "Có" --> Update["Cập nhật loginCount, loginStreak và thành tích"]
  Update --> Create["Tạo token, lưu token hash và thời hạn session"]
  Create --> Cookie["Trả cookie HttpOnly"]
  Cookie --> End((Kết thúc))
  Invalid --> End
  Unauthorized --> End
  Blocked --> End
```

#### Sequence

```mermaid
sequenceDiagram
  actor U as Student
  participant B as Browser
  participant A as POST /api/auth/login
  participant L as Auth helpers
  participant D as PostgreSQL

  U->>B: Gửi email và mật khẩu
  B->>A: POST thông tin đăng nhập
  A->>D: SELECT users theo email
  D-->>A: Tài khoản và passwordHash
  A->>L: verifyPassword bằng scrypt
  alt Thông tin sai
    A-->>B: 401 thông tin đăng nhập không hợp lệ
  else Tài khoản bị khóa
    A-->>B: 403 tài khoản không hoạt động
  else Hợp lệ
    A->>D: Transaction cập nhật loginCount/streak/thành tích
    A->>L: Tạo token ngẫu nhiên và hash SHA-256
    L->>D: INSERT sessions với tokenHash và expiresAt
    D-->>L: Session đã lưu
    A-->>B: JSON user/next + cookie HttpOnly
    B-->>U: Điều hướng theo role và đường dẫn hợp lệ
  end
```

### 3.5.2. Teacher tạo bài tập

#### Activity

```mermaid
flowchart TD
  Start((Bắt đầu)) --> Auth["Xác thực Teacher/Admin"]
  Auth --> Allowed{"Đúng role?"}
  Allowed -- "Không" --> Forbidden["Trả 403"]
  Allowed -- "Có" --> Course["Xác minh khóa học và quyền sở hữu"]
  Course --> Owns{"Có quyền trên khóa học?"}
  Owns -- "Không" --> NotFound["Trả 404"]
  Owns -- "Có" --> Input["Nhận cấu hình và câu hỏi"]
  Input --> Check{"Cấu hình và 1–100 câu hỏi hợp lệ?"}
  Check -- "Không" --> Invalid["Trả 400"]
  Check -- "Có" --> Transaction["Transaction tạo assignment và assignment_questions"]
  Transaction --> Created["Trả bài vừa tạo"]
  Created --> End((Kết thúc))
  Forbidden --> End
  NotFound --> End
  Invalid --> End
```

#### Sequence

```mermaid
sequenceDiagram
  actor T as Teacher
  participant UI as Teacher Portal
  participant A as POST /api/teacher/courses
  participant Auth as getCurrentUser / ownsCourse
  participant D as PostgreSQL

  T->>UI: Nhập bài, loại assessment và câu hỏi
  UI->>A: POST kind=assignment
  A->>Auth: Xác minh session và role
  Auth->>D: Đọc session/user và course
  D-->>Auth: User và course
  alt Không có quyền hoặc không sở hữu course
    Auth-->>A: Không được phép
    A-->>UI: 403/404
  else Có quyền
    A->>A: Validate lịch, loại câu hỏi, số câu và cấu hình
    alt Dữ liệu sai
      A-->>UI: 400 kèm lỗi xác thực
    else Dữ liệu hợp lệ
      A->>D: Đọc câu hỏi ngân hàng được chọn
      D-->>A: Câu hỏi
      A->>D: Transaction INSERT assignments
      A->>D: INSERT assignment_questions (snapshot)
      D-->>A: Bài được tạo
      A-->>UI: 201 assignment
      UI-->>T: Hiển thị bài đã lưu
    end
  end
```

### 3.5.3. Student làm và nộp bài

#### Activity

```mermaid
flowchart TD
  Start((Bắt đầu)) --> View["Mở danh sách bài đã xuất bản"]
  View --> Access{"Đã ghi danh và bài còn truy cập được?"}
  Access -- "Không" --> Denied["Trả 403/404"]
  Access -- "Có" --> StartAttempt["POST bắt đầu phiên bài"]
  StartAttempt --> Started{"Bài mở, có câu hỏi và chưa nộp?"}
  Started -- "Không" --> Conflict["Trả 409"]
  Started -- "Có" --> Save["Lưu câu trả lời và vị trí hiện tại"]
  Save --> More{"Còn tiếp tục làm?"}
  More -- "Có" --> Save
  More -- "Không" --> Submit["POST nộp bài"]
  Submit --> Grade["Server kiểm tra và chấm tự động phần hỗ trợ"]
  Grade --> Essay{"Có câu tự luận?"}
  Essay -- "Có" --> WaitTeacher["Chờ Teacher chấm; tạo thông báo"]
  Essay -- "Không" --> AutoResult["Lưu điểm và thời điểm chấm"]
  WaitTeacher --> End((Kết thúc))
  AutoResult --> End
  Denied --> End
  Conflict --> End
```

#### Sequence

```mermaid
sequenceDiagram
  actor S as Student
  participant UI as Student Portal
  participant Start as Start API
  participant Submit as Submission API
  participant Auth as getCurrentUser
  participant D as PostgreSQL

  S->>UI: Chọn bài tập/kỳ thi
  UI->>Start: POST /api/assignments/[id]/start
  Start->>Auth: Xác minh Student
  Start->>D: Kiểm tra published, enrollment, lịch và câu hỏi
  alt Không đủ điều kiện
    Start-->>UI: 403/404/409
  else Đủ điều kiện
    Start->>D: INSERT assignment_submissions (startedAt)
    D-->>UI: Session bài làm
    loop Trong lúc làm
      UI->>Start: PATCH /api/assignments/[id]/start (sessionId, answers, currentIndex)
      Start->>D: Kiểm tra owner/session/câu hỏi rồi cập nhật tiến trình
      D-->>UI: Tiến trình đã lưu
    end
    S->>UI: Nộp bài
    UI->>Submit: POST /api/assignments/[id]/submissions
    Submit->>D: Transaction khóa session, xác thực câu trả lời
    Submit->>Submit: Chấm tự động phần có đáp án xác định
    alt Có câu tự luận
      Submit->>D: Lưu submittedAt, để gradedAt null, tạo notification Teacher
    else Không có câu cần chấm thủ công
      Submit->>D: Lưu điểm và gradedAt
    end
    D-->>Submit: Submission đã cập nhật
    Submit-->>UI: Kết quả hoặc trạng thái chờ chấm/công bố
  end
```

### 3.5.4. Teacher chấm tự luận và công bố kết quả kỳ thi

#### Activity

```mermaid
flowchart TD
  Start((Bắt đầu)) --> Load["Mở danh sách bài nộp"]
  Load --> Owner{"Teacher sở hữu course hoặc Admin?"}
  Owner -- "Không" --> Denied["Trả 403/404"]
  Owner -- "Có" --> Grade["Nhập điểm 0–100 và nhận xét"]
  Grade --> Valid{"Dữ liệu chấm hợp lệ?"}
  Valid -- "Không" --> Invalid["Trả 400"]
  Valid -- "Có" --> SaveGrade["Lưu score, feedback, gradedAt"]
  SaveGrade --> NotifyStudent["Thông báo Student"]
  NotifyStudent --> Publish{"Cần công bố kỳ thi?"}
  Publish -- "Không" --> End((Kết thúc))
  Publish -- "Có" --> CheckExam["Kiểm tra bài là kỳ thi đã xuất bản"]
  CheckExam --> Active{"Còn phiên thi chưa hết hạn?"}
  Active -- "Có" --> Wait["Từ chối công bố, chờ hoàn tất"]
  Active -- "Không" --> Ungraded{"Còn tự luận chưa chấm?"}
  Ungraded -- "Có" --> Wait
  Ungraded -- "Không" --> Release["Đặt resultsPublishedAt và thông báo Student"]
  Release --> End
  Wait --> End
  Denied --> End
  Invalid --> End
```

#### Sequence

```mermaid
sequenceDiagram
  actor T as Teacher
  participant UI as Teacher Portal
  participant Grade as /api/teacher/submissions
  participant Release as Publish-results API
  participant D as PostgreSQL

  T->>UI: Mở bài nộp cần chấm
  UI->>Grade: GET danh sách bài nộp
  Grade->>D: Đọc submissions, course owner và câu hỏi
  D-->>UI: Bài nộp và reviewQuestions
  T->>UI: Nhập điểm và nhận xét
  UI->>Grade: PATCH id, score, feedback
  Grade->>D: Kiểm tra role/owner và lưu gradedAt
  Grade->>D: INSERT notification cho Student
  D-->>UI: Điểm và nhận xét đã lưu

  opt Bài là kỳ thi và Teacher chọn công bố
    UI->>Release: POST /api/teacher/assignments/[id]/publish-results
    Release->>D: Transaction khóa assignment và submissions
    Release->>Release: Kiểm tra kỳ thi, published, phiên đang làm và bài chưa chấm
    alt Còn phiên đang làm hoặc bài chưa chấm
      Release-->>UI: 409, chưa thể công bố
    else Đủ điều kiện
      Release->>D: Auto-submit phiên hết giờ nếu có
      Release->>D: UPDATE resultsPublishedAt
      Release->>D: INSERT notifications cho Student
      D-->>UI: Thời điểm công bố và số người được báo
    end
  end
```

## 3.6. E — Thiết kế giao diện

Chưa dựng sơ đồ/ảnh giao diện ở bản này. Phần này sẽ bổ sung screenshot thực tế do người dùng cung cấp, kèm chú thích màn hình và chức năng; không thay thế ảnh bằng mockup khi giao diện sản phẩm đã có.

## 3.7. Nguồn đối chiếu trong repository

- Schema và quan hệ: `src/db/schema.ts`; migration SQL trong `drizzle/`, đặc biệt `0018_shallow_wolverine.sql` và `0019_secure_submission_events.sql`.
- Xác thực/session/phân quyền: `src/lib/auth.ts`, `src/lib/role-access.ts`, `src/app/api/auth/*`.
- Tài khoản: `src/app/api/admin/users/route.ts`.
- Khóa học, ghi danh, bài học và tạo bài: `src/app/api/teacher/courses/route.ts`, `src/app/api/lessons/*`.
- Làm bài được giao: `src/app/api/assignments/route.ts`, `src/app/api/assignments/[id]/route.ts`, `src/app/api/assignments/[id]/start/route.ts`, `src/app/api/assignments/[id]/submissions/route.ts`.
- Chấm bài/công bố: `src/app/api/teacher/submissions/route.ts`, `src/app/api/teacher/assignments/[id]/publish-results/route.ts`.
- Thi thử/lịch sử: `src/app/api/questions/route.ts`, `src/app/api/attempts/*`, `src/lib/queries.ts`.
- Tích hợp ngoài: `src/app/api/auth/firebase/route.ts`, `src/app/api/auth/forgot-password/route.ts`, `src/app/api/feedback/route.ts`.
