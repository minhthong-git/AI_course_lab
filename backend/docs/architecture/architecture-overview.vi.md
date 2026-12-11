# Kiến trúc FreshFriends theo project hiện tại

Đối chiếu source ngày **12/11/2026**. Hệ thống gồm một frontend Expo dùng chung cho Android, iOS và web; một backend Node.js/Express viết bằng TypeScript; MongoDB và các dịch vụ tích hợp bên ngoài.

**Thông tin triển khai do chủ dự án xác nhận:** backend đang được triển khai trên **Render**; email OTP được gửi qua **Brevo SMTP**. Việc rà soát này không đăng nhập hoặc kiểm tra hạ tầng đang chạy. MongoDB Atlas được mô tả trong tài liệu dự án; chưa kiểm tra cụm thực tế. Nơi hosting frontend web chưa được xác nhận.

## Các sơ đồ

- [File draw.io có thể chỉnh sửa](current-architecture.drawio)
- [Tổng quan kiến trúc — PNG](architecture-overview.png) · [SVG](architecture-overview.svg)
- [Luồng thanh toán](payment-flow.png)
- [Mô hình thực thi và đồng bộ](execution-model.png)
- [Build và triển khai](build-deployment.png)

Đường gọi lúc ứng dụng chạy cần được đọc riêng với đường build/phân phối. Các kết nối trong sơ đồ mô tả chức năng đã có trong source; chúng không chứng minh mọi tích hợp đều đang bật hoặc đã được kiểm thử trên production.

## Các thành phần khi ứng dụng chạy

| Thành phần | Vai trò và kết nối | Bằng chứng |
|---|---|---|
| Frontend Expo / React Native / React Native Web | Cùng một codebase chạy trên điện thoại và trình duyệt. Web mở Landing hoặc màn thanh toán sau khi quay lại từ payOS; native mở Login. Các màn quản trị cũng thuộc frontend này. | [package.json](../../../frontend/package.json#L6), [App.tsx](../../../frontend/App.tsx#L47) |
| API trên Render | Một ứng dụng Node.js/Express/TypeScript tổ chức theo routes → controllers → services → models. Frontend gọi REST/JSON và multipart upload qua HTTP(S); phiên đăng nhập dùng Bearer JWT. | [server.ts](../../src/server.ts#L7), [app.ts](../../src/app.ts#L15), [apiClient.ts](../../../frontend/src/services/apiClient.ts#L5) |
| MongoDB / Mongoose | Backend đọc, ghi nghiệp vụ và lưu kết quả quét, thực phẩm, tài khoản, household, thực đơn, thanh toán. Frontend truy cập dữ liệu qua API. Atlas là nền tảng được tài liệu mô tả, chưa xác minh cụm trực tiếp. | [database.ts](../../src/config/database.ts#L72), [README backend](../../README.md#L12) |
| Cloudinary | Frontend gửi ảnh cho backend; backend upload lên Cloudinary, lưu/trả URL. Frontend tải ảnh từ URL Cloudinary khi hiển thị. Ảnh quét còn lưu nguồn ảnh và vùng crop. | [uploadRoutes.ts](../../src/routes/uploadRoutes.ts#L25), [scanBatchService.ts](../../src/services/scanBatchService.ts#L33) |
| Google Gemini API | Backend gọi trực tiếp SDK TypeScript để nhận diện thực phẩm/hóa đơn, phân loại, gợi ý công thức và trích xuất video. Không có service Python hoặc Hugging Face riêng trong luồng source này. | [scanRecognitionService.ts](../../src/services/scanRecognitionService.ts#L1), [aiRecipeProvider.ts](../../src/services/aiRecipeProvider.ts#L1), [videoRecipeExtractor.ts](../../src/services/videoRecipeExtractor.ts#L1) |
| OpenRouteService | Backend gọi API POI để tìm địa điểm/cửa hàng gần vị trí được gửi lên. Tách dịch vụ này khỏi Google OAuth và Gemini. | [mapsService.ts](../../src/services/mapsService.ts#L1), [POI request](../../src/services/mapsService.ts#L65) |
| Brevo SMTP / Nodemailer | Backend dùng Nodemailer gửi OTP tới hộp thư người dùng qua SMTP. Brevo là nhà cung cấp được chủ dự án xác nhận; source đọc cấu hình SMTP chung. | [mail.ts](../../src/config/mail.ts#L53), [createTransport](../../src/config/mail.ts#L66), [mailer.ts](../../src/utils/mailer.ts#L3) |
| Expo Push Service | Native app lấy Expo Push Token rồi gửi token lên API. Backend gửi thông báo qua Expo Push API tới thiết bị. Luồng đăng ký token hiện bỏ qua web và Expo Go. | [pushNotificationService.ts](../../../frontend/src/services/pushNotificationService.ts#L51), [sendPushNotification.ts](../../src/utils/sendPushNotification.ts#L25) |
| Google OAuth | Frontend thực hiện đăng nhập Google và gửi access token cho backend. Backend gọi Google `userinfo`, xử lý tài khoản rồi phát JWT của ứng dụng. | [LoginScreen.tsx](../../../frontend/src/features/auth/screens/LoginScreen.tsx#L98), [authController.ts](../../src/controllers/authController.ts#L97), [authService.ts](../../src/services/authService.ts#L146) |

Các mũi tên chính: **frontend ↔ API Render ↔ MongoDB**; **API → Gemini / OpenRouteService / Brevo / Expo Push / Cloudinary**; **frontend ← ảnh Cloudinary**. Google OAuth và thanh toán có các đường gọi riêng như mô tả bên dưới. Không đặt EAS Build giữa frontend và API.

## Hai luồng thanh toán cùng tồn tại

### Family trên web: payOS

1. Chủ household chọn gói trên web; frontend gọi API tạo checkout. Backend kiểm tra quyền và gói, ghi giao dịch PENDING, gọi payOS tạo liên kết thanh toán.
2. Trình duyệt mở trang checkout của payOS. URL quay lại giúp frontend hiển thị/tra cứu đơn; URL này tự nó không cấp quyền Family.
3. payOS gửi webhook tới API. Backend kiểm tra chữ ký, đối chiếu thông tin giao dịch và truy vấn lại trạng thái từ payOS trước khi xử lý kết quả.
4. Backend dùng MongoDB transaction khi áp dụng kết quả đã xác minh, cập nhật payment/subscription và trạng thái liên quan. Source có xử lý webhook lặp và marker đã cấp quyền; đây không phải cam kết hệ thống không thể lỗi.
5. Web kiểm tra trạng thái qua API mỗi 5 giây khi PENDING, tối đa 12 lượt trong đợt polling, bỏ qua lúc tab ẩn và kiểm tra lại khi focus. API tra trạng thái cũng có thể đối soát một webhook bị bỏ lỡ.

Nguồn: [payment routes](../../src/routes/paymentRoutes.ts#L8), [tạo giao dịch](../../src/services/paymentService.ts#L193), [áp dụng kết quả](../../src/services/paymentService.ts#L249), [truy vấn provider và webhook](../../src/services/paymentService.ts#L302), [polling web](../../../frontend/src/features/subscription/components/FamilyPlanPanel.tsx#L88).

### Premium cá nhân trên native: RevenueCat

Native app dùng RevenueCat SDK cho thao tác mua/khôi phục qua App Store hoặc Google Play trên bản ứng dụng hỗ trợ. RevenueCat gửi webhook tới API; backend kiểm tra authorization đã cấu hình và đồng bộ subscription/payment cá nhân. Đây là luồng vẫn còn trong project, không bị payOS thay thế.

Nguồn: [RevenueCat SDK](../../../frontend/src/features/subscription/services/revenueCatService.ts#L16), [mua và khôi phục](../../../frontend/src/features/subscription/services/revenueCatService.ts#L56), [webhook route](../../src/routes/paymentRoutes.ts#L6), [xử lý RevenueCat](../../src/services/paymentService.ts#L39).

## Tác vụ nền và đồng bộ

| Cơ chế | Cách thực thi hiện tại | Hệ quả khi vẽ/triển khai |
|---|---|---|
| Scan job | Queue là `Map` trong bộ nhớ của API; mặc định 2 job xử lý đồng thời, tối đa 10 job queued/processing và 2 job active mỗi user; timeout xử lý 60 giây. Job đã kết thúc được dọn khi quá 180 giây tính từ lúc tạo, trong lần sweep. | Đặt queue bên trong API process. Restart làm mất job trong RAM; không vẽ Redis, message broker hoặc worker service độc lập. |
| Nhắc thực phẩm | Timer trong API gọi kiểm tra lần đầu sau khoảng 10 giây rồi định kỳ mỗi 6 giờ. | Không mô tả là cron/cloud scheduler độc lập. Mỗi process khởi động đều có timer riêng. |
| Đồng bộ household | Frontend làm mới qua REST khi focus/foreground; khi bật polling, khoảng nghỉ cơ bản là 20 giây và tăng khi lỗi, tối đa 120 giây. | Không vẽ WebSocket hoặc hứa đồng bộ tức thời. |
| Trạng thái thanh toán | Web polling REST và webhook provider cùng hỗ trợ cập nhật trạng thái. | Phân biệt webhook server-to-server với polling frontend-to-API. |

Nguồn: [scanJobManager.ts](../../src/services/scanJobManager.ts#L18), [giới hạn active](../../src/services/scanJobManager.ts#L74), [notificationJob.ts](../../src/jobs/notificationJob.ts#L30), [useHouseholdSync.ts](../../../frontend/src/hooks/useHouseholdSync.ts#L9).

Nếu triển khai nhiều API instance, queue và timer trong bộ nhớ cần được xem xét riêng: các instance không chia sẻ `Map`, và scheduler có thể chạy lặp. Source hiện chưa có hạ tầng shared queue; tài liệu backend cũng nêu hạn chế này ([README](../../README.md#L37)).

## Build, triển khai và development

| Nhánh | Cách thể hiện đúng |
|---|---|
| Backend | Source TypeScript → `npm run build` (`tsc`) → `dist/server.js` → Node.js runtime trên **Render**. Render đã được chủ dự án xác nhận; lệnh build/start của source chưa được đối chiếu với cấu hình dashboard đang chạy. |
| Native | Source Expo → **EAS Build** → bản cài Android/iOS → thiết bị. `eas.json` có development/internal, preview/internal, production và submit; không suy ra đã phát hành trên store từ sự tồn tại của cấu hình. |
| Web | Cùng frontend Expo hỗ trợ web. Nơi hosting và pipeline phát hành web chưa được xác nhận. |
| Development | Máy dev chạy Expo/Metro và API local; API URL cấu hình qua `EXPO_PUBLIC_API_URL`. Localtunnel/ngrok/Pinggy là lựa chọn hoặc dấu vết development, không phải phụ thuộc bắt buộc của API production trên Render. |

Nguồn: [backend scripts](../../package.json#L6), [tsconfig](../../tsconfig.json#L7), [EAS config](../../../frontend/eas.json#L6), [Expo app config](../../../frontend/app.json#L37), [frontend scripts](../../../frontend/package.json#L6), [API URL](../../../frontend/src/config/env.ts#L5), [tunnel headers](../../../frontend/src/services/apiClient.ts#L9).

## Điều chỉnh so với sơ đồ cũ

| Nội dung cũ hoặc dễ hiểu nhầm | Cách thể hiện theo project |
|---|---|
| Python/Hugging Face xử lý AI | Node.js/TypeScript gọi trực tiếp Gemini SDK; không thêm AI microservice chưa có trong source. |
| Google Cloud Build là bước triển khai hiện tại | Chưa thấy manifest, script hoặc workflow Cloud Build. Không đưa vào luồng đã xác nhận. Gemini API không phải bằng chứng dùng Cloud Build. |
| Render chưa rõ vai trò | Ghi Render là nơi chạy backend, theo xác nhận của chủ dự án. Không suy ra web frontend cũng host tại Render. |
| EAS nằm trong đường gọi API | Chuyển EAS sang nhánh build/phân phối ứng dụng native. Expo Push là dịch vụ runtime riêng. |
| Brevo trong sơ đồ cũ | Giữ Brevo; backend gửi SMTP qua Nodemailer theo cấu hình hiện tại và xác nhận của chủ dự án. |
| Chỉ một cổng thanh toán | Giữ **payOS cho Family/web** và **RevenueCat cho Premium/native**. |
| Frontend upload trực tiếp lên Cloudinary | Luồng upload hiện có đi qua API; frontend nhận URL và tải ảnh từ Cloudinary để hiển thị. |
| Family Cloud là một server riêng hoặc realtime WebSocket | Đây là nhóm nghiệp vụ household trong cùng backend, frontend đồng bộ bằng REST polling. |
| Queue/scheduler là worker độc lập | Hiện nằm trong API process; chưa có shared Redis queue hoặc scheduler bên ngoài. |

Tài liệu chỉ mô tả source và các thông tin triển khai được chủ dự án xác nhận. Không chứa giá trị `.env`, token hoặc thông tin đăng nhập; không xác nhận trạng thái vận hành, domain, cấu hình bảo mật hay khả năng scale của hạ tầng thực tế.
