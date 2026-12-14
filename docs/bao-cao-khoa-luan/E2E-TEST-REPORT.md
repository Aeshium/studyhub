# E2E TEST REPORT - STUDYHUB

## 1. Môi trường

- Ứng dụng: Next.js local tại `127.0.0.1:3100`.
- Database: PostgreSQL local độc lập `studyhub_test` trên port `55432`.
- Loại kiểm thử: API E2E bằng HTTP và PostgreSQL thực.
- Không dùng mock auth/database cho các luồng đã báo PASS.
- Không truy cập Production.

## 2. Precondition

- 20 migration đã áp dụng trên `studyhub_test`.
- Có tài khoản teacher, student và student không có quyền teacher.
- Các tài khoản test được tạo với dữ liệu riêng.
- Ứng dụng Next.js chạy với `DATABASE_URL_DEVELOPMENT` trỏ tới test cluster.

## 3. Preparator và dữ liệu đầu vào

- Khóa học test: `E2E Test Course`.
- Bài tập test: `E2E Essay Assignment`.
- Loại bài tập: `practice`.
- Một câu tự luận.
- Điểm giáo viên nhập: `85/100`.
- Nhận xét test: nhận xét ngắn liên quan đến nội dung đáp án.

## 4. Kết quả

| Mã | Luồng | Precondition | Dữ liệu/hoạt động thực tế | Kết quả mong đợi | Kết quả thực tế | Trạng thái |
|---|---|---|---|---|---|---|
| E2E-AUTH-T | Teacher đăng nhập | Tài khoản teacher test | POST login | HTTP 200 và cookie session | HTTP 200 | PASS |
| E2E-AUTH-S | Student đăng nhập | Tài khoản student test | POST login | HTTP 200 và cookie session | HTTP 200 | PASS |
| E2E-COURSE | Teacher tạo khóa học | Teacher đã đăng nhập | POST course với title/description | HTTP 201, course lưu DB | Course ID 1, HTTP 201 | PASS |
| E2E-ENROLL | Ghi danh student | Course và student test tồn tại | POST kind=enrollment | HTTP 201, enrollment lưu DB | HTTP 201 | PASS |
| E2E-ASSIGN | Teacher tạo bài tự luận | Course sở hữu teacher | POST kind=assignment | HTTP 201, 1 câu tự luận lưu DB | Assignment ID 1, HTTP 201 | PASS |
| E2E-STUDENT-VIEW | Student xem bài | Student đã ghi danh | GET assignment | HTTP 200, 1 câu hỏi | HTTP 200 | PASS |
| E2E-START | Student bắt đầu bài | Student đã ghi danh, bài published | POST start | HTTP 200, submission session được tạo | Session ID 1 | PASS |
| E2E-SUBMIT | Student nộp bài tự luận | Session đang mở | POST submission answers | HTTP 201, awaiting manual grade | HTTP 201, awaitingGrade=true | PASS |
| E2E-GRADE | Teacher chấm tự luận | Submission đã nộp | PATCH score/feedback | HTTP 200, score/gradedAt lưu DB | HTTP 200, score 85 | PASS |
| E2E-RESULT | Student xem kết quả | Submission đã chấm | GET assignment | HTTP 200, score và feedback | score 85, feedback có dữ liệu | PASS |
| E2E-RBAC | Student không có quyền tạo course | Unauthorized student đã đăng nhập | POST teacher course | HTTP 403 | HTTP 403 | PASS |

## 5. Xác minh database

Sau E2E:

- Ledger migration: 20 entry.
- Người dùng test: 4 tài khoản.
- Course test: 1.
- Enrollment student test: 1.
- Assignment test: 1.
- Assignment submission test: 1.
- Submission score: `85`.
- `graded_at` khác null.

Các con số trên chỉ áp dụng database test.

## 6. Kiểm tra hiệu năng local

Đây không phải load test và không phải bằng chứng Production:

| API | Số mẫu | Min | Median | Average | Max |
|---|---:|---:|---:|---:|---:|
| Course read | 10 | 32.34 ms | 55.50 ms | 65.00 ms | 124.06 ms |
| Assignment read | 10 | 21.85 ms | 50.52 ms | 51.59 ms | 94.28 ms |

Đo tuần tự, một request tại một thời điểm, local Next.js/PostgreSQL.

## 7. Hạn chế

- Không chạy full browser E2E.
- Không chạy kỳ thi/công bố kết quả.
- Không chạy refresh, mất mạng, submit twice hoặc auto-submit.
- Không chạy kiểm thử PostgreSQL trên Production.
- Không dùng kết quả local để tuyên bố tải hoặc hiệu năng Production.

## 8. Bằng chứng lưu trữ

- Kết quả API E2E được lưu trong `docs/bao-cao-khoa-luan/e2e-evidence.json`.
- Đo response time local được lưu trong `docs/bao-cao-khoa-luan/local-performance.json`.
