# Lab 2 — Dữ liệu bàn cờ và luật thắng

Nhánh tương ứng `lab-2`. Cần chạy được dự án theo [Lab 1](https://github.com/minhthong-git/AI_course_lab/blob/lab-1/lab-1/README.md).

Các lệnh dùng thư mục mã game riêng được tạo theo [Lab 1](https://github.com/minhthong-git/AI_course_lab/blob/lab-1/lab-1/README.md). Bắt đầu từ thư mục gốc của repo lab, trừ khi bước đó ghi rõ thư mục khác.

## Mục tiêu

- Đọc được kiểu `GameState`, `GameAction` và `RuleSet`.
- Truy vết một nước đặt từ xác thực đến kết quả trận.
- Giải thích khác biệt giữa luật caro nền và Mạch Trận qua cùng bộ kiểm tra chuỗi.

## Thực hành

1. Đọc [types.ts](https://github.com/minhthong-git/AI_course_lab/blob/mach-gioi/mach-gioi/src/game/types.ts) và ghi lại vị trí lưu bàn, lượt hiện tại, kết quả và mạch của hai bên.
2. Trong [engine.ts](https://github.com/minhthong-git/AI_course_lab/blob/mach-gioi/mach-gioi/src/game/engine.ts), lần theo `createGame`, `applyAction` và `findWinningLines`. Với bàn 15 × 15, xác định ô ứng với chỉ số `112` và lý do phải kiểm tra cột khi quét hàng.
3. Dùng [engine.test.ts](https://github.com/minhthong-git/AI_course_lab/blob/mach-gioi/mach-gioi/src/game/engine.test.ts) để tìm các ca kiểm tra bốn hướng và chuỗi dài. So sánh chuỗi sáu quân hoạt động ở hai cấu hình luật.
4. Thử đặt vào ô đã có quân trong chế độ **Cùng bạn bè** và quan sát lượt.

Từ thư mục `mach-gioi/`, chạy:

```powershell
npm test -- src/game/engine.test.ts
```

## Kết quả cần nộp

- Bảng so sánh hai cấu hình cho chuỗi đúng năm bị chặn hai đầu và chuỗi sáu quân. Theo [đặc tả](https://github.com/minhthong-git/AI_course_lab/blob/mach-gioi/Spec.md), cả hai trường hợp đều thắng trong Mạch Trận nếu các quân đang thức. Caro nền không tính thắng trên trục đó.
- Lệnh kiểm thử và kết quả thực tế.
- Giải thích vì sao nước không hợp lệ phải giữ nguyên bàn, lượt và kết quả.
