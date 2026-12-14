# StudyHub — Danh mục sơ đồ Chương 3

Các sơ đồ `.mmd` tách riêng khỏi nội dung Chương 3 để dễ chỉnh sửa và render. **Không sửa/ghi đè** `docs/chuong-3-phan-tich-va-thiet-ke-he-thong.md`.

## Trạng thái

- **30 sơ đồ Mermaid**: 5 Use Case, 1 kiến trúc, 6 ERD, 9 Activity và 9 Sequence.
- **Đã render: 30/30 SVG** bằng Mermaid CLI 12.2.0; tất cả có XML hợp lệ, phần tử gốc `<svg>` và `viewBox`.
- Activity và Sequence được chia theo giai đoạn để bố cục A4 dễ đọc hơn; các hình nối tiếp được đánh số và có chỉ dẫn giữa các phần. Cỡ chữ ước tính được cập nhật ở [đánh giá A4](#đánh-giá-in-a4).
- Theo ước tính vừa vùng in A4, 8/9 Activity và 6/9 Sequence đạt khoảng 8 pt trở lên; các hình thấp hơn ngưỡng được đánh dấu để cân nhắc in ngang/chia tiếp.
- CLI là development dependency; dùng `npm.cmd run diagrams:render` để render lại. Hướng dẫn cài đặt và khắc phục lỗi nằm trong [README](./README.md).
- Mermaid CLI đã parse/render thành công toàn bộ sơ đồ sau khi chỉnh các dấu câu gây nhầm với cú pháp Sequence.
- Source/migration dùng PostgreSQL, RLS và role `service_role` theo mô hình Supabase; ứng dụng kết nối qua `pg` Pool, không gọi Supabase Data API. Host runtime production lấy từ biến môi trường và chưa được xác minh. Xem [ghi chú đối chiếu](./CHAPTER3-SOURCE-NOTES.md).

## Đánh giá in A4

Ước tính dưới đây giả định vùng nội dung A4 khoảng 180 × 267 mm (lề xấp xỉ 15 mm), chọn hướng giấy cho sơ đồ vừa lớn nhất. Cỡ chữ là ước tính từ `viewBox` và font tối thiểu trong SVG, không thay thế việc kiểm tra bản in thực tế. Mốc 8 pt được dùng làm ngưỡng tham khảo để chữ còn đọc được trong báo cáo.

| Sơ đồ SVG | Hướng phù hợp | Cỡ chữ ước tính | Đánh giá |
| --- | --- | ---: | --- |
| [activity-01-teacher-create-assignment.svg](./rendered/activity-01-teacher-create-assignment.svg) | Dọc | 10.7 pt | Phù hợp |
| [activity-02-student-study-lesson.svg](./rendered/activity-02-student-study-lesson.svg) | Dọc | 8.6 pt | Phù hợp |
| [activity-03-student-submit-assignment.svg](./rendered/activity-03-student-submit-assignment.svg) | Dọc | 9.3 pt | Phù hợp |
| [activity-04-teacher-grade-publish.svg](./rendered/activity-04-teacher-grade-publish.svg) | Dọc | 8.7 pt | Phù hợp |
| [activity-05-student-answer-save-progress.svg](./rendered/activity-05-student-answer-save-progress.svg) | Dọc | 9.3 pt | Phù hợp |
| [activity-06-student-work-submit.svg](./rendered/activity-06-student-work-submit.svg) | Dọc | 10.5 pt | Phù hợp |
| [activity-07-teacher-publish-results.svg](./rendered/activity-07-teacher-publish-results.svg) | Dọc | 7.5 pt | Sát ngưỡng; nên in thử |
| [activity-08-student-submit-assignment.svg](./rendered/activity-08-student-submit-assignment.svg) | Dọc | 10.0 pt | Phù hợp |
| [activity-09-teacher-release-results.svg](./rendered/activity-09-teacher-release-results.svg) | Dọc | 12.4 pt | Phù hợp |
| [studyhub-architecture.svg](./rendered/studyhub-architecture.svg) | Ngang | 3.7 pt | Không phù hợp |
| [erd-00-overview.svg](./rendered/erd-00-overview.svg) | Ngang | 4.0 pt | Không phù hợp; chỉ dùng tra cứu tổng quan |
| [erd-01-accounts-auth.svg](./rendered/erd-01-accounts-auth.svg) | Ngang | 11.3 pt | Phù hợp |
| [erd-02-courses-learning-content.svg](./rendered/erd-02-courses-learning-content.svg) | Dọc | 8.2 pt | Sát ngưỡng; có thể dùng |
| [erd-03-assignments-submissions.svg](./rendered/erd-03-assignments-submissions.svg) | Dọc | 6.7 pt | Không phù hợp |
| [erd-04-mock-exams-attempts.svg](./rendered/erd-04-mock-exams-attempts.svg) | Dọc | 8.7 pt | Sát ngưỡng; có thể dùng |
| [erd-05-notifications-feedback.svg](./rendered/erd-05-notifications-feedback.svg) | Ngang | 13.9 pt | Phù hợp |
| [sequence-01-login-session.svg](./rendered/sequence-01-login-session.svg) | Ngang | 7.4 pt | Sát ngưỡng; nên in thử |
| [sequence-02-teacher-create-assignment.svg](./rendered/sequence-02-teacher-create-assignment.svg) | Ngang | 7.6 pt | Sát ngưỡng; nên in thử |
| [sequence-03-student-work-submit.svg](./rendered/sequence-03-student-work-submit.svg) | Ngang | 8.4 pt | Phù hợp |
| [sequence-04-teacher-grade-publish.svg](./rendered/sequence-04-teacher-grade-publish.svg) | Ngang | 8.2 pt | Phù hợp |
| [sequence-05-session-verification.svg](./rendered/sequence-05-session-verification.svg) | Ngang | 10.0 pt | Phù hợp |
| [sequence-06-student-save-answers.svg](./rendered/sequence-06-student-save-answers.svg) | Ngang | 9.6 pt | Phù hợp |
| [sequence-07-student-submit-results.svg](./rendered/sequence-07-student-submit-results.svg) | Ngang | 8.5 pt | Phù hợp |
| [sequence-08-teacher-publish-results.svg](./rendered/sequence-08-teacher-publish-results.svg) | Ngang | 7.7 pt | Sát ngưỡng; nên in thử |
| [sequence-09-student-view-results.svg](./rendered/sequence-09-student-view-results.svg) | Ngang | 8.9 pt | Phù hợp |
| [uc-01-overview.svg](./rendered/uc-01-overview.svg) | Dọc | 3.7 pt | Không phù hợp |
| [uc-02-account-management.svg](./rendered/uc-02-account-management.svg) | Dọc | 4.6 pt | Không phù hợp |
| [uc-03-courses-lessons.svg](./rendered/uc-03-courses-lessons.svg) | Dọc | 4.8 pt | Không phù hợp |
| [uc-04-assignments-mock-exams.svg](./rendered/uc-04-assignments-mock-exams.svg) | Dọc | 5.1 pt | Không phù hợp |
| [uc-05-submissions-results.svg](./rendered/uc-05-submissions-results.svg) | Dọc | 5.6 pt | Không phù hợp |

Nên dùng các ERD theo nhóm thay cho ERD tổng quan. Các Activity/Sequence đã chia theo giai đoạn; ba Sequence sát ngưỡng và Activity 07 nên in thử. Use Case và sơ đồ kiến trúc vẫn quá nhỏ nếu thu toàn bộ vào một trang A4; nên chọn trang khổ lớn hơn hoặc trình bày bằng mô tả/bảng chức năng bổ sung.

## A. Use Case

| Sơ đồ | Mục Chương 3 | Mermaid | Render dự kiến |
| --- | --- | --- | --- |
| Tổng quan ba role | 3.2.1 | [uc-01-overview.mmd](./use-case/uc-01-overview.mmd) | `rendered/uc-01-overview.svg` |
| Quản lý tài khoản | 3.2.2 | [uc-02-account-management.mmd](./use-case/uc-02-account-management.mmd) | `rendered/uc-02-account-management.svg` |
| Khóa học và bài học | 3.2.3 | [uc-03-courses-lessons.mmd](./use-case/uc-03-courses-lessons.mmd) | `rendered/uc-03-courses-lessons.svg` |
| Bài tập và thi thử | 3.2.4 | [uc-04-assignments-mock-exams.mmd](./use-case/uc-04-assignments-mock-exams.mmd) | `rendered/uc-04-assignments-mock-exams.svg` |
| Bài nộp và kết quả | 3.2.5 | [uc-05-submissions-results.mmd](./use-case/uc-05-submissions-results.mmd) | `rendered/uc-05-submissions-results.svg` |

Use Case được biểu diễn bằng flowchart có actor/ranh giới hệ thống; đây là cách biểu diễn UML-style bằng Mermaid, không phải một loại `usecaseDiagram` chuyên biệt.

## B. Kiến trúc

| Sơ đồ | Mục Chương 3 | Mermaid | Render dự kiến |
| --- | --- | --- | --- |
| Kiến trúc hệ thống | 3.3 | [studyhub-architecture.mmd](./architecture/studyhub-architecture.mmd) | `rendered/studyhub-architecture.svg` |

## C. ERD

| Sơ đồ | Mục Chương 3 | Mermaid | Render dự kiến |
| --- | --- | --- | --- |
| ERD tổng quan — 20 bảng | 3.4 | [erd-00-overview.mmd](./erd/erd-00-overview.mmd) | `rendered/erd-00-overview.svg` |
| Tài khoản và xác thực | 3.4.1 | [erd-01-accounts-auth.mmd](./erd/erd-01-accounts-auth.mmd) | `rendered/erd-01-accounts-auth.svg` |
| Khóa học và nội dung học tập | 3.4.2 | [erd-02-courses-learning-content.mmd](./erd/erd-02-courses-learning-content.mmd) | `rendered/erd-02-courses-learning-content.svg` |
| Bài tập, câu hỏi và bài nộp | 3.4.3 | [erd-03-assignments-submissions.mmd](./erd/erd-03-assignments-submissions.mmd) | `rendered/erd-03-assignments-submissions.svg` |
| Thi thử và lượt làm | 3.4.4 | [erd-04-mock-exams-attempts.mmd](./erd/erd-04-mock-exams-attempts.mmd) | `rendered/erd-04-mock-exams-attempts.svg` |
| Thông báo và phản hồi | 3.4.5 | [erd-05-notifications-feedback.mmd](./erd/erd-05-notifications-feedback.mmd) | `rendered/erd-05-notifications-feedback.svg` |

ERD tổng quan giúp tra cứu quan hệ; khi đưa vào trang A4, ưu tiên các ERD theo nhóm. Chỉ thể hiện foreign key có trong schema/migration. Các FK tùy chọn được biểu diễn bằng cardinality tùy chọn; `topics.subject_id`, `attempts.exam_id` và `mock_exam_sessions.exam_id` không có FK, còn `mock_exam_sessions.question_ids` là JSON chứ không phải quan hệ tới `questions`.

## D. Activity

| Sơ đồ | Mục Chương 3 | Mermaid | Render dự kiến |
| --- | --- | --- | --- |
| Teacher kiểm tra và lưu bài tập | 3.5.2 | [activity-01-teacher-create-assignment.mmd](./activity/activity-01-teacher-create-assignment.mmd) | `rendered/activity-01-teacher-create-assignment.svg` |
| Student truy cập bài học | 3.5.3 | [activity-02-student-study-lesson.mmd](./activity/activity-02-student-study-lesson.mmd) | `rendered/activity-02-student-study-lesson.svg` |
| Student bắt đầu lượt làm | 3.5.3 | [activity-03-student-submit-assignment.mmd](./activity/activity-03-student-submit-assignment.mmd) | `rendered/activity-03-student-submit-assignment.svg` |
| Teacher xem bài nộp và chấm | 3.5.4 | [activity-04-teacher-grade-publish.mmd](./activity/activity-04-teacher-grade-publish.mmd) | `rendered/activity-04-teacher-grade-publish.svg` |
| Student trả lời và lưu tiến độ bài học | 3.5.3 | [activity-05-student-answer-save-progress.mmd](./activity/activity-05-student-answer-save-progress.mmd) | `rendered/activity-05-student-answer-save-progress.svg` |
| Student làm bài và tự lưu đáp án | 3.5.3 | [activity-06-student-work-submit.mmd](./activity/activity-06-student-work-submit.mmd) | `rendered/activity-06-student-work-submit.svg` |
| Teacher kiểm tra điều kiện công bố | 3.5.4 | [activity-07-teacher-publish-results.mmd](./activity/activity-07-teacher-publish-results.mmd) | `rendered/activity-07-teacher-publish-results.svg` |
| Student nộp bài và nhận trạng thái | 3.5.3 | [activity-08-student-submit-assignment.mmd](./activity/activity-08-student-submit-assignment.mmd) | `rendered/activity-08-student-submit-assignment.svg` |
| Teacher hoàn tất công bố kết quả | 3.5.4 | [activity-09-teacher-release-results.mmd](./activity/activity-09-teacher-release-results.mmd) | `rendered/activity-09-teacher-release-results.svg` |

Luồng học bài đi từ Activity 02 sang 05; luồng làm bài đi từ 03 sang 06 rồi 08; luồng giáo viên chấm/công bố đi từ 04 sang 07 rồi 09.

## E. Sequence

| Sơ đồ | Mục Chương 3 | Mermaid | Render dự kiến |
| --- | --- | --- | --- |
| Đăng nhập và tạo session | 3.5.1 | [sequence-01-login-session.mmd](./sequence/sequence-01-login-session.mmd) | `rendered/sequence-01-login-session.svg` |
| Teacher tạo và lưu bài tập | 3.5.2 | [sequence-02-teacher-create-assignment.mmd](./sequence/sequence-02-teacher-create-assignment.mmd) | `rendered/sequence-02-teacher-create-assignment.svg` |
| Student xem bài, bắt đầu và tải câu hỏi | 3.5.3 | [sequence-03-student-work-submit.mmd](./sequence/sequence-03-student-work-submit.mmd) | `rendered/sequence-03-student-work-submit.svg` |
| Teacher xem bài nộp và chấm tự luận | 3.5.4 | [sequence-04-teacher-grade-publish.mmd](./sequence/sequence-04-teacher-grade-publish.mmd) | `rendered/sequence-04-teacher-grade-publish.svg` |
| Xác minh session hiện tại | 3.5.1 | [sequence-05-session-verification.mmd](./sequence/sequence-05-session-verification.mmd) | `rendered/sequence-05-session-verification.svg` |
| Student làm bài và lưu đáp án | 3.5.3 | [sequence-06-student-save-answers.mmd](./sequence/sequence-06-student-save-answers.mmd) | `rendered/sequence-06-student-save-answers.svg` |
| Student nộp bài và được chấm tự động | 3.5.3 | [sequence-07-student-submit-results.mmd](./sequence/sequence-07-student-submit-results.mmd) | `rendered/sequence-07-student-submit-results.svg` |
| Teacher công bố kết quả kỳ thi | 3.5.4 | [sequence-08-teacher-publish-results.mmd](./sequence/sequence-08-teacher-publish-results.mmd) | `rendered/sequence-08-teacher-publish-results.svg` |
| Student xem review/trạng thái kết quả | 3.5.3 | [sequence-09-student-view-results.mmd](./sequence/sequence-09-student-view-results.mmd) | `rendered/sequence-09-student-view-results.svg` |

Luồng học sinh làm bài đi từ Sequence 03 sang 06, 07 rồi 09. Chấm bài/công bố đi từ Sequence 04 sang 08. Sequence 05 mô tả request xác minh session riêng sau quá trình đăng nhập ở Sequence 01.

Activity 07 và Activity 09 mô tả hai phần liên tiếp của cùng request/transaction công bố kết quả; đây là cách tách hình để trình bày, không phải hai endpoint riêng.

## Điểm cần xem lại trong nội dung Chương 3

1. Cập nhật câu dẫn cho biết tài liệu kỹ thuật ghi 19 bảng: `schema.ts` và snapshot `0018` hiện có 20 bảng; câu hiện tại đang tham chiếu con số cũ.
2. Nêu rõ luồng trả lời câu hỏi bài học (`POST /api/lessons/answer`) và lưu tiến độ (`POST /api/lessons/progress`) là hai thao tác riêng. API trả lời không tự ghi `lesson_progress`.
3. Nếu báo cáo khẳng định PostgreSQL được host trên Supabase, xác nhận môi trường triển khai trước; source chỉ chứng minh dùng PostgreSQL qua `pg` Pool và biến môi trường.
4. Chỉ dùng Admin, Teacher, Student làm ba role trong Use Case tổng quan. Khách chưa đăng nhập có thể làm thi thử nhưng không phải `users.role`; Google/Firebase là hệ thống ngoài, không phải actor role.
5. Bổ sung phần mô tả Activity học bài nếu muốn ánh xạ đủ quy trình học tập trong sơ đồ; Chương 3 hiện chưa có tiểu mục riêng cho luồng này.
6. Phần E vẫn cần ảnh giao diện thực tế từ người dùng.

Các căn cứ và giới hạn xác minh được ghi riêng tại [CHAPTER3-SOURCE-NOTES.md](./CHAPTER3-SOURCE-NOTES.md).

## Render cục bộ

```powershell
npm.cmd ci
npm.cmd run diagrams:render
```

Render riêng một sơ đồ bằng CLI:

```powershell
.\node_modules\.bin\mmdc.cmd -i "docs\diagrams\erd\erd-01-accounts-auth.mmd" -o "docs\diagrams\rendered\erd-01-accounts-auth.svg"
```

Các SVG được lưu phẳng trong `rendered/` và giữ basename của sơ đồ nguồn. Dùng SVG để giữ chất lượng vector khi phóng to trong Word. Nếu cần PNG, chạy `mmdc` với đuôi `.png` và `-s 3`; script hàng loạt hiện chỉ xuất SVG.
