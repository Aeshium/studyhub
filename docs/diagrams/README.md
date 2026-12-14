# Render sơ đồ StudyHub

## Cài đặt và kiểm tra

Mermaid CLI là development dependency của project. Trên máy mới, cài đúng dependency theo lockfile:

```powershell
npm.cmd ci
```

Kiểm tra CLI:

```powershell
.\node_modules\.bin\mmdc.cmd --version
```

Mermaid CLI dùng Puppeteer và Chrome được lưu trong cache của người dùng, không lưu trong repository. Có thể kiểm tra đường dẫn Chrome bằng:

```powershell
node -e "require('puppeteer').executablePath().then(console.log)"
```

## Render toàn bộ

Từ thư mục gốc repository, chạy:

```powershell
npm.cmd run diagrams:render
```

Script tự tìm các file `.mmd` trong `docs/diagrams` và thư mục con, bỏ qua `rendered`, rồi lưu SVG vào `docs/diagrams/rendered/`. Tên SVG khớp với tên file `.mmd`. Script báo từng file thành công/thất bại, kiểm tra đầu ra có phần tử SVG và tiếp tục nếu một sơ đồ lỗi.

## Render riêng một sơ đồ

Ví dụ:

```powershell
.\node_modules\.bin\mmdc.cmd -i "docs\diagrams\use-case\uc-01-overview.mmd" -o "docs\diagrams\rendered\uc-01-overview.svg"
```

## Khắc phục lỗi Puppeteer/Chrome

- Nếu báo không tìm thấy Chrome, cài browser vào cache Puppeteer rồi thử lại:

  ```powershell
  npm.cmd exec -- puppeteer browsers install chrome
  ```

- Nếu Chrome không khởi chạy, kiểm tra quyền chạy ứng dụng, dung lượng ổ đĩa, antivirus và chính sách proxy/firewall; sau đó chạy lại lệnh cài browser ở trên.
- Nếu PowerShell chặn `npm.ps1`, dùng `npm.cmd` như các lệnh trong hướng dẫn này.
- Cache mặc định của Puppeteer nằm ngoài repository. Không chép browser vào project và không đưa thư mục cache vào Git.
