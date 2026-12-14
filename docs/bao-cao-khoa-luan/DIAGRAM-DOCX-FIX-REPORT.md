# Báo cáo khắc phục sơ đồ và bố cục hình ảnh DOCX

## 1. Nguyên nhân chính xác của lỗi mất chữ

Kiểm tra trực tiếp file SVG đã xác nhận nguyên nhân là Mermaid 12.2.0 sử dụng nhãn HTML trong `<foreignObject>` cho các sơ đồ ERD, architecture, use-case và activity.

- Trước khi sửa, 6 ERD đều không chứa `<text>` SVG; mỗi ERD chỉ chứa các phần tử `<foreignObject>`.
- Các nhãn ERD được nhúng bằng HTML và CSS từ theme `neo`, đồng thời có font embedded `Recursive Variable` qua `@font-face` base64.
- Microsoft Word không hiển thị đầy đủ hoặc bỏ qua nhãn nằm trong `<foreignObject>` trong quá trình chuyển SVG sang vùng Word. Khung thực thể, đường phân chia, marker quan hệ vẫn còn là hình học SVG, nên biểu hiện giống như mất chữ.
- Sequence diagrams trước đó đã dùng `<text>` SVG và không có `<foreignObject>`, do đó không thuộc cùng nguyên nhân.
- Không phát hiện biến `fill` trắng làm mất chữ trong ERD vì cấu hình hiện tại đã đặt text/label CSS màu tối trên nền trắng. Nguyên nhân chính là kiểu nhãn HTML `<foreignObject>`, không tương thích chặt chẽ với Word, kết hợp font/theme được nhúng.

## 2. File đã thay đổi

- Tạo bản dự phòng: `BAO_CAO_KHOA_LUAN_STUDYHUB.backup.docx`.
- Thay thế bản chính bằng: `BAO_CAO_KHOA_LUAN_STUDYHUB.docx`.
- Thêm cấu hình Mermaid: `docs/diagrams/mermaid.config.json`.
- Cập nhật: `scripts/render-diagrams.mjs`.
- Cập nhật trình sinh DOCX: `docs/bao-cao-khoa-luan/tools/generate-report.js`.
- Không sửa `.mmd`, không sửa nội dung nghiệp vụ hoặc nội dung các chương trong Markdown.
- Giữ lại file PDF kiểm tra: `BAO_CAO_KHOA_LUAN_STUDYHUB.pdf`.

## 3. Cấu hình Mermaid CLI đã điều chỉnh

Đã cấu hình Mermaid CLI bằng `docs/diagrams/mermaid.config.json` với:

- `theme: base`;
- `look: classic`;
- `htmlLabels: false`;
- font family Arial;
- màu chữ `#111111`;
- nền trắng và đường kẻ đen/xám;
- `flowchart.htmlLabels: false`;
- `sequence.htmlLabels: false`;
- `er.useMaxWidth: true`;
- kích thước thực thể ERD được tăng và bố cục màu đen/trắng rõ ràng;
- mmdc chạy với nền trắng `-b white`;
- `--no-font-embed` để loại bỏ font base64 phụ thuộc rendering của Word.

Script render hàng loạt đã truyền `--configFile`, nền trắng và `--no-font-embed`.

## 4. Số lượng sơ đồ đã render lại

Đã render lại toàn bộ 30 sơ đồ:

- 6 ERD;
- 9 Activity;
- 9 Sequence;
- 5 Use Case;
- 1 kiến trúc tổng thể.

Kết quả: `30 succeeded; 0 failed`.

Ngoài SVG, script tạo PNG độ phân giải cao cho 6 ERD để DOCX có phương án raster tương thích tốt nhất với Microsoft Word:

- `erd-00-overview.png`;
- `erd-01-accounts-auth.png`;
- `erd-02-courses-learning-content.png`;
- `erd-03-assignments-submissions.png`;
- `erd-04-mock-exams-attempts.png`;
- `erd-05-notifications-feedback.png`.

## 5. Sơ đồ còn lỗi

Không còn phát hiện `<foreignObject>` trong 30 SVG sau render lại.

Kiểm tra toàn bộ cho thấy tất cả 30 SVG đều chứa nhãn dạng `<text>` hoặc đã được Mermaid chuyển sang cách render native tương thích hơn. Các ERD 01, 02, 03, 04, 05 và các sơ đồ nhỏ được kiểm tra trực tiếp có đủ tên thực thể và cột. ERD 00 là sơ đồ tổng quan có mật độ cao; báo cáo ưu tiên ERD chi tiết và sử dụng PNG độ phân giải cao cho ERD 00 thay vì phóng SVG quá nhỏ.

## 6. Trang Word đã kiểm tra

Microsoft Word tính toán lại và xác nhận bản DOCX cuối có **50 trang**.

Microsoft Word đã mở DOCX và xuất thành công PDF để kiểm tra:

- PDF có 50 trang theo extraction PDF.
- Các trang chứa mục ERD được xác định ở trang 29–33.
- Mục này cần được kiểm tra trong Word/PDF bằng chế độ 100% để đánh giá chữ nhỏ ở màn hình cụ thể.

## 7. Kết quả kiểm tra SVG/PNG và DOCX/PDF

### SVG

- 30/30 SVG có phần tử `<svg>` hợp lệ.
- 30/30 SVG không còn `<foreignObject>`.
- Đã loại embedded `@font-face` khỏi SVG.
- Các ERD mẫu được kiểm tra trực tiếp:
  - `erd-01-accounts-auth.svg`: 87 `<text>`, 0 `<foreignObject>`;
  - `erd-03-assignments-submissions.svg`: 164 `<text>`, 0 `<foreignObject>`.

### PNG

Đã kiểm tra trực tiếp ảnh ERD 01, 03 và 00:

- Tên thực thể hiển thị rõ;
- Tên cột, PK/FK hiển thị rõ;
- Nền trắng và chữ đen có độ tương phản cao;
- Không phát hiện chữ trắng trên nền trắng;
- Không phát hiện thuộc tính bị xóa trong các ERD.

### DOCX

- Số drawing: 32.
- Số bảng: 5.
- Số đoạn: 552.
- Khoảng 8.876 từ văn bản.
- 32 hình đều được chèn trong archive.
- 6 ERD dùng PNG trong Word để tránh vấn đề SVG/foreignObject.

### PDF

- Xuất PDF bằng Microsoft Word thành công.
- PDF 50 trang.
- Không phát hiện mục ERD bị tràn ra ngoài vùng trang trong quá trình export bằng Word.

## 8. Bố cục đã khắc phục

- Hình ERD được chuyển sang PNG độ phân giải cao để tránh lỗi mất nhãn trong Word.
- Hình và chú thích được đặt sát nhau.
- Kích thước hình được giới hạn theo chiều ngang và chiều cao A4.
- Các paragraph tiêu đề H1/H2/H3 có `keepNext` và `keepLines`.
- Paragraph chứa hình có `keepNext` để không để chú thích ở trang khác.
- Caption có `keepLines`.
- ERD dùng giới hạn chiều cao riêng, tránh hình quá cao hoặc bị cắt thành hai trang.
- Tỷ lệ ảnh được giữ nguyên; không kéo méo.
- Không ép toàn bộ hình vào một trang.
- Bản DOCX mới có 50 trang theo thống kê Word.

## 9. Vấn đề chưa thể giải quyết

- Không có công cụ LibreOffice trong môi trường; thay thế bằng export PDF thực tế bằng Microsoft Word COM.
- Không thể tự kết luận bố cục bằng mắt trên mọi trang khi không có công cụ render từng trang PDF thành ảnh. Tuy nhiên, đã kiểm tra trực tiếp các PNG ERD, cấu trúc DOCX, số trang Word và PDF export.
- Ảnh giao diện thực tế ngoài hình sơ đồ không được thay đổi.
- Các page break, khoảng trắng hoặc ranh giới trang cuối vẫn phụ thuộc font Word cục bộ và cài đặt Microsoft Word của máy người dùng; cấu trúc keep-together đã được áp dụng để giảm lỗi.
