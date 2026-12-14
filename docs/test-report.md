# StudyHub regression test report

**Run date:** 2026-12-14 (Asia/Ho_Chi_Minh)
**Scope:** Admin Portal, Teacher Portal, assignments, online exams, grading and monitoring
**Disposition:** Automated checks completed. Authenticated workflows and PostgreSQL-backed end-to-end flows were not run.

## Test environment

- Windows; Node.js v24.12.0; npm 11.6.2.
- Next.js 16.5.0, React 19.2.6, Vitest 3.2.4.
- Automated API tests use mocks. No real user credentials were available.
- The configured `DATABASE_URL` in `.env` targets a remote host. To avoid accessing or modifying a potentially shared/production database, no application feature test was run against that database and no migration was applied.
- The sign-in screenshot below is from an earlier isolated browser check; no authenticated browser workflow was run during this test run.
- No dependencies were installed and no seed data was written.

## Command results

| Command | Actual result |
| --- | --- |
| `npm run test` | Pass: 89 tests, 17/17 files, 0 failed. |
| `npm run lint` | Exit 0: 0 errors, 3 `@next/next/no-location-assign-relative-destination` warnings in `portal-logout-button.tsx`, `site-access-gate.tsx`, and `site-navbar.tsx`. |
| `npm run typecheck` | Pass: `tsc --noEmit`, exit 0. |
| `npm run build` | Pass: Next.js production build completed, exit 0. |
| `git diff --check` | Pass: no whitespace errors. |

## Test cases and observed outcomes

“Not run” means no result was established. Passing unit/helper checks must not be interpreted as a passing end-to-end workflow.

| # | Test case | Actual result |
| --- | --- | --- |
| 1 | Login and role authorization | **Partial automated coverage:** session/role helper tests pass; API tests verify forbidden calls for unauthenticated/student users. Successful login and role redirects with real accounts were not run. The sign-in screenshot is from an earlier isolated browser check. |
| 2 | Admin account management | **Partial automated coverage:** unauthorized access to the admin users API is tested. Successful list/create/update/password actions were not run. |
| 3 | Admin feedback management | **Not run:** no authenticated route or UI regression test. |
| 4 | Teacher creates/manages courses | **Not run:** no authenticated PostgreSQL-backed CRUD test. |
| 5 | Teacher creates/edits lessons | **Partial helper coverage:** lesson-content unit tests pass; teacher lesson editor/API workflow was not run. |
| 6 | Teacher creates practice assignments | **Partial helper coverage:** answer validation/grading tests pass; assignment creation and editing were not run against a database. |
| 7 | Teacher creates online exams | **Partial helper coverage:** exam timing helper tests pass; editor/API persistence workflow was not run. |
| 8 | Student enrollment | **Not run:** requires authenticated users and database state. |
| 9 | Student completes practice assignment | **Partial helper coverage:** objective/essay grading helpers pass; full assignment workflow was not run. |
| 10 | Student takes timed exam | **Partial helper coverage:** opening/deadline boundary tests pass; actual exam session was not run. |
| 11 | Autosave and resume after refresh | **Not run end-to-end:** no database-backed session test or authenticated browser test. |
| 12 | Manual submission | **Not run end-to-end.** |
| 13 | Automatic submit at expiry | **Not run end-to-end:** no worker/database session available; server deadline helper is covered, not request-driven finalization itself. |
| 14 | Objective grading | **Pass at helper level:** `assignment-questions.test.ts` covers objective grading, including multiple-choice behavior. |
| 15 | Essay grading | **Pass at helper level:** helper confirms essay requires manual grading and does not produce a final score. Teacher grading workflow was not run. |
| 16 | Teacher feedback on submission | **Not run end-to-end.** |
| 17 | Student views published result | **Not run end-to-end:** no database-backed publication or student session. |
| 18 | Monitor events are stored and visible to teacher | **Partial automated coverage:** route tests verify unauthenticated denial, invalid event rejection and student denial of publication; timing tests pass. Event persistence and teacher history UI were not run against a database. |
| E1 | Network loss during exam | **Not run.** |
| E2 | Refresh while taking exam | **Not run.** |
| E3 | Submit twice | **Not run end-to-end.** |
| E4 | Time expires while editing an answer | **Not run end-to-end.** |
| E5 | Student accesses an unassigned exam | **Not run end-to-end.** |
| E6 | Student changes answers after submission | **Not run end-to-end.** |
| E7 | Teacher edits an exam after an attempt exists | **Not run end-to-end.** |

## Chức Năng — ảnh giao diện tham khảo

Các ảnh dưới đây do người dùng cung cấp từ giao diện thực tế; chúng minh họa màn hình chức năng, **không phải kết quả kiểm thử E2E được thực hiện trong lần chạy này**. Các kiểm thử tự động không đăng nhập, không thao tác trên cơ sở dữ liệu từ xa và không xác nhận dữ liệu hiển thị đã được lưu thành công.

### Học sinh

![Trang tổng quan học sinh](test-evidence/A%CC%89nh%20chu%CC%A3p%20ma%CC%80n%20hi%CC%80nh%20%28382%29.png)

![Giao diện làm bài thi thử](test-evidence/A%CC%89nh%20chu%CC%A3p%20ma%CC%80n%20hi%CC%80nh%20%28389%29.png)

![Màn hình kết quả thi](test-evidence/A%CC%89nh%20chu%CC%A3p%20ma%CC%80n%20hi%CC%80nh%20%28390%29.png)

![Danh sách bài tập được giao](test-evidence/A%CC%89nh%20chu%CC%A3p%20ma%CC%80n%20hi%CC%80nh%20%28399%29.png)

![Màn hình trả lời bài tập tự luận](test-evidence/A%CC%89nh%20chu%CC%A3p%20ma%CC%80n%20hi%CC%80nh%20%28401%29.png)

### Giáo viên

![Màn hình tạo bài tập](test-evidence/A%CC%89nh%20chu%CC%A3p%20ma%CC%80n%20hi%CC%80nh%20%28397%29.png)

![Màn hình quản lý và chấm bài nộp; thông tin nhận dạng học sinh đã được làm mờ trong bản dùng cho báo cáo](test-evidence/teacher-grading-redacted.png)

### Quản trị viên

![Trang tổng quan quản trị](test-evidence/A%CC%89nh%20chu%CC%A3p%20ma%CC%80n%20hi%CC%80nh%20%28404%29.png)

![Trang quản lý phản hồi](test-evidence/A%CC%89nh%20chu%CC%A3p%20ma%CC%80n%20hi%CC%80nh%20%28406%29.png)

### Đăng nhập

![Trang đăng nhập StudyHub từ lần kiểm tra trình duyệt trước](test-evidence/login-page.png)

## Issues and limitations

- Three lint warnings remain in files outside the exam/Admin/Teacher changes; there were no lint errors.
- Teacher Portal API handling now reports an HTTP status for empty/non-JSON error responses instead of exposing the raw JSON parse exception. This does not resolve a database/schema error; it makes the underlying HTTP failure diagnosable.
- PostgreSQL integration, migrations, constraints, transactions, enrollment, portal CRUD and end-to-end exam workflows remain unverified. In particular, migration `0018_shallow_wolverine.sql` has not been applied.
- Screenshots of authenticated-looking Admin, Teacher and student screens were supplied for documentation, but were not captured or behaviorally verified by the automated tests in this report.
- Firebase success, email/webhook integrations and other external services were not tested.

## Existing automated test inventory

- `tests/unit/auth-session.test.ts`, `role-access.test.ts`, `password-policy.test.ts`: session primitives, role routing and password policy.
- `tests/api/auth-and-admin-routes.test.ts`: Firebase invalid-input/rejection behavior and denial of unauthorized Admin users API access.
- `tests/unit/assignment-questions.test.ts`, `grade-answers.test.ts`, `assignment-exams.test.ts`: answer validation/grading and exam timing.
- `tests/api/exam-monitoring.test.ts`: exam event input/authorization and result-publication authorization.
- `tests/unit/teacher-portal-api.test.ts`: empty server error response, JSON API error message and empty successful response handling.
- `tests/unit/lesson-content.test.ts`: lesson content parsing/safety helpers.
- `tests/api/mock-exam-questions.test.ts`, `subject-exams.test.ts`: unrelated mock-exam question generation and subject configuration.
- `tests/unit/law-course-content.test.ts`, `question-bank-filters.test.ts`: law-course content and question-bank filters.

## Recommended next step

Run the end-to-end matrix in a dedicated local/staging environment with a local PostgreSQL database, apply the exam migration there, and provision separate Admin, Teacher and enrolled Student test accounts. Do not point regression runs at production.
