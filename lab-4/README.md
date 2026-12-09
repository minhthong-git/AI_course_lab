# Lab 4 — Đối thủ máy và quyết định chiến thuật

Nhánh tương ứng `lab-4`. Đọc [Lab 2](https://github.com/minhthong-git/AI_course_lab/blob/lab-2/lab-2/README.md) và [Lab 3](https://github.com/minhthong-git/AI_course_lab/blob/lab-3/lab-3/README.md) trước khi phân tích bot.

Các lệnh dùng thư mục mã game riêng được tạo theo [Lab 1](https://github.com/minhthong-git/AI_course_lab/blob/lab-1/lab-1/README.md). Bắt đầu từ thư mục gốc của repo lab, trừ khi bước đó ghi rõ thư mục khác.

## Mục tiêu

- Hiểu bot tìm hành động hợp lệ và đánh giá đe dọa.
- Phân biệt phát hiện nước thắng ngay, nước phòng thủ và tìm kiếm có giới hạn.
- Kiểm tra bot qua cùng hàm xác thực như người chơi.

## Thực hành

1. Đọc `chooseBotAction` trong [bot.ts](https://github.com/minhthong-git/AI_course_lab/blob/mach-gioi/mach-gioi/src/game/bot.ts). Ghi đầu vào, đầu ra và phần gọi [engine.ts](https://github.com/minhthong-git/AI_course_lab/blob/mach-gioi/mach-gioi/src/game/engine.ts).
2. Chạy kiểm thử bot. Trong [bot.test.ts](https://github.com/minhthong-git/AI_course_lab/blob/mach-gioi/mach-gioi/src/game/bot.test.ts), chọn một thế bot thắng và một thế cần kỹ năng can thiệp vào hai điểm. Giải thích điều gì xảy ra nếu bot chỉ đặt một quân.
3. Chơi một ván **Đấu luyện**. Ghi ít nhất hai nước của bot cùng lý do khả dĩ dựa trên thế cờ quan sát được. Phân biệt quan sát với suy đoán về cách bot chấm điểm.

```powershell
cd ../AI_course_lab-game/mach-gioi
npm test -- src/game/bot.test.ts
```

## Kết quả cần nộp

- Bảng gồm thế cờ, hành động dự đoán, hành động thực tế và kết quả kiểm tra tính hợp lệ.
- Giải thích tại sao bot dùng `applyAction` thay vì tự sửa bàn.
- Nêu một giới hạn của tìm kiếm có cắt bớt nước đi. Các ca kiểm thử chứng minh từng hành vi cụ thể, chưa xác nhận mức độ cân bằng của toàn game.
