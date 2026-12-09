# Lab 5 — Hành trình, nhân vật và nâng cấp

Nhánh tương ứng `lab-5`. Cần hiểu kỹ năng và chi phí ngủ mạch theo [Lab 3](https://github.com/minhthong-git/AI_course_lab/blob/lab-3/lab-3/README.md).

Các lệnh dùng thư mục mã game riêng được tạo theo [Lab 1](https://github.com/minhthong-git/AI_course_lab/blob/lab-1/lab-1/README.md). Bắt đầu từ thư mục gốc của repo lab, trừ khi bước đó ghi rõ thư mục khác.

## Mục tiêu

- Phân biệt trạng thái một trận với trạng thái cả hành trình.
- Theo dõi phần thưởng, chuyển trận và thử lại.
- Giải thích lựa chọn nâng cấp dựa trên phạm vi và thời gian hồi phục.

## Thực hành

1. Đọc định nghĩa nhân vật, nâng cấp và ba trận trong [content.ts](https://github.com/minhthong-git/AI_course_lab/blob/mach-gioi/mach-gioi/src/game/content.ts).
2. Truy vết `recordMatch`, `getRewardChoices`, `selectReward` và `retryStage` trong [run.ts](https://github.com/minhthong-git/AI_course_lab/blob/mach-gioi/mach-gioi/src/game/run.ts). Ghi trường dữ liệu được tạo mới và trường được giữ khi qua trận hoặc thử lại.
3. Mở **Hành trình** và kiểm tra màn giới thiệu trận. Nếu thắng, thử một lựa chọn nâng cấp hoặc giữ nguyên. Dùng các tình huống trong [run.test.ts](https://github.com/minhthong-git/AI_course_lab/blob/mach-gioi/mach-gioi/src/game/run.test.ts) để kiểm tra chuyển trận khi chưa chơi hết hành trình.
4. So sánh luật ở Tâm Mạch với trận đầu. Kiểm tra bên đi trước và chi phí ngủ bổ sung áp dụng cho cả hai bên.

```powershell
cd ../AI_course_lab-game/mach-gioi
npm test -- src/game/run.test.ts
```

## Kết quả cần nộp

- Sơ đồ luồng từ đang chơi đến thắng, chọn thưởng, sang trận hoặc thử lại khi thua/hòa.
- So sánh một nâng cấp với phương án giữ nguyên. Nêu thay đổi có thể quan sát được trên bàn và cái giá phải trả.
- Ghi kết quả test cho việc không nhận thưởng hai lần và không mất nâng cấp đã chọn khi thử lại.
