# BÁO CÁO KHOA LUẬN TỐT NGHIỆP

**Đề tài tạm thời:**

[CẦN XÁC NHẬN TÊN ĐỀ TÀI CHÍNH THỨC]

**Hệ thống: StudyHub - Học tập và khảo thí trực tuyến**

**Trường Cao đẳng VMU**

**Khoa Công nghệ thông tin - Lớp CNT65CĐ**

**Giảng viên hướng dẫn: Đoàn Thị Hồi**

---

# LỜI CẢM ƠN

Nhóm thực hiện xin trân trọng cảm ơn lãnh đạo Trường Cao đẳng VMU, Ban Chủ nhiệm Khoa Công nghệ thông tin và giảng viên hướng dẫn Đoàn Thị Hồi đã tạo điều kiện để nhóm tiếp cận kiến thức chuyên môn, thực hiện dự án khóa luận và hoàn thiện sản phẩm StudyHub. Tình hình thực tế của dự án được trình bày trung thực trong báo cáo: mã nguồn, tài liệu kỹ thuật, migration, kiểm thử tự động và ảnh giao diện là căn cứ chính; các luồng chưa có bằng chứng chạy thật được ghi rõ là chưa xác minh.

# DANH MỤC THÀNH VIÊN NHÓM

| STT | Họ và tên | Mã sinh viên | Công việc được phân công | Kết quả/sản phẩm phụ trách |
|---:|---|---|---|---|
| 1 | Phạm Văn Hải | 65490 | Trưởng nhóm; kiến trúc tổng thể, backend, cơ sở dữ liệu, xác thực, nghiệp vụ và tích hợp | Kiến trúc, API/backend, schema và tích hợp |
| 2 | Ngô Hải Anh | 65082 | Phân tích yêu cầu, khảo sát nghiệp vụ, đặc tả chức năng và mô tả quy trình | Tài liệu yêu cầu, đặc tả chức năng và quy trình |
| 3 | Ngô Quang Thành | 65093 | Xây dựng nội dung học tập, phân loại chủ đề, biên soạn và tổ chức câu hỏi | Cấu trúc nội dung, phân loại chủ đề và ngân hàng câu hỏi |
| 4 | Phan Anh Ngọc | 65090 | Thiết kế UI/UX, bố cục trang, thành phần giao diện và trải nghiệm người dùng | Thiết kế giao diện, bố cục và component |
| 5 | Nguyễn Tuấn Kiệt | 65087 | Kiểm thử chức năng/luồng sử dụng, ghi nhận lỗi và hỗ trợ hướng dẫn sử dụng | Ca kiểm thử, danh sách lỗi và hướng dẫn |

# CHƯƠNG 1. TỔNG QUAN

## 1.1. Tính cấp thiết của đề tài

Học tập trực tuyến làm thay đổi cách tổ chức tài liệu, câu hỏi, bài luyện tập, bài thi thử và theo dõi kết quả. Khi học liệu nằm rải rác hoặc chỉ được tổ chức theo từng tài liệu riêng, người học mất thời gian tìm nội dung, giáo viên khó theo dõi tiến độ và các kết quả làm bài có thể không được lưu theo một cấu trúc nhất quán. Những khó khăn này có ý nghĩa trong bối cảnh sinh viên cần ôn tập theo chủ đề, môn học và tiến độ cá nhân.

Mức độ hoàn thiện của một nền tảng không chỉ được đánh giá ở việc hiển thị bài học hoặc câu hỏi. Hệ thống cần phân quyền người dùng, ghi nhận dữ liệu theo vai trò, quản lý khóa học và ghi danh, tổ chức câu hỏi, lưu bài làm, hỗ trợ chấm điểm và kiểm soát việc công bố kết quả. Vì vậy, StudyHub được xây dựng với mục tiêu kết hợp ba lớp chính: giao diện tương tác của trình duyệt, xử lý nghiệp vụ ở phía máy chủ và lưu trữ quan hệ trong PostgreSQL.

Trong repository, StudyHub có nội dung liên quan đến Tin học, Tiếng Anh, Chính Trị và một khóa học Pháp Luật. Ba môn Tin học, Tiếng Anh và Chính Trị cung cấp chủ đề và ngân hàng câu hỏi trong luồng luyện tập/thi thử. Pháp Luật là khóa học theo bài học đề cương và bài tập tự luận theo seed, không có ngân hàng câu hỏi trắc nghiệm độc lập trong phạm vi hiện tại. Đây là cơ sở thực tế để mô tả phạm vi và giới hạn của đề tài, thay vì suy diễn rằng tất cả môn học đều có cùng cấu trúc dữ liệu.

Việc lựa chọn giao thức web, cơ sở dữ liệu quan hệ và kiểm tra phân quyền làm cho đề tài có tính thực tiễn: sinh viên có thể truy cập các chức năng phù hợp, giáo viên có thể quản lý tài nguyên trong phạm vi khóa học, còn quản trị viên có thể quản lý tài khoản và phản hồi. Song phạm vi khóa luận vẫn cần được giới hạn vì hiện chưa có cơ sở chứng minh luồng nghiệp vụ hoàn chỉnh trên PostgreSQL thật hoặc trình duyệt có tài khoản đã xác thực.

## 1.2. Mục tiêu của đề tài

Mục tiêu tổng quát của đề tài là xây dựng một nền tảng web giúp tổ chức học tập, luyện tập và khảo thí trực tuyến cho sinh viên, đồng thời cung cấp công cụ dành cho giáo viên và quản trị viên. Hệ thống hướng đến việc đưa tài khoản, môn học, chủ đề, câu hỏi, bài học, bài tập, bài làm, kết quả và thông báo vào cùng một không gian dữ liệu có quan hệ.

Các mục tiêu cụ thể bao gồm:

1. Cung cấp chức năng đăng ký, đăng nhập email/mật khẩu, đăng nhập Google và quản lý phiên đăng nhập.
2. Phân quyền truy cập theo ba vai trò `student`, `teacher` và `admin`.
3. Tổ chức chủ đề, câu hỏi, bài học, tiến độ học và lịch sử luyện tập.
4. Hỗ trợ thi thử có tính thời gian, lưu câu trả lời, nộp bài và xem kết quả theo phạm vi dữ liệu đã lưu.
5. Cho phép giáo viên tạo khóa học, ghi danh sinh viên, tạo bài học, giao bài tập và xử lý bài nộp.
6. Hỗ trợ chấm câu trắc nghiệm, trắc nghiệm nhiều đáp án, câu trả lời dạng text và quy trình chấm thủ công câu tự luận.
7. Cung cấp khu vực quản trị tài khoản và phản hồi.
8. Duy trì thông báo khi có thay đổi về bài nộp, chấm bài hoặc công bố kết quả.
9. Thực hiện kiểm thử tự động ở mức helper/unit và API route; ghi rõ giới hạn chưa chạy được đối với E2E và PostgreSQL thực.

## 1.3. Đối tượng và phạm vi nghiên cứu

Đối tượng nghiên cứu là quy trình học tập và khảo thí trực tuyến với ba nhóm người dùng. Sinh viên học bài, trả lời câu hỏi, làm bài thi thử, thực hiện bài tập được giao, xem tiến độ và kết quả. Giáo viên quản lý khóa học, bài học, câu hỏi gắn vào bài học, bài tập, bài nộp và công bố kết quả. Quản trị viên quản lý tài khoản, thay đổi vai trò/trạng thái và xử lý phản hồi.

Phạm vi chức năng đã có trong source bao gồm landing page, đăng ký/đăng nhập, hồ sơ, chủ đề, ngân hàng câu hỏi, luyện tập, thi thử, lịch sử, tiến độ, khóa học, bài học, bài tập, bài nộp, chấm bài, thông báo, thành tích, bảng xếp hạng, quản trị tài khoản và feedback. Một số chức năng được tích hợp qua dịch vụ ngoài như Firebase cho đăng nhập Google, Resend cho email đặt lại mật khẩu và Discord webhook cho thông báo phản hồi. Các tích hợp này phụ thuộc cấu hình môi trường.

Phạm vi công nghệ là ứng dụng web sử dụng Next.js App Router, React, TypeScript, Tailwind CSS, PostgreSQL, Drizzle ORM và Node.js. Firebase Web SDK được dùng cho luồng Google, không thay thế cơ sở dữ liệu hoặc cơ chế session của ứng dụng. Tiptap được dùng cho nội dung bài học; các thư viện hiệu ứng như GSAP, Framer Motion và Lenis hỗ trợ giao diện.

Các giới hạn cần nêu rõ: chưa có bằng chứng nghiệm thu luồng PostgreSQL/E2E đầy đủ, chưa xác nhận migration production, chưa đo hiệu năng thực, chưa chạy kiểm thử tải và chưa kiểm tra tất cả tài khoản cùng dữ liệu từ môi trường deployment. Vì vậy, báo cáo không khẳng định sản phẩm đã được chạy thành công trên production.

## 1.4. Phương pháp nghiên cứu

Nhóm áp dụng phương pháp nghiên cứu tài liệu để đọc yêu cầu nhà trường, README, tài liệu kỹ thuật, tài liệu migration và báo cáo kiểm thử. Phương pháp phân tích nghiệp vụ được dùng để xác định đối tượng, use case, luồng tạo bài, làm bài, nộp bài, chấm bài và công bố kết quả.

Phương pháp phân tích - thiết kế hệ thống được triển khai qua use case, activity diagram, sequence diagram, ERD và thiết kế giao diện. Phương pháp lập trình được sử dụng để đối chiếu thiết kế với mã Next.js, API route handler, schema Drizzle và helper trong thư mục `src/lib`.

Phương pháp kiểm thử được thực hiện bằng Vitest, lint, typecheck và build. Kết quả mới nhất ghi nhận 89 test qua 17 file, 0 test thất bại. Tuy nhiên, nhiều API test sử dụng mock cho auth, database hoặc Firebase. Do đó, kết quả helper/unit được phân biệt rõ với kết quả API và không được coi là bằng chứng E2E.

## 1.5. Ý nghĩa khoa học và thực tiễn

Về mặt khoa học, đề tài minh họa cách kết hợp kiến trúc ứng dụng web, mô hình dữ liệu quan hệ, xác thực session, phân quyền và tổ chức logic nghiệp vụ trong một hệ thống vừa có trang học, vừa có bài thi và bài nộp. Các sơ đồ use case, activity và sequence làm rõ cách người dùng tương tác với hệ thống. ERD thể hiện quan hệ giữa tài khoản, khóa học, bài học, câu hỏi, bài làm và sự kiện.

Về mặt thực tiễn, StudyHub cung cấp một điểm khởi đầu cho việc thống nhất tài liệu ôn tập, câu hỏi luyện tập, bài thi thử và kết quả theo vai trò. Giáo viên có thể tổ chức bài tập trong khóa học thay vì quản lý từng tài liệu rời rạc. Sinh viên có thể lưu tiến độ, làm bài theo thời hạn và xem kết quả khi được công bố. Tuy nhiên, mức độ ứng dụng thực tế còn phụ thuộc dữ liệu thật, kiểm thử tích hợp, vận hành production và hoàn thiện các luồng chưa được nghiệm thu.

## 1.6. Bố cục khóa luận

Báo cáo gồm năm chương. Chương 1 trình bày lý do, mục tiêu, phạm vi và phương pháp. Chương 2 trình bày LMS, kiến trúc, xác thực, cơ sở dữ liệu và công nghệ. Chương 3 phân tích use case, kiến trúc, dữ liệu, luồng xử lý và giao diện. Chương 4 trình bày môi trường, tổ chức mã nguồn, kết quả cài đặt, kiểm thử và hướng dẫn. Chương 5 tổng kết mức độ hoàn thành, hạn chế và hướng phát triển.

# CHƯƠNG 2. CƠ SỞ LÝ THUYẾT

## 2.1. Tổng quan về hệ thống học tập và khảo thí trực tuyến

Hệ thống quản lý học tập trực tuyến, thường gọi là LMS, hỗ trợ tổ chức khóa học, tài liệu, bài tập, giao tiếp và theo dõi tiến độ. Phạm vi LMS có thể rộng, bao gồm quản trị tổ chức, nhiều khóa học và vai trò phức tạp. StudyHub thu hẹp phạm vi theo mục tiêu của khóa luận, tập trung vào nội dung ôn tập, chủ đề, ngân hàng câu hỏi, bài học, bài tập và thi thử.

Ngân hàng câu hỏi là tập hợp câu hỏi có chủ đề, đáp án, lời giải và mức độ khó. Trong StudyHub, câu hỏi trắc nghiệm liên kết với chủ đề trong bảng `topics` và có thể gắn vào bài học hoặc bài tập. Với bài thi thử, câu hỏi được tạo thành phiên theo đề và được lưu trong `mock_exam_sessions`; với bài tập, câu hỏi được snapshot vào `assignment_questions` để nội dung bài làm có cấu trúc tương ứng.

Nền tảng khảo thí trực tuyến cần xử lý ít nhất ba vấn đề: xác định người dùng và quyền truy cập, kiểm soát thời gian, lưu trạng thái bài làm và tính điểm. Xác định người dùng và quyền truy cập nằm trong session và role. Kiểm soát thời gian được hỗ trợ bởi các helper tính deadline và thời điểm mở/đóng. Lưu trạng thái nằm trong `assignment_submissions` hoặc `mock_exam_sessions`. Tính điểm được thực hiện bằng helper ở server cho các loại câu hỏi hỗ trợ tự động chấm; câu tự luận không được tự động đặt thành điểm cuối.

## 2.2. Các mô hình và kiến thức kỹ thuật liên quan

### 2.2.1. Mô hình Client - Server

Mô hình Client - Server chia trách nhiệm giữa trình duyệt và máy chủ. Trình duyệt hiển thị giao diện React, đọc trạng thái session hoặc gọi API. Máy chủ Next.js xử lý route, xác thực người dùng, truy vấn dữ liệu và trả response. Mô hình này phù hợp vì nghiệp vụ không nên chỉ chạy ở trình duyệt; thao tác chấm điểm, công bố kết quả và kiểm tra quyền phải có xác minh phía server.

StudyHub không tách frontend và backend thành hai repository. Trang App Router và API route handler nằm trong cùng dự án Next.js. Đây là kiến trúc monolith hợp lý cho quy mô khóa luận; API route được tổ chức theo nhóm auth, assignments, teacher, admin và mock exams.

### 2.2.2. REST API và request/response

Các route Next.js sử dụng phương thức HTTP như GET, POST, PATCH và DELETE. Route đọc session bằng cookie, kiểm tra dữ liệu đầu vào và trả JSON hoặc mã trạng thái HTTP. Vì trách nhiệm khác nhau theo route, báo cáo không coi ứng dụng có một middleware phân quyền chung cho toàn bộ API. Các route auth, giáo viên và quản trị tự kiểm tra session/role.

Một API phải xử lý cả trường hợp thành công và lỗi. StudyHub kiểm tra dữ liệu không hợp lệ, người dùng không tồn tại, tài khoản không hoạt động, chưa ghi danh hoặc không có quyền đối với tài nguyên. Tuy nhiên, mức độ kiểm thử lỗi vẫn phụ thuộc từng route; test API hiện chủ yếu dùng mock.

### 2.2.3. Cơ sở dữ liệu quan hệ

Cơ sở dữ liệu quan hệ biểu diễn thực thể bằng bảng và quan hệ bằng khóa chính, khóa ngoại. PostgreSQL là cơ sở dữ liệu quan hệ được dự án khai báo. Drizzle ORM ánh xạ bảng thành schema TypeScript và sinh truy vấn/migration.

Schema hiện có 20 bảng. Các nhóm bảng bao gồm tài khoản và session, khóa học/bài học, bài tập/bài nộp, câu hỏi/lượt làm bài và thông báo/feedback/thành tích. Quan hệ quan trọng gồm `courses.teacherId -> users.id`, `course_enrollments.courseId/userId -> courses/users`, `lessons.courseId -> courses.id`, `assignment_submissions.assignmentId/userId -> assignments/users`, và `assignment_submission_events.submissionId -> assignment_submissions.id`.

### 2.2.4. Xác thực và phân quyền

Xác thực xác nhận danh tính người dùng. Trong StudyHub, tài khoản email/mật khẩu lưu trong PostgreSQL; mật khẩu được băm bằng scrypt; session ngẫu nhiên được lưu dưới dạng hash SHA-256. Cookie `ontin_session` chứa token ngẫu nhiên và có `HttpOnly`, `SameSite=Lax`, `Secure` khi chạy production. Phân quyền kiểm tra role và quyền sở hữu tài nguyên. Firebase chỉ tham gia bước đăng nhập Google và xác minh ID token; session ứng dụng vẫn được tạo và lưu trong PostgreSQL.

Vai trò `student` là mặc định khi tạo tài khoản. `teacher` quản lý tài nguyên được giao. `admin` được phép truy cập route quản trị và, theo source, có thể được bỏ qua các kiểm tra sở hữu riêng trong một số API. Quyền này phải được mô tả theo kiểm tra thực tế trong route thay vì suy đoán.

## 2.3. Phân tích sản phẩm tương tự

Moodle được lựa chọn làm sản phẩm tham khảo vì là LMS hỗ trợ tổ chức khóa học, tài liệu, bài tập, bài kiểm tra và theo dõi kết quả. Tương đồng với StudyHub nằm ở mục tiêu hỗ trợ dạy-học trực tuyến, tổ chức khóa học và đánh giá học tập.

Moodle theo thông tin trong tài liệu dự án là sản phẩm LMS tổng quát với nhiều khả năng quản trị và tổ chức nội dung. StudyHub không nhằm tái tạo Moodle ở quy mô toàn diện. Hệ thống tập trung vào nhu cầu cụ thể của nhóm, gồm chủ đề và ngân hàng câu hỏi, luyện tập theo môn, thi thử có thời gian, bài tập của khóa học và giao diện theo vai trò. Ngoài ra, StudyHub có đặc thù về nội dung: Tin học và Chính Trị có đề thi thử; Tiếng Anh có question bank theo chủ đề; Pháp Luật có bài học đề cương và bài tập tự luận trong seed.

Sự khác biệt nằm ở phạm vi và cách tổ chức: StudyHub ưu tiên luồng ôn tập, thi thử và bài nộp trong một dự án Next.js, trong khi Moodle là nền tảng LMS có quy mô và mô-đun rộng hơn. Việc phân tích Moodle không nhằm khẳng định mọi so sánh chi tiết mà chỉ xác lập điểm tương đồng và lý do xây dựng một giải pháp phù hợp hơn với đề tài cụ thể.

## 2.4. Công nghệ sử dụng

### 2.4.1. Next.js và React

Next.js cung cấp App Router, server rendering và API route handler trong cùng dự án. React hỗ trợ giao diện theo component. Trong StudyHub, route trang và API được đặt dưới `src/app`; component giao diện được đặt trong `src/components`. Ưu điểm là tổ chức nhất quán cả phần trình bày và xử lý phía máy chủ. Hạn chế là cấu trúc Next.js mới phải tuân thủ quy tắc App Router, Server Component/Client Component và lifecycle của framework.

### 2.4.2. TypeScript

TypeScript bổ sung kiểu tĩnh cho JavaScript. Dự án dùng TypeScript để mô tả role, schema, request/response và dữ liệu câu hỏi/bài làm. Ưu điểm là phát hiện một phần lỗi kiểu ở giai đoạn biên dịch và cải thiện khả năng bảo trì. Hạn chế là chỉ giới hạn ở kiểu tĩnh; dữ liệu runtime từ request vẫn cần validate ở server.

### 2.4.3. Tailwind CSS

Tailwind CSS 4.1.17 được khai báo cùng CSS tùy chỉnh. Tailwind cho phép sử dụng utility để định kiểu component, trong khi CSS tùy chỉnh bổ sung bố cục và hiệu ứng đặc thù. Ưu điểm là phát triển nhanh và nhất quán. Hạn chế là JSX có thể chứa nhiều lớp tiện ích, đồng thời giao diện cần kiểm tra trên nhiều kích thước màn hình.

### 2.4.4. PostgreSQL và Drizzle ORM

PostgreSQL lưu dữ liệu quan hệ với khóa chính, khóa ngoại, unique constraint và check constraint. Drizzle ORM khai báo schema bằng TypeScript và tạo truy vấn gần SQL. Ưu điểm là phù hợp với quan hệ giữa tài khoản, khóa học, câu hỏi, bài làm và kết quả. Hạn chế là cần quản lý migration cẩn thận, đặc biệt trong môi trường production.

### 2.4.5. Node.js

Node.js cung cấp runtime phía máy chủ cho Next.js, API, xử lý mật khẩu, tạo session và kết nối PostgreSQL. Phiên bản thực tế trong lần kiểm thử là Node.js v24.12.0; package không khai báo trường `engines` nên không dùng nó làm cam kết production.

### 2.4.6. Firebase Web SDK

Firebase Web SDK thực hiện popup đăng nhập Google ở trình duyệt. API `/api/auth/firebase` nhận ID token, gọi Identity Toolkit để xác minh thông tin tài khoản Google, sau đó tạo hoặc tìm user cục bộ trong PostgreSQL và tạo session. Cách này có ưu điểm giảm việc tự xây OAuth nhưng yêu cầu cấu hình Firebase đúng và có giới hạn bằng chứng khi chưa có tài khoản Google thật để chạy toàn luồng.

### 2.4.7. Tiptap, hiệu ứng và icon

Tiptap dùng cho nội dung bài học. GSAP, Framer Motion và Lenis hỗ trợ chuyển động. Lucide React cung cấp icon. Các thư viện này cải thiện khả năng soạn thảo và trải nghiệm giao diện, nhưng không thay thế validation dữ liệu hoặc bảo mật phía server.

### 2.4.8. Vitest

Vitest được dùng cho unit test và API route test trong môi trường Node. Ưu điểm là test helper/route nhanh và có thể mock hệ thống bên ngoài. Hạn chế là test mock không chứng minh toàn bộ luồng PostgreSQL, auth thật hoặc UI E2E.

# CHƯƠNG 3. PHÂN TÍCH VÀ THIẾT KẾ HỆ THỐNG

## 3.1. Phân tích yêu cầu

### 3.1.1. Đối tượng sử dụng

Bốn nhóm đối tượng cần mô tả là khách truy cập, sinh viên, giáo viên và quản trị viên. Khách có thể truy cập trang công khai, đăng ký, đăng nhập và một số luồng thi thử mà source hỗ trợ. Sinh viên truy cập tài khoản của mình để học, luyện tập, làm bài và xem kết quả. Giáo viên quản lý khóa học, ghi danh, bài học, bài tập và bài nộp trong phạm vi quyền sở hữu hoặc quyền được route cho phép. Quản trị viên quản lý tài khoản và xử lý phản hồi.

### 3.1.2. Yêu cầu chức năng

Yêu cầu chức năng được tổ chức theo các nhóm sau:

1. Tài khoản: đăng ký, đăng nhập, đăng xuất, đổi mật khẩu, đặt lại mật khẩu, đăng nhập Google và phiên đăng nhập.
2. Phân quyền: kiểm tra vai trò, giới hạn route giao diện và kiểm tra quyền trong API.
3. Nội dung: đọc chủ đề, câu hỏi, bài học, khóa học và tiến độ.
4. Luyện tập: chọn câu hỏi, trả lời, xem đúng/sai và xem giải thích.
5. Thi thử: tạo phiên, lưu câu trả lời, đánh dấu xem lại, kiểm tra thời gian và nộp bài.
6. Bài tập: tạo bài, thêm câu hỏi ngân hàng hoặc câu hỏi riêng, bắt đầu và nộp bài làm.
7. Chấm bài: chấm tự động phần trắc nghiệm, chờ chấm thủ công phần tự luận và công bố kết quả kỳ thi.
8. Quản trị: quản lý user, role, trạng thái tài khoản và feedback.
9. Thông báo: tạo hoặc đọc thông báo liên quan đến bài nộp và kết quả.

### 3.1.3. Yêu cầu phi chức năng

Yêu cầu bảo mật gồm cookie session `HttpOnly`, token được băm, kiểm tra tài khoản hoạt động, kiểm tra quyền theo role và ẩn dữ liệu nhạy cảm. Yêu cầu tính toàn vẹn gồm khóa ngoại, unique constraint, index, check constraint và transaction cho việc tạo bài. Yêu cầu khả dụng gồm xử lý request sai định dạng, người chưa đăng nhập và tài nguyên không thuộc quyền truy cập. Yêu cầu khả năng bảo trì gồm chia module API, schema, helper và component theo trách nhiệm.

Yêu cầu hiệu năng và khả năng mở rộng chưa được xác minh bằng đo lường thực. Không báo cáo số lượng người dùng đồng thời hay thời gian phản hồi vì repository không có bằng chứng. Yêu cầu tương thích trình duyệt được thể hiện qua giao diện Next.js và React nhưng chưa có ma trận kiểm thử trình duyệt đầy đủ.

### 3.1.4. Giới hạn phạm vi

Repository chưa cung cấp bằng chứng E2E cho toàn bộ luồng. Cấu hình production chưa được xác minh. Migration `0018_shallow_wolverine.sql` chưa được áp dụng trong môi trường kiểm thử. Pháp Luật không có ngân hàng câu hỏi trắc nghiệm độc lập. Các tích hợp Firebase, Resend và Discord còn phụ thuộc cấu hình và chưa được nghiệm thu qua tài khoản/dịch vụ thật trong lần test mới nhất.

## 3.2. Thiết kế kiến trúc

### 3.2.1. Kiến trúc tổng thể

Kiến trúc StudyHub là ứng dụng web Next.js kết hợp trình duyệt, Server Component/Client Component, API route handler, helper nghiệp vụ, Drizzle ORM và PostgreSQL. Trình duyệt gửi request trang hoặc request API. Next.js trả giao diện React và xử lý route handler. Handler kiểm tra session/role, xác thực payload và truy vấn dữ liệu qua tầng logic hoặc Drizzle. PostgreSQL lưu account, session, khóa học, câu hỏi, bài làm và thông báo.

Firebase tham gia luồng đăng nhập Google ở phía trình duyệt và qua API xác minh token; Resend và Discord là tích hợp tùy chọn. Trong sơ đồ, các thành phần ngoài chỉ được nối vào luồng tương ứng; không mô tả Firebase là hệ thống session chính của ứng dụng.

**Hình 3.1. Kiến trúc tổng thể StudyHub**

![Kiến trúc tổng thể](../../diagrams/rendered/studyhub-architecture.svg)

Hình 3.1 mô tả sự phân chia giữa trình duyệt, Next.js, helper/route, Drizzle và PostgreSQL. Sơ đồ cũng cho thấy Firebase, Resend và Discord là tích hợp ngoài. Lưu ý rằng cookie session và tài khoản ứng dụng vẫn thuộc PostgreSQL.

### 3.2.2. Vai trò của các tầng

Thư mục `src/app` chứa trang, layout và API route handler. `src/components` chứa component giao diện. `src/lib/auth.ts` tạo và đọc session, băm mật khẩu/token và tìm người dùng hiện tại. `src/lib/queries.ts` và các route cụ thể truy vấn dữ liệu bằng Drizzle. `src/db/schema.ts` khai báo schema. `drizzle/` chứa migration SQL.

Route layout ở `/teacher` và `/admin` kiểm tra session/role phía server. Tuy vậy, route layout không thay thế kiểm tra quyền tại API; route handler vẫn kiểm tra người gọi trước khi thực hiện thay đổi.

## 3.3. Thiết kế chức năng

### 3.3.1. Use Case tổng quát

Hình 3.2 thể hiện quan hệ tổng quát giữa guest, student, teacher, admin và các use case của hệ thống.

**Hình 3.2. Use Case tổng quát**

![Use Case tổng quát](../../diagrams/rendered/uc-01-overview.svg)

Use case phản ánh rằng guest có thể truy cập trang công khai và đăng nhập; student thực hiện học/luyện tập/thi/bài nộp và xem kết quả; teacher quản lý khóa học/bài học/bài tập/chấm bài; admin quản lý tài khoản và phản hồi.

**Hình 3.3. Use Case quản lý tài khoản**

![Use Case tài khoản](../../diagrams/rendered/uc-02-account-management.svg)

Sơ đồ quản lý tài khoản minh họa đăng ký, đăng nhập, Google login, reset mật khẩu, quản lý user và logout. Phân quyền Admin xuất hiện ở use case list/create/update tài khoản, không thay đổi vai trò của sinh viên mặc định.

**Hình 3.4. Use Case khóa học và bài học**

![Use Case khóa học](../../diagrams/rendered/uc-03-courses-lessons.svg)

Sơ đồ khóa học thể hiện teacher/admin tạo khóa học, ghi danh, tạo bài học và gắn câu hỏi; student xem khóa học đã ghi danh, đọc bài và lưu tiến độ.

**Hình 3.5. Use Case bài tập và thi thử**

![Use Case bài tập](../../diagrams/rendered/uc-04-assignments-mock-exams.svg)

Use case này bao quát tạo bài tập/kỳ thi, chọn câu hỏi, làm/nộp bài và xem kết quả. Chức năng công bố kết quả được tách khỏi việc chấm tự động vì bài tự luận có thể cần chấm thủ công.

**Hình 3.6. Use Case bài nộp và kết quả**

![Use Case bài nộp](../../diagrams/rendered/uc-05-submissions-results.svg)

Sơ đồ bài nộp thể hiện student nộp bài và xem điểm chỉ trong điều kiện phù hợp; teacher/admin xem bài nộp, chấm tự luận và công bố kết quả.

### 3.3.2. Xác thực và quản lý session

Token cookie được tạo ngẫu nhiên 32 byte bằng `randomBytes` và chuyển sang chuỗi base64url. Ứng dụng không lưu token thô trong database: bảng `sessions` lưu `token_hash` từ SHA-256. Cookie chứa token và có thời hạn 30 ngày. `getCurrentUser` tìm token hash, kiểm tra `expires_at`, join với `users` và kiểm tra `is_active`.

Đăng ký và đăng nhập sử dụng mật khẩu scrypt. Policy hiện yêu cầu độ dài 5–20 ký tự, có chữ hoa, số và ký tự đặc biệt. Đặt lại mật khẩu tạo token ngẫu nhiên, chỉ lưu hash token trong `password_reset_tokens`, gửi liên kết qua Resend và đánh dấu token đã dùng sau khi cập nhật. Khi thay đổi mật khẩu hoặc khóa tài khoản, các session liên quan có thể bị thu hồi theo handler.

**Hình 3.7. Sequence đăng nhập và kiểm tra session**

![Sequence đăng nhập](../../diagrams/rendered/sequence-01-login-session.svg)

Sequence thể hiện client gửi thông tin, server kiểm tra tài khoản và mật khẩu, tạo session, lưu hash và set cookie. Các bước tiếp theo của request trang/API đọc cookie và xác minh session.

### 3.3.3. Quản lý khóa học, ghi danh và bài học

Teacher tạo khóa học và là owner qua `courses.teacherId`. API ghi danh nhận email sinh viên, kiểm tra sinh viên tồn tại và đang hoạt động, sau đó tạo `course_enrollments`. Unique index `(course_id,user_id)` ngăn ghi danh trùng.

Teacher tạo bài học có tiêu đề, mô tả, content, thứ tự và trạng thái xuất bản. Câu hỏi có thể được gắn bằng bảng `lesson_questions`. Sinh viên chỉ xem bài đã xuất bản trong khóa học đã ghi danh. Endpoint trả lời bài học kiểm tra câu trả lời, ghi kết quả trước mắt và không tạo attempt theo luồng này.

**Hình 3.8. Activity học bài**

![Activity học bài](../../diagrams/rendered/activity-02-student-study-lesson.svg)

Activity mô tả luồng học: kiểm tra ghi danh, tải bài học, đọc nội dung, trả lời câu hỏi gắn bài và lưu tiến độ. Trạng thái tiến độ là `in_progress` hoặc `completed`.

**Hình 3.9. Sequence tạo bài tập**

![Sequence tạo bài tập](../../diagrams/rendered/sequence-02-teacher-create-assignment.svg)

Sequence tạo bài tập minh họa teacher gửi payload, server kiểm tra quyền khóa học, validate câu hỏi và thời gian, rồi transaction tạo `assignments` cùng `assignment_questions`.

### 3.3.4. Tạo bài tập và thi thử

Bài tập thuộc khóa học và có loại `practice` hoặc `exam`. Dữ liệu câu hỏi trong `assignment_questions` là snapshot; trường có câu hỏi gốc là `sourceQuestionId` có thể `set null` nếu câu hỏi trong ngân hàng bị xóa. Bài tập hỗ trợ nhiều loại câu hỏi, gồm trắc nghiệm một đáp án, nhiều đáp án, text và essay.

Với bài thi, payload kiểm tra thời điểm mở, duration dương, due sau opens và chế độ solution. Câu hỏi ngẫu nhiên hoặc câu hỏi ngân hàng được lưu trong bài nộp; câu trắc nghiệm có thể chấm server.

**Hình 3.10. Activity tạo bài tập của giáo viên**

![Activity tạo bài tập](../../diagrams/rendered/activity-01-teacher-create-assignment.svg)

Activity thể hiện bước kiểm tra quyền, chọn/nhập câu hỏi, validate cấu hình và lưu bản ghi. Lỗi ở bất kỳ nhánh nào dừng luồng và không tạo dữ liệu một phần ngoài transaction.

### 3.3.5. Làm bài và nộp bài

Student bắt đầu bài bằng endpoint start; server kiểm tra ghi danh, trạng thái xuất bản và thời gian mở/đóng. Bài nộp lưu `selectedAnswers`, `currentIndex`, `startedAt`, `submittedAt`, `score`, `feedback` và `gradedAt`. Trong bài thi, server có thể tự nộp khi hết deadline dựa trên câu trả lời đã lưu.

Lưu câu trả lời là thao tác riêng và có thể ghi sự kiện giám sát. Migration `0018` thêm `assignment_submission_events`; migration `0019` cấu hình RLS/policy. Kiểu event được khai báo trong source gồm ẩn/hiện tab và vào/thoát chế độ toàn màn hình.

**Hình 3.11. Activity làm bài và nộp**

![Activity nộp bài](../../diagrams/rendered/activity-03-student-submit-assignment.svg)

Activity giải thích quy trình bắt đầu, lưu đáp án, kiểm tra deadline và nộp. Luồng tự nộp và nộp thủ công phải hội tụ về cùng điểm kiểm tra dữ liệu phía server.

**Hình 3.12. Sequence làm bài, lưu và nộp**

![Sequence làm bài](../../diagrams/rendered/sequence-03-student-work-submit.svg)

Sequence thể hiện client gửi answers, route kiểm tra session, quyền ghi danh và deadline, sau đó ghi bài nộp hoặc chấm tự động.

### 3.3.6. Chấm bài và công bố kết quả

Helper chấm câu hỗ trợ tự động. Câu trắc nghiệm một đáp án so với `correctIndex`; câu nhiều đáp án so tập đáp án; câu text có thể so chuỗi theo quy tắc helper. Câu essay không tự tạo điểm cuối và để `gradedAt` rỗng. Giáo viên nhập điểm 0–100 và nhận xét tối đa 2.000 ký tự.

Với bài thi, kết quả không được công bố theo mặc định. Khi publish-results được gọi, server phải kiểm tra không còn submission đang làm, tự nộp phiên hết hạn và xác nhận mọi câu essay đã được chấm. Sau đó đặt `resultsPublishedAt` và tạo thông báo cho sinh viên liên quan.

**Hình 3.13. Activity chấm và công bố**

![Activity chấm công bố](../../diagrams/rendered/activity-04-teacher-grade-publish.svg)

Sơ đồ làm rõ hành vi rẽ nhánh theo loại câu hỏi. Câu trắc nghiệm có thể được chấm ngay; câu essay cần teacher chấm; công bố kết quả chỉ được thực hiện khi điều kiện của bài thi được thỏa.

**Hình 3.14. Sequence chấm bài và công bố**

![Sequence chấm công bố](../../diagrams/rendered/sequence-04-teacher-grade-publish.svg)

Sequence thể hiện server kiểm tra quyền sở hữu, lưu kết quả chấm và thông báo cho student. Với publish-results, route thực hiện kiểm tra cuối trước khi ghi `resultsPublishedAt`.

### 3.3.7. Thi thử độc lập

Thi thử khác bài tập theo hai điểm: đề thi thử không phụ thuộc khóa học/ghi danh và phiên thi được lưu trong `mock_exam_sessions`. Session thi lưu `questionIds`, `answers`, `markedForReview`, `expiresAt`, trạng thái paused và submitted.

Guest có thể làm thi thử theo luồng source, trong khi attempt gắn tài khoản có thể lưu lịch sử. Sau nộp, kết quả tính điểm trong attempt và attempt answers lưu câu đã chọn/câu đúng. Nếu người dùng đã đăng nhập, session/attempt có thể gắn `userId`.

**Hình 3.15. Activity sinh viên làm thi thử**

![Activity thi thử](../../diagrams/rendered/activity-05-student-answer-save-progress.svg)

Sơ đồ cho thấy tiến trình tải câu, lưu câu trả lời, đánh dấu xem lại, kiểm tra thời gian và nộp. Luồng refresh/resume cần database-backed session và chưa được test E2E trong báo cáo mới nhất.

**Hình 3.16. Sequence lưu câu trả lời thi thử**

![Sequence lưu câu trả lời](../../diagrams/rendered/sequence-06-student-save-answers.svg)

Sequence minh họa client gửi answer cùng token phiên; server kiểm tra session, cập nhật đáp án và trả trạng thái. Việc browser giữ câu trong storage không thay thế xác minh phía server.

## 3.4. Thiết kế dữ liệu

### 3.4.1. Tổng quan cơ sở dữ liệu

Schema hiện có 20 bảng. Các nhóm chính gồm:

- tài khoản và phiên: `users`, `sessions`, `password_reset_tokens`;
- thông báo và phản hồi: `notifications`, `user_achievements`, `feedbacks`;
- khóa học: `courses`, `course_enrollments`, `lessons`, `lesson_progress`, `lesson_questions`;
- bài tập: `assignments`, `assignment_questions`, `assignment_submissions`, `assignment_submission_events`;
- câu hỏi và lịch sử: `topics`, `questions`, `attempts`, `attempt_answers`;
- trạng thái thi thử: `mock_exam_sessions`.

**Hình 3.17. ERD tổng quan**

![ERD tổng quan](../../diagrams/rendered/erd-00-overview.svg)

ERD tổng quan cho thấy bốn cụm dữ liệu chính. Với kích thước in ấn, sơ đồ chi tiết được dùng thay cho một sơ đồ duy nhất quá lớn.

**Hình 3.18. ERD tài khoản và xác thực**

![ERD account auth](../../diagrams/rendered/erd-01-accounts-auth.svg)

Nhóm tài khoản bao gồm user, session, reset token và thông báo/thành tích/feedback liên quan. `sessions.tokenHash` unique làm tham chiếu phiên ở dạng hash.

**Hình 3.19. ERD khóa học và bài học**

![ERD khóa học](../../diagrams/rendered/erd-02-courses-learning-content.svg)

Khóa học liên kết teacher, enrollment và lessons. Lesson progress duy nhất theo `(userId, lessonId)`, lesson questions duy nhất theo `(lessonId, questionId)`.

**Hình 3.20. ERD bài tập và bài nộp**

![ERD bài tập](../../diagrams/rendered/erd-03-assignments-submissions.svg)

Assignment chứa câu hỏi snapshot, submission lưu câu trả lời/điểm và submission events lưu sự kiện giám sát. Quan hệ này cho phép truy vết bài làm theo submission thay vì dựa hoàn toàn vào browser.

**Hình 3.21. ERD thi thử và attempt**

![ERD thi thử](../../diagrams/rendered/erd-04-mock-exams-attempts.svg)

ERD thi thử cho thấy attempt tách với mock_exam_sessions: attempt lưu kết quả lịch sử, còn mock exam session lưu trạng thái phiên đang làm.

**Hình 3.22. ERD thông báo và feedback**

![ERD thông báo](../../diagrams/rendered/erd-05-notifications-feedback.svg)

Nhóm này lưu notification gắn user và feedback có user nullable. Khi user bị xóa, feedback giữ được và `userId` chuyển thành null; notification bị xóa cascade.

### 3.4.2. Thiết kế bảng tiêu biểu

| Nhóm | Bảng tiêu biểu | Khóa chính | Khóa ngoại/quan hệ | Ràng buộc đáng chú ý |
|---|---|---|---|---|
| Tài khoản | `users` | `id` | Không có FK ở bảng này | `email` unique; role text check 3 giá trị |
| Phiên | `sessions` | `id` | `user_id -> users.id` | Token hash unique; xóa cascade |
| Khóa học | `courses` | `id` | `teacher_id -> users.id` | Xóa cascade theo teacher |
| Ghi danh | `course_enrollments` | `id` | course và user | Unique `(course_id,user_id)` |
| Bài học | `lessons` | `id` | `course_id -> courses.id` | `isPublished`; index course/order |
| Bài tập | `assignments` | `id` | `course_id -> courses.id` | Assessment check; opens/due/duration |
| Câu hỏi bài tập | `assignment_questions` | `id` | assignment và source question nullable | JSON options/answers; sort order |
| Bài nộp | `assignment_submissions` | `id` | assignment và user | Index assignment/user |
| Sự kiện nộp | `assignment_submission_events` | `id` | submission | RLS/policy; recorded_at |
| Ngân hàng | `questions` | `id` | topic | Unique source_key |
| Lượt làm | `attempts` | `id` | user/topic nullable | Index theo user/mode/date |
| Phiên thi | `mock_exam_sessions` | `id` | user nullable | Token hash unique |

Trong schema, nhiều trường dùng text thay vì enum PostgreSQL. Ví dụ `role`, `assessment_type`, `status` được giới hạn bằng kiểu TypeScript và/hoặc check constraint. Đây là lựa chọn implementation, không được hiểu như PostgreSQL enum.

### 3.4.3. RLS và xác thực dữ liệu

Migration `0019_secure_submission_events.sql` bật RLS và tạo policy theo `service_role` cho nhiều bảng. Tuy nhiên, code ứng dụng không dùng Supabase Auth làm nguồn session; quyền truy cập thực tế được kiểm tra trong API và bằng session PostgreSQL. Việc có RLS không tự thay thế kiểm tra quyền ứng dụng.

## 3.5. Thiết kế giao diện

### 3.5.1. Định hướng giao diện

Giao diện StudyHub được thiết kế theo bố cục trang nền tối/sáng tùy component, dùng navigation rõ ràng theo vai trò và các thẻ hiển thị chức năng. Landing page giới thiệu hệ thống, giảng viên, thành viên và các môn học. Cổng sinh viên tập trung vào chủ đề, khóa học, bài thi, bài tập, lịch sử và tiến độ. Cổng giáo viên tập trung vào khóa học, bài học, bài tập, bài nộp và chấm bài. Cổng quản trị tập trung vào tài khoản và phản hồi.

### 3.5.2. Giao diện học sinh

**Hình 3.23. Trang tổng quan học sinh**

![Dashboard học sinh](../../test-evidence/student-dashboard.png)

Ảnh minh họa bố cục khu vực sinh viên, các nút truy cập chức năng và thông tin cá nhân/tổng quan. Hình chỉ chứng minh màn hình có xuất hiện; không phải bằng chứng rằng dữ liệu đã được kiểm thử trên PostgreSQL.

**Hình 3.24. Giao diện làm bài thi thử**

![Giao diện thi thử](../../test-evidence/Mock%20Test.png)

Hình minh họa vùng câu hỏi, bộ đếm thời gian và điều hướng câu trả lời. Nút/dữ liệu trên giao diện không chứng minh luồng nộp đã pass E2E.

**Hình 3.25. Giao diện bài tập**

![Giao diện bài tập](../../test-evidence/Practice-page.png)

Giao diện bài tập cho phép người học tiếp cận câu hỏi trong khóa học. Các kết quả tự động chấm trên ảnh chỉ mang tính minh họa màn hình nếu không có báo cáo test tương ứng.

**Hình 3.26. Giao diện kết quả**

![Giao diện kết quả](../../test-evidence/Result.png)

Trang kết quả phải hiển thị nội dung phù hợp trạng thái chấm và công bố. Báo cáo không ghi là E2E PASS khi chỉ có ảnh giao diện.

### 3.5.3. Giao diện giáo viên

**Hình 3.27. Trang tổng quan giáo viên**

![Dashboard giáo viên](../../test-evidence/Teacher-Dashboard.png)

Hình minh họa khu vực quản lý dành cho giáo viên. Chức năng thực tế có thể khác dữ liệu hiển thị giữa môi trường seed và production.

**Hình 3.28. Quản lý khóa học**

![Quản lý khóa học](../../test-evidence/Course%20Manager-Interface.png)

Giao diện cho phép tạo/duyệt thông tin tài nguyên theo luồng source. Không có bằng chứng CRUD thực trên PostgreSQL trong test report.

**Hình 3.29. Tạo bài tập**

![Tạo bài tập](../../test-evidence/Assignment-Teacher.png)

Màn hình minh họa form hoặc danh sách bài tập. Cấu hình được lưu server chỉ sau khi route validate payload và quyền khóa học.

**Hình 3.30. Quản lý bài nộp**

![Quản lý bài nộp](../../test-evidence/Submission%20Management.png)

Giao diện quản lý bài nộp cần dữ liệu submission thật để thể hiện toàn bộ trạng thái. Hình không thay thế test database.

### 3.5.4. Giao diện quản trị

**Hình 3.31. Trang quản trị**

![Dashboard quản trị](../../test-evidence/Admin-Dashboard.png)

Trang quản trị hiển thị khu vực tài khoản hoặc phản hồi. Chức năng thực tế của route API vẫn cần xác minh bằng session admin thật.

**Hình 3.32. Quản lý phản hồi**

![Quản lý phản hồi](../../test-evidence/feedback-user.png)

Giao diện minh họa việc xem và xử lý feedback. Việc route cập nhật trạng thái hoặc xóa phản hồi đã được giải quyết chưa được chạy E2E trong lần test mới nhất.

# CHƯƠNG 4. CÀI ĐẶT VÀ TRIỂN KHAI

## 4.1. Môi trường cài đặt

Phiên bản khai báo trong `package.json` gồm Next.js 16.5.0, React 19.2.6, TypeScript 5.9.3, Tailwind CSS 4.1.17, PostgreSQL driver `pg` 8.20.0, Drizzle ORM 0.45.2, Drizzle Kit 0.31.11 và Vitest 3.2.4. Package không khai báo `engines`; do đó Node.js không có ngưỡng runtime chính thức trong manifest.

Trong lần kiểm thử ghi trong `docs/test-report.md`, môi trường là Windows, Node.js v24.12.0 và npm 11.6.2. Đây là bằng chứng môi trường thực tế đã dùng để chạy lệnh kiểm tra, không phải bằng chứng cấu hình production.

Các biến môi trường có thể gồm `DATABASE_URL`, cấu hình Firebase public, `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `APP_URL` và `DISCORD_FEEDBACK_WEBHOOK_URL`. Không đưa giá trị credential vào báo cáo. Cấu hình Supabase/Vercel chỉ được mô tả ở mức tài liệu và không được khẳng định đã triển khai.

## 4.2. Tổ chức mã nguồn

| Thư mục | Vai trò |
|---|---|
| `src/app` | Trang App Router, layout, route API |
| `src/app/api` | Route auth, assignment, teacher, admin, mock exam |
| `src/components` | Component giao diện và portal vai trò |
| `src/db` | Kết nối DB, schema và seed |
| `src/lib` | Auth/session, role, query, grading và helper |
| `drizzle` | Migration và snapshot Drizzle |
| `public` | Tài nguyên tĩnh |
| `docs` | Tài liệu kỹ thuật, báo cáo, sơ đồ và bằng chứng |
| `tests` | Unit/API test |
| `scripts` | Utility render sơ đồ và database |

Tổ chức module cho phép component không truy cập trực tiếp `DATABASE_URL`, trong khi API/route server được phép truy vấn qua Drizzle. Việc chia theo vai trò và nghiệp vụ giúp kiểm tra từng phần, nhưng không thay thế kiểm tra end-to-end.

## 4.3. Cài đặt các chức năng chính

### 4.3.1. Đăng nhập và session

Login route đọc cookie và session qua helper. Đăng ký dùng scrypt để băm mật khẩu. Session được tạo bằng token 32 byte, lưu hash và set cookie 30 ngày. Layout và API check current user để giới hạn nội dung.

### 4.3.2. Phân quyền theo vai trò

Role được lấy từ `users.role` trong database. Route giao diện `/admin/*` và `/teacher/*` kiểm tra role. Route API kiểm tra lại role và quyền sở hữu khóa học/bài nộp. Trong source, admin có thể vượt kiểm tra sở hữu trong một số API theo implementation cụ thể; điều này không được suy rộng thành quyền admin chung.

### 4.3.3. Truy vấn bằng Drizzle

Route truy vấn bảng bằng Drizzle để điều kiện, join và transaction. Ví dụ tạo bài tập dùng transaction để tạo assignment trước hoặc cùng với assignment questions, tránh lưu assignment khi các câu hỏi chưa hợp lệ.

### 4.3.4. Xử lý câu trả lời

Helper kiểm tra câu trắc nghiệm một đáp án, nhiều đáp án, text và essay. Câu essay được đánh dấu manual grading thay vì tự tạo điểm. Luồng bài nộp lưu selected answers theo kiểu số, mảng số hoặc chuỗi tùy loại câu.

### 4.3.5. Thời gian làm bài

Assignment có `opensAt`, `dueAt`, `durationSec`. Mock exam session lưu `expiresAt`. Server sử dụng thời điểm server để kiểm tra mở/đóng và nộp hết hạn thay vì tin hoàn toàn vào đồng hồ browser. Tuy nhiên, luồng worker hoặc request-driven tự nộp chưa được test end-to-end trong báo cáo kiểm thử.

### 4.3.6. Lưu bài làm và công bố kết quả

Submission lưu answers, điểm, feedback, thời nộp và thời chấm. Kết quả kỳ thi chỉ công bố khi route xác nhận điều kiện. Đây là một phần quan trọng giúp tránh công bố sớm trong khi còn bài đang làm hoặc bài essay chưa chấm.

## 4.4. Kiểm thử

### 4.4.1. Môi trường kiểm thử

Báo cáo sử dụng kết quả trên Windows, Node.js v24.12.0 và npm 11.6.2. Các API test dùng mock auth, database và Firebase; không dùng credential thật. Test không truy cập remote database và không áp dụng migration. Giao diện được cung cấp bằng ảnh là minh họa, không phải bằng chứng E2E.

### 4.4.2. Phương pháp

Nhóm sử dụng unit test cho helper auth, grading, timing, lesson content và API response. API route test kiểm tra unauthenticated/role denial, dữ liệu sai và một số response xử lý. Lint, typecheck, build và git diff check được dùng để kiểm tra chất lượng mã. Bản báo cáo không dịch kết quả này thành PASS E2E.

### 4.4.3. Nhóm test case

| Mã | Chức năng | Kết quả mong đợi | Kết quả thực tế | Trạng thái |
|---|---|---|---|---|
| TC-AUTH-01 | Login và role | User hợp lệ lấy session; unauth/role sai bị từ chối | Helper pass; API mock từ chối role sai | PARTIAL |
| TC-ADMIN-01 | API tài khoản admin | Chỉ admin truy cập | Route mock unauthorized được kiểm tra | PARTIAL |
| TC-COURSE-01 | CRUD khóa học | Chỉ owner/admin thao tác | Chưa chạy database thật | NOT RUN |
| TC-LESSON-01 | Lesson content | Parser/sanitizer xử lý hợp lệ/sai | Unit/helper pass | PASS ở helper |
| TC-ASSIGN-01 | Tạo bài tập | Transaction lưu assignment và câu hỏi | Chưa chạy PostgreSQL thật | NOT RUN |
| TC-GRADE-01 | Chấm trắc nghiệm | Trả điểm đúng theo đáp án | Unit test pass | PASS ở helper |
| TC-GRADE-02 | Chấm essay | Không tự tạo điểm cuối | Helper pass | PASS ở helper |
| TC-EXAM-01 | Deadline thi | Nộp khi hết hạn theo helper | Timing helper pass | PARTIAL |
| TC-SUBMIT-01 | Nộp bài thủ công | Cập nhật submittedAt và score phù hợp | Chưa chạy E2E | NOT RUN |
| TC-PUBLISH-01 | Công bố kết quả | Chỉ công bố khi đủ điều kiện | Route mock kiểm tra authorization; workflow chưa chạy | PARTIAL |
| TC-EVENT-01 | Giám sát sự kiện | Reject dữ liệu sai, student không được publish | API mock pass | PARTIAL |
| TC-RESUME-01 | Refresh/resume | Giữ đúng câu trả lời và deadline | Chưa chạy trình duyệt/database thật | NOT RUN |

### 4.4.4. Kết quả command

| Command | Kết quả |
|---|---|
| `npm run test` | PASS: 89 test, 17/17 file, 0 failed |
| `npm run lint` | Exit 0: 0 error, 3 cảnh báo `@next/next/no-location-assign-relative-destination` |
| `npm run typecheck` | PASS: `tsc --noEmit`, exit 0 |
| `npm run build` | PASS: build Next.js production, exit 0 |
| `git diff --check` | PASS: không có whitespace error |

### 4.4.5. Các trường hợp chưa kiểm thử

- Đăng nhập thành công và redirect role bằng tài khoản thật.
- CRUD khóa học, bài học, bài tập trên database thật.
- Ghi danh sinh viên và truy cập bài chưa xuất bản/khóa học.
- Nộp bài, chấm essay và công bố kết quả xuyên suốt.
- Autosave/resume sau refresh với database thật.
- Tự nộp sau deadline do request hoặc worker thực.
- Submit twice, refresh, mất mạng, thay đổi answer sau submit.
- Thay đổi exam sau khi đã có attempt.
- Migration production và constraint thật.
- Firebase success, email Resend và Discord webhook.

## 4.5. Hướng dẫn cài đặt và sử dụng

### 4.5.1. Cài đặt local

1. Cài dependency bằng `npm ci` hoặc `npm install`.
2. Tạo file `.env.local` từ mẫu môi trường nếu repository có; điền cấu hình cần thiết nhưng không chia sẻ credential.
3. Chọn PostgreSQL local/dev và cấu hình `DATABASE_URL`.
4. Kiểm tra migration bằng lệnh Drizzle phù hợp trước khi chạy.
5. Chạy `npm run dev` và truy cập URL hiển thị trên terminal.
6. Chỉ chạy seed trên database local/dev đã xác nhận đích.

Các lệnh migration/seed không được dùng trên production nếu chưa có quy trình phê duyệt và backup.

### 4.5.2. Sử dụng theo vai trò

Sinh viên đăng ký/đăng nhập, truy cập chủ đề/bài học/luyện tập/thi thử, xem bài tập được giao và theo dõi lịch sử/kết quả. Giáo viên đăng nhập, chọn khóa học sở hữu, tạo lesson/assignment, ghi danh hoặc quản lý submission. Quản trị viên truy cập khu vực admin để quản lý tài khoản và phản hồi theo role.

Màn hình cụ thể có thể thay đổi nội dung theo seed hoặc production. Không sử dụng tài khoản thật trong tài liệu và không ghi credential vào hướng dẫn.

# CHƯƠNG 5. KẾT LUẬN VÀ HƯỚNG PHÁT TRIỂN

## 5.1. Kết luận

Đề tài StudyHub đã xây dựng một hệ thống web phục vụ học tập và khảo thí trực tuyến theo ba vai trò chính. Hệ thống có đăng ký/đăng nhập, session, phân quyền, chủ đề và câu hỏi, bài học, khóa học, bài tập, thi thử, bài nộp, chấm điểm, lịch sử, thông báo, quản trị tài khoản và phản hồi. Kiến trúc Next.js kết hợp PostgreSQL/Drizzle cho phép tổ chức dữ liệu quan hệ, trong khi Firebase chỉ được sử dụng cho luồng Google authentication.

Schema hiện có 20 bảng và được đối chiếu với migration. Báo cáo phân biệt rõ giữa source đã có, build/test đã pass và luồng chưa được nghiệm thu. Kết quả kiểm thử mới nhất ghi nhận 89 test thành công và các lệnh lint/typecheck/build đạt. Tuy nhiên, API test chủ yếu dùng mock, chưa chạy PostgreSQL/E2E thật và chưa xác nhận production.

Như vậy, mục tiêu xây dựng kiến trúc, giao diện, API và helper nghiệp vụ đã được thể hiện trong source. Mức độ hoàn thiện nghiệp vụ end-to-end chưa đạt trạng thái được xác nhận hoàn toàn. Kết luận này tránh tuyên bố các luồng chưa có bằng chứng đã hoạt động thành công.

## 5.2. Hạn chế

Hạn chế chính là thiếu kiểm thử E2E có PostgreSQL thật và tài khoản đăng nhập riêng cho từng role. Do đó, giao diện và helper pass không chứng minh toàn bộ luồng ghi danh, nộp bài, chấm bài và công bố kết quả. Migration `0018` và `0019` chưa được xác nhận đã áp dụng trong production. Cấu hình Vercel, Supabase, Firebase, Resend và Discord chưa được kiểm chứng đầy đủ.

Nội dung môn học chưa đồng đều: Tin học, Tiếng Anh và Chính Trị có nội dung luyện tập/thi thử theo seed; Pháp Luật có bài học và bài tập tự luận nhưng không có ngân hàng câu hỏi trắc nghiệm độc lập. Không có số liệu khảo sát người dùng, tải đồng thời, hiệu năng hoặc tỷ lệ thành công trên thực tế.

Một số UI có thể hiển thị thông tin giả hoặc seed tùy môi trường. Ảnh test evidence chỉ minh họa giao diện, không đủ để đánh giá đúng/sai dữ liệu hoặc kết quả kiểm thử. Các vấn đề bảo mật nâng cao, giám sát hệ thống và recovery sau sự cố cũng chưa được kiểm chứng chuyên sâu.

## 5.3. Hướng phát triển

1. Hoàn thiện môi trường staging với PostgreSQL local/cô lập, seed có chủ đích và tài khoản admin/teacher/student riêng.
2. Áp dụng migration và chạy ma trận E2E cho khóa học, ghi danh, bài học, bài tập, nộp bài, chấm bài và công bố.
3. Bổ sung test cho refresh, mất mạng, submit hai lần, hết hạn và thay đổi dữ liệu sau attempt.
4. Chuẩn hóa schema, migration và dữ liệu seed, đồng thời bổ sung unique/check constraint cần thiết.
5. Kiểm tra RLS với model database/runtime phù hợp thay vì chỉ xác minh file migration.
6. Hoàn thiện ngân hàng câu hỏi và tài nguyên cho tất cả môn, đặc biệt đưa Pháp Luật thành một cấu trúc tương thích với luyện tập trắc nghiệm nếu phù hợp yêu cầu.
7. Hoàn thiện giám sát, audit log, cảnh báo lỗi, backup và quy trình rollback production.
8. Đo hiệu năng truy vấn, thời gian response và tải đồng thời bằng dữ liệu kiểm thử giả định có kiểm soát.
9. Cải thiện accessibility, responsiveness, thông báo trạng thái và recovery trên giao diện thi/bài nộp.
10. Tách hoặc tích hợp hạ tầng xác thực và email theo cấu hình rõ ràng, đồng thời kiểm tra secrets và rotation.

# TÀI LIỆU THAM KHẢO

1. Trường Cao đẳng VMU, “HƯỚNG DẪN HÌNH THỨC VÀ NỘI DUNG TRÌNH BÀY BÁO CÁO KHÓA LUẬN TỐT NGHIỆP”.
2. Tài liệu source và cấu hình trong repository StudyHub: `README.md`, `package.json`, `src/`, `drizzle/`.
3. StudyHub, `docs/tskt.md`, tài liệu đặc tả kỹ thuật đối chiếu source và schema.
4. StudyHub, `docs/test-report.md`, báo cáo regression test ngày 2026-12-14.
5. StudyHub, `docs/chuong-3-phan-tich-va-thiet-ke-he-thong.md`.
6. StudyHub, `docs/diagrams/DIAGRAM-INDEX.md` và `docs/diagrams/CHAPTER3-SOURCE-NOTES.md`.
7. StudyHub, `docs/tailieubosungbaocao.md`, ghi chú Moodle và công nghệ.
8. Tài liệu chính thức của Next.js, React, TypeScript, PostgreSQL, Drizzle ORM và Firebase cần được bổ sung URL/ngày truy cập sau khi nhóm xác minh trực tiếp nguồn thích hợp.
