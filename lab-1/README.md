# Lab 1 — Thiết lập và chạy Mạch Giới

Nhánh tương ứng `lab-1`. Bài này làm quen với cấu trúc dự án và chạy được game trên máy trước khi sửa luật hoặc giao diện.

## Mục tiêu

- Cài đúng các phiên bản thư viện từ `package-lock.json`.
- Phân biệt phần giao diện React với lõi trận đấu TypeScript.
- Mở sảnh, chọn chế độ chơi và đặt nước đầu tiên.

## Chuẩn bị

Cần Git, Node.js 24, npm và trình duyệt hiện đại. Chạy các lệnh sau từ thư mục gốc repo:

```powershell
git fetch origin
git worktree add --detach ../AI_course_lab-game origin/mach-gioi
cd ../AI_course_lab-game/mach-gioi
npm ci
npm run dev
```

Worktree đặt mã game ở thư mục bên cạnh repo. Nếu đã có worktree từ lần trước, dùng lại thư mục đó. Mở URL `Local` do Vite in ra. Nhấn `Ctrl+C` trong terminal để dừng server.

## Thực hành

1. Đọc [hướng dẫn ứng dụng](https://github.com/minhthong-git/AI_course_lab/blob/mach-gioi/mach-gioi/README.md) và xác định vai trò của [App.tsx](https://github.com/minhthong-git/AI_course_lab/blob/mach-gioi/mach-gioi/src/App.tsx) và [engine.ts](https://github.com/minhthong-git/AI_course_lab/blob/mach-gioi/mach-gioi/src/game/engine.ts).
2. Chọn **Cùng bạn bè**, vào trận và đặt một ấn ở ô trống. Thử hủy một nước đang xem trước, sau đó chọn và xác nhận lại.
3. Chạy `npm run typecheck` từ `mach-gioi/` để kiểm tra TypeScript.

## Kết quả cần nộp

- Ghi phiên bản Node, URL local và hai file phụ trách giao diện và luật.
- Mô tả kết quả bàn cờ trước và sau xác nhận. Hủy xem trước giữ nguyên bàn và lượt, xác nhận đặt đúng một ấn và chuyển lượt.
- Ghi kết quả của `npm run typecheck`. Nếu lỗi, ghi thông báo đầu tiên và lệnh gây lỗi.

Tiếp theo là [Lab 2](https://github.com/minhthong-git/AI_course_lab/blob/lab-2/lab-2/README.md).
