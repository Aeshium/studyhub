# FINAL REVIEW - BÁO CÁO KHÓA LUẬN STUDYHUB

## 1. Kết quả đầu ra

Các file đã tạo:

- `docs/bao-cao-khoa-luan/BAO_CAO_STUDYHUB.md`: bản nguồn Markdown có thể chỉnh sửa.
- `docs/bao-cao-khoa-luan/BAO_CAO_KHOA_LUAN_STUDYHUB.docx`: file Word có thể mở và chỉnh sửa bằng Microsoft Word.
- `docs/bao-cao-khoa-luan/AUDIT.md`: audit nguồn, mâu thuẫn và giới hạn.
- `docs/bao-cao-khoa-luan/tools/generate-report.js`: script hỗ trợ tái sinh DOCX.
- `docs/bao-cao-khoa-luan/FINAL-REVIEW.md`: tài liệu kiểm tra cuối.

## 2. Cấu trúc báo cáo

Báo cáo đã có bố cục năm chương:

1. Chương 1 - Tổng quan.
2. Chương 2 - Cơ sở lý thuyết.
3. Chương 3 - Phân tích và thiết kế hệ thống.
4. Chương 4 - Cài đặt và triển khai.
5. Chương 5 - Kết luận và hướng phát triển.

Phần bìa, lời cảm ơn, danh sách thành viên, mục lục cơ bản, tài liệu tham khảo và đánh dấu xác nhận được đưa vào bản Word.

## 3. Hình thức đã áp dụng

- Khổ A4.
- Lề trên/dưới 2 cm, trái 3 cm, phải 2 cm.
- Font Times New Roman cho nội dung.
- Cỡ chữ nội dung 14 pt.
- Khoảng cách dòng 1,5.
- Tiêu đề phân cấp theo Chương/Mục/Mục con.
- Số trang ở chân trang.
- Bảng và hình được chèn trực tiếp vào tài liệu.

## 4. Danh sách nội dung Word đã kiểm tra

Kiểm tra cấu trúc ZIP/XML của DOCX sau khi tạo:

- Khoảng 8.876 từ văn bản trong phần đã trích XML.
- 552 đoạn văn.
- 5 bảng trong DOCX.
- 32 drawing/hình được chèn.
- File DOCX hợp lệ theo chuẩn Office Open XML và mở được bằng Word theo cấu trúc archive.

Không có LibreOffice hoặc công cụ render DOCX sang PDF trong môi trường nên không thể xác nhận số trang in thực tế bằng render visual. Số trang cần được kiểm tra lần cuối trong Microsoft Word sau khi cập nhật mục lục.

## 5. Hình và bảng đã sử dụng

Các sơ đồ trọng yếu được chọn thay cho 30 sơ đồ là:

- Kiến trúc tổng thể.
- Use Case tổng quát, tài khoản, khóa học, bài tập/thi thử, bài nộp/kết quả.
- Sequence đăng nhập, tạo bài tập, làm/nộp bài, chấm/công bố và lưu câu trả lời.
- Activity học bài, tạo bài tập, nộp bài, chấm/công bố và thi thử.
- ERD tổng quan cùng các ERD chi tiết theo nhóm tài khoản, khóa học, bài tập, thi thử và thông báo.

Ảnh giao diện đã được chọn đại diện cho dashboard student/teacher/admin, thi thử, bài tập, kết quả, quản lý khóa học/bài nộp và feedback.

## 6. Căn cứ chính

- `docs/HƯỚNG DẪN HÌNH THỨC VÀ NỘI DUNG TRÌNH BÀY.docx`.
- `README.md`, `docs/README.md`, `docs/tskt.md`.
- `docs/test-report.md`.
- `docs/chuong-3-phan-tich-va-thiet-ke-he-thong.md`.
- `src/db/schema.ts`, `drizzle/`, `src/app/api/**`.
- `docs/diagrams/rendered/`.
- `docs/test-evidence/`.

## 7. Điểm đã đối chiếu

- Schema hiện có 20 bảng theo source/migration mới; không dùng số 19 bảng của snapshot cũ.
- Vai trò student/teacher/admin được đối chiếu với layout và API.
- Firebase được mô tả là luồng Google, không thay thế session PostgreSQL.
- Kết quả test chỉ ghi PASS ở helper/API khi có bằng chứng tương ứng.
- Luồng database thật và E2E được ghi NOT RUN/PARTIAL.
- Không đưa credential, URL production hoặc thông tin nhạy cảm vào báo cáo.

## 8. Thông tin cần người dùng xác nhận

1. Tên đề tài chính thức được duyệt.
2. Tên, học hàm/học vị và thông tin hành chính giảng viên nếu cần chi tiết hơn tài liệu hiện có.
3. Niên khóa chính thức nếu có yêu cầu trong trang bìa.
4. Nếu giáo viên hướng dẫn yêu cầu mẫu phiếu nhận xét cụ thể, cần cung cấp bản mẫu Word/PDF.
5. Nếu muốn đạt mục tiêu 50 trang nội dung theo cách đếm của Microsoft Word, cần mở file và kiểm tra lại sau khi cập nhật mục lục và bố cục cuối.

## 9. Phần chưa thể hoàn thiện do thiếu bằng chứng

- Kiểm thử E2E và PostgreSQL thực.
- Xác nhận migration production đã áp dụng.
- Kiểm thử thành công đăng nhập tài khoản thật và redirect role.
- Xác minh tích hợp Firebase, Resend và Discord.
- Số liệu khảo sát người dùng, hiệu năng, tải đồng thời và tỷ lệ thành công.
- Tên tác giả/năm xuất bản/URL chính thức cho tài liệu tham khảo công nghệ nếu không được cung cấp thêm.
