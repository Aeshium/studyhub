# AUDIT ĐỐI CHIẾU TÀI LIỆU BÁO CÁO STUDYHUB

## 1. Phạm vi đối chiếu

Tài liệu audit được lập để phân biệt thông tin có căn cứ trong source/migration, thông tin có bằng chứng kiểm thử và thông tin chưa thể xác minh. Căn cứ chính gồm:

- hướng dẫn hình thức và nội dung báo cáo của nhà trường;
- `README.md` và `docs/README.md`;
- `docs/tskt.md`;
- `docs/test-report.md`;
- `docs/chuong-3-phan-tich-va-thiet-ke-he-thong.md`;
- `docs/tailieubosungbaocao.md`;
- `docs/diagrams/DIAGRAM-INDEX.md`;
- `docs/diagrams/CHAPTER3-SOURCE-NOTES.md`;
- `src/db/schema.ts`, các migration trong `drizzle/` và các API dưới `src/app/api`;
- ảnh trong `docs/test-evidence/` và sơ đồ đã render trong `docs/diagrams/rendered/`.

## 2. Bảng đối chiếu nguồn theo nội dung

| Nội dung báo cáo | Căn cứ chính | Trạng thái |
|---|---|---|
| Tên StudyHub, vai trò, phạm vi môn học | README, tài liệu kỹ thuật, source | Đã xác minh |
| Tên trường, khoa, lớp CNT65CĐ | Pasted task và tài liệu dự án | Đã xác nhận trong phạm vi báo cáo |
| Giảng viên hướng dẫn Đoàn Thị Hồi | Pasted task | Đã ghi trong tài liệu dự án |
| Tên đề tài chính thức | Không cung cấp trong tài liệu đã đọc | Cần xác nhận |
| Công nghệ Next.js/React/TypeScript/Drizzle/PostgreSQL/Firebase | `package.json`, source và `docs/tskt.md` | Đã xác minh |
| Bản 20 bảng cơ sở dữ liệu | `src/db/schema.ts` và migration `0018/0019` | Đã xác minh theo source |
| RLS cho bảng bài nộp và các bảng liên quan | Migration `0019_secure_submission_events.sql` | Đã xác minh tồn tại trong migration |
| 89 test, 17/17 file pass, lint/typecheck/build | `docs/test-report.md` | Đã xác minh |
| Kiểm thử PostgreSQL/E2E thật | `docs/test-report.md` | Chưa thực hiện |
| Số liệu người dùng, hiệu năng, tải hệ thống | Không có bằng chứng | Không ghi số liệu |
| Cấu hình production đã áp dụng migration | Không có bằng chứng | Không khẳng định |

## 3. Phân giải mâu thuẫn tài liệu

Tài liệu kỹ thuật hiện có từng ghi 19 bảng. Sơ đồ ERD và migration mới nhất cho thấy schema hiện có 20 bảng; migration `0018_shallow_wolverine.sql` thêm `assignment_submission_events`, và migration `0019_secure_submission_events.sql` thêm RLS/policy liên quan. Báo cáo sử dụng 20 bảng theo `src/db/schema.ts` và migration trực tiếp, đồng thời ghi nhận snapshot cũ là nguồn gốc của sự khác biệt.

Các tài liệu kiểm thử cũ có thể không phản ánh kết quả mới nhất. Báo cáo sử dụng `docs/test-report.md` được ghi vào ngày 2026-12-14 làm nguồn chính cho kết quả tự động. Các ảnh giao diện không được coi là bằng chứng E2E.

## 4. Hạn chế và trường hợp còn thiếu

- Chưa xác nhận tên đề tài chính thức được duyệt.
- Chưa có bằng chứng E2E và PostgreSQL thật cho toàn bộ luồng giáo viên, sinh viên, ghi danh và chấm bài.
- Các migration, đặc biệt `0018_shallow_wolverine.sql`, chưa được xác nhận đã áp dụng trong production.
- Không có số liệu khảo sát người dùng, thời gian phản hồi hoặc tải đồng thời.
- Không có tài liệu chính thức của nhà trường về chủ đề đồ án ngoài hướng dẫn định dạng chung.
- Phần cài đặt production và cấu hình Supabase/Vercel chỉ được mô tả ở mức tài liệu dự án, không phải kết quả kiểm chứng deployment.

## 5. Quyết định nội dung

- Mô tả Moodle chỉ ở mức mục đích và mô hình LMS đã được ghi trong tài liệu dự án.
- Không tự tạo tên tác giả, năm xuất bản hoặc URL tham khảo cho Moodle, Next.js hoặc công nghệ khác nếu không có nguồn chính thức đã được nhóm xác minh.
- Ảnh giao diện được dùng để minh họa, kèm cảnh báo không phải bằng chứng kiểm thử tích hợp.
- Test case E2E chưa chạy được ghi là NOT RUN hoặc PARTIAL, không ghi PASS.
- Tất cả thông tin nhạy cảm đều bị loại khỏi báo cáo.

## 6. Cập nhật bằng chứng thực tế

Ngày xác minh: 2026-12-14.

- Một PostgreSQL test cluster riêng đã được tạo local tại port `55432`; database test là `studyhub_test`.
- 20 migration đã được áp dụng thành công trên database test.
- Đã xác minh ledger 20 entry, 20 public table, bảng `assignment_submission_events`, 2 index của migration 0018, 3 check/FK/PK constraints, RLS enabled và policy `assignment_submission_events_server_access`.
- 11 assertion API E2E thực tế đã PASS trên Next.js local kết nối PostgreSQL test.
- Luồng đã pass: teacher login, student login, tạo khóa học, ghi danh, tạo bài tự luận, xem bài, bắt đầu, nộp bài, chấm tự luận, xem kết quả và từ chối quyền student.
- Xác minh database test: course 1, enrollment 1, assignment 1, submission 1, score 85, graded_at đã có.
- Đo 10 lần đọc tuần tự cho course/assignment API trên local; kết quả chỉ là tham chiếu hiệu năng local.
- 89 unit/API test pass, 17/17 file pass.
- `npm run typecheck` pass.
- `npm run lint` có 0 error và 3 warning ở route navigation; không đánh dấu lỗi mới.
- Không có bằng chứng Production đã migrate hoặc deployment đã xác minh.
