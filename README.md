# AI_course_lab

## Mạch Giới

Game caro chiến thuật nhập vai: **Dệt thế cờ, đánh thức chiến trường.**

Mã ứng dụng nằm trong [`mach-gioi/`](./mach-gioi/README.md). Hai Trận sư dùng đội hình ba quân để kích hoạt kỹ năng, đánh đổi bằng thời gian ngủ mạch. Có hành trình ba trận, nâng cấp có đánh đổi, đấu luyện với bot và hai người trên cùng thiết bị.

```powershell
cd mach-gioi
npm ci
npm run dev
```

Tài liệu dự án:

- [Spec.md](./Spec.md): mục tiêu, luật và tiêu chí nghiệm thu.
- [Plan.md](./Plan.md): lộ trình và trạng thái triển khai.
- [Claude.md](./Claude.md): quy chuẩn phát triển, kiểm thử, sửa lỗi và chống trùng code.

Nhánh `huy` chứa mã ứng dụng và đầy đủ tám bài thực hành. Các nhánh lab là mốc tích lũy theo thứ tự, dùng chung một bản mã Mạch Giới. Chủ đề được xây dựng từ dự án hiện có.

| Nhánh | Thư mục | Chủ đề |
| --- | --- | --- |
| `lab-1` | [lab-1/](./lab-1/README.md) | Thiết lập và chạy Mạch Giới |
| `lab-2` | [lab-2/](./lab-2/README.md) | Dữ liệu bàn cờ và luật thắng |
| `lab-3` | [lab-3/](./lab-3/README.md) | Dệt mạch, khai mạch và hồi phục |
| `lab-4` | [lab-4/](./lab-4/README.md) | Đối thủ máy và quyết định chiến thuật |
| `lab-5` | [lab-5/](./lab-5/README.md) | Hành trình, nhân vật và nâng cấp |
| `lab-6` | [lab-6/](./lab-6/README.md) | Lưu và khôi phục tiến trình |
| `lab-7` | [lab-7/](./lab-7/README.md) | Giao diện, bàn phím và kiểm thử hồi quy |
| `lab-8` | [lab-8/](./lab-8/README.md) | Build web, Android và bàn giao |

Ví dụ mở Lab 3 sau khi clone repo:

```powershell
git fetch origin
git switch lab-3
```

Mở `lab-3/README.md` trong nhánh đó. Mỗi README có mục tiêu, các bước thực hành và kết quả cần nộp.
