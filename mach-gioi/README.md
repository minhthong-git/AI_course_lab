# MẠCH GIỚI

**Dệt thế cờ, đánh thức chiến trường.** Bản chơi thử của game caro kết hợp chiến thuật theo lượt và lựa chọn phát triển nhân vật.

## Chạy trên máy

Yêu cầu Node.js 24 và npm. Từ thư mục này:

```powershell
npm ci
npm run dev
```

Mở địa chỉ Local mà Vite in ra. Dữ liệu ván/hành trình lưu trong trình duyệt hiện tại; không tự đồng bộ giữa thiết bị hoặc trình duyệt.

```powershell
npm run check
npm run build
npm run preview
```

`check` chạy lint, TypeScript và Vitest. `build` tạo `dist/`, bao gồm service worker để dùng lại tài nguyên đã tải khi mất mạng. Bản dev không đăng ký service worker. Sau lần tải bản production thành công và cache được cài đặt, có thể mở lại offline. Thay đổi bản ứng dụng được áp dụng khi các cửa sổ dùng bản cũ đã đóng để tránh thay luật giữa phiên.

## Cách chơi

- Nối từ năm quân **đang thức** liên tiếp để thắng Mạch Trận; bị chặn hai đầu vẫn thắng.
- Mỗi lượt đặt một quân hoặc dùng một kỹ năng. Chọn ô để xem trước, chọn mạch nếu có, rồi xác nhận. Hủy preview không tiêu lượt.
- Khi đặt quân, có thể chỉ định một đoạn ba quân liên tiếp chứa quân mới làm mạch. Mạch sẵn sàng sau một lượt đối thủ.
- **Dệt Sư:** chuyển đồng thời hai quân ngoài mạch nguồn tới hai ô trống hợp lệ.
- **Trấn Sư:** khóa đồng thời hai ô trống quanh mạch trong một lượt đối thủ.
- Dùng kỹ năng khiến ba quân nguồn ngủ; chúng vẫn chiếm ô nhưng không nối đường thắng. Nguồn thức lại ở đầu lượt riêng `k + 2`, cộng thêm thời gian từ nâng cấp/quy tắc trận.
- Dùng phím mũi tên để di chuyển trên bàn, Enter/Space để chọn và xác nhận. Có hướng dẫn, tùy chọn âm thanh và giảm chuyển động.

Ba chế độ: hành trình ba trận, đấu luyện một trận với bot, và song đấu hai người cùng thiết bị. Hành trình cho chọn nâng cấp hoặc giữ nguyên để tránh tăng thời gian ngủ. Thua/hòa cho phép thử lại trận đang chơi, giữ các lựa chọn trước đó. Thủ lĩnh đi trước và khiến kỹ năng của cả hai bên cần thêm một lượt hồi phục; luật được báo trước trận.

## Cấu trúc và nguyên tắc

```text
src/game/types.ts       Hợp đồng dữ liệu
src/game/engine.ts      Luật, xác thực, hành động/hiệu ứng nguyên tử
src/game/bot.ts         Đối thủ máy dùng chung luật
src/game/content.ts     Nhân vật, nâng cấp và các trận
src/game/run.ts         Hành trình và phần thưởng
src/game/storage.ts     Lưu/khôi phục có kiểm tra schema và bản dự phòng
src/App.tsx             Luồng tương tác và giao diện
scripts/generate-sw.mjs Cache offline theo phiên bản build
```

Không sao chép engine cho web, app hoặc từng nhân vật. Quy tắc nền caro truyền thống là cấu hình kiểm thử của cùng core. Chi tiết thiết kế và các cổng nghiệm thu ở [Spec.md](../Spec.md), [Plan.md](../Plan.md) và [Claude.md](../Claude.md).

## Android

Cấu hình Capacitor dùng lại chính bundle web và core. Có thể tạo/đồng bộ dự án Android bằng:

```powershell
npm run build
npx cap add android
npx cap sync android
npx cap open android
```

Chỉ chạy `cap add android` nếu chưa có thư mục Android. Build bằng Android Studio hoặc Gradle wrapper trong `android/`, với Android SDK và JDK tương thích. Không commit `local.properties`, khóa ký hoặc sản phẩm build. Bản ký debug dùng để thử nghiệm; phát hành store cần cấu hình ký phát hành riêng.

## Trạng thái kiểm chứng

Đây là bản chơi thử đang được kiểm chứng. Các kiểm thử tự động tập trung luật, giao dịch kỹ năng, bot, chuyển trận và dữ liệu lưu; không thay thế thử trải nghiệm với người chơi thật. Chưa có kết luận về cân bằng, độ hấp dẫn hoặc tính độc nhất trên thị trường. Kết quả build/test thực tế và giới hạn môi trường được ghi trong [VALIDATION.md](./VALIDATION.md).

Không có tài khoản, thanh toán, quảng cáo hoặc dịch vụ theo dõi. Dữ liệu chơi được xử lý cục bộ.
