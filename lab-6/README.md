# Lab 6 — Lưu và khôi phục tiến trình

Nhánh tương ứng `lab-6`. Đọc [Lab 5](../lab-5/README.md) để nắm dữ liệu trận và hành trình.

## Mục tiêu

- Kiểm tra lưu cục bộ và tiếp tục đúng ván.
- Hiểu phiên bản dữ liệu, kiểm tra cấu trúc và bản lưu dự phòng.
- Phân biệt dữ liệu hỏng với lỗi không thể ghi bộ nhớ.

## Thực hành

1. Mở game trong một hồ sơ trình duyệt thử nghiệm, đặt vài nước, ghi tọa độ và lượt. Tải lại trang và chọn **Tiếp tục**. So sánh bàn, lượt, nhân vật và tình trạng mạch.
2. Đọc các hàm `saveRun`, `loadRun` và `validateRunState` trong [storage.ts](../mach-gioi/src/game/storage.ts). Xác định thứ tự ghi bản dự phòng và bản chính.
3. Dùng [storage.test.ts](../mach-gioi/src/game/storage.test.ts) để kiểm tra JSON hỏng, phiên bản không tương thích và lỗi dung lượng. Thực hiện các ca dữ liệu lỗi trong test hoặc hồ sơ thử nghiệm riêng để giữ tiến trình đang chơi.

```powershell
cd mach-gioi
npm test -- src/game/storage.test.ts
```

## Kết quả cần nộp

- Nhật ký trạng thái trước tải lại và sau khôi phục.
- Bảng ba ca kiểm tra gồm bản chính hợp lệ, bản chính hỏng có bản dự phòng và cả hai không hợp lệ. Ghi dữ liệu được phục hồi hoặc thông báo thực tế ở mỗi ca.
- Nêu lý do không dùng bản chính bị hỏng để ghi đè bản dự phòng hợp lệ.
