# Lab 3 — Dệt mạch, khai mạch và hồi phục

Nhánh tương ứng `lab-3`. Cần hiểu dữ liệu bàn và hành động theo [Lab 2](https://github.com/minhthong-git/AI_course_lab/blob/lab-2/lab-2/README.md).

Các lệnh dùng thư mục mã game riêng được tạo theo [Lab 1](https://github.com/minhthong-git/AI_course_lab/blob/lab-1/lab-1/README.md). Bắt đầu từ thư mục gốc của repo lab, trừ khi bước đó ghi rõ thư mục khác.

## Mục tiêu

- Theo dõi quá trình mạch chờ, sẵn sàng, được tiêu thụ và quân nguồn thức lại.
- So sánh Chuyển Ấn của Dệt Sư với Khóa Ô của Trấn Sư.
- Kiểm tra tính nguyên tử khi một trong hai mục tiêu kỹ năng không hợp lệ.

## Thực hành

1. Mở **Cùng bạn bè**, chọn Dệt Sư cho X. Lần lượt đặt `H8`, `I8`, `J8` cho X, xen kẽ O đặt xa vùng đó. Chọn mạch gồm ba ô này ở nước thứ ba của X.
2. Sau lượt O, đặt thêm `H10` và `J10` cho X ở hai lượt riêng, giữ mạch cũ. Khi đến lượt X tiếp theo, dùng Chuyển Ấn để chuyển chúng tới `H9` và `J9` nếu các đích còn trống.
3. Sau khi xác nhận, kiểm tra hai quân được chuyển, ba quân nguồn vẫn chiếm ô nhưng tạm ngủ. Nếu X dùng kỹ năng ở lượt riêng `k`, kiểm tra quân còn ngủ ở lượt `k + 1` và thức ở đầu lượt `k + 2`. Dùng cấu hình song đấu mặc định để tránh thay đổi thời gian ngủ do nâng cấp.
4. Chọn lại với Trấn Sư và xác minh hai ô trống kề mạch bị khóa trong lượt đối thủ. Đối chiếu ca kiểm thử từ chối mục tiêu sai trong [engine.test.ts](https://github.com/minhthong-git/AI_course_lab/blob/mach-gioi/mach-gioi/src/game/engine.test.ts).

```powershell
cd ../AI_course_lab-game/mach-gioi
npm test -- src/game/engine.test.ts
```

## Kết quả cần nộp

- Ghi tọa độ mạch, số lượt riêng trước và sau khai mạch, cùng thời điểm thức lại.
- Nêu một thế muốn giữ mạch để nối năm và một thế đáng đổi mạch lấy kỹ năng.
- Khi kiểm tra đích sai, xác nhận không có dịch chuyển/phong ấn một phần và lượt không bị tiêu hao.
