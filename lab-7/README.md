# Lab 7 — Giao diện, bàn phím và kiểm thử hồi quy

Nhánh tương ứng `lab-7`. Dùng [Lab 1](https://github.com/minhthong-git/AI_course_lab/blob/lab-1/lab-1/README.md) để khởi động web và [Lab 3](https://github.com/minhthong-git/AI_course_lab/blob/lab-3/lab-3/README.md) để dựng thế có mạch.

Các lệnh dùng thư mục mã game riêng được tạo theo [Lab 1](https://github.com/minhthong-git/AI_course_lab/blob/lab-1/lab-1/README.md). Bắt đầu từ thư mục gốc của repo lab, trừ khi bước đó ghi rõ thư mục khác.

## Mục tiêu

- Kiểm tra đường đi từ chọn ô đến xem trước, hủy hoặc xác nhận.
- Dùng được bàn cờ bằng bàn phím và xem bố cục màn hình hẹp.
- Viết báo cáo lỗi có bước tái hiện và kết quả mong đợi.

## Thực hành

1. Trong [App.tsx](https://github.com/minhthong-git/AI_course_lab/blob/mach-gioi/mach-gioi/src/App.tsx), tìm phần xử lý chọn ô, xác nhận và cấu hình focus. Xem [Dialog.tsx](https://github.com/minhthong-git/AI_course_lab/blob/mach-gioi/mach-gioi/src/components/Dialog.tsx) để hiểu cách đóng cửa sổ hướng dẫn.
2. Dùng Tab để tới bàn cờ, phím mũi tên để di chuyển, Enter/Space để chọn một ô. Thử Escape để hủy, rồi chọn lại và xác nhận. Kiểm tra nhãn ô và trạng thái focus.
3. Thử ở kích thước gần `390 × 844` và `1280 × 800`. Kiểm tra bàn còn thao tác được, nút xác nhận không bị che và đổi kích thước không làm mất ván.
4. Tạo mạch, quan sát ký hiệu quân ngủ, mục tiêu hợp lệ và số lượt còn lại. Bật giảm chuyển động trong **Tùy chọn**. Ghi lỗi cụ thể nếu có.

```powershell
cd ../AI_course_lab-game/mach-gioi
npm run check
```

## Kết quả cần nộp

- Bảng ca thử theo kích thước, thao tác, mong đợi và kết quả thực tế.
- Nếu thấy lỗi, ghi trình duyệt, tọa độ/thế cờ, các bước và phạm vi dự kiến sửa theo [Claude.md](https://github.com/minhthong-git/AI_course_lab/blob/mach-gioi/Claude.md).
- Ghi kết quả lint, kiểm tra kiểu và test tách biệt với kết quả thử giao diện thủ công.
